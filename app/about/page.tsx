import Image from "next/image"
import Link from "next/link"

import { EmailOff } from "@/components/EmailOff"
import IdentityFooter from "@/components/identity/IdentityFooter"
import PageHero from "@/components/identity/PageHero"
import ProfileBio from "@/components/identity/ProfileBio"
import { Section, SectionHead } from "@/components/identity/Section"
import StackTable from "@/components/identity/StackTable"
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

const elsewhere = [
  { label: "GitHub", href: profile.accounts.github },
  { label: "LinkedIn", href: profile.accounts.linkedin },
  { label: "Substack", href: profile.accounts.substack },
  { label: "Hugging Face", href: profile.accounts.huggingface },
  { label: "YouTube", href: profile.accounts.youtube },
  { label: "Instagram", href: profile.accounts.instagram },
  { label: "Email", href: `mailto:${profile.email}` },
  { label: "Resume", href: "/resume" },
]

function Elsewhere() {
  return (
    <div className="close" id="elsewhere">
      <SectionHead label="// elsewhere" headingId="elsewhere-heading" />
      <div className="close-grid">
        <ul className="link-grid">
          {elsewhere.map((item) => {
            const external = item.href.startsWith("http")
            return (
              <li key={item.label}>
                {external ? (
                  <a href={item.href} className="link-tile" target="_blank" rel="noopener noreferrer">
                    {item.label}
                    <span aria-hidden>↗</span>
                  </a>
                ) : (
                  <EmailOff>
                    <Link href={item.href} className="link-tile">
                      {item.label}
                      <span aria-hidden>→</span>
                    </Link>
                  </EmailOff>
                )}
              </li>
            )
          })}
        </ul>
        <div className="close-side">
          <p className="body-text">
            Open to full-time roles and contract work: on-site or hybrid in {profile.location.city},
            remote for a scoped build.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/hire" className="action-primary">
              Work with me <span aria-hidden>↗</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AboutPage() {
  const posts = getAllPosts()
  const jsonLd = profilePageJsonLd(posts.slice(0, 3))

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main id="main" className="page-main">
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
          hm={2}
          label="// what I work on"
          drawing="sleep"
          intro={<p>{stackSummary}</p>}
        >
          <StackTable />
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
      <IdentityFooter close={<Elsewhere />} />
    </>
  )
}
