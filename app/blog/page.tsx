import Link from "next/link"

import { getAllPosts } from "@/lib/blog"
import { blogDescription } from "@/data/site"
import { profile } from "@/data/profile"
import { pageMetadata } from "@/lib/seo"
import IdentityFooter from "@/components/identity/IdentityFooter"
import PageHero from "@/components/identity/PageHero"
import { Section } from "@/components/identity/Section"

export const metadata = pageMetadata({
  title: "Engineering Blog | Rust, TypeScript and Self-Hosting",
  description: blogDescription,
  path: "/blog",
  bareTitle: true,
})

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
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
  const firstRows = rest.slice(0, 4)
  const laterRows = rest.slice(4)
  const totalMinutes = allPosts.reduce((sum, post) => sum + (parseInt(post.readingTime, 10) || 0), 0)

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

  const filters =
    rankedTags.length > 0 ? (
      <div className="flex flex-col gap-3">
        <div className="filter-row">
          <Link href="/blog" className="filter-link" data-active={!tag ? "true" : undefined}>
            all
          </Link>
          {topTags.map((t) => (
            <Link
              key={t}
              href={`/blog?tag=${encodeURIComponent(t)}`}
              className="filter-link"
              data-active={tag === t ? "true" : undefined}
            >
              {t.toLowerCase()}
            </Link>
          ))}
        </div>

        {moreTags.length > 0 && (
          <details className="tag-more">
            <summary>more tags</summary>
            <div className="tag-more-list">
              {moreTags.map((t) => (
                <Link
                  key={t}
                  href={`/blog?tag=${encodeURIComponent(t)}`}
                  className="filter-link"
                  data-active={tag === t ? "true" : undefined}
                >
                  {t.toLowerCase()}
                </Link>
              ))}
            </div>
          </details>
        )}
      </div>
    ) : null

  const row = (post: (typeof posts)[number]) => (
    <li key={post.slug} className="post-index-item post-index-item--with-time">
      <time className="post-date" dateTime={post.date}>
        {dateFormat.format(new Date(post.date))}
      </time>
      <h3 className="post-title">
        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
      </h3>
      <span className="post-time">{post.readingTime}</span>
    </li>
  )

  const lead = featured ? (
    <article className="card post-lead post-lead--wide">
      <p className="post-lead-meta">
        <span className="post-lead-tag">Latest</span>
        <time dateTime={featured.date}>{dateFormat.format(new Date(featured.date))}</time>
        <span aria-hidden>·</span>
        <span>{featured.readingTime}</span>
      </p>
      <h3 className="post-lead-title">
        <Link href={`/blog/${featured.slug}`}>{featured.title}</Link>
      </h3>
      {featured.description && <p className="post-lead-desc">{featured.description}</p>}
      <Link href={`/blog/${featured.slug}`} className="project-detail-link">
        Read the post <span className="sr-only">{featured.title}</span>
        <span aria-hidden>↗</span>
      </Link>
    </article>
  ) : null

  return (
    <>
      <main id="main" className="page-main">
        <PageHero
          crumbs={[{ label: "home", href: "/" }, { label: "blog" }]}
          title={
            <>
              <span className="sr-only">{"// "}</span>blog
              <span className="sr-only"> by {profile.name}</span>
            </>
          }
          lead={blogDescription}
          facts={[
            { value: String(allPosts.length), label: "posts, newest first" },
            { value: String(rankedTags.length), label: "topics to filter by" },
            { value: `${totalMinutes} min`, label: "of reading in all" },
            {
              value: allPosts[0] ? dateFormat.format(new Date(allPosts[0].date)) : "-",
              label: "latest post",
            },
          ]}
        >
          {filters}
        </PageHero>

        {posts.length === 0 ? (
          <Section id="posts" label="// posts">
            <p className="empty-state">Nothing here yet. Check back soon.</p>
          </Section>
        ) : laterRows.length > 0 ? (
          <Section
            id="posts"
            label={tag ? `// posts on ${tag.toLowerCase()}` : "// all posts"}
            free
            second={<ul className="post-index">{laterRows.map(row)}</ul>}
          >
            {lead}
            {firstRows.length > 0 && <ul className="post-index">{firstRows.map(row)}</ul>}
          </Section>
        ) : (
          <Section
            id="posts"
            label={tag ? `// posts on ${tag.toLowerCase()}` : "// all posts"}
          >
            <div className="flex flex-col gap-6">
              {lead}
              {firstRows.length > 0 && <ul className="post-index">{firstRows.map(row)}</ul>}
            </div>
          </Section>
        )}
      </main>
      <IdentityFooter />
    </>
  )
}
