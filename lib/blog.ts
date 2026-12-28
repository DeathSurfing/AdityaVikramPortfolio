import fs from "fs"
import path from "path"
import matter from "gray-matter"
import readingTime from "reading-time"

const blogDir = path.join(process.cwd(), "content/blog")

// Static pages share one stable lastmod. Deriving it from the newest post date
// (instead of new Date()) keeps the sitemap from claiming every page changed on
// each build, which Google ignores as an unreliable freshness signal.
export function getLatestPostDate(): Date {
  const stamps = getAllPosts()
    .map((post) => Date.parse(post.updated || post.date))
    .filter((t) => !Number.isNaN(t))
  return new Date(stamps.length > 0 ? Math.max(...stamps) : Date.UTC(2026, 0, 1))
}

export interface BlogPostEntity {
  name: string
  sameAs?: string[]
}

export interface BlogPost {
  slug: string
  title: string
  /** Search-result title, for posts whose editorial title exceeds 60 chars. */
  seoTitle?: string
  description: string
  teaser?: string
  date: string
  updated?: string
  tags: string[]
  about?: BlogPostEntity[]
  coverImage?: string
  coverWidth?: number
  coverHeight?: number
  author: string
  readingTime: string
  wordCount: number
}

function formatReadingTime(minutes: number): string {
  return `${Math.ceil(minutes)} min read`
}

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      parsed.hostname.length > 0
    )
  } catch {
    return false
  }
}

function parseAbout(raw: unknown): BlogPostEntity[] | undefined {
  if (!Array.isArray(raw)) return undefined

  const entities: BlogPostEntity[] = []
  for (const item of raw) {
    if (typeof item === "string") {
      const name = item.trim()
      if (name) entities.push({ name })
      continue
    }
    if (!item || typeof item !== "object") continue

    const record = item as Record<string, unknown>
    const name = typeof record.name === "string" ? record.name.trim() : ""
    if (!name) continue

    const sameAs = Array.isArray(record.sameAs)
      ? record.sameAs
          .filter((url): url is string => typeof url === "string")
          .map((url) => url.trim())
          .filter(isHttpUrl)
      : undefined

    entities.push(sameAs && sameAs.length > 0 ? { name, sameAs } : { name })
  }

  return entities.length > 0 ? entities : undefined
}

// Deploys replace the whole corpus. Keep a lazy snapshot per production worker,
// but always pick up edits, additions and deletions during development.
const cache = process.env.NODE_ENV === "production"
  ? {
      posts: new Map<string, BlogPost>(),
      bodies: new Map<string, string>(),
      related: new Map<string, BlogPost[]>(),
    }
  : null
let slugs: Set<string> | undefined
let allPosts: BlogPost[] | undefined
let allTags: string[] | undefined

function postSlugs(): Set<string> {
  if (slugs) return slugs
  const files = fs.existsSync(blogDir) ? fs.readdirSync(blogDir) : []
  const names = new Set(files.filter((f) => f.endsWith(".mdx")).map((f) => f.slice(0, -4)))
  if (cache) slugs = names
  return names
}

// Only read slugs from the directory listing, never an unchecked URL segment.
function readPost(slug: string): BlogPost {
  const cached = cache?.posts.get(slug)
  if (cached) return cached

  const source = fs.readFileSync(path.join(blogDir, `${slug}.mdx`), "utf8")
  const { data, content } = matter(source)
  // Diagram descriptions are for screen readers; they do not add reading time.
  const stats = readingTime(content.replace(/^\s*acc(Title|Descr):.*$/gm, ""))

  const post: BlogPost = {
    slug,
    title: data.title || slug,
    seoTitle: data.seoTitle || undefined,
    description: data.description || "",
    teaser: data.teaser,
    date: data.date || "",
    updated: data.updated || undefined,
    tags: data.tags || [],
    about: parseAbout(data.about),
    coverImage: data.coverImage || undefined,
    coverWidth: data.coverWidth || undefined,
    coverHeight: data.coverHeight || undefined,
    author: data.author || "Aditya Vikram Mahendru",
    readingTime: formatReadingTime(stats.minutes),
    wordCount: stats.words,
  }
  cache?.posts.set(slug, post)
  cache?.bodies.set(slug, content.trim())
  return post
}

export function getAllPosts(): BlogPost[] {
  if (allPosts) return allPosts
  const posts = Array.from(postSlugs(), readPost)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  if (cache) allPosts = posts
  return posts
}

export function getPostBySlug(slug: string): BlogPost | null {
  return postSlugs().has(slug) ? readPost(slug) : null
}

// Raw MDX body without frontmatter, for markdown content negotiation.
export function getPostBody(slug: string): string | null {
  if (!postSlugs().has(slug)) return null
  if (cache) {
    readPost(slug)
    return cache.bodies.get(slug) ?? null
  }
  const file = path.join(blogDir, `${slug}.mdx`)
  return matter(fs.readFileSync(file, "utf8")).content.trim()
}

export function getAllTags(): string[] {
  if (allTags) return allTags
  const tags = [...new Set(getAllPosts().flatMap((post) => post.tags))].sort()
  if (cache) allTags = tags
  return tags
}

// Related posts, ranked by shared tags. Tie-broken by recency so the list is
// deterministic rather than filesystem-order dependent.
//
// pruned: no manual "related" field in frontmatter. Tags already encode the
// relationships, and every post carries them, so this needs no per-post work.
export function getRelatedPosts(slug: string, limit = 3): BlogPost[] {
  const key = `${limit}:${slug}`
  const cached = cache?.related.get(key)
  if (cached) return cached

  const posts = getAllPosts()
  const current = cache ? cache.posts.get(slug) : posts.find((post) => post.slug === slug)
  if (!current) return []

  const tags = new Set(current.tags)

  const related = posts
    .filter((post) => post.slug !== slug)
    .map((post) => ({
      post,
      shared: post.tags.filter((tag) => tags.has(tag)).length,
    }))
    .filter((entry) => entry.shared > 0)
    // Stable sort retains the index's newest-first order for equal scores.
    .sort((a, b) => b.shared - a.shared)
    .slice(0, limit)
    .map((entry) => entry.post)
  cache?.related.set(key, related)
  return related
}
