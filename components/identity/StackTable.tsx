import Link from 'next/link';

import { StatePanel } from '@/components/ui/StatePanel';
import { skillCategories } from '@/data/skills';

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
  Pandas: { src: '/icons/pandas.svg', ink: true },
};

// The tool groups as an index: name, tools with their real marks, and the
// shipped work that proves each group.
export default function StackTable() {
  if (skillCategories.length === 0) {
    return (
      <StatePanel
        tone="empty"
        compact
        eyebrow="Stack"
        title="No tools listed yet"
        description="Core technologies and shipped projects will appear here once added."
      />
    );
  }

  return (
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
          {category.skills.length > 0 ? (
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
                        className={icon.ink ? 'chip-icon chip-icon--ink' : 'chip-icon'}
                      />
                    )}
                    {skill}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No tools listed</p>
          )}
          {category.evidence.length > 0 && (
            <div className="stack-proof" role="group" aria-label={`Shipped with ${category.label}`}>
              {category.evidence.map((item) => (
                <Link key={item.href} href={item.href} className="proof-link">
                  <span className="proof-link-label">{item.label}</span>
                  {'\u00a0'}
                  <span className="arrow" aria-hidden>→</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
