import Link from 'next/link';

import { stackSummary } from '@/data/identity';
import { skillCategories } from '@/data/skills';
import { Section } from './Section';

export default function StackSection() {
  return (
    <Section
      contained
      id="stack"
      index="02"
      label="// tools I use"
      intro={
        <>
          <p>{stackSummary}</p>
          <p className="section-note">
            Each group links to a shipped artifact, so you can check depth instead
            of taking the label at face value.
          </p>
        </>
      }
    >
      <div className="stack-table" role="list">
        <div className="stack-row stack-row--head" aria-hidden>
          <span />
          <span>Group</span>
          <span>Tools</span>
          <span>Shipped with it</span>
        </div>
        {skillCategories.map((category, i) => (
          <div key={category.name} className="stack-row" role="listitem">
            <span className="stack-num" aria-hidden>
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="stack-name">{category.label}</h3>
            <ul className="chip-list" aria-label={`${category.label} tools`}>
              {category.skills.map((skill) => (
                <li key={skill} className="chip">
                  {skill}
                </li>
              ))}
            </ul>
            <div className="stack-proof">
              {category.evidence.map((item) => (
                <Link key={item.href} href={item.href} className="proof-link">
                  {item.label} <span aria-hidden>→</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
