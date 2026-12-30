import fs from "fs"
import path from "path"
import matter from "gray-matter"
import readingTime from "reading-time"

import { formatReadingTime, parseSafeDate } from "@/lib/format"

const blogDir = path.join(process.cwd(), "content/blog")

// Static pages share one stable lastmod. Deriving it from the newest post date
// (instead of new Date()) keeps the sitemap from claiming every page changed on
// each build, which Google ignores as an unreliable freshness signal.
export function getLatestPostDate(): Date {
  const stamps = getAllPosts()
    .map((post) => parseSafeDate(post.updated || post.date)?.getTime())
    .filter((t): t is number => typeof t === "number" && !Number.isNaN(t))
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

function normalizeDateValue(value: unknown): string {
  if (typeof value === "string") return value.trim()
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10)
  }
  return ""
}

function isErrnoWithCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as NodeJS.ErrnoException).code === code
  )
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
  let entries: string[]
  try {
    entries = fs.readdirSync(blogDir)
  } catch (error) {
    if (isErrnoWithCode(error, "ENOENT")) return []
    throw error
  }

  const files = entries.filter((f) => f.endsWith(".mdx"))

  return files
    .map((file) => {
      const slug = file.replace(/\.mdx$/, "")
      const source = fs.readFileSync(path.join(blogDir, file), "utf8")
      const { data, content } = matter(source)
      // Diagram descriptions are for screen readers; they do not add reading time.
      const stats = readingTime(content.replace(/^\s*acc(Title|Descr):.*$/gm, ""))
      const date = normalizeDateValue(data.date)
      const updated = normalizeDateValue(data.updated) || undefined
      const tags = Array.isArray(data.tags)
        ? data.tags
            .filter((tag): tag is string => typeof tag === "string")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : []

      return {
        slug,
        title: (typeof data.title === "string" && data.title.trim()) || slug,
        seoTitle: typeof data.seoTitle === "string" && data.seoTitle.trim() ? data.seoTitle.trim() : undefined,
        description: typeof data.description === "string" ? data.description : "",
        teaser: typeof data.teaser === "string" ? data.teaser : undefined,
        date,
        updated,
        tags,
        about: parseAbout(data.about),
        coverImage: typeof data.coverImage === "string" && data.coverImage.trim() ? data.coverImage.trim() : undefined,
        coverWidth: typeof data.coverWidth === "number" ? data.coverWidth : undefined,
        coverHeight: typeof data.coverHeight === "number" ? data.coverHeight : undefined,
        author: (typeof data.author === "string" && data.author.trim()) || "Aditya Vikram Mahendru",
        readingTime: formatReadingTime(stats.minutes),
        wordCount: stats.words,
      }
    })
    .sort((a, b) => (parseSafeDate(b.date)?.getTime() ?? 0) - (parseSafeDate(a.date)?.getTime() ?? 0))
}

export function getPostBySlug(slug: string): BlogPost | null {
  const posts = getAllPosts()
  return posts.find((p) => p.slug === slug) || null
}

// Raw MDX body without frontmatter, for markdown content negotiation.
export function getPostBody(slug: string): string | null {
  const file = path.join(blogDir, `${slug}.mdx`)
  try {
    return matter(fs.readFileSync(file, "utf8")).content.trim()
  } catch (error) {
    if (isErrnoWithCode(error, "ENOENT")) return null
    throw error
  }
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
        (parseSafeDate(b.post.date)?.getTime() ?? 0) -
          (parseSafeDate(a.post.date)?.getTime() ?? 0),
    )
    .slice(0, limit)
    .map((entry) => entry.post)
}
