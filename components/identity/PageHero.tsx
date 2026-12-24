import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';

export interface HeroFactItem {
  value: string;
  label: string;
}

interface Crumb {
  label: string;
  href?: string;
}

interface PageHeroProps {
  crumbs: Crumb[];
  // The page's h1 content (kept exactly as each page wrote it).
  title: ReactNode;
  titleClassName?: string;
  titleId?: string;
  lead?: ReactNode;
  // Anything under the lead: actions, filters, meta lines.
  children?: ReactNode;
  // A picture or frame set beside the words on wide screens.
  aside?: ReactNode;
  asideAspectRatio?: string;
  facts?: HeroFactItem[];
}

// The first screen of an inner page: breadcrumb, h1, lead and actions, an
// optional picture beside them and a row of facts docked at the foot.
export default function PageHero({
  crumbs,
  title,
  titleClassName = 'page-title',
  titleId,
  lead,
  children,
  aside,
  asideAspectRatio,
  facts,
}: PageHeroProps) {
  return (
    <section className="hero page-hero" data-enter>
      <div className="wrap hero-wrap">
        <div className={`hero-text hero-grid${aside ? '' : ' hero-grid--solo'}`}>
        <div className="hero-copy">
          <nav aria-label="Breadcrumb" className="breadcrumb enter" style={{ '--i': 0 } as CSSProperties}>
            <ol className="contents">
            {crumbs.map((crumb, i) => (
              <li key={crumb.label} className="contents">
                {i > 0 && (
                  <span className="sep" aria-hidden>
                    /
                  </span>
                )}
                {crumb.href ? (
                  <Link href={crumb.href}>{crumb.label}</Link>
                ) : (
                  <span aria-current="page">{crumb.label}</span>
                )}
              </li>
            ))}
            </ol>
          </nav>
          <h1 id={titleId} className={`${titleClassName} enter`} style={{ '--i': 1 } as CSSProperties}>
            {title}
          </h1>
          {lead && (
            <p className="lead hero-lead enter" style={{ '--i': 2 } as CSSProperties}>
              {lead}
            </p>
          )}
          {children && (
            <div className="page-hero-extra enter" style={{ '--i': 3 } as CSSProperties}>
              {children}
            </div>
          )}
        </div>

        {aside && (
          <div
            className="hero-portrait enter"
            data-aspect={asideAspectRatio ? '' : undefined}
            style={{ '--i': 2, '--aside-aspect': asideAspectRatio } as CSSProperties}
          >
            {aside}
          </div>
        )}

        </div>

        {facts && facts.length > 0 && (
          <dl className="hero-facts hero-strip enter" style={{ '--i': 4 } as CSSProperties}>
            {facts.map((fact) => (
              <div key={fact.label} className="hero-fact">
                <dt className="hero-fact-label">{fact.label}</dt>
                <dd className="hero-fact-value">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
