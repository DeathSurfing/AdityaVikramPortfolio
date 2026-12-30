import Image from 'next/image';
import Link from 'next/link';

import { EmailOff } from '@/components/EmailOff';
import { heroFacts, heroIntro } from '@/data/identity';
import { profile } from '@/data/profile';
import Doodle from './Doodle';

const nameParts = profile.name.trim().split(/\s+/).filter(Boolean);
const lastName = nameParts.pop() ?? '';
const firstName = nameParts.join(' ');

export default function Hero() {
  return (
    <section className="hero hero--home" aria-labelledby="hero-name" data-enter>
      <div className="wrap hero-wrap home-hero-wrap">
        <div className="hero-text home-hero-split">
          <div className="home-hero-copy">
            <div className="home-hero-top">
              <h1 id="hero-name" className="home-hero-name">
                {firstName && (
                  <>
                    <span className="enter" style={{ '--i': 0 } as React.CSSProperties}>
                      {firstName}
                    </span>{' '}
                  </>
                )}
                {lastName && (
                  <span
                    className="enter"
                    style={{ '--i': firstName ? 1 : 0 } as React.CSSProperties}
                  >
                    {lastName}
                  </span>
                )}
              </h1>

              <div className="home-hero-intro">
                <p
                  className="home-hero-meta enter"
                  style={{ '--i': 2 } as React.CSSProperties}
                >
                  <span>{profile.title}</span>
                  <span className="home-hero-meta-loc">
                    {profile.location.city}, {profile.location.country}
                  </span>
                </p>

                <p
                  className="lead home-hero-lead enter"
                  style={{ '--i': 3 } as React.CSSProperties}
                >
                  {heroIntro}
                </p>
              </div>
            </div>

            <div
              className="home-hero-actions enter"
              style={{ '--i': 4 } as React.CSSProperties}
            >
              <Link href="/projects" className="action-primary">
                Explore my work <span aria-hidden>→</span>
              </Link>
              <EmailOff>
                <a href={`mailto:${profile.email}`} className="action-ghost">
                  Email me <span aria-hidden>→</span>
                </a>
              </EmailOff>
            </div>
          </div>

          <div
            className="home-hero-portrait enter"
            style={{ '--i': 1 } as React.CSSProperties}
          >
            <div className="home-hero-photo">
              <Image
                src={profile.portrait}
                alt={`${profile.name} reading a book`}
                width={1000}
                height={1250}
                priority
                sizes="(min-width: 1024px) 38vw, 100vw"
                className="size-full object-cover"
              />
            </div>
            <Doodle name="hello" />
          </div>
        </div>

        <dl
          className="hero-facts hero-strip enter"
          style={{ '--i': 5 } as React.CSSProperties}
        >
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
