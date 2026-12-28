import Link from "next/link"

import { getAllPosts } from "@/lib/blog"
import { blogIndexJsonLd } from "@/lib/schema"
import { blogDescription } from "@/data/site"
import { profile } from "@/data/profile"
import { pageMetadata } from "@/lib/seo"
import { BlogCard, BlogGrid } from "@/components/blog/BlogCard"
import { NewTabHint } from "@/components/NewTabHint"
import Drawing from "@/components/identity/Drawing"
import IdentityFooter from "@/components/identity/IdentityFooter"

export const metadata = pageMetadata({
  title: "Engineering Blog | TypeScript, React, Next.js & Systems",
  description: blogDescription,
  path: "/blog",
  bareTitle: true,
})

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>
}) {
  const { tag } = await searchParams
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
  if (tag && !topTags.includes(tag)) topTags.unshift(tag)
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
              <span className="post-time" role="status">{posts.length} {posts.length === 1 ? "post" : "posts"}
                {tag && <span className="sr-only"> on {tag}</span>}
              </span>
            </div>
            <nav className="filter-row" aria-label="Filter posts by topic">
              <Link href="/blog" className="filter-link" aria-current={!tag ? "true" : undefined}>
                all
              </Link>
              {topTags.map(topic)}
              {moreTags.length > 0 && (
                <details className="tag-more" key={tag || "all"}>
                  <summary>more tags</summary>
                  <div className="tag-more-list">{moreTags.map(topic)}</div>
                </details>
              )}
            </nav>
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
          ) : (
            <p className="empty-state">No posts here yet. <Link href="/blog">Browse all posts</Link></p>
          )}
        </div>
      </main>
      <IdentityFooter />
    </>
  )
}
