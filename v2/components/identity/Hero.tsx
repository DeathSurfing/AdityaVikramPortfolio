import Image from 'next/image';
import Link from 'next/link';

import { EmailOff } from '@/components/EmailOff';
import { heroFacts } from '@/data/identity';
import { profile } from '@/data/profile';

const nameParts = profile.name.split(' ');
const lastName = nameParts.pop() ?? '';
const firstName = nameParts.join(' ');

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-name" data-enter>
      <div className="wrap hero-wrap">
        <div className="hero-text hero-grid">
        <div className="hero-copy">
          <p className="hero-kicker enter" style={{ '--i': 0 } as React.CSSProperties}>
            <span className="hero-dot" aria-hidden />
            {profile.title}
            <span className="hero-kicker-sep" aria-hidden>/</span>
            {profile.location.city}, {profile.location.country}
          </p>

          <h1 id="hero-name" className="hero-name">
            <span className="enter" style={{ '--i': 1 } as React.CSSProperties}>{firstName}</span>{' '}
            <span className="enter" style={{ '--i': 2 } as React.CSSProperties}>{lastName}</span>
          </h1>

          <p className="lead hero-lead enter" style={{ '--i': 3 } as React.CSSProperties}>
            {profile.shortBio}
          </p>

          <div className="hero-actions enter" style={{ '--i': 4 } as React.CSSProperties}>
            <Link href="/projects" className="action-primary">
              Explore my work <span aria-hidden>↗</span>
            </Link>
            <EmailOff>
              <a href={`mailto:${profile.email}`} className="action-ghost">
                Email me <span aria-hidden>↗</span>
              </a>
            </EmailOff>
            <span className="hero-links">
              <Link href="/resume" className="action-link">
                Resume <span className="arrow" aria-hidden>→</span>
              </Link>
              <a
                href={profile.accounts.github}
                target="_blank"
                rel="noopener noreferrer"
                className="action-link"
              >
                GitHub <span className="arrow" aria-hidden>↗</span>
              </a>
            </span>
          </div>
        </div>

        <div className="hero-portrait enter" style={{ '--i': 2 } as React.CSSProperties}>
          <div className="hero-photo">
            <Image
              src={profile.portrait}
              alt={profile.name}
              width={1000}
              height={1250}
              priority
              sizes="(min-width: 1024px) 26rem, 60vw"
              className="size-full object-cover"
            />
          </div>
        </div>

        </div>

        <dl className="hero-facts hero-strip enter" style={{ '--i': 5 } as React.CSSProperties}>
          {heroFacts.map((fact) => (
            <div key={fact.label} className="hero-fact">
              <dt className="hero-fact-label">{fact.label}</dt>
              <dd className="hero-fact-value">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
