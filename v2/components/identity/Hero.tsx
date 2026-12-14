import Image from 'next/image';
import Link from 'next/link';

import { EmailOff } from '@/components/EmailOff';
import { stackLayers } from '@/data/identity';
import { profile } from '@/data/profile';

const nameParts = profile.name.split(' ');
const lastName = nameParts.pop() ?? '';
const firstName = nameParts.join(' ');

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-name">
      <p className="hero-status">
        <span className="hero-led" aria-hidden />
        <span>
          Based in {profile.location.city}, {profile.location.country}.{' '}
          <Link href="/hire">Open to full-time roles and contract work</Link>
        </span>
      </p>

      <div className="hero-head">
        <h1 id="hero-name" className="hero-name">
          <span>{firstName}</span>{' '}
          <span>{lastName}</span>
        </h1>

        <div className="hero-portrait">
          <Image
            src={profile.image}
            alt={profile.name}
            width={256}
            height={256}
            priority
            sizes="(min-width: 1280px) 128px, 11vw"
          />
        </div>
      </div>

      <div className="hero-intro">
        <p className="hero-thesis">
          I build systems I can run end to end: the model, the service, and the
          machine it runs on.
        </p>
        <div className="hero-side">
          <p className="hero-role">{profile.shortBio}</p>
          <div className="hero-actions">
            <Link href="/projects" className="action-primary">
              See my projects
            </Link>
            <EmailOff>
              <a href={`mailto:${profile.email}`} className="action-ghost">
                Email me
              </a>
            </EmailOff>
            <Link href="/resume" className="action-link">
              Resume
            </Link>
            <a
              href={profile.accounts.github}
              target="_blank"
              rel="noopener noreferrer"
              className="action-link"
            >
              GitHub <span className="arrow" aria-hidden>↗</span>
            </a>
          </div>
        </div>
      </div>

      <ol className="stack" aria-label="The layers I work across, top to bottom">
        {stackLayers.map((layer) => (
          <li key={layer.name} className="stack-layer">
            <span className="stack-pad" aria-hidden />
            <p className="stack-name">{layer.name}</p>
            <div className="stack-detail">
              <p className="stack-job">{layer.job}</p>
              <p className="stack-tools">{layer.tools.join(', ')}</p>
            </div>
            <p className="stack-proof">
              <span className="sr-only">Proof: </span>
              {layer.proof.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
