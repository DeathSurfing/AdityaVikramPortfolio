import Link from "next/link"

import { projects } from "@/data/projects"
import { profile } from "@/data/profile"
import { pluralize } from "@/lib/format"
import { projectsIndexJsonLd } from "@/lib/schema"
import { pageMetadata } from "@/lib/seo"
import { StatePanel } from "@/components/ui/StatePanel"
import IdentityFooter from "@/components/identity/IdentityFooter"
import Doodle from "@/components/identity/Doodle"
import { Section } from "@/components/identity/Section"
import Showcase from "@/components/identity/Showcase"

export const metadata = pageMetadata({
  title: `Projects`,
  description: `Research, open source tools, and products by ${profile.name}: legal AI, Rust and TypeScript libraries, AI agents, and self-hosted infrastructure.`,
  path: "/projects",
})

export default function ProjectsPage() {
  const featuredSlugs = new Set([
    "featrs",
    "bare-metal-kubernetes-cluster",
    "indian-offence-classification",
    "askline",
    "siela-bot",
    "autofeat",
  ])
  const featured = projects.filter((project) => featuredSlugs.has(project.slug))
  const remaining = projects.filter((project) => !featuredSlugs.has(project.slug))
  const count = (type: string) => projects.filter((project) => project.type === type).length
  const openSourceCount = count("open-source")
  const productCount = count("product")
  const researchCount = count("research")

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectsIndexJsonLd()) }}
      />
      <main id="main" tabIndex={-1} className="page-main project-gallery">
        <header className="wrap project-masthead">
          <h1 className="page-title">
            Projects<span className="sr-only"> by {profile.alternateNames[0]}</span>
            <Doodle name="rocket" />
          </h1>
          <p className="post-time">
            {pluralize(openSourceCount, { one: "{n} open-source", many: "{n} open-source" })} ·{" "}
            {pluralize(productCount, { one: "{n} product", many: "{n} products" })} ·{" "}
            {pluralize(researchCount, { one: "{n} research", many: "{n} research" })}
          </p>
        </header>

        {projects.length === 0 ? (
          <div className="wrap">
            <StatePanel
              tone="empty"
              eyebrow="Projects"
              title="No projects published yet"
              description="Open-source tools, research, and products will appear here once published."
              actions={
                <Link href="/" className="action-primary">
                  <span aria-hidden>←</span> Back to home
                </Link>
              }
            />
          </div>
        ) : (
          <>
            {featured.length > 0 && (
              <Section id="selected" free label="// selected work">
                <Showcase projects={featured} />
              </Section>
            )}

            {remaining.length > 0 && (
              <Section
                id="more"
                hm={2}
                label="// more projects"
                action={
                  <Link href="/" className="link-chip">
                    <span className="arrow" aria-hidden>←</span>
                    <span>Home</span>
                  </Link>
                }
              >
                <Showcase projects={remaining} />
              </Section>
            )}
          </>
        )}
      </main>
      <IdentityFooter />
    </>
  )
}
