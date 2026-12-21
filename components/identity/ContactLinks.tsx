import { EmailOff } from '@/components/EmailOff';
import Link from 'next/link';
import { ctaLine } from '@/data/identity';
import { profile } from '@/data/profile';
import { socialLinks } from '@/data/social';
import { SectionHead } from './Section';

// The default close of every page: one line, both actions, every profile.
export default function ContactClose({ index }: { index?: string }) {
  return (
    <div className="close" id="contact">
      <SectionHead index={index} label="// contact" headingId="contact-heading" drawing="letter" />
      <div className="close-grid">
        <p className="close-title">{ctaLine}</p>

        <div className="close-side">
          <p className="body-text">
            Open to full-time roles and contract work: on-site or hybrid in{' '}
            {profile.location.city}, remote for a scoped build.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/hire" className="action-primary">
              Work with me <span aria-hidden>↗</span>
            </Link>
            <EmailOff>
              <a href={`mailto:${profile.email}`} className="action-ghost">
                Email me <span aria-hidden>↗</span>
              </a>
            </EmailOff>
          </div>
        </div>

        <ul className="link-row">
          {socialLinks.map(({ name, icon: Icon, url }) => {
            const external = !url.startsWith('/');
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
