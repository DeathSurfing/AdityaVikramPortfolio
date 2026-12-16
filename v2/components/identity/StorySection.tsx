import Link from 'next/link';

import { experiences } from '@/data/identity';
import { Section } from './Section';

export default function StorySection() {
  return (
    <Section
      contained
      id="experience"
      index="03"
      label="// experience"
      action={
        <Link href="/experience" className="action-link">
          All roles and systems <span className="arrow" aria-hidden>→</span>
        </Link>
      }
    >
      <ol className="ledger">
        {experiences.slice(0, 4).map((exp) => (
          <li key={`${exp.role}-${exp.company}`} className="ledger-row">
            <div className="ledger-meta">
              <span>{exp.duration}</span>
              <span className="ledger-type">{exp.type}</span>
            </div>
            <div className="ledger-head">
              <h3 className="ledger-role">{exp.role}</h3>
              <p className="ledger-company">{exp.company}</p>
            </div>
            <p className="ledger-summary">{exp.summary}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
