import Image from "next/image"
import Link from "next/link"

import { EmailOff } from "@/components/EmailOff"
import { NewTabHint } from "@/components/NewTabHint"
import Drawing from "@/components/identity/Drawing"
import IdentityFooter from "@/components/identity/IdentityFooter"
import PageHero from "@/components/identity/PageHero"
import { Section, SectionHead } from "@/components/identity/Section"
import { hire } from "@/data/hire"
import { profile } from "@/data/profile"
import { hireJsonLd } from "@/lib/schema"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: hire.title,
  description: hire.description,
  path: "/hire",
  type: "profile",
  bareTitle: true,
  image: { url: profile.image, width: 256, height: 256, alt: profile.name },
  twitterCard: "summary",
})

const channels = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  { label: "LinkedIn", value: "in/aditya-vikram-mahendru", href: profile.accounts.linkedin },
  { label: "GitHub", value: "deathSurfing", href: profile.accounts.github },
  { label: "Resume", value: "download or read", href: "/resume" },
]

function HireContact() {
  return (
    <div className="close" id="contact">
      <SectionHead label="// contact" headingId="contact-heading" drawing="letter" />
      <div className="close-grid">
        <p className="close-title">Send the problem, the constraints, and the timeline.</p>
        <div className="close-side">
          <p className="body-text">
            Compensation and rate are agreed per engagement, so there is no published number to
            argue with.
          </p>
          <ul className="link-grid">
            {channels.map((item) => {
              const external = item.href.startsWith("http")
              return (
                <li key={item.label}>
                  {external ? (
                    <a href={item.href} className="link-tile" target="_blank" rel="noopener noreferrer">
                      <span>
                        {item.label}
                        <NewTabHint />
                      </span>
                      <span aria-hidden>↗</span>
                    </a>
                  ) : item.href.startsWith("mailto:") ? (
                    <EmailOff>
                      <a href={item.href} className="link-tile">
                        {item.label}
                        <span aria-hidden>→</span>
                      </a>
                    </EmailOff>
                  ) : (
                    <Link href={item.href} prefetch={false} className="link-tile">
                      {item.label}
                      <span aria-hidden>→</span>
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default function HirePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hireJsonLd()) }}
      />
      <main id="main" tabIndex={-1} className="page-main hire-page">
        <PageHero
          crumbs={[{ label: "home", href: "/" }, { label: "hire" }]}
          title={hire.title}
          titleClassName="page-title page-title--long"
          lead={hire.summary}
          asideAspectRatio="9 / 10"
          aside={
            <div className="hero-photo">
              <Image
                src={profile.portrait}
                alt={`${profile.name} reading a book`}
                width={1000}
                height={1250}
                priority
                sizes="(min-width: 1024px) 36vw, 90vw"
                className="size-full object-cover"
              />
            </div>
          }
        >
          <div className="hire-hero-actions flex flex-wrap items-center gap-3">
            <EmailOff>
              <a href={`mailto:${profile.email}`} className="action-primary">
                Email me the brief <span aria-hidden>→</span>
              </a>
            </EmailOff>
            <Link href="/resume" prefetch={false} className="action-ghost">
              Read the resume <span aria-hidden>→</span>
            </Link>
          </div>
          <dl className="hire-modes">
            <div>
              <dt className="sr-only">Location</dt>
              <dd>{hire.location}</dd>
            </div>
            <div>
              <dt className="sr-only">Engagements</dt>
              <dd>{hire.modes.join(" · ")}</dd>
            </div>
          </dl>
        </PageHero>

        <Section id="what-i-do" label="// what I do" hm={2}>
          <ul className="capability-grid">
            {hire.capabilities.map((item, i) => (
              <li key={item.title} className="capability">
                <span className="capability-num" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="capability-title">{item.title}</h3>
                <p className="capability-detail">{item.detail}</p>
                <Link href={item.evidence.href} prefetch={false} className="proof-link">
                  <span className="proof-link-label">{item.evidence.label}</span>{"\u00a0"}<span className="arrow" aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="engage" label="// how to work together" hm={2}>
          <ul className="engage-grid">
            {hire.engagements.map((item, i) => (
              <li key={item.title} className="card engage-card">
                <Drawing name={item.drawing} />
                <div className="engage-body">
                  <span className="capability-num" aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="engage-title">{item.title}</h3>
                  <p className="capability-detail">{item.detail}</p>
                  <a href="#contact" className="link-chip engage-cta">
                    <span>Discuss {item.title.toLowerCase()}</span>
                    <span className="arrow" aria-hidden>→</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="evidence" label="// evidence">
          <ul className="proof-grid">
            {hire.proof.map((item) => (
              <li key={item.label}>
                <Link href={item.href} prefetch={false} className="proof-tile">
                  <span className="proof-tile-head">
                    <span className="proof-value">{item.value}</span>
                    <span className="proof-tile-arrow" aria-hidden>→</span>
                  </span>
                  <span className="proof-label">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </main>
      <IdentityFooter close={<HireContact />} />
    </>
  )
}
