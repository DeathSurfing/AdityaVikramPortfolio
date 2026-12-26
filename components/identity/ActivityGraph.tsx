'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

import { NewTabHint } from '@/components/NewTabHint';
import { upstreamContributions } from '@/data/identity';
import { profile } from '@/data/profile';


type Day = { date: string; count: number; level: string };
type Month = { name: string; weekIndex: number };

const fmt = (s: string) =>
  new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const fmtMonth = (month: string) =>
  new Date(`${month}-01T00:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

const LEVEL_COLORS: Record<string, string> = {
  '0': 'var(--surface)',
  '1': 'color-mix(in srgb, var(--signal) 14%, var(--background))',
  '2': 'color-mix(in srgb, var(--signal) 34%, var(--background))',
  '3': 'color-mix(in srgb, var(--signal) 62%, var(--background))',
  '4': 'var(--signal)',
};

interface ApiDay {
  date: string;
  count: number;
  color: string;
  intensity: string;
}

interface ApiResponse {
  contributions: ApiDay[];
}

export default function ActivityGraph() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [weeks, setWeeks] = useState<Day[][]>([]);
  const [months, setMonths] = useState<Month[]>([]);
  const [tooltip, setTooltip] = useState({ show: false, content: '', x: 0, y: 0 });

  useEffect(() => {
    fetch(`/api/contributions`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((json: ApiResponse) => {
        const cutoff = new Date();
        cutoff.setFullYear(cutoff.getFullYear() - 1);
        const days: Day[] = json.contributions
          .slice()
          .reverse()
          .filter((d) => new Date(d.date) >= cutoff)
          .map((d) => ({
            date: d.date,
            count: Number(d.intensity),
            level: d.intensity,
          }));

        if (days.length === 0) {
          setWeeks([]);
          return;
        }

        const w: Day[][] = [];
        for (let i = 0; i < days.length; i += 7) {
          w.push(days.slice(i, i + 7));
        }
        setWeeks(w);

        const startDate = new Date(days[0].date);
        const m: Month[] = [];
        let lastMonth = -1;
        days.forEach((d) => {
          const date = new Date(d.date);
          const month = date.getMonth();
          if (month !== lastMonth) {
            lastMonth = month;
            const weekIndex = Math.round(
              (date.getTime() - startDate.getTime()) / (7 * 24 * 60 * 60 * 1000),
            );
            m.push({
              name: date.toLocaleString('default', { month: 'short' }),
              weekIndex,
            });
          }
        });
        setMonths(m);
      })
      .catch(() => setWeeks([]));
  }, []);

  const handleMove = useCallback((e: React.MouseEvent<HTMLDivElement>, day: Day) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const content =
      day.count === 0
        ? `No contributions on ${fmt(day.date)}`
        : `Contribution level ${day.level} on ${fmt(day.date)}`;
    const x = Math.min(Math.max(rect.left + rect.width / 2, 16), window.innerWidth - 16);
    setTooltip({
      show: true,
      content,
      x,
      y: rect.top - 8,
    });
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    // Show the latest weeks first, but only when the graph is really wider
    // than its column; a few pixels of overflow would just clip the first label.
    if (el && weeks.length && el.scrollWidth - el.clientWidth > 16) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [weeks]);

  const activeDays = weeks.flat().filter((day) => day.count > 0).length;
  const mergedPrs = upstreamContributions.filter((pr) => pr.state === 'merged').length;

  // The same year in words: active days per month, for readers of the graph
  // who cannot see its colours.
  const monthTotals = new Map<string, number>();
  weeks.flat().forEach((day) => {
    const month = day.date.slice(0, 7);
    monthTotals.set(month, (monthTotals.get(month) ?? 0) + (day.count > 0 ? 1 : 0));
  });

  return (
    // The graph loads after paint; its box keeps its height meanwhile.
    <div className="activity-slot">
      {weeks.length === 0 ? null : (
        <div className="activity-grid">
          <div className="activity-stat">
            <p className="activity-count">{activeDays}</p>
            <p className="activity-caption">active days on GitHub in the last year</p>
            <p className="activity-substat">
              {upstreamContributions.length} upstream PRs · {mergedPrs} merged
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
            <div
              ref={scrollRef}
              className="relative overflow-x-auto pb-1"
              role="img"
              aria-label={`GitHub contribution graph for the last year. ${activeDays} active days.`}
              tabIndex={0}
              onMouseLeave={() => setTooltip((p) => ({ ...p, show: false }))}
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
                        onMouseMove={(e) => handleMove(e, day)}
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
                    <th scope="row">{fmtMonth(month)}</th>
                    <td>{days}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {tooltip.show && (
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
