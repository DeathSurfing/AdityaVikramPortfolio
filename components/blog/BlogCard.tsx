import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import type { BlogPost } from "@/lib/blog"
import { formatSafeDate } from "@/lib/format"

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function coverInitials(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase()
  }
  return title.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "BG"
}

export function BlogCard({ post, featured = false }: { post: BlogPost; featured?: boolean }) {
  const Heading = featured ? "h2" : "h3"
  const teaser = post.teaser || post.description
  const formattedDate = formatSafeDate(post.date, dateFormat)
  const fallbackLabel = post.tags[0] || "Engineering note"

  return (
    <Link className="blog-story" data-featured={featured || undefined} href={`/blog/${post.slug}`}>
      {post.coverImage ? (
        <div className="cover-art">
          <Image
            src={post.coverImage}
            alt=""
            width={post.coverWidth ?? 1200}
            height={post.coverHeight ?? 630}
            sizes={featured ? "(min-width: 900px) 54vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
            preload={featured}
          />
        </div>
      ) : (
        <div className="cover-art blog-cover-fallback" aria-hidden="true">
          <span className="blog-cover-fallback-mark">{coverInitials(post.title)}</span>
          <span className="blog-cover-fallback-label">{fallbackLabel}</span>
        </div>
      )}
      <div className="blog-story-copy">
        <div className="blog-byline">
          {featured && <span className="post-lead-tag">Latest</span>}
          {formattedDate && (
            <>
              <time dateTime={post.date}>{formattedDate}</time>
              <span aria-hidden>·</span>
            </>
          )}
          <span>{post.readingTime}</span>
        </div>
        <Heading className="blog-story-title">{post.title}</Heading>
        {teaser && <p>{teaser}</p>}
        {featured ? (
          <span className="card-cta" aria-hidden="true">
            <span>Read the post</span>
            <span className="arrow">→</span>
          </span>
        ) : (
          <span className="blog-story-cue" aria-hidden="true">
            <span>Read post</span>
            <span className="arrow">→</span>
          </span>
        )}
      </div>
    </Link>
  )
}

export function BlogGrid({ posts, trailing }: { posts: BlogPost[]; trailing?: ReactNode }) {
  return (
    <ul className="blog-grid">
      {posts.map((post) => (
        <li key={post.slug}>
          <BlogCard post={post} />
        </li>
      ))}
      {trailing}
    </ul>
  )
}
