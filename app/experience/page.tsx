import Link from "next/link"

import { experiences, heroFacts, metricNotes } from "@/data/identity"
import { profile } from "@/data/profile"
import { experienceJsonLd } from "@/lib/schema"
import { pageMetadata } from "@/lib/seo"
import IdentityFooter from "@/components/identity/IdentityFooter"
import Ledger from "@/components/identity/Ledger"
import PageHero from "@/components/identity/PageHero"
import Doodle from "@/components/identity/Doodle"
import { Section } from "@/components/identity/Section"
import StackTable from "@/components/identity/StackTable"

export const metadata = pageMetadata({
  title: "Experience",
  description: `Work experience of ${profile.name}: ${experiences
    .map((exp) => exp.role)
    .join(", ")}.`,
  path: "/experience",
  alternates: {
    "text/markdown": "/experience.md",
    "application/json": "/api/experience",
  },
})

export default function ExperiencePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(experienceJsonLd()) }}
      />
      <main id="main" className="page-main">
        <PageHero
          crumbs={[{ label: "home", href: "/" }, { label: "experience" }]}
          title={
            <>
              <span className="sr-only">{"// "}</span>experience
              <span className="sr-only"> - {profile.name}</span>
              <Doodle name="commute" />
            </>
          }
          lead={`${profile.name} is a ${profile.title} based in ${profile.location.city}, ${profile.location.country}. Roles in order, most recent first.`}
          facts={[
            { value: String(experiences.length), label: "roles since January 2025" },
            ...heroFacts.slice(1),
          ]}
        >
          <div className="link-row">
            <Link href="/resume" className="action-link">
              resume <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
        </PageHero>

        <Section id="roles" label="// roles" hm={2}>
          <Ledger items={experiences.slice(0, 3)} showLocation />
        </Section>

        <Section id="earlier" label="// earlier roles" hm={2}>
          <div className="flex flex-col gap-8">
            <Ledger items={experiences.slice(3)} showLocation />
            <div className="metric-notes flex flex-col gap-5">
              <p className="upstream-title">How the numbers were measured</p>
              <dl className="fact-list fact-list--wide">
                {metricNotes.map((note) => (
                  <div key={note.label} className="fact-row">
                    <dt>{note.label}</dt>
                    <dd>{note.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Section>

        <Section id="skills" label="// skills" hm={2}>
          <StackTable />
        </Section>
      </main>
      <IdentityFooter />
    </>
  )
}
