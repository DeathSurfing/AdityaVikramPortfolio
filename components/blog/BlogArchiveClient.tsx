"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState, type ReactNode } from "react"

import { BlogCard, BlogGrid } from "@/components/blog/BlogCard"
import type { BlogPost } from "@/lib/blog"

// Only the URL reader suspends during prerendering. The complete archive
// remains in the HTML, including when JavaScript is disabled.
function TagFromUrl({ onChange }: { onChange: (tag: string | null) => void }) {
  const tag = useSearchParams().get("tag")
  useEffect(() => {
    onChange(tag)
  }, [tag, onChange])
  return null
}

export default function BlogArchiveClient({
  allPosts,
  rankedTags,
  author,
  colophon,
}: {
  allPosts: BlogPost[]
  rankedTags: string[]
  author: string
  colophon: ReactNode
}) {
  const [tag, setTag] = useState<string | null>(null)
  const posts = tag ? allPosts.filter((p) => p.tags.includes(tag)) : allPosts
  const [featured, ...rest] = posts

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

  return (
    <div className="wrap blog-archive">
      <Suspense fallback={null}>
        <TagFromUrl onChange={setTag} />
      </Suspense>
      <header className="blog-masthead">
        <div className="blog-name">
          <h1 className="page-title">Blog<span className="sr-only"> by {author}</span></h1>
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
              <BlogGrid posts={rest} trailing={colophon} />
            </>
          )}
        </section>
      ) : (
        <p className="empty-state">No posts here yet. <Link href="/blog">Browse all posts</Link></p>
      )}
    </div>
  )
}
