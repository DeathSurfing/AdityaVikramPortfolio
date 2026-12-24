import Image from "next/image"
import Link from "next/link"

import IdentityFooter from "@/components/identity/IdentityFooter"
import PageHero from "@/components/identity/PageHero"
import ProfileBio from "@/components/identity/ProfileBio"
import { Section } from "@/components/identity/Section"
import WritingList from "@/components/identity/WritingList"
import { experiences, stackSummary } from "@/data/identity"
import { profile } from "@/data/profile"
import { getAllPosts } from "@/lib/blog"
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
            { value: String(experiences.length), label: "roles since January 2025" },
            { value: String(posts.length), label: "posts on the blog" },
          ]}
        />

        <section id="biography" aria-label="Biography" className="about-bio-section">
          <div className="wrap about-bio-grid">
            <div className="about-bio-copy">
              <ProfileBio />
              <Link href="/experience" className="action-link">
                Full experience <span className="arrow" aria-hidden>→</span>
              </Link>
            </div>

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
          </div>
        </section>

        <Section
          id="work"
          label="// what I work on"
          action={
            <Link href="/#stack" className="action-link">
              Tools and projects <span className="arrow" aria-hidden>→</span>
            </Link>
          }
        >
          <div className="work-grid">
            <p className="lead hero-lead">{stackSummary}</p>
            <div className="cover-art">
              <Image
                src="/pages/covers/about-work.jpg"
                alt=""
                width={1200}
                height={630}
                sizes="(min-width: 640px) 38vw, 100vw"
              />
            </div>
          </div>
        </Section>

        <Section
          id="writing"
          hm={2}
          label="// selected writing"
          action={
            <Link href="/blog" className="action-link">
              All posts <span className="arrow" aria-hidden>→</span>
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
