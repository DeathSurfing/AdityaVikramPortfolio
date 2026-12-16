import Link from 'next/link';

import { stackSummary } from '@/data/identity';
import { skillCategories } from '@/data/skills';
import { Section } from './Section';

// Real marks for the tools that have one (public/icons, from the gilbarbara
// logos set, CC0; credits in public/icons/icons-credits.json). Tools without
// a published mark show their name only.
const toolIcons: Record<string, { src: string; ink?: boolean }> = {
  Kubernetes: { src: '/icons/kubernetes.svg' },
  Docker: { src: '/icons/docker.svg' },
  Nginx: { src: '/icons/nginx.svg' },
  'Raspberry Pi': { src: '/icons/raspberry-pi.svg' },
  'Next.js': { src: '/icons/nextjs.svg' },
  React: { src: '/icons/react.svg' },
  TypeScript: { src: '/icons/typescript.svg' },
  'Tailwind CSS': { src: '/icons/tailwindcss.svg' },
  PyTorch: { src: '/icons/pytorch.svg' },
  Python: { src: '/icons/python.svg' },
  Rust: { src: '/icons/rust.svg', ink: true },
  Pandas: { src: '/icons/pandas.svg' },
};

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
              {category.skills.map((skill) => {
                const icon = toolIcons[skill];
                return (
                  <li key={skill} className="chip">
                    {icon && (
                      // eslint-disable-next-line @next/next/no-img-element -- a 16px local SVG; the optimiser adds nothing
                      <img
                        src={icon.src}
                        alt=""
                        width={20}
                        height={20}
                        loading="lazy"
                        className={`chip-icon${icon.ink ? ' chip-icon--ink' : ''}`}
                      />
                    )}
                    {skill}
                  </li>
                );
              })}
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
