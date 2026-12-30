import Image from "next/image"
import Link from "next/link"

import Drawing from "@/components/identity/Drawing"
import IdentityFooter from "@/components/identity/IdentityFooter"
import PageHero from "@/components/identity/PageHero"
import ProfileBio from "@/components/identity/ProfileBio"
import { Section } from "@/components/identity/Section"
import WritingList from "@/components/identity/WritingList"
import { experiences, stackSummary } from "@/data/identity"
import { profile } from "@/data/profile"
import { getAllPosts } from "@/lib/blog"
import { formatCount, pluralUnit } from "@/lib/format"
import { profilePageJsonLd } from "@/lib/schema"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "About",
  description: profile.shortBio,
  path: "/about",
  type: "profile",
  image: { url: profile.image, width: 256, height: 256, alt: profile.name },
  twitterCard: "summary",
})

export default function AboutPage() {
  const posts = getAllPosts()
  const jsonLd = profilePageJsonLd(posts.slice(0, 3))

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main id="main" tabIndex={-1} className="page-main">
        <PageHero
          crumbs={[{ label: "home", href: "/" }, { label: "about" }]}
          title={profile.name}
          lead={profile.shortBio}
          facts={[
            { value: "2024–28", label: "Computer Science (AI & ML), Woxsen University" },
            { value: "CDPO", label: "certified data protection officer, DPO Club, July 2026" },
            {
              value: formatCount(experiences.length),
              label: pluralUnit(experiences.length, {
                one: "role since January 2025",
                many: "roles since January 2025",
              }),
            },
            {
              value: formatCount(posts.length),
              label: pluralUnit(posts.length, {
                one: "post on the blog",
                many: "posts on the blog",
              }),
            },
          ]}
        />

        <section id="biography" aria-label="Biography" className="about-bio-section">
          <div className="wrap about-bio-grid">
            <div className="about-bio-copy">
              <ProfileBio />
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/experience" className="link-chip">
                  <span>Full experience</span>
                  <span className="arrow" aria-hidden>→</span>
                </Link>
                <Link href="/projects" className="link-chip">
                  <span>Explore projects</span>
                  <span className="arrow" aria-hidden>→</span>
                </Link>
              </div>
            </div>

            <figure className="about-bio-figure">
              <div className="about-bio-media" data-visual>
                <Image
                  src={profile.aboutPhoto}
                  alt={`${profile.name} holding the Runner Up trophy and cheque at the Tensor v2.0 Hackathon`}
                  width={905}
                  height={864}
                  priority
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="about-bio-img"
                />
              </div>
              <figcaption className="about-bio-caption">
                <span>Runner-up, Tensor v2.0 Hackathon · Feb 2026</span>
                <Link href="/projects/essetai" className="proof-link">
                  <span className="proof-link-label">See EssetAI</span>{'\u00a0'}<span className="arrow" aria-hidden>→</span>
                </Link>
              </figcaption>
            </figure>
          </div>
        </section>

        <Section id="work" label="// what I work on">
          <div className="work-grid">
            <div className="work-copy">
              <p className="lead hero-lead">{stackSummary}</p>
              <Link href="/#stack" className="link-chip">
                <span>Tools and projects</span>
                <span className="arrow" aria-hidden>→</span>
              </Link>
            </div>
            <Drawing name="about-work" />
          </div>
        </Section>

        <Section
          id="writing"
          hm={2}
          label="// selected writing"
          action={
            <Link href="/blog" className="link-chip">
              <span>All posts</span>
              <span className="arrow" aria-hidden>→</span>
            </Link>
          }
        >
          <WritingList posts={posts} />
        </Section>
      </main>
      <IdentityFooter />
    </>
  )
}
