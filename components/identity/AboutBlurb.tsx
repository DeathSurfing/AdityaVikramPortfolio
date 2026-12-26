import Link from 'next/link';

import { aboutFacts, throughLine } from '@/data/identity';
import Drawing from './Drawing';
import { Section } from './Section';
import ProfileBio from './ProfileBio';
import WordHighlight from './WordHighlight';

export default function AboutBlurb() {
  return (
    <Section id="about" index="01" label="// about">
      <div className="about-grid">
        <div className="about-main">
          <WordHighlight text={throughLine} className="about-statement" />
          <ProfileBio limit={1} />
          <div>
            <Link href="/about" className="link-chip">
              <span>More about me</span>
              <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
        </div>

        <div className="about-side">
          <dl className="fact-list">
            {aboutFacts.map((fact) => (
              <div key={fact.label} className="fact-row">
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="about-side-art">
            <Drawing name="about-systems" />
          </div>
        </div>
      </div>
    </Section>
  );
}
