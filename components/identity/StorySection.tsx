import Link from 'next/link';

import { experiences } from '@/data/identity';
import Ledger from './Ledger';
import { Section } from './Section';

export default function StorySection() {
  return (
    <Section
      id="experience"
      index="03"
      label="// experience"
      action={
        <Link href="/experience" className="action-link">
          All roles and systems{' '}
          <span className="arrow" aria-hidden>
            →
          </span>
        </Link>
      }
    >
      <Ledger items={experiences.slice(0, 4)} />
    </Section>
  );
}
