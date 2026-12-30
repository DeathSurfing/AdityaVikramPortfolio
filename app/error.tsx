'use client';

import Link from 'next/link';
import { useEffect, useTransition } from 'react';

import IdentityFooter from '@/components/identity/IdentityFooter';
import { RetryButton, StatePanel } from '@/components/ui/StatePanel';

export type BoundaryProps = {
  error: Error & { digest?: string };
  reset?: () => void;
  retry?: () => void;
  unstable_retry?: () => void;
};

const sections = {
  site: { title: 'This page couldn’t load', href: '/', link: 'Home' },
  blog: { title: 'The blog couldn’t load', href: '/blog', link: 'All posts' },
  projects: { title: 'Projects couldn’t load', href: '/projects', link: 'All projects' },
};

export default function RouteError({
  error,
  reset,
  retry,
  unstable_retry,
  section = 'site',
}: BoundaryProps & { section?: keyof typeof sections }) {
  const [pending, startTransition] = useTransition();
  const { title, href, link } = sections[section];
  const recover = retry ?? unstable_retry ?? reset ?? (() => window.location.reload());

  useEffect(() => {
    console.error('Route failed to load', error);
  }, [error]);

  return (
    <>
      <main id="main" tabIndex={-1} className="page-main">
        <div className="wrap blog-archive">
          <h1 className="sr-only">{title}</h1>
          <StatePanel
            tone="error"
            title={title}
            description="A problem on our end interrupted this page. Please try again."
            diagnosticId={error.digest}
            actions={
              <>
                <RetryButton onClick={() => startTransition(recover)} pending={pending} />
                <Link href={href} className="action-ghost">
                  <span aria-hidden>←</span> {link}
                </Link>
              </>
            }
          />
        </div>
      </main>
      <IdentityFooter close={null} />
    </>
  );
}
