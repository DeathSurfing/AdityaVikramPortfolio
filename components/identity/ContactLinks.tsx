import { EmailOff } from '@/components/EmailOff';
import { NewTabHint } from '@/components/NewTabHint';
import Link from 'next/link';
import { ctaLine } from '@/data/identity';
import { profile } from '@/data/profile';
import { socialLinks } from '@/data/social';
import { SectionHead } from './Section';

// The contact close: one line, both actions, every profile. Compact drops the
// section heading and the availability line, so the line itself is the heading.
export default function ContactClose({ index, compact }: { index?: string; compact?: boolean }) {
  const Line = compact ? 'h2' : 'p';
  return (
    <div className={`close${compact ? ' close--compact' : ''}`} id="contact">
      {!compact && (
        <SectionHead index={index} label="// contact" headingId="contact-heading" drawing="letter" />
      )}
      <div className="close-grid">
        <Line className="close-title">{ctaLine}</Line>

        <div className="close-side">
          {!compact && (
            <p className="body-text">
              Open to full-time roles and contract work: on-site or hybrid in{' '}
              {profile.location.city}, remote for a scoped build.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/hire" prefetch={false} className="action-primary">
              Work with me <span aria-hidden>→</span>
            </Link>
            <EmailOff>
              <a href={`mailto:${profile.email}`} className="action-ghost">
                Email me <span aria-hidden>→</span>
              </a>
            </EmailOff>
          </div>
        </div>

        <ul className="link-row" aria-label="Profiles and contact">
          {socialLinks.map(({ name, icon: Icon, url }) => {
            // A mailto link opens the mail app, not a tab.
            const external = url.startsWith('http');
            return (
              <li key={name}>
                <EmailOff>
                  <a
                    href={url}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="social-link"
                  >
                    <Icon className="size-3.5" aria-hidden />
                    {name}
                    {external && <NewTabHint />}
                  </a>
                </EmailOff>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
