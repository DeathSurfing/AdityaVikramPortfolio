import { skillCategories } from "@/data/skills"
import { hire } from "@/data/hire"
import { bioParagraphs, experiences, metricNotes, stackSummary } from "@/data/identity"
import { profile } from "@/data/profile"
import { getProject, projectClaims, projects, type Project } from "@/data/projects"
import { getAllPosts, getPostBody, getPostBySlug, getRelatedPosts } from "@/lib/blog"
import { blogDescription, siteConfig } from "@/data/site"

// Every markdown/text representation the site exposes is rendered here, from
// the canonical data modules. Nothing restates a fact by hand.
//
// Production content is immutable until the next deploy.
function memoize(render: () => string) {
  if (process.env.NODE_ENV !== "production") return render
  let value: string | undefined
  return () => (value ??= render())
}

function memoizeBySlug(render: (slug: string) => string | null) {
  if (process.env.NODE_ENV !== "production") return render
  const pages = new Map<string, string>()
  return (slug: string) => {
    const cached = pages.get(slug)
    if (cached !== undefined) return cached
    const body = render(slug)
    // Only store known slugs so arbitrary requests cannot grow the cache.
    if (body !== null) pages.set(slug, body)
    return body
  }
}

// Links are flattened to text in the bio: the HTML site is a client-heavy
// React tree, and flattening leaves no anchor values to resolve.
function inline(segments: { text: string }[]): string {
  return segments.map((seg) => seg.text).join("")
}

export function projectLinks(project: Project): string {
  const links = [
    project.live && `[live](${project.live})`,
    project.repository && `[repository](${project.repository})`,
    project.registry && `[registry](${project.registry})`,
    project.dataset && `[dataset](${project.dataset})`,
    project.modelCard && `[model card](${project.modelCard})`,
  ].filter(Boolean)

  return links.length > 0 ? ` Links: ${links.join(", ")}` : ""
}

export function experienceMarkdown(): string {
  return experiences
    .map(
      (exp) =>
        `### ${exp.role} - ${exp.company}\n\n${exp.duration} · ${exp.location} · ${exp.type}\n\n${exp.summary}`,
    )
    .join("\n\n")
}

export const experiencePageMarkdown = memoize(() => {
  return `# Experience - ${profile.name}

${profile.name} is a ${profile.title.toLowerCase()} based in ${profile.location.city}, ${profile.location.country}. Roles in order, most recent first.

${experienceMarkdown()}

## How the numbers were measured

${metricNotes.map((note) => `- **${note.label}:** ${note.detail}`).join("\n")}

## Skills

${skillsMarkdown()}

## Contact

${contactMarkdown()}

Source: ${siteConfig.url}/experience
`
})

function skillsMarkdown(): string {
  return skillCategories
    .map((cat) => {
      const evidence = cat.evidence
        .map((item) => `[${item.label}](${siteConfig.url}${item.href})`)
        .join(", ")
      return `- **${cat.name}:** ${cat.skills.join(", ")}. Evidence: ${evidence}`
    })
    .join("\n")
}

function projectsMarkdown(): string {
  return projects
    .map(
      (p) =>
        `- [${p.name}](${siteConfig.url}/projects/${p.slug}) - ${p.description}${projectLinks(p)}`,
    )
    .join("\n")
}

function postsMarkdown(): string {
  return getAllPosts()
    .map((p) => `- [${p.title}](${siteConfig.url}/blog/${p.slug}) - ${p.description}`)
    .join("\n")
}

function contactMarkdown(): string {
  return `- Email: ${profile.email}
- GitHub: ${profile.accounts.github}
- LinkedIn: ${profile.accounts.linkedin}
- Substack: ${profile.accounts.substack}
- Hugging Face: ${profile.accounts.huggingface}
- YouTube: ${profile.accounts.youtube}
- Instagram: ${profile.accounts.instagram}
- About: ${siteConfig.url}/about
- Resume (PDF): ${siteConfig.url}/resume`
}

export const homeMarkdown = memoize(() => {
  const bio = bioParagraphs.map(inline).join("\n\n")

  return `# ${profile.headline}

${bio}

## Work

${experienceMarkdown()}

## Projects

${projectsMarkdown()}

## Skills

${skillsMarkdown()}

## Writing

${postsMarkdown()}

## Contact

${contactMarkdown()}

Source of truth: ${profile.url}
`
})

export const aboutMarkdown = memoize(() => {
  const bio = bioParagraphs.map(inline).join("\n\n")

  return `# About ${profile.name}

${profile.shortBio}

${bio}

## What I work on

${stackSummary}

## Elsewhere

${contactMarkdown()}

## Writing

${postsMarkdown()}

Source: ${siteConfig.url}/about
`
})

export const hireMarkdown = memoize(() => {
  const capabilities = hire.capabilities
    .map(
      (item) =>
        `### ${item.title}\n\n${item.detail}\n\nEvidence: [${item.evidence.label}](${siteConfig.url}${item.evidence.href})`,
    )
    .join("\n\n")
  const engagements = hire.engagements.map((item) => `- **${item.title}**: ${item.detail}`).join("\n")
  const proof = hire.proof.map((item) => `- ${item.value}: ${item.label}`).join("\n")

  return `# ${hire.title}

${hire.summary}

Location: ${hire.location}
Engagements: ${hire.modes.join(", ")}

## What I do

${capabilities}

## How to work together

${engagements}

## Evidence

${proof}

## Contact

${contactMarkdown()}

Compensation and rate are agreed per engagement, so no number is published here.

Source: ${siteConfig.url}/hire
`
})

export const projectMarkdown = memoizeBySlug((slug) => {
  const project = getProject(slug)
  if (!project) return null
  const claims = projectClaims(project)

  const highlights =
    project.highlights && project.highlights.length > 0
      ? `\n## Details\n\n${project.highlights.map((claim, index) => `- ${claim} [source](${claims[index]?.sources[0]?.url ?? `${siteConfig.url}/projects/${project.slug}`})`).join("\n")}\n`
      : ""

  return `# ${project.name}

${project.description}
${highlights}
- Contribution: ${project.contribution}
${project.collaboration === "unspecified" ? "" : `- Collaboration: ${project.collaboration}\n`}- Status: ${project.status}
- Type: ${project.type}
- Technologies: ${project.technologies.join(", ")}
${project.live ? `- Live: ${project.live}\n` : ""}${project.repository ? `- Repository: ${project.repository}\n` : ""}${project.registry ? `- Registry: ${project.registry}\n` : ""}
${project.dataset ? `- Dataset: ${project.dataset}\n` : ""}${project.modelCard ? `- Model card: ${project.modelCard}\n` : ""}
By [${project.author.name}](${project.author.url}).

---

Source: ${siteConfig.url}/projects/${project.slug}
`
})

export const projectsIndexMarkdown = memoize(() => {
  return `# Projects by ${profile.name}

${profile.shortBio}

${projectsMarkdown()}

See the full work history at ${siteConfig.url}/experience.

Source: ${siteConfig.url}/projects
`
})

export const blogIndexMarkdown = memoize(() => {
  return `# Writing by ${profile.name}

${blogDescription}

${postsMarkdown()}
`
})

export const postMarkdown = memoizeBySlug((slug) => {
  const post = getPostBySlug(slug)
  if (!post) return null
  const body = getPostBody(slug)
  if (body === null) return null

  const tags = post.tags.length > 0 ? `\nTags: ${post.tags.join(", ")}\n` : ""

  const related = getRelatedPosts(slug)
  const relatedBlock =
    related.length > 0
      ? `\n## Related\n\n${related
          .map((r) => `- [${r.title}](${siteConfig.url}/blog/${r.slug})`)
          .join("\n")}\n`
      : ""

  return `# ${post.title}

${post.description}

${post.author} - ${post.date} - ${post.readingTime}
${tags}
${body}
${relatedBlock}
---

Source: ${siteConfig.url}/blog/${slug}
`
})

export const resumeMarkdown = memoize(() => {
  return `# Resume - ${profile.name}

${profile.shortBio}

Downloadable role-specific PDFs: ${siteConfig.url}/resume

## Work

${experienceMarkdown()}

## Skills

${skillsMarkdown()}

## Contact

${contactMarkdown()}
`
})

// llms.txt - the index agents fetch first. Short, link-following, cheap to
// read. See https://llmstxt.org/
export const llmsTxt = memoize(() => {
  return `# ${profile.name}

> ${profile.shortBio}

${profile.name} is a software engineer based in ${profile.location.city}, ${profile.location.country}. This file indexes the canonical, machine-readable views of his work.

## Core

- [Homepage](${profile.url}): bio, work history, skills, and selected projects
- [About](${profile.url}/about): background and current work
- [Experience](${profile.url}/experience): full work history, roles in order
- [Hire](${profile.url}/hire): availability, services offered, and how to start
- [Resume](${profile.url}/resume): role-specific PDF downloads
- [Profile JSON](${profile.url}/api/profile): this profile as JSON

## Projects

${projectsMarkdown()}

- [All projects](${profile.url}/projects): index of every project with status and technologies
- [Projects JSON](${profile.url}/api/projects): machine-readable project list

## Writing

${postsMarkdown()}

- [Blog index](${profile.url}/blog): all posts
- [RSS feed](${profile.url}/feed.xml): subscribe to new posts

## Contact

${contactMarkdown()}

## Optional

- [Markdown twins](${profile.url}/index.md): every page above also answers at its own URL with .md appended, which a cache cannot confuse with the HTML
- [Full corpus](${profile.url}/llms-full.txt): every page's content in one file
- [Sitemap](${profile.url}/sitemap.xml): all indexable URLs
- [Experience JSON](${profile.url}/api/experience): work history as JSON
- [OpenAPI spec](${profile.url}/openapi.json): machine-readable description of every endpoint
- [API catalog](${profile.url}/.well-known/api-catalog): RFC 9727 discovery document (application/linkset+json)

Every representation here is generated from one canonical data source, so nothing is stale.
`
})

// llms-full.txt - the whole corpus in one request, for agents that would
// rather not follow links.
export const llmsFullTxt = memoize(() => {
  const steps = [
    `# ${profile.name} - full corpus
> ${profile.shortBio}

Generated from the canonical data source. One page = one section.

---

`,
    homeMarkdown(),
    "\n---\n\n",
    aboutMarkdown(),
    "\n---\n\n",
    projectsIndexMarkdown(),
    "\n---\n\n",
    experiencePageMarkdown(),
    "\n---\n\n",
  ]

  for (const project of projects) {
    const body = projectMarkdown(project.slug)
    if (body) steps.push(body, "\n---\n\n")
  }

  steps.push(blogIndexMarkdown(), "\n---\n\n")

  for (const post of getAllPosts()) {
    const body = postMarkdown(post.slug)
    if (body) steps.push(body, "\n---\n\n")
  }

  steps.push(resumeMarkdown())

  return steps.join("")
})
