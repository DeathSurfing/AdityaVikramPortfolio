import Link from 'next/link';

import Drawing from '@/components/identity/Drawing';
import IdentityFooter from '@/components/identity/IdentityFooter';
import PageHero from '@/components/identity/PageHero';

export default function BlogPostNotFound() {
  return (
    <>
      <main id="main" tabIndex={-1} className="page-main illustrated-page">
        <PageHero
          crumbs={[
            { label: 'home', href: '/' },
            { label: 'blog', href: '/blog' },
            { label: 'not found' },
          ]}
          title="Post not found"
          lead="This post may have moved or is no longer published."
          asideAspectRatio="4 / 3"
          aside={<Drawing name="not-found" />}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/blog" className="action-primary">
              <span aria-hidden>←</span> All posts
            </Link>
          </div>
        </PageHero>
      </main>
      <IdentityFooter close={null} />
    </>
  );
}
