import { notFound } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import { compileMDX } from "next-mdx-remote/rsc"
import remarkGfm from "remark-gfm"
import rehypeHighlight from "rehype-highlight"
import fs from "fs"
import path from "path"
import matter from "gray-matter"

import { mdxComponents } from "@/components/blog/MDXComponents"
import AuthorCard from "@/components/blog/AuthorCard"
import IdentityFooter from "@/components/identity/IdentityFooter"
import { BlogGrid } from "@/components/blog/BlogCard"
import PageHero from "@/components/identity/PageHero"
import { getPostBySlug, getRelatedPosts } from "@/lib/blog"
import { formatSafeDate } from "@/lib/format"
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/schema"
import { pageMetadata } from "@/lib/seo"
import { plainHeading, slugifyHeading } from "@/lib/slug"
import { profile } from "@/data/profile"
import { siteConfig } from "@/data/site"

interface PageProps {
  params: Promise<{ slug: string }>
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
})

export async function generateStaticParams() {
  const blogDir = path.join(process.cwd(), "content/blog")
  if (!fs.existsSync(blogDir)) return []

  const files = fs.readdirSync(blogDir).filter((f) => f.endsWith(".mdx"))
  return files.map((file) => ({
    slug: file.replace(/\.mdx$/, ""),
  }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) return {}

  return pageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.description,
    path: `/blog/${slug}`,
    type: "article",
    bareTitle: true,
    publishedTime: post.date,
    modifiedTime: post.updated || post.date,
    authors: [post.author],
    image: post.coverImage
      ? {
          url: post.coverImage,
          width: post.coverWidth ?? 1200,
          height: post.coverHeight ?? 630,
          alt: post.title,
        }
      : undefined,
  })
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const filePath = path.join(process.cwd(), "content/blog", `${slug}.mdx`)

  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  const source = fs.readFileSync(filePath, "utf8")
  const { content } = matter(source)
  const related = getRelatedPosts(slug)
  const formattedDate = formatSafeDate(post.date, dateFormat)
  const formattedUpdated =
    post.updated && post.updated !== post.date
      ? formatSafeDate(post.updated, dateFormat)
      : null

  const { content: mdxContent } = await compileMDX({
    source: content,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeHighlight],
      },
    },
    components: mdxComponents,
  })

  const readingTimeText = post.readingTime
  const toc: { text: string; id: string }[] = []
  let inFence = false
  for (const line of content.split(/\r?\n/)) {
    if (line.trim().startsWith("```")) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    const heading = line.match(/^##\s+(.+)$/)
    if (heading) {
      toc.push({
        text: plainHeading(heading[1]),
        id: slugifyHeading(heading[1]),
      })
    }
  }
  const article = articleJsonLd(post, slug)
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", url: siteConfig.url },
    { name: "Blog", url: `${siteConfig.url}/blog` },
    { name: post.title, url: `${siteConfig.url}/blog/${slug}` },
  ])

  return (
    <>
      <main id="main" tabIndex={-1} className="page-main illustrated-page">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(article).replace(/</g, "\\u003c"),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbs).replace(/</g, "\\u003c"),
          }}
        />

        <PageHero
          crumbs={[
            { label: "home", href: "/" },
            { label: "blog", href: "/blog" },
          ]}
          title={post.title}
          titleId="article-title"
          titleClassName="article-title"
          lead={post.description || undefined}
          asideAspectRatio={`${post.coverWidth ?? 1200} / ${post.coverHeight ?? 630}`}
          aside={
            post.coverImage ? (
              <div className="cover-art">
                <Image
                  src={post.coverImage}
                  alt=""
                  width={post.coverWidth ?? 1200}
                  height={post.coverHeight ?? 630}
                  preload
                  sizes="(min-width: 1024px) 42vw, 100vw"
                />
              </div>
            ) : undefined
          }
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-label text-muted-foreground">
            <Link href="/about" className="transition-colors hover:text-foreground">
              {post.author || profile.name}
            </Link>
            {formattedDate && (
              <>
                <span aria-hidden>·</span>
                <time dateTime={post.date}>{formattedDate}</time>
              </>
            )}
            {formattedUpdated && post.updated && (
              <>
                <span aria-hidden>·</span>
                <span>
                  updated{" "}
                  <time dateTime={post.updated}>{formattedUpdated}</time>
                </span>
              </>
            )}
            <span aria-hidden>·</span>
            <span>{readingTimeText}</span>
          </div>
        </PageHero>

        {/* The article reads as one long section: a reading page is not cut
            into screens. */}
        <section className="article-section" data-screen="free">
          <div className="reading-progress" aria-hidden />
          <div className="wrap">
            <article aria-labelledby="article-title">
              <div className={toc.length > 0 ? "article-layout" : ""}>
                {toc.length > 0 && (
                  <nav className="article-rail" aria-label="On this page">
                    <p className="eyebrow">On this page</p>
                    <ol className="toc-list">
                      {toc.map((item) => (
                        <li key={item.id}>
                          <a href={`#${item.id}`}>{item.text}</a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}

                <div className="article-body">
                  <div data-mdx-content>{mdxContent}</div>
                  <AuthorCard />
                </div>
              </div>

              {related.length > 0 && (
                <section aria-labelledby="related-heading" className="mt-16 border-t border-line pt-8">
                  <h2 id="related-heading" className="section-label mb-6">Related posts</h2>
                  <BlogGrid posts={related} />
                </section>
              )}

              <footer className="mt-16 border-t border-line pt-8">
                <Link href="/blog" className="action-ghost">
                  <span className="arrow" aria-hidden>←</span> All posts
                </Link>
              </footer>
            </article>
          </div>
        </section>
      </main>
      <IdentityFooter />
    </>
  )
}
