import Link from "next/link"

import { projects } from "@/data/projects"
import { profile } from "@/data/profile"
import { projectsIndexJsonLd } from "@/lib/schema"
import { pageMetadata } from "@/lib/seo"
import IdentityFooter from "@/components/identity/IdentityFooter"
import PageHero from "@/components/identity/PageHero"
import ProjectRow from "@/components/identity/ProjectRow"
import { Section } from "@/components/identity/Section"
import Showcase from "@/components/identity/Showcase"

export const metadata = pageMetadata({
  title: `Projects`,
  description: `Research, open source tools, and products by ${profile.name}: legal AI, Rust and TypeScript libraries, AI agents, and self-hosted infrastructure.`,
  path: "/projects",
})

export default function ProjectsPage() {
  const featuredSlugs = new Set([
    "indian-offence-classification",
    "askline",
    "siela-bot",
    "autofeat",
  ])
  const pictured = projects.filter((project) => Boolean(project.image))
  const featured = projects.filter(
    (project) => featuredSlugs.has(project.slug) && !project.image,
  )
  const remaining = projects.filter(
    (project) => !featuredSlugs.has(project.slug) && !project.image,
  )
  const count = (type: string) => projects.filter((project) => project.type === type).length

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectsIndexJsonLd()) }}
      />
      <main id="main" className="page-main">
        <PageHero
          crumbs={[{ label: "home", href: "/" }, { label: "projects" }]}
          title={
            <>
              <span className="sr-only">{"// "}</span>projects
              <span className="sr-only"> by {profile.alternateNames[0]}</span>
            </>
          }
          lead="Research, open source tools, and digital products. Each project has a permanent page at its own URL."
          facts={[
            { value: String(projects.length), label: "projects with a permanent page" },
            { value: String(count("open-source")), label: "open source tools and libraries" },
            { value: String(count("product")), label: "products running for users" },
            { value: String(count("research")), label: "research projects with data and models" },
          ]}
        />

        <Section
          id="selected"
          free
          hm={3}
          label="// selected work"
          second={
            <ol className="project-index">
              {featured.map((project, i) => (
                <ProjectRow key={project.slug} project={project} index={i + 1} />
              ))}
            </ol>
          }
        >
          <Showcase projects={pictured} />
        </Section>

        <Section
          id="more"
          hm={2}
          label="// more projects"
          action={
            <Link href="/" className="action-link">
              <span className="arrow" aria-hidden>←</span> home
            </Link>
          }
        >
          <ol className="project-index project-index--cols" start={featured.length + 1}>
            {remaining.map((project, i) => (
              <ProjectRow key={project.slug} project={project} index={featured.length + i + 1} />
            ))}
          </ol>
        </Section>
      </main>
      <IdentityFooter />
    </>
  )
}
