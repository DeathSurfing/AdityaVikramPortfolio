import Link from "next/link"

import Drawing from "@/components/identity/Drawing"
import IdentityFooter from "@/components/identity/IdentityFooter"
import PageHero from "@/components/identity/PageHero"

export default function NotFound() {
  return (
    <>
      <main id="main" tabIndex={-1} className="page-main illustrated-page">
        <PageHero
          crumbs={[{ label: "home", href: "/" }, { label: "not found" }]}
          title="Page not found"
          lead="The page you're looking for doesn't exist or has been moved."
          asideAspectRatio="4 / 3"
          aside={<Drawing name="not-found" />}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/" className="action-primary">
              <span aria-hidden>←</span> Home
            </Link>
            <Link href="/projects" className="action-ghost">
              Projects <span aria-hidden>→</span>
            </Link>
            <Link href="/blog" className="action-ghost">
              Blog <span aria-hidden>→</span>
            </Link>
          </div>
        </PageHero>
      </main>
      <IdentityFooter close={null} />
    </>
  )
}
