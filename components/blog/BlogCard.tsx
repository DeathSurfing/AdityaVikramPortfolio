import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import type { BlogPost } from "@/lib/blog"

const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  year: "numeric",
})

export function BlogCard({ post, featured = false }: { post: BlogPost; featured?: boolean }) {
  const Heading = featured ? "h2" : "h3"
  const teaser = post.teaser || post.description

  return (
    <Link className="blog-story" data-featured={featured || undefined} href={`/blog/${post.slug}`}>
      {post.coverImage && (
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
      )}
      <div className="blog-story-copy">
        <div className="blog-byline">
          {featured && <span className="post-lead-tag">Latest</span>}{" "}
          <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
          <span aria-hidden>·</span>
          {post.readingTime}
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
