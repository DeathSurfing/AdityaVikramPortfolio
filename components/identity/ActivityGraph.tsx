'use client';

import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ExclamationTriangleIcon } from '@radix-ui/react-icons';

import { NewTabHint } from '@/components/NewTabHint';
import { RetryButton, StatePanel } from '@/components/ui/StatePanel';
import { profile } from '@/data/profile';
import { formatCount, pluralUnit, pluralize } from '@/lib/format';
import { useDelayedLoading } from '@/lib/useDelayedLoading';

type Day = { date: string; level: string };
type SlotDay = Day | null;
type Month = { name: string; weekIndex: number };
type Activity = { start: string; levels: string } | { days: [string, string][] };
type Tooltip = { content: string; x: number; y: number };

type FetchFailure = {
  code: string;
  message: string;
  requestId?: string;
};

type FetchResult = {
  summary: ReturnType<typeof summarize>;
  stale: boolean;
  fetchedAt: number;
};

const DAY_MS = 86_400_000;
const CLIENT_CACHE_MS = 300_000;
const CLIENT_TIMEOUT_MS = 6_500;
const SKELETON_WEEKS = 52;
const SKELETON_DAYS = 7;

const dayFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const monthFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
});
const monthLabel = new Intl.DateTimeFormat(undefined, {
  timeZone: 'UTC',
  month: 'short',
});

const LEVEL_COLORS: Record<string, string> = {
  '0': 'var(--surface)',
  '1': 'color-mix(in srgb, var(--signal) 14%, var(--background))',
  '2': 'color-mix(in srgb, var(--signal) 34%, var(--background))',
  '3': 'color-mix(in srgb, var(--signal) 62%, var(--background))',
  '4': 'var(--signal)',
};

let cached: (FetchResult & { expiresAt: number }) | undefined;
let pending: Promise<FetchResult> | undefined;

function isValidIsoDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = Date.parse(date);
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === date;
}

function decode(data: Activity): Day[] {
  if ('days' in data && Array.isArray(data.days)) {
    return data.days.map(([date, level]) => ({ date, level }));
  }
  if (
    !('start' in data) || typeof data.start !== 'string' || !isValidIsoDate(data.start) ||
    typeof data.levels !== 'string' || !/^[0-4]{1,366}$/.test(data.levels)
  ) {
    throw new Error('Invalid activity data');
  }
  const start = Date.parse(data.start);
  return Array.from(data.levels, (level, index) => ({
    date: new Date(start + index * DAY_MS).toISOString().slice(0, 10),
    level,
  }));
}

class ActivityRequestError extends Error {
  failure: FetchFailure;
  constructor(failure: FetchFailure) {
    super(failure.message);
    this.failure = failure;
  }
}

function friendlyFailureMessage(status: number, retryAfter: number): string {
  if (status === 429) {
    const wait = retryAfter > 0
      ? pluralize(retryAfter, { one: '{n} second', many: '{n} seconds' })
      : 'a few moments';
    return `The site has reached its activity request limit. Try again in ${wait}.`;
  }
  if (status === 504) return 'The activity service took too long to respond. Please try again.';
  if (status === 404) return 'The site could not find the linked GitHub profile.';
  return 'The activity service is unavailable. There’s nothing you need to fix.';
}

function fetchDays(force: boolean): Promise<FetchResult> {
  if (!force && cached && cached.expiresAt > Date.now()) return Promise.resolve(cached);
  if (pending) return pending;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

  const req = fetch('/api/contributions?format=compact', {
    signal: controller.signal,
    cache: force ? 'no-store' : 'default',
  })
    .then(async (res) => {
      if (!res.ok) {
        const retryAfter = Number(res.headers.get('Retry-After'));
        let code = `HTTP_${res.status}`;
        let requestId: string | undefined;
        try {
          const body = await res.json();
          if (typeof body?.code === 'string') code = body.code;
          if (typeof body?.requestId === 'string') requestId = body.requestId;
        } catch {
          // Non-JSON upstream error body; fall back to status details.
        }
        throw new ActivityRequestError({
          code,
          requestId,
          message: friendlyFailureMessage(res.status, retryAfter),
        });
      }

      const data = await res.json();
      let summary: ReturnType<typeof summarize>;
      try {
        summary = summarize(decode(data));
      } catch {
        throw new ActivityRequestError({
          code: 'INVALID_ACTIVITY',
          message: 'The activity service sent unreadable dates or contribution counts. Please try again.',
        });
      }
      const stale = res.headers.get('X-Contributions-Stale') === '1';
      const timestamp = Date.parse(res.headers.get('X-Contributions-Fetched-At') ?? '');
      const fetchedAt = Number.isFinite(timestamp) ? timestamp : Date.now();
      cached = { summary, stale, fetchedAt, expiresAt: Date.now() + (stale ? 0 : CLIENT_CACHE_MS) };
      return cached;
    })
    .catch((err: unknown) => {
      if (err instanceof ActivityRequestError) throw err;
      const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
      const timedOut = controller.signal.aborted;
      throw new ActivityRequestError({
        code: offline ? 'OFFLINE' : timedOut ? 'CLIENT_TIMEOUT' : 'NETWORK_ERROR',
        message: offline
          ? 'You appear to be offline. Reconnect to load the last year of GitHub activity.'
          : timedOut
            ? 'Loading GitHub activity timed out on our end. Try again or view the profile directly on GitHub.'
            : 'Could not reach the activity feed right now. Try again or view the profile directly on GitHub.',
      });
    })
    .finally(() => {
      window.clearTimeout(timer);
      if (pending === req) pending = undefined;
    });

  pending = req;
  return req;
}

function summarize(records: Day[]) {
  const byDate = new Map<string, Day>();
  for (const { date, level } of records) {
    if (typeof date !== 'string' || !isValidIsoDate(date) || !/^[0-4]$/.test(level)) continue;
    byDate.set(date, { date, level: String(level) });
  }
  const days = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  // Only an explicitly empty feed means no activity. Bound sparse inputs to one year.
  if (
    records.length &&
    (!days.length || Date.parse(days[days.length - 1].date) - Date.parse(days[0].date) > 365 * DAY_MS)
  ) {
    throw new Error('Invalid activity range');
  }
  const weeks: SlotDay[][] = [];
  const months: Month[] = [];
  const monthTotals = new Map<string, number>();
  let activeDays = 0;

  if (days.length === 0) {
    return { days, weeks, months, monthTotals, activeDays };
  }

  const firstMs = Date.parse(days[0].date);
  const firstDow = new Date(firstMs).getUTCDay();

  for (const day of days) {
    const ms = Date.parse(day.date);
    const offset = Math.round((ms - firstMs) / DAY_MS) + firstDow;
    const weekIndex = Math.floor(offset / 7);
    const dayIndex = offset % 7;

    while (weeks.length <= weekIndex) {
      weeks.push(new Array<SlotDay>(7).fill(null));
    }
    weeks[weekIndex][dayIndex] = day;

    const month = day.date.slice(0, 7);
    if (!monthTotals.has(month)) {
      months.push({
        name: monthLabel.format(new Date(`${day.date}T00:00:00Z`)),
        weekIndex,
      });
    }
    const active = day.level === '0' ? 0 : 1;
    monthTotals.set(month, (monthTotals.get(month) ?? 0) + active);
    activeDays += active;
  }

  return { days, weeks, months, monthTotals, activeDays };
}

function formatDayLabel(day: Day): string {
  const label = day.level === '0' ? 'No contributions' : `Contribution level ${day.level}`;
  return `${label} on ${dayFormat.format(new Date(`${day.date}T00:00:00Z`))}`;
}

function ActivitySkeleton({ isLongWait }: { isLongWait: boolean }) {
  return (
    <div className="activity-skeleton-grid">
      <div className="activity-skeleton-months">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="activity-skeleton-month" />
        ))}
      </div>
      <div className="activity-skeleton-cells">
        {Array.from({ length: SKELETON_WEEKS }, (_, w) => (
          <div key={w} className="activity-skeleton-col">
            {Array.from({ length: SKELETON_DAYS }, (_, d) => (
              <span key={d} className="activity-skeleton-cell" />
            ))}
          </div>
        ))}
      </div>
      {isLongWait ? (
        <span role="status" className="activity-status-note">
          Still fetching the last year of GitHub activity…
        </span>
      ) : (
        <span className="activity-skeleton-legend" />
      )}
    </div>
  );
}

function DayTooltip({ content, x, y }: Tooltip) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.width = 'max-content';
    const available = document.documentElement.clientWidth - 16;
    if (el.getBoundingClientRect().width > available) el.style.width = `${available}px`;
    const { width, height } = el.getBoundingClientRect();
    const left = Math.min(x - width / 2, document.documentElement.clientWidth - width - 8);
    const top = y - height - 8;
    el.style.left = `${Math.max(8, left)}px`;
    el.style.top = `${Math.max(8, Math.min(top < 8 ? y + 20 : top, window.innerHeight - height - 8))}px`;
  }, [content, x, y]);

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed left-0 top-0 z-50 max-w-full border border-line-strong bg-card px-2.5 py-1.5 font-mono text-xs text-foreground"
      aria-hidden
    >
      {content}
    </div>
  );
}

const ActivityGrid = memo(function ActivityGrid({ summary }: { summary: ReturnType<typeof summarize> }) {
  const { days, weeks, months, activeDays, monthTotals } = summary;
  const scrollRef = useRef<HTMLDivElement>(null);
  const hovered = useRef<HTMLElement | null>(null);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [focusedDay, setFocusedDay] = useState<string | null>(null);
  const selected = days.find((day) => day.date === selectedDate) ?? days[days.length - 1];

  // One tab stop for the whole calendar. Skip missing records when moving by week.
  function navigateDays(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!(event.target instanceof HTMLButtonElement)) return;
    const cells = Array.from(event.currentTarget.querySelectorAll('button'));
    const current = cells.indexOf(event.target);
    let next = current;
    switch (event.key) {
      case 'Home': next = 0; break;
      case 'End': next = cells.length - 1; break;
      case 'ArrowUp': next--; break;
      case 'ArrowDown': next++; break;
      case 'ArrowLeft':
      case 'ArrowRight': {
        const direction = event.key === 'ArrowLeft' ? -1 : 1;
        const target = Date.parse(days[current].date) + direction * 7 * DAY_MS;
        do {
          next += direction;
        } while (days[next] && (Date.parse(days[next].date) - target) * direction < 0);
        break;
      }
      default: return;
    }
    event.preventDefault();
    cells[Math.max(0, Math.min(next, cells.length - 1))]?.focus();
  }

  function handleOver(event: React.PointerEvent<HTMLDivElement>) {
    const cell = event.target;
    if (!(cell instanceof HTMLElement) || cell === hovered.current) return;
    const { date, level } = cell.dataset;
    if (!date || !level) {
      hovered.current = null;
      setTooltip(null);
      return;
    }
    hovered.current = cell;
    const rect = cell.getBoundingClientRect();
    setTooltip({
      content: formatDayLabel({ date, level }),
      x: rect.left + rect.width / 2,
      y: rect.top,
    });
  }

  useEffect(() => {
    const el = scrollRef.current;
    // Show the latest weeks first, but only when the graph is really wider
    // than its column; a few pixels of overflow would just clip the first label.
    if (el && weeks.length && el.scrollWidth - el.clientWidth > 16) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [weeks]);

  useEffect(() => {
    const clear = () => {
      hovered.current = null;
      setTooltip(null);
    };
    window.addEventListener('scroll', clear, true);
    window.addEventListener('resize', clear);
    return () => {
      window.removeEventListener('scroll', clear, true);
      window.removeEventListener('resize', clear);
    };
  }, []);

  const activeDayPhrase = pluralize(activeDays, {
    zero: 'No active days.',
    one: '{n} active day.',
    many: '{n} active days.',
  });

  return (
    <>
      <div
        ref={scrollRef}
        className="relative overflow-x-auto pb-1"
        role="region"
        aria-label={`GitHub contribution graph for the last year. ${activeDayPhrase}`}
        onKeyDown={navigateDays}
        onPointerOver={handleOver}
        onPointerLeave={() => {
          hovered.current = null;
          setTooltip(null);
        }}
      >
        <div className="relative mb-1 flex h-5" aria-hidden>
          {months.map((m, i) => {
            const nextIndex = months[i + 1]?.weekIndex ?? weeks.length;
            // Skip narrow leading or squeezed month columns so labels never collide.
            if (nextIndex - m.weekIndex < 3) return null;
            // One week is a 0.625rem cell and a 0.1875rem gap.
            const w = (nextIndex - m.weekIndex) * 0.8125;
            const l = m.weekIndex * 0.8125;
            return (
              <div
                key={m.name + i}
                className="absolute font-mono text-micro text-muted-foreground"
                style={{ left: `${l}rem`, width: `${w}rem` }}
              >
                {m.name}
              </div>
            );
          })}
        </div>

        <div className="flex gap-cell">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-cell">
              {week.map((day, di) =>
                day ? (
                  <button
                    key={day.date}
                    type="button"
                    className="activity-cell-btn"
                    style={{
                      backgroundColor: LEVEL_COLORS[day.level] ?? LEVEL_COLORS['0'],
                    }}
                    data-date={day.date}
                    data-level={day.level}
                    aria-label={formatDayLabel(day)}
                    tabIndex={day === selected ? 0 : -1}
                    onFocus={() => {
                      setSelectedDate(day.date);
                      setFocusedDay(formatDayLabel(day));
                    }}
                    onClick={() => setFocusedDay(formatDayLabel(day))}
                    onBlur={() => setFocusedDay(null)}
                  />
                ) : (
                  <span
                    key={`empty-${wi}-${di}`}
                    className="size-2.5 rounded-cell"
                    aria-hidden
                  />
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-label text-muted-foreground">
        <div className="flex items-center gap-1.5" aria-hidden>
          <span>Less</span>
          {['0', '1', '2', '3', '4'].map((level) => (
            <span
              key={level}
              className="size-2.5 rounded-cell"
              style={{ backgroundColor: LEVEL_COLORS[level] }}
            />
          ))}
          <span>More</span>
        </div>
        {focusedDay && <span className="activity-day-focus" role="status">{focusedDay}</span>}
      </div>
      {tooltip && <DayTooltip {...tooltip} />}

      <table className="sr-only">
        <caption>Active days on GitHub by month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Active days</th>
          </tr>
        </thead>
        <tbody>
          {[...monthTotals].map(([month, count]) => (
            <tr key={month}>
              <th scope="row">{monthFormat.format(new Date(`${month}-01T00:00:00Z`))}</th>
              <td>{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
});

type ActivityGraphProps = { totalPrs: number; mergedPrs: number };

type GraphState = {
  status: 'loading' | 'loaded' | 'empty' | 'error';
  result: FetchResult | null;
  failure?: FetchFailure;
  pending: boolean;
};

function initialState(): GraphState {
  if (cached && Date.now() - cached.fetchedAt <= 7 * DAY_MS) {
    return {
      status: cached.summary.days.length ? 'loaded' : 'empty',
      result: cached,
      pending: cached.expiresAt <= Date.now(),
    };
  }
  return { status: 'loading', result: null, pending: true };
}

export default function ActivityGraph({ totalPrs, mergedPrs }: ActivityGraphProps) {
  const [state, setState] = useState(initialState);
  const [attempt, setAttempt] = useState(0);
  const { status, result, failure, pending: isPending } = state;
  const days: Day[] | null = result?.summary.days ?? null;
  const isLoading = status === 'loading';
  const { showIndicator, isLongWait } = useDelayedLoading(isLoading, {
    delayMs: 400,
    minVisibleMs: 200,
    longWaitMs: 3000,
  });

  useEffect(() => {
    let cancelled = false;
    fetchDays(attempt > 0).then(
      (next) => {
        if (cancelled) return;
        setState({
          status: next.summary.days.length ? 'loaded' : 'empty',
          result: next,
          pending: false,
        });
      },
      (error: unknown) => {
        if (cancelled) return;
        const failure = error instanceof ActivityRequestError
          ? error.failure
          : { code: 'ACTIVITY_UNAVAILABLE', message: friendlyFailureMessage(503, 0) };
        setState((previous) => ({
          ...previous,
          status: previous.result ? previous.status : 'error',
          failure,
          pending: false,
        }));
      },
    );
    return () => { cancelled = true; };
  }, [attempt]);

  function retry() {
    if (isPending) return;
    setState((previous) => ({ ...previous, pending: true }));
    setAttempt((previous) => previous + 1);
  }

  const activeDays = showIndicator ? undefined : result?.summary.activeDays;
  const saved = days !== null && (result?.stale || !!failure);
  const githubAction = (
    <a href={profile.accounts.github} target="_blank" rel="noopener noreferrer" className="action-ghost">
      View GitHub <NewTabHint />
      <span className="arrow" aria-hidden>↗</span>
    </a>
  );

  return (
    <div className="activity-slot">
      <div className="activity-grid">
        <div className="activity-stat">
          {showIndicator ? (
            <span className="activity-skeleton-count" aria-hidden />
          ) : (
            <p
              className="activity-count"
              title={activeDays !== undefined && activeDays >= 1000 ? formatCount(activeDays) : undefined}
            >
              {formatCount(activeDays, { compact: true, fallback: '—' })}
            </p>
          )}
          <p className="activity-caption">
            {pluralUnit(activeDays ?? 0, { one: 'active day', many: 'active days' })} on GitHub in the last year
          </p>
          <p className="activity-substat">
            <span title={totalPrs >= 1000 ? formatCount(totalPrs) : undefined}>
              {pluralize(totalPrs, {
                zero: 'No upstream PRs',
                one: '{n} upstream PR',
                many: '{n} upstream PRs',
              }, { compact: true })}
            </span>
            {' · '}
            <span title={mergedPrs >= 1000 ? formatCount(mergedPrs) : undefined}>
              {formatCount(mergedPrs, { compact: true })} merged
            </span>
          </p>
          <a
            href={profile.accounts.github}
            target="_blank"
            rel="noopener noreferrer"
            className="link-chip activity-profile-link"
          >
            <span>GitHub profile</span>
            <NewTabHint />
            <span className="arrow" aria-hidden>↗</span>
          </a>
        </div>

        <div className="activity-graph flex min-w-0 flex-col gap-4">
          {isLoading || showIndicator ? (
            <div className="min-h-44">
              {showIndicator && <ActivitySkeleton isLongWait={isLongWait} />}
            </div>
          ) : status === 'error' ? (
            <StatePanel
              tone="error"
              compact
              title="Activity couldn't load"
              description={failure?.message ?? friendlyFailureMessage(503, 0)}
              diagnosticId={failure?.requestId ?? failure?.code}
              diagnosticLabel={failure?.requestId ? 'Error ID' : 'Code'}
              actions={
                <>
                  <RetryButton onClick={retry} pending={isPending} />
                  {githubAction}
                </>
              }
            />
          ) : (
            <>
              {saved && (
                <div className="activity-status-bar" data-tone="warning">
                  <span className="activity-status-badge" role="status">
                    <ExclamationTriangleIcon className="size-3.5 shrink-0 text-signal" aria-hidden />
                    {failure ? 'Showing saved activity. Refresh failed.' : 'Showing saved activity'}
                  </span>
                  <RetryButton
                    variant="ghost"
                    label="Refresh"
                    pendingLabel="Refreshing…"
                    pending={isPending}
                    onClick={retry}
                  />
                </div>
              )}
              {status === 'empty' ? (
                <StatePanel
                  tone="empty"
                  compact
                  title="No activity recorded"
                  description="GitHub has no public contribution records for this profile in the last year."
                  actions={githubAction}
                />
              ) : result && (
                <div
                  className="activity-graph-body min-h-44"
                  aria-busy={isPending}
                  data-refreshing={isPending ? 'true' : undefined}
                >
                  <ActivityGrid summary={result.summary} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
