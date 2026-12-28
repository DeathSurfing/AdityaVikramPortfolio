'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';

import { NewTabHint } from '@/components/NewTabHint';
import { profile } from '@/data/profile';

type Day = { date: string; level: string };
type Month = { name: string; weekIndex: number };
type Activity = { start: string; levels: string } | { days: [string, string][] };
type Tooltip = { content: string; x: number; y: number };

const DAY_MS = 86_400_000;
const dayFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric',
});
const monthFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', month: 'long', year: 'numeric',
});
const monthLabel = new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', month: 'short' });

const LEVEL_COLORS: Record<string, string> = {
  '0': 'var(--surface)',
  '1': 'color-mix(in srgb, var(--signal) 14%, var(--background))',
  '2': 'color-mix(in srgb, var(--signal) 34%, var(--background))',
  '3': 'color-mix(in srgb, var(--signal) 62%, var(--background))',
  '4': 'var(--signal)',
};

let cached: { days: Day[]; expiresAt: number } | undefined;
let pending: Promise<Day[]> | undefined;

function decode(data: Activity): Day[] {
  if ('days' in data) return data.days.map(([date, level]) => ({ date, level }));
  const start = Date.parse(data.start);
  return Array.from(data.levels, (level, i) => ({
    date: new Date(start + i * DAY_MS).toISOString().slice(0, 10),
    level,
  }));
}

function loadDays() {
  if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.days);
  pending ??= fetch('/api/contributions?format=compact')
    .then(async (res) => {
      if (!res.ok) throw new Error('Contributions unavailable');
      const days = decode(await res.json());
      cached = { days, expiresAt: Date.now() + 300_000 };
      return days;
    })
    .finally(() => { pending = undefined; });
  return pending;
}

function summarize(days: Day[]) {
  const weeks: Day[][] = [];
  const months: Month[] = [];
  const monthTotals = new Map<string, number>();
  let activeDays = 0;
  days.forEach((day, i) => {
    if (i % 7 === 0) weeks.push([]);
    weeks[weeks.length - 1].push(day);

    const month = day.date.slice(0, 7);
    if (!monthTotals.has(month)) {
      months.push({ name: monthLabel.format(new Date(day.date)), weekIndex: Math.round(i / 7) });
    }
    const active = day.level === '0' ? 0 : 1;
    monthTotals.set(month, (monthTotals.get(month) ?? 0) + active);
    activeDays += active;
  });
  return { weeks, months, monthTotals, activeDays };
}

type GridProps = {
  summary: ReturnType<typeof summarize>;
  setTooltip: (tooltip: Tooltip | null) => void;
};

const ActivityGrid = memo(function ActivityGrid({ summary, setTooltip }: GridProps) {
  const { weeks, months, activeDays, monthTotals } = summary;
  const scrollRef = useRef<HTMLDivElement>(null);
  const hovered = useRef<HTMLElement | null>(null);

  function handleOver(event: React.PointerEvent<HTMLDivElement>) {
    const cell = event.target;
    if (!(cell instanceof HTMLElement) || cell === hovered.current) return;
    const { date, level } = cell.dataset;
    if (!date || !level) return;
    hovered.current = cell;
    const rect = cell.getBoundingClientRect();
    const label = level === '0' ? 'No contributions' : `Contribution level ${level}`;
    setTooltip({
      content: `${label} on ${dayFormat.format(new Date(date))}`,
      x: Math.min(Math.max(rect.left + rect.width / 2, 16), window.innerWidth - 16),
      y: rect.top - 8,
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

  return (
    <>
      <div
        ref={scrollRef}
        className="relative overflow-x-auto pb-1"
        role="img"
        aria-label={`GitHub contribution graph for the last year. ${activeDays} active days.`}
        tabIndex={0}
        onPointerOver={handleOver}
        onPointerLeave={() => {
          hovered.current = null;
          setTooltip(null);
        }}
      >
        <div className="relative mb-1 flex h-5">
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
                aria-hidden
              >
                {m.name}
              </div>
            );
          })}
        </div>

        <div className="flex gap-cell" aria-hidden>
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-cell">
              {week.map((day, di) => (
                <div
                  key={di}
                  className="size-2.5 cursor-default rounded-cell"
                  style={{
                    backgroundColor: LEVEL_COLORS[day.level] ?? LEVEL_COLORS['0'],
                  }}
                  data-date={day.date}
                  data-level={day.level}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 font-mono text-label text-muted-foreground">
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
      </div>

      <table className="sr-only">
        <caption>Active days on GitHub by month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Active days</th>
          </tr>
        </thead>
        <tbody>
          {[...monthTotals].map(([month, days]) => (
            <tr key={month}>
              <th scope="row">{monthFormat.format(new Date(`${month}-01`))}</th>
              <td>{days}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
});

type ActivityGraphProps = { totalPrs: number; mergedPrs: number };

export default function ActivityGraph({ totalPrs, mergedPrs }: ActivityGraphProps) {
  const [days, setDays] = useState<Day[]>([]);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const summary = useMemo(() => summarize(days), [days]);

  useEffect(() => {
    let mounted = true;
    loadDays().then(
      (result) => { if (mounted) setDays(result); },
      () => { /* Leave the reserved space empty if GitHub is unavailable. */ },
    );
    return () => { mounted = false; };
  }, []);

  return (
    // The graph loads after paint; its box keeps its height meanwhile.
    <div className="activity-slot">
      {days.length === 0 ? null : (
        <div className="activity-grid">
          <div className="activity-stat">
            <p className="activity-count">{summary.activeDays}</p>
            <p className="activity-caption">active days on GitHub in the last year</p>
            <p className="activity-substat">
              {totalPrs} upstream PRs · {mergedPrs} merged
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
            <ActivityGrid summary={summary} setTooltip={setTooltip} />
            {tooltip && (
              <div
                className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full border border-line-strong bg-card px-2.5 py-1.5 font-mono text-xs text-foreground"
                style={{ left: tooltip.x, top: tooltip.y }}
                aria-hidden
              >
                {tooltip.content}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
