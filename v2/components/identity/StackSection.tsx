import Link from 'next/link';

import { stackSummary } from '@/data/identity';
import { skillCategories } from '@/data/skills';
import { Section } from './Section';

export default function StackSection() {
  return (
    <Section label="Tools I use">
      <div className="flex flex-col gap-6">
        <p className="body-text">{stackSummary}</p>

        <div className="skill-grid">
          {skillCategories.map((category) => (
            <div key={category.name} className="skill-block">
              <h3 className="skill-name">{category.label}</h3>
              <p className="skill-list">{category.skills.join(', ')}</p>
              <p className="skill-evidence">
                <span className="sr-only">Shipped with: </span>
                {category.evidence.map((item) => (
                  <Link key={item.href} href={item.href}>
                    {item.label}
                  </Link>
                ))}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
