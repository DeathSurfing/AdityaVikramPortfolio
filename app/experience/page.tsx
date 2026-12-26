import Link from "next/link"

import { experiences, heroFacts, metricNotes } from "@/data/identity"
import { profile } from "@/data/profile"
import { experienceJsonLd } from "@/lib/schema"
import { pageMetadata } from "@/lib/seo"
import IdentityFooter from "@/components/identity/IdentityFooter"
import Drawing from "@/components/identity/Drawing"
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
      <main id="main" tabIndex={-1} className="page-main">
        <PageHero
          crumbs={[{ label: "home", href: "/" }, { label: "experience" }]}
          title={
            <>
              Experience
              <span className="sr-only"> of {profile.name}</span>
              <Doodle name="commute" />
            </>
          }
          lead={`${profile.name} is a ${profile.title} based in ${profile.location.city}, ${profile.location.country}. Roles in order, most recent first.`}
          facts={[
            { value: String(experiences.length), label: "roles since January 2025" },
            ...heroFacts.slice(1),
          ]}
        >
          <div className="project-hero-actions">
            <Link href="/resume" className="action-primary">
              <span>View & download resume</span>
              <span aria-hidden>→</span>
            </Link>
            <Link href="/hire" className="action-ghost">
              <span>Work with me</span>
              <span aria-hidden>→</span>
            </Link>
          </div>
        </PageHero>

        <Section id="roles" label="// roles" hm={2}>
          <Ledger items={experiences.slice(0, 3)} showLocation />
        </Section>

        <Section id="earlier" label="// earlier roles" hm={2}>
          <div className="flex flex-col gap-10">
            <Ledger items={experiences.slice(3)} showLocation />
            <div className="metric-notes-grid">
              <div className="metric-notes flex flex-col gap-5">
                <h3 className="upstream-title">How the numbers were measured</h3>
                <dl className="fact-list fact-list--wide w-full">
                  {metricNotes.map((note) => (
                    <div key={note.label} className="fact-row">
                      <dt>{note.label}</dt>
                      <dd>{note.detail}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="metric-notes-art">
                <Drawing name="experience-metrics" />
              </div>
            </div>
          </div>
        </Section>

        <Section
          id="skills"
          label="// skills"
          action={
            <Link href="/projects" className="link-chip">
              <span>All projects</span>
              <span className="arrow" aria-hidden>→</span>
            </Link>
          }
        >
          <StackTable />
        </Section>
      </main>
      <IdentityFooter />
    </>
  )
}
