import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { getProject, projectClaims, projects } from "@/data/projects"
import { profile } from "@/data/profile"
import { formatCount, pluralUnit } from "@/lib/format"
import { projectPageJsonLd } from "@/lib/schema"
import { pageMetadata } from "@/lib/seo"
import { NewTabHint } from "@/components/NewTabHint"
import ClusterDiagram from "@/components/identity/ClusterDiagram"
import IdentityFooter from "@/components/identity/IdentityFooter"
import PageHero from "@/components/identity/PageHero"
import ProjectRow, { getProjectResourceLinks } from "@/components/identity/ProjectRow"
import { Section } from "@/components/identity/Section"

interface PageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

function projectInitials(name: string) {
  return name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "PR"
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}

  return pageMetadata({
    title: project.name,
    description: project.description,
    path: `/projects/${project.slug}`,
    image: project.image
      ? { url: project.image, alt: project.name, width: 1200, height: 630 }
      : undefined,
  })
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()
  const claims = projectClaims(project)
  const resourceLinks = getProjectResourceLinks(project)
  const [primaryLink, ...secondaryLinks] = resourceLinks
  const sharedSources = claims[0]?.sources ?? []
  const at = projects.findIndex((item) => item.slug === project.slug)
  const rotated =
    at >= 0 ? [...projects.slice(at + 1), ...projects.slice(0, at)] : projects
  const others = rotated.filter((item) => item.slug !== project.slug).slice(0, 2)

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
            project.image ? (
              <div className="cover-art">
                <Image src={project.image} alt="" width={1200} height={630} preload sizes="(min-width: 1024px) 42vw, 100vw" />
              </div>
            ) : (
              <div className="cover-art project-monogram" aria-hidden="true">
                <span>{projectInitials(project.name)}</span>
              </div>
            )
          }
          facts={[
            { value: project.status.replaceAll("-", " "), label: "status" },
            { value: project.type.replace("-", " "), label: "kind of project" },
            ...(project.collaboration === "unspecified"
              ? []
              : [{ value: project.collaboration, label: "how it was built" }]),
            ...(project.technologies.length > 0
              ? [
                  {
                    value: formatCount(project.technologies.length),
                    label: pluralUnit(project.technologies.length, {
                      one: "tool in the stack",
                      many: "tools in the stack",
                    }),
                  },
                ]
              : []),
          ]}
        >
          {project.technologies.length > 0 && (
            <ul className="chip-list" aria-label="Technologies used">
              {project.technologies.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>
          )}
          <nav className="project-hero-actions" aria-label="Project links">
            {primaryLink &&
              (primaryLink.internal ? (
                <Link href={primaryLink.href} className="action-primary">
                  <span>{primaryLink.heroLabel}</span>
                  <span aria-hidden>→</span>
                </Link>
              ) : (
                <a
                  href={primaryLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action-primary"
                >
                  <span>
                    {primaryLink.heroLabel}
                    <NewTabHint />
                  </span>
                  <span aria-hidden>↗</span>
                </a>
              ))}
            {secondaryLinks.map((link) =>
              link.internal ? (
                <Link key={link.kind} href={link.href} className="action-ghost">
                  <span>{link.heroLabel}</span>
                  <span aria-hidden>→</span>
                </Link>
              ) : (
                <a
                  key={link.kind}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action-ghost"
                >
                  <span>
                    {link.heroLabel}
                    <NewTabHint />
                  </span>
                  <span aria-hidden>↗</span>
                </a>
              )
            )}
            <a href={`/projects/${project.slug}.md`} type="text/markdown" className="link-chip">
              <span>Markdown</span>
              <span className="arrow" aria-hidden>→</span>
            </a>
          </nav>
        </PageHero>

        <Section
          id="details"
          hm={2}
          label="Details"
          action={
            <Link href="/projects" className="link-chip">
              <span className="arrow" aria-hidden>←</span>
              <span>All projects</span>
            </Link>
          }
        >
          <div className="detail-grid">
            <div className="flex min-w-0 flex-col gap-6">
              {project.contribution.trim() && (
                <p className="text-body leading-body text-muted-foreground">
                  <strong className="text-foreground">Contribution:</strong> {project.contribution}
                </p>
              )}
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
                <>
                  <ul className="claim-list">
                    {claims.map(({ claim }) => (
                      <li key={claim}>{claim}</li>
                    ))}
                  </ul>
                  {sharedSources.length > 0 && (
                    <div className="claim-sources">
                      <span className="eyebrow">Verified in</span>
                      <span className="flex flex-wrap gap-2">
                        {sharedSources.map((source) => {
                          const internal = source.url.startsWith(profile.url)
                          const href = internal ? source.url.slice(profile.url.length) : source.url
                          return internal ? (
                            <Link key={`${source.label}-${source.url}`} href={href} className="link-chip">
                              <span>{source.label}</span>
                              <span className="arrow" aria-hidden>→</span>
                            </Link>
                          ) : (
                            <a
                              key={`${source.label}-${source.url}`}
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link-chip"
                            >
                              <span>
                                {source.label}
                                <NewTabHint />
                              </span>
                              <span className="arrow" aria-hidden>↗</span>
                            </a>
                          )
                        })}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>

            {others.length > 0 && (
              <div className="flex min-w-0 flex-col gap-4">
                <h3 className="upstream-title">More projects</h3>
                <ol className="project-index project-index--cols project-index--side">
                  {others.map((other, i) => (
                    <ProjectRow key={other.slug} project={other} index={i + 1} />
                  ))}
                </ol>
              </div>
            )}
          </div>
        </Section>
      </main>
      <IdentityFooter />
    </>
  )
}
