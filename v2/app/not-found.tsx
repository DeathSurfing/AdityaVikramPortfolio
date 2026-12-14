import Link from "next/link"

import IdentityFooter from "@/components/identity/IdentityFooter"

export default function NotFound() {
  return (
    <>
      <main id="main" className="page-main">
        <div className="shell page-content">
          <div className="flex max-w-2xl flex-col gap-6">
            <h1 className="page-title">Page not found</h1>

            <p className="lead">
              This address has no page. It may have moved; the projects and blog indexes list everything that is live.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <Link href="/" className="action-primary">
                Go to the home page
              </Link>
              <Link href="/projects" className="action-link">
                Projects
              </Link>
              <Link href="/blog" className="action-link">
                Blog
              </Link>
            </div>
          </div>
        </div>
      </main>
      <IdentityFooter />
    </>
  )
}
