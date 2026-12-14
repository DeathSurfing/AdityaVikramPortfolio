import Link from "next/link"

import { EmailOff } from "@/components/EmailOff"
import IdentityFooter from "@/components/identity/IdentityFooter"
import { Section } from "@/components/identity/Section"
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

export default function HirePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hireJsonLd()) }}
      />
      <main id="main" className="page-main">
        <div className="shell page-content">
          <header className="flex flex-col gap-6 border-b border-line pb-10">
            <nav aria-label="Breadcrumb" className="breadcrumb">
              <Link href="/">Home</Link>
              <span className="sep" aria-hidden>
                /
              </span>
              <span>Hire</span>
            </nav>
            <h1 className="page-title">{hire.title}</h1>
            <p className="lead">{hire.summary}</p>
            <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 font-meta text-sm text-muted-foreground">
              <div>
                <dt className="sr-only">Location</dt>
                <dd>{hire.location}</dd>
              </div>
              <div>
                <dt className="sr-only">Engagements</dt>
                <dd>{hire.modes.join(" · ")}</dd>
              </div>
            </dl>
          </header>

          <div className="mt-12 flex flex-col">
            <Section label="What I do">
              <ul className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2">
                {hire.capabilities.map((item) => (
                  <li key={item.title} className="flex flex-col gap-2 border-l-2 border-line pl-5">
                    <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                    <p className="measure-narrow leading-relaxed text-muted-foreground">{item.detail}</p>
                    <Link href={item.evidence.href} className="action-link w-fit">
                      {item.evidence.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>

            <Section label="How to work together">
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {hire.engagements.map((item) => (
                  <li key={item.title} className="flex flex-col gap-2 rounded-md bg-surface p-5">
                    <h3 className="text-base font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
                  </li>
                ))}
              </ul>
            </Section>

            <Section label="Evidence">
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {hire.proof.map((item) => (
                  <li key={item.label} className="flex flex-col gap-1 rounded-md bg-surface p-5">
                    <span className="font-wide text-2xl font-bold text-foreground">{item.value}</span>
                    <span className="text-sm leading-relaxed text-muted-foreground">
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </Section>

            <Section label="Contact">
              <div className="flex flex-col gap-5">
                <p className="measure-xs text-muted-foreground">
                  Send the problem, the constraints, and the timeline. Compensation and rate are
                  agreed per engagement, so there is no published number to argue with.
                </p>
                <ul className="link-list">
                  {channels.map((item) => {
                    const external = item.href.startsWith("http")
                    const className =
                      "link-list-item"

                    return (
                      <li key={item.label}>
                        {external ? (
                          <a
                            href={item.href}
                            className={className}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {item.label}
                            <span aria-hidden className="text-muted-foreground">↗</span>
                          </a>
                        ) : item.href.startsWith("mailto:") ? (
                          <EmailOff>
                            <a href={item.href} className={className}>
                              {item.label}
                            </a>
                          </EmailOff>
                        ) : (
                          <Link href={item.href} className={className}>
                            {item.label}
                          </Link>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </Section>
          </div>
        </div>
      </main>
      <IdentityFooter />
    </>
  )
}
