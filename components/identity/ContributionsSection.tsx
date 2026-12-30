import { NewTabHint } from '@/components/NewTabHint';
import { StatePanel } from '@/components/ui/StatePanel';
import { upstreamContributions } from '@/data/identity';
import { profile } from '@/data/profile';
import { extractPrNumber } from '@/lib/format';
import ActivityGraph from './ActivityGraph';
import { Section } from './Section';

export default function ContributionsSection() {
  return (
    <Section id="activity" index="06" label="// contributions" drawing="sprout">
      <div className="flex flex-col gap-12">
        <ActivityGraph
          totalPrs={upstreamContributions.length}
          mergedPrs={upstreamContributions.filter((pr) => pr.state === 'merged').length}
        />

        <div className="flex flex-col gap-5">
          <h3 id="upstream-heading" className="upstream-title">Upstream pull requests</h3>
          {upstreamContributions.length > 0 ? (
            <ul className="upstream-list" aria-labelledby="upstream-heading">
              {upstreamContributions.map((pr) => {
                const prNumber = extractPrNumber(pr.url);
                const statusLabel = pr.state === 'merged' ? 'Merged' : 'Open';
                return (
                  <li key={pr.url}>
                    <a href={pr.url} target="_blank" rel="noopener noreferrer" className="card upstream-card">
                      <span className="upstream-repo">
                        <span className="upstream-repo-name">
                          {/* eslint-disable-next-line @next/next/no-img-element -- a 16px local SVG */}
                          <img src="/icons/github.svg" alt="" width={16} height={16} className="chip-icon chip-icon--ink" />
                          <span className="upstream-repo-text">{pr.repo}</span>
                        </span>
                        <span className="upstream-arrow" aria-hidden>↗</span>
                      </span>
                      <span className="upstream-pr">{pr.title}</span>
                      <span className={pr.state === 'merged' ? 'upstream-state upstream-state--merged' : 'upstream-state'}>
                        {prNumber ? `${statusLabel} · #${prNumber}` : statusLabel}
                        <NewTabHint />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <StatePanel
              tone="empty"
              compact
              eyebrow="Open source"
              title="No upstream PRs listed"
              description="Selected pull requests to open-source projects will appear here as they are added."
              actions={
                <a
                  href={profile.accounts.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-chip"
                >
                  <span>Browse GitHub</span>
                  <NewTabHint />
                  <span className="arrow" aria-hidden>↗</span>
                </a>
              }
            />
          )}
        </div>
      </div>
    </Section>
  );
}
