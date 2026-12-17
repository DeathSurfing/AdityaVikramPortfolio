// One constructor for the search and social tags of a page. Every route calls
// pageMetadata instead of assembling its own Metadata object, so og:site_name,
// og:image, og:url, the canonical URL, and the title/description budgets cannot
// drift page by page. scripts/check-seo.mjs enforces the budgets over the built
// HTML, which is what the crawler reads.

import type { Metadata } from "next"

import { profile } from "@/data/profile"

// Search results clip titles near 60 characters and descriptions near 160. The
// brand suffix counts against the title budget.
export const TITLE_MAX = 60
export const DESCRIPTION_MAX = 160

const titleSuffix = ` | ${profile.name}`

export interface SocialImage {
  url: string
  width?: number
  height?: number
  alt?: string
}

const defaultImage: SocialImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: profile.headline,
}

// Clip on a word boundary so the tag never ends mid-word, and drop trailing
// punctuation before the ellipsis so it never reads as a double stop.
function clip(text: string, max: number): string {
  if (text.length <= max) return text

  const room = max - 1
  const head = text.slice(0, room)
  const boundary = head.lastIndexOf(" ")
  const cut = boundary > room * 0.6 ? head.slice(0, boundary) : head

  return `${cut.replace(/[\s,;:.!?-]+$/, "")}…`
}

export interface PageSeo {
  title: string
  description: string
  /** Root-relative path. Used for the canonical link and og:url. */
  path: string
  type?: "website" | "article" | "profile"
  image?: SocialImage
  publishedTime?: string
  modifiedTime?: string
  authors?: string[]
  /**
   * Blog titles are already a full sentence and the suffix alone takes them
   * past 60 characters, so they ship without it.
   */
  bareTitle?: boolean
  /** Content-negotiation alternates. Defaults to the markdown representation. */
  alternates?: Record<string, string>
  /** A square profile image pairs with the compact card, not the wide one. */
  twitterCard?: "summary" | "summary_large_image"
}

/**
 * The markdown representation at its own address. Content negotiation cannot be
 * relied on through a cache that keys on the URL, because the HTML response
 * carries no `Vary: Accept` that Next lets the app set.
 */
export function markdownAlternate(path: string): string {
  return path === "/" ? "/index.md" : `${path}.md`
}

export function pageMetadata(seo: PageSeo): Metadata {
  const title = seo.bareTitle
    ? clip(seo.title, TITLE_MAX)
    : `${clip(seo.title, TITLE_MAX - titleSuffix.length)}${titleSuffix}`
  const description = clip(seo.description, DESCRIPTION_MAX)
  const image = seo.image ?? defaultImage

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: seo.path,
      types: seo.alternates ?? { "text/markdown": markdownAlternate(seo.path) },
    },
    openGraph: {
      title,
      description,
      url: `${profile.url}${seo.path}`,
      siteName: profile.name,
      locale: "en_US",
      type: seo.type ?? "website",
      images: [image],
      ...(seo.publishedTime ? { publishedTime: seo.publishedTime } : {}),
      ...(seo.modifiedTime ? { modifiedTime: seo.modifiedTime } : {}),
      ...(seo.authors ? { authors: seo.authors } : {}),
    },
    twitter: {
      card: seo.twitterCard ?? "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  }
}
