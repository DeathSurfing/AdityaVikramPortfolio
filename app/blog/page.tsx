import Link from "next/link"

import { getAllPosts } from "@/lib/blog"
import { pluralize } from "@/lib/format"
import { blogIndexJsonLd } from "@/lib/schema"
import { blogDescription } from "@/data/site"
import { profile } from "@/data/profile"
import { pageMetadata } from "@/lib/seo"
import { BlogCard, BlogGrid } from "@/components/blog/BlogCard"
import { NewTabHint } from "@/components/NewTabHint"
import { StatePanel } from "@/components/ui/StatePanel"
import Drawing from "@/components/identity/Drawing"
import IdentityFooter from "@/components/identity/IdentityFooter"

export const metadata = pageMetadata({
  title: "Engineering Blog | TypeScript, React, Next.js & Systems",
  description: blogDescription,
  path: "/blog",
  bareTitle: true,
})

function normalizeTagParam(raw: string | string[] | undefined): string | undefined {
  if (Array.isArray(raw)) {
    const first = raw.find((value) => typeof value === "string" && value.trim().length > 0)
    return first ? first.trim() : undefined
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim()
    return trimmed.length > 0 ? trimmed : undefined
  }
  return undefined
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string | string[] }>
}) {
  const { tag: rawTag } = await searchParams
  const tag = normalizeTagParam(rawTag)
  const allPosts = getAllPosts()
  const posts = tag ? allPosts.filter((p) => p.tags.includes(tag)) : allPosts
  const [featured, ...rest] = posts

  const tagCounts = new Map<string, number>()
  allPosts.forEach((post) => {
    post.tags.forEach((postTag) => {
      tagCounts.set(postTag, (tagCounts.get(postTag) ?? 0) + 1)
    })
  })
  const rankedTags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name)
  const topTags = rankedTags.slice(0, 6)
  if (tag && tagCounts.has(tag) && !topTags.includes(tag)) topTags.unshift(tag)
  const moreTags = rankedTags.filter((name) => !topTags.includes(name))

  const topic = (name: string) => (
    <Link
      key={name}
      href={`/blog?tag=${encodeURIComponent(name)}`}
      className="filter-link"
      aria-current={tag === name ? "true" : undefined}
    >
      {name.toLowerCase()}
    </Link>
  )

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
        <div className="wrap blog-archive">
          <header className="blog-masthead">
            <div className="blog-name">
              <h1 className="page-title">Blog<span className="sr-only"> by {profile.name}</span></h1>
              {/* Tag links swap the list without a new page title, so the count is
                  what tells a screen reader the filter worked. */}
              <span className="post-time" role="status">
                {pluralize(posts.length, { zero: "No posts", one: "{n} post", many: "{n} posts" })}
                {tag && <span className="sr-only"> on {tag}</span>}
              </span>
            </div>
            {allPosts.length > 0 && (
              <nav className="filter-row" aria-label="Filter posts by topic">
                <Link href="/blog" className="filter-link" aria-current={!tag ? "true" : undefined}>
                  all
                </Link>
                {topTags.map(topic)}
                {moreTags.length > 0 && (
                  <details className="tag-more" key={tag || "all"}>
                    <summary>
                      {pluralize(moreTags.length, { one: "{n} more tag", many: "{n} more tags" })}
                    </summary>
                    <div className="tag-more-list">{moreTags.map(topic)}</div>
                  </details>
                )}
              </nav>
            )}
          </header>

          {featured ? (
            <section id="posts" aria-label={tag ? `Posts on ${tag}` : "All posts"}>
              <BlogCard post={featured} featured />
              {rest.length > 0 && (
                <>
                  <h2 className="sr-only">More posts</h2>
                  <BlogGrid
                    posts={rest}
                    trailing={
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
                </>
              )}
            </section>
          ) : tag && allPosts.length > 0 ? (
            <StatePanel
              tone="empty"
              eyebrow="No matches"
              title={`No posts for "${tag}"`}
              description="Nothing is tagged with that topic yet. Clear the filter to browse every published post."
              actions={
                <Link href="/blog" className="action-primary">
                  Clear topic filter
                </Link>
              }
            />
          ) : (
            <StatePanel
              tone="empty"
              eyebrow="Archive"
              title="No posts published yet"
              description="Engineering notes on systems, AI, and web infrastructure will appear here once published."
              actions={
                <Link href="/projects" className="action-primary">
                  Explore projects <span aria-hidden>→</span>
                </Link>
              }
            />
          )}
        </div>
      </main>
      <IdentityFooter />
    </>
  )
}
