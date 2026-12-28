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

export function getAllPosts(): BlogPost[] {
  if (!fs.existsSync(blogDir)) return []

  const files = fs.readdirSync(blogDir).filter((f) => f.endsWith(".mdx"))

  return files
    .map((file) => {
      const slug = file.replace(/\.mdx$/, "")
      const source = fs.readFileSync(path.join(blogDir, file), "utf8")
      const { data, content } = matter(source)
      // Diagram descriptions are for screen readers; they do not add reading time.
      const stats = readingTime(content.replace(/^\s*acc(Title|Descr):.*$/gm, ""))

      return {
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
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function getPostBySlug(slug: string): BlogPost | null {
  const posts = getAllPosts()
  return posts.find((p) => p.slug === slug) || null
}

// Raw MDX body without frontmatter, for markdown content negotiation.
export function getPostBody(slug: string): string | null {
  const file = path.join(blogDir, `${slug}.mdx`)
  if (!fs.existsSync(file)) return null
  return matter(fs.readFileSync(file, "utf8")).content.trim()
}

export function getAllTags(): string[] {
  const posts = getAllPosts()
  const tags = new Set<string>()
  posts.forEach((post) => post.tags.forEach((tag) => tags.add(tag)))
  return Array.from(tags).sort()
}

// Related posts, ranked by shared tags. Tie-broken by recency so the list is
// deterministic rather than filesystem-order dependent.
//
// pruned: no manual "related" field in frontmatter. Tags already encode the
// relationships, and every post carries them, so this needs no per-post work.
export function getRelatedPosts(slug: string, limit = 3): BlogPost[] {
  const current = getPostBySlug(slug)
  if (!current) return []

  const tags = new Set(current.tags)

  return getAllPosts()
    .filter((post) => post.slug !== slug)
    .map((post) => ({
      post,
      shared: post.tags.filter((tag) => tags.has(tag)).length,
    }))
    .filter((entry) => entry.shared > 0)
    .sort(
      (a, b) =>
        b.shared - a.shared ||
        new Date(b.post.date).getTime() - new Date(a.post.date).getTime(),
    )
    .slice(0, limit)
    .map((entry) => entry.post)
}
