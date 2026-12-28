import { NewTabHint } from '@/components/NewTabHint';
import { upstreamContributions } from '@/data/identity';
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
          <ul className="upstream-list" aria-labelledby="upstream-heading">
            {upstreamContributions.map((pr) => (
              <li key={pr.url}>
                <a href={pr.url} target="_blank" rel="noopener noreferrer" className="card upstream-card">
                  <span className="upstream-repo">
                    <span className="upstream-repo-name">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a 16px local SVG */}
                      <img src="/icons/github.svg" alt="" width={16} height={16} className="chip-icon chip-icon--ink" />
                      {pr.repo}
                    </span>
                    <span className="upstream-arrow" aria-hidden>↗</span>
                  </span>
                  <span className="upstream-pr">{pr.title}</span>
                  <span className={`upstream-state upstream-state--${pr.state}`}>
                    {pr.state === 'merged' ? 'Merged' : 'Open'} · #{pr.url.split('/').pop()}
                    <NewTabHint />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
