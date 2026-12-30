import Link from 'next/link';

import Drawing from '@/components/identity/Drawing';
import IdentityFooter from '@/components/identity/IdentityFooter';
import PageHero from '@/components/identity/PageHero';

export default function ProjectNotFound() {
  return (
    <>
      <main id="main" tabIndex={-1} className="page-main illustrated-page">
        <PageHero
          crumbs={[
            { label: 'home', href: '/' },
            { label: 'projects', href: '/projects' },
            { label: 'not found' },
          ]}
          title="Project not found"
          lead="This project may have moved or is no longer in the portfolio."
          asideAspectRatio="4 / 3"
          aside={<Drawing name="not-found" />}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/projects" className="action-primary">
              <span aria-hidden>←</span> All projects
            </Link>
          </div>
        </PageHero>
      </main>
      <IdentityFooter close={null} />
    </>
  );
}
