import Link from 'next/link';

import { aboutFacts, throughLine } from '@/data/identity';
import { Section } from './Section';
import ProfileBio from './ProfileBio';
import WordHighlight from './WordHighlight';

export default function AboutBlurb() {
  return (
    <Section contained id="about" index="01" label="// about">
      <div className="about-grid">
        <div className="about-main">
          <WordHighlight text={throughLine} className="about-statement" />
          <ProfileBio limit={1} />
          <Link href="/about" className="action-link">
            More about me <span className="arrow" aria-hidden>→</span>
          </Link>
        </div>

        <dl className="fact-list">
          {aboutFacts.map((fact) => (
            <div key={fact.label} className="fact-row">
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
