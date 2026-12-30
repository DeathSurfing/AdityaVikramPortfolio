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

function retryAfterSeconds(ip: string): number {
  const now = Date.now();
  while ((windows[head]?.resetAt ?? Infinity) <= now) evictOldest();

  const entry = hits.get(ip);
  if (entry) {
    if (entry.count >= MAX_REQUESTS) return Math.ceil((entry.resetAt - now) / 1000);
    entry.count++;
    return 0;
  }
  if (hits.size >= MAX_TRACKED_IPS) evictOldest();
  const next = { ip, count: 1, resetAt: now + WINDOW_MS };
  windows[(head + hits.size) % MAX_TRACKED_IPS] = next;
  hits.set(ip, next);
  return 0;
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
    if (!Array.isArray(data?.contributions)) return { status: 502 };
    const byDate = new Map<string, Contribution>();
    for (const day of data.contributions) {
      const { date, intensity } = day ?? {};
      if (
        typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date ||
        (typeof intensity !== 'number' && typeof intensity !== 'string') ||
        !/^[0-4]$/.test(String(intensity))
      ) return { status: 502 };
      byDate.set(date, { ...day, intensity: String(intensity) });
    }
    const contributions = [...byDate.values()];
    const fetchedAt = Date.now();
    const payload = {
      full: JSON.stringify({ ...data, contributions }),
      compact: JSON.stringify(compact(contributions, fetchedAt)),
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

const failures: Record<number, [string, string]> = {
  404: ['PROFILE_NOT_FOUND', 'The GitHub profile could not be found.'],
  429: ['RATE_LIMITED', 'Too many activity requests. Please try again shortly.'],
  502: ['UPSTREAM_ERROR', 'The activity service returned an invalid response.'],
  503: ['UPSTREAM_UNAVAILABLE', 'The activity service is temporarily unavailable.'],
  504: ['UPSTREAM_TIMEOUT', 'The activity service took too long to respond.'],
};

function error(status: number, retryAfter?: number) {
  const requestId = `req-${crypto.randomUUID().slice(0, 8)}`;
  const [code, message] = failures[status];
  console.warn('Contributions request failed', { requestId, code, status });
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (retryAfter) headers.set('Retry-After', String(retryAfter));
  return Response.json({ code, error: message, requestId }, { status, headers });
}

export async function GET(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  const retryAfter = retryAfterSeconds(ip);
  if (retryAfter) return error(429, retryAfter);

  const username = process.env.GITHUB_USERNAME || 'deathSurfing';
  const cached = cache.get(username);
  const age = cached ? Date.now() - cached.fetchedAt : Infinity;
  let result: Payload;
  let stale = false;
  // A manual refresh should wait for the new result if the snapshot is stale.
  const revalidate = request.headers.get('cache-control')?.includes('no-cache');
  if (cached && (age < HOUR_MS || (age < DAY_MS && !revalidate))) {
    result = cached;
    if (age >= HOUR_MS) {
      stale = true;
      // Keep the refresh alive on serverless hosts after sending cached data.
      if (!inFlight.has(username)) after(refresh(username));
    }
  } else {
    const refreshed = await refresh(username);
    if ('status' in refreshed) {
      if (!cached || Date.now() - cached.fetchedAt > 7 * DAY_MS) {
        cache.delete(username);
        return error(refreshed.status);
      }
      result = cached;
      stale = true;
    } else {
      result = refreshed;
    }
  }

  const format = new URL(request.url).searchParams.get('format');
  return new Response(format === 'compact' ? result.compact : result.full, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Contributions-Fetched-At': new Date(result.fetchedAt).toISOString(),
      'X-Contributions-Stale': stale ? '1' : '0',
      'Cache-Control': stale ? 'no-store' : 'public, max-age=300, s-maxage=3600',
    },
  });
}
