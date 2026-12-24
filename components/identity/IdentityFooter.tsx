import Link from 'next/link';
import type { ReactNode } from 'react';

import { profile } from '@/data/profile';
import BackToTop from './BackToTop';
import ContactClose from './ContactLinks';

// The foot of every page: the close and the site links in one footer. The
// default close is the compact contact line; home and hire pass their own full
// one, and `close={null}` leaves only the site links.
export default function IdentityFooter({
  close,
  hm,
}: {
  close?: ReactNode;
  // Screens the closing takes on a phone (see Section).
  hm?: 2;
}) {
  const compact = !close;
  return (
    <footer className={`closing site-footer${compact ? ' closing--compact' : ''}${hm === 2 ? ' screens-m2' : ''}`}>
      <div className="wrap">
        {close !== null && (
          <div className="closing-close">{close ?? <ContactClose compact />}</div>
        )}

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
            </div>
          </div>

          <div className="footer-legal">
            <span>© 2026 {profile.name}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
