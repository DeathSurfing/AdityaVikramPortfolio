import { getAllPosts } from "@/lib/blog"
import { blogIndexJsonLd } from "@/lib/schema"
import { blogDescription } from "@/data/site"
import { profile } from "@/data/profile"
import { pageMetadata } from "@/lib/seo"
import BlogArchiveClient from "@/components/blog/BlogArchiveClient"
import { NewTabHint } from "@/components/NewTabHint"
import Drawing from "@/components/identity/Drawing"
import IdentityFooter from "@/components/identity/IdentityFooter"

export const metadata = pageMetadata({
  title: "Engineering Blog | TypeScript, React, Next.js & Systems",
  description: blogDescription,
  path: "/blog",
  bareTitle: true,
})

export default function BlogPage() {
  const allPosts = getAllPosts()
  const tagCounts = new Map<string, number>()
  allPosts.forEach((post) => {
    post.tags.forEach((postTag) => {
      tagCounts.set(postTag, (tagCounts.get(postTag) ?? 0) + 1)
    })
  })
  const rankedTags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name)

  const jsonLd = blogIndexJsonLd(allPosts)

  return (
    <>
      <main id="main" tabIndex={-1} className="page-main">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <BlogArchiveClient
          allPosts={allPosts}
          rankedTags={rankedTags}
          author={profile.name}
          colophon={
            <li className="blog-colophon-item">
              <aside className="blog-colophon-card" aria-label="Subscribe to new posts">
                <Drawing name="blog-colophon" />
                <div className="flex flex-col gap-2">
                  <p className="eyebrow">Archive end</p>
                  <p className="blog-colophon-title">That&apos;s everything so far.</p>
                  <p className="blog-colophon-desc">
                    Follow new engineering notes over RSS or on Substack.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href="/feed.xml" className="link-chip">
                    <span>RSS feed</span>
                    <span className="arrow" aria-hidden>→</span>
                  </a>
                  <a
                    href={profile.accounts.substack}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-chip"
                  >
                    <span>
                      Substack
                      <NewTabHint />
                    </span>
                    <span className="arrow" aria-hidden>↗</span>
                  </a>
                </div>
              </aside>
            </li>
          }
        />
      </main>
      <IdentityFooter />
    </>
  )
}
