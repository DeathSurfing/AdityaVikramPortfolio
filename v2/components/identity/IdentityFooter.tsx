import Link from 'next/link';
import type { ReactNode } from 'react';

import { profile } from '@/data/profile';
import BackToTop from './BackToTop';
import ContactClose from './ContactLinks';

// The closing screen of every page: the close (contact by default, or the
// page's own) and the site links in one footer.
export default function IdentityFooter({
  close,
  hm,
}: {
  close?: ReactNode;
  // Screens the closing takes on a phone (see Section).
  hm?: 2;
}) {
  return (
    <footer className={`closing site-footer${hm === 2 ? ' screens-m2' : ''}`}>
      <div className="wrap">
        <div className="closing-close">{close ?? <ContactClose />}</div>

        <div className="closing-foot">
          <div className="footer-grid">
            <div className="flex flex-col gap-4">
              <p className="footer-mark" aria-hidden>
                Vikk<span>.</span>
              </p>
              <p className="measure-xs font-mono text-label leading-relaxed text-muted-foreground">
                {profile.title}. {profile.location.city}, {profile.location.country}.
              </p>
            </div>

            <div className="flex flex-col gap-5">
              <nav aria-label="Footer" className="footer-meta">
                <Link href="/hire" className="footer-link">
                  hire
                </Link>
                <Link href="/about" className="footer-link">
                  about
                </Link>
                <a href="/api/experience" className="footer-link">
                  experience json
                </a>
                <a href="/api/profile" className="footer-link">
                  profile json
                </a>
                <a href="/sitemap.xml" className="footer-link">
                  sitemap
                </a>
                <BackToTop />
              </nav>
              <p className="font-mono text-label leading-relaxed text-muted-foreground">
                Built with Next.js and Tailwind. Product names and logos are trademarks of
                their owners.
              </p>
            </div>
          </div>

          <div className="footer-legal">
            <span>© 2026 {profile.name}</span>
            <span>Last updated {profile.updated}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
