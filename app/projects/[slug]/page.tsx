import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { getProject, projectClaims, projects } from "@/data/projects"
import { profile } from "@/data/profile"
import { projectPageJsonLd } from "@/lib/schema"
import { pageMetadata } from "@/lib/seo"
import { NewTabHint } from "@/components/NewTabHint"
import ClusterDiagram from "@/components/identity/ClusterDiagram"
import IdentityFooter from "@/components/identity/IdentityFooter"
import PageHero from "@/components/identity/PageHero"
import ProjectRow from "@/components/identity/ProjectRow"
import { Section } from "@/components/identity/Section"

interface PageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}

  return pageMetadata({
    title: project.name,
    description: project.description,
    path: `/projects/${project.slug}`,
    image: { url: project.image, alt: project.name, width: 1200, height: 630 },
  })
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()
  const claims = projectClaims(project)
  const at = projects.findIndex((item) => item.slug === project.slug)
  const others = [1, 2].map((step) => projects[(at + step) % projects.length])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectPageJsonLd(project)) }}
      />
      <main id="main" tabIndex={-1} className="page-main illustrated-page project-page">
        <PageHero
          crumbs={[
            { label: "home", href: "/" },
            { label: "projects", href: "/projects" },
            { label: project.name },
          ]}
          title={project.name}
          lead={project.description}
          asideAspectRatio="1200 / 630"
          aside={
            <div className="cover-art">
              <Image src={project.image} alt="" width={1200} height={630} preload sizes="(min-width: 1024px) 42vw, 100vw" />
            </div>
          }
          facts={[
            { value: project.status.replaceAll("-", " "), label: "status" },
            { value: project.type.replace("-", " "), label: "kind of project" },
            ...(project.collaboration === "unspecified"
              ? []
              : [{ value: project.collaboration, label: "how it was built" }]),
            { value: String(project.technologies.length), label: "tools in the stack" },
          ]}
        >
          <p className="font-mono text-xs leading-relaxed text-muted-foreground">
            {project.technologies.join(" · ")}
            {" · "}
            <Link href="/" className="link-underline text-foreground">
              {project.author.name}
            </Link>
          </p>
          <nav className="link-row" aria-label="Project links">
            {project.live && (
              <a
                href={project.live}
                target={project.live.startsWith("/") ? undefined : "_blank"}
                rel={project.live.startsWith("/") ? undefined : "noopener noreferrer"}
                className="action-link"
              >
                live
                {!project.live.startsWith("/") && <NewTabHint />}{" "}
                <span className="arrow" aria-hidden>{project.live.startsWith("/") ? "→" : "↗"}</span>
              </a>
            )}
            {project.repository && (
              <a href={project.repository} target="_blank" rel="noopener noreferrer" className="action-link">
                source
                <NewTabHint /> <span className="arrow" aria-hidden>↗</span>
              </a>
            )}
            {project.registry && (
              <a href={project.registry} target="_blank" rel="noopener noreferrer" className="action-link">
                registry
                <NewTabHint /> <span className="arrow" aria-hidden>↗</span>
              </a>
            )}
            {project.dataset && (
              <a href={project.dataset} target="_blank" rel="noopener noreferrer" className="action-link">
                dataset
                <NewTabHint /> <span className="arrow" aria-hidden>↗</span>
              </a>
            )}
            {project.modelCard && (
              <a href={project.modelCard} target="_blank" rel="noopener noreferrer" className="action-link">
                model card
                <NewTabHint /> <span className="arrow" aria-hidden>↗</span>
              </a>
            )}
            <a href={`/projects/${project.slug}.md`} type="text/markdown" className="action-link">
              markdown <span className="arrow" aria-hidden>→</span>
            </a>
          </nav>
        </PageHero>

        <Section
          id="details"
          hm={2}
          label="Details"
          action={
            <Link href="/projects" className="action-link">
              <span className="arrow" aria-hidden>←</span> All projects
            </Link>
          }
        >
          <div className="detail-grid">
            <div className="flex flex-col gap-6">
              <p className="text-body leading-body text-muted-foreground">
                <strong className="text-foreground">Contribution:</strong> {project.contribution}{" "}
                <strong className="text-foreground">Status:</strong>{" "}
                {project.status.replaceAll("-", " ")}
              </p>
              {project.slug === "bare-metal-kubernetes-cluster" && (
                <div className="project-diagram">
                  <ClusterDiagram />
                </div>
              )}
              {project.screenshot && (
                <Image
                  src={project.screenshot}
                  alt={`${project.name} product preview`}
                  width={720}
                  height={450}
                  sizes="(min-width: 1024px) 54vw, 100vw"
                  className="h-auto w-full"
                />
              )}
              {claims.length > 0 && (
                <ul className="claim-list">
                  {claims.map(({ claim, sources }) => (
                    <li key={claim}>
                      {claim}
                      {sources.length > 0 && (
                        <span className="ml-2 inline-flex flex-wrap gap-x-3 text-xs">
                          {sources.map((source) => (
                            <a
                              key={`${source.label}-${source.url}`}
                              href={source.url}
                              target={source.url.startsWith(profile.url) ? undefined : "_blank"}
                              rel={source.url.startsWith(profile.url) ? undefined : "noopener noreferrer"}
                              className="link-underline text-foreground"
                            >
                              source: {source.label}
                              {!source.url.startsWith(profile.url) && <NewTabHint />}
                            </a>
                          ))}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-col gap-4">
              <h3 className="upstream-title">More projects</h3>
              <ol className="project-index project-index--cols project-index--side">
                {others.map((other, i) => (
                  <ProjectRow key={other.slug} project={other} index={i + 1} />
                ))}
              </ol>
            </div>
          </div>
        </Section>
      </main>
      <IdentityFooter />
    </>
  )
}
