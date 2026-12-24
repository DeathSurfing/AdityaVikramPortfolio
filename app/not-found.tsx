import Image from "next/image"
import Link from "next/link"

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
          asideAspectRatio="1200 / 630"
          aside={
            <div className="cover-art">
              <Image
                src="/pages/covers/not-found.jpg"
                alt=""
                width={1200}
                height={630}
                preload
                sizes="(min-width: 1024px) 42vw, 100vw"
              />
            </div>
          }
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
