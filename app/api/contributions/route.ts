import { after } from 'next/server';

const WINDOW_MS = 30_000;
const MAX_REQUESTS = 10;
const MAX_TRACKED_IPS = 10_000;
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

type WindowEntry = { ip: string; count: number; resetAt: number };
const hits = new Map<string, WindowEntry>();
// Fixed windows expire in insertion order. A circular queue keeps eviction
// constant-time during sustained churn at capacity.
const windows: (WindowEntry | undefined)[] = new Array(MAX_TRACKED_IPS);
let head = 0;

function evictOldest() {
  const oldest = windows[head];
  if (!oldest) return;
  hits.delete(oldest.ip);
  windows[head] = undefined;
  head = (head + 1) % MAX_TRACKED_IPS;
}

function rateLimit(ip: string): boolean {
  const now = Date.now();
  while ((windows[head]?.resetAt ?? Infinity) <= now) evictOldest();

  const entry = hits.get(ip);
  if (entry) {
    if (entry.count >= MAX_REQUESTS) return false;
    entry.count++;
    return true;
  }
  if (hits.size >= MAX_TRACKED_IPS) evictOldest();
  const next = { ip, count: 1, resetAt: now + WINDOW_MS };
  windows[(head + hits.size) % MAX_TRACKED_IPS] = next;
  hits.set(ip, next);
  return true;
}

type Contribution = { date: string; intensity: string };
type Payload = { full: string; compact: string; fetchedAt: number };
type Result = Payload | { status: number };

const cache = new Map<string, Payload>();
const inFlight = new Map<string, Promise<Result>>();

function compact(contributions: Contribution[], now: number) {
  const cutoff = new Date(now);
  const today = cutoff.toISOString().slice(0, 10);
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 1);
  const lastYear = cutoff.toISOString().slice(0, 10);
  const days = contributions
    .filter(({ date }) => date > lastYear && date <= today)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (!days.length) return { days: [] };
  const start = days[0].date;
  const first = Date.parse(start);
  if (days.every((day, i) => Date.parse(day.date) === first + i * DAY_MS)) {
    return { start, levels: days.map((day) => day.intensity).join('') };
  }
  return { days: days.map(({ date, intensity }) => [date, intensity]) };
}

async function load(username: string): Promise<Result> {
  const signal = AbortSignal.timeout(4500);
  try {
    const res = await fetch(`https://github-contributions.vercel.app/api/v1/${username}`, {
      cache: 'no-store',
      signal,
    });
    if (!res.ok) {
      if (res.status === 404) return { status: 404 };
      if (res.status === 429 || res.status === 503) return { status: 503 };
      return { status: res.status === 504 ? 504 : 502 };
    }
    const data = await res.json();
    if (
      !Array.isArray(data.contributions) ||
      !data.contributions.every(
        (day: Contribution) => /^\d{4}-\d{2}-\d{2}$/.test(day.date) && /^[0-4]$/.test(day.intensity),
      )
    ) return { status: 502 };

    const fetchedAt = Date.now();
    const payload = {
      full: JSON.stringify(data),
      compact: JSON.stringify(compact(data.contributions, fetchedAt)),
      fetchedAt,
    };
    cache.set(username, payload);
    return payload;
  } catch {
    return { status: signal.aborted ? 504 : 502 };
  }
}

function refresh(username: string) {
  const pending = inFlight.get(username);
  if (pending) return pending;
  const promise = load(username).finally(() => inFlight.delete(username));
  inFlight.set(username, promise);
  return promise;
}

function error(status: number, message: string) {
  return Response.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  if (!rateLimit(ip)) return error(429, 'Too many requests');

  const username = process.env.GITHUB_USERNAME || 'deathSurfing';
  const cached = cache.get(username);
  const age = cached ? Date.now() - cached.fetchedAt : Infinity;
  const result = cached && age < DAY_MS ? cached : await refresh(username);
  if ('status' in result) {
    return error(result.status, result.status === 404 ? 'not found' : 'Contributions unavailable');
  }
  // Keep the refresh alive after serving stale data, even on serverless hosts.
  if (result === cached && age >= HOUR_MS && !inFlight.has(username)) {
    after(refresh(username));
  }

  const format = new URL(request.url).searchParams.get('format');
  return new Response(format === 'compact' ? result.compact : result.full, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
