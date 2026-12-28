// Adapters: canonical data in, schema.org JSON-LD out. Consumed by layout.tsx
// (site-wide graph) and the project pages (per-project nodes).

import { profile } from '@/data/profile'
import { hire } from '@/data/hire'
import { projects, type Project } from '@/data/projects'
import { experiences } from '@/data/identity'
import { siteConfig, blogDescription } from '@/data/site'
import type { BlogPost } from '@/lib/blog'

function absoluteUrl(value: string): string {
  return value.startsWith('http') ? value : `${siteConfig.url}${value}`
}

const personImage = {
  '@type': 'ImageObject',
  url: absoluteUrl(profile.image),
  width: 256,
  height: 256,
}

const person = {
  '@type': 'Person',
  '@id': `${profile.url}/#person`,
  name: profile.name,
  alternateName: profile.alternateNames,
  url: profile.url,
  image: personImage,
  jobTitle: profile.jobTitles,
  description: profile.shortBio,
  email: `mailto:${profile.email}`,
  sameAs: profile.sameAs,
  knowsAbout: profile.knowsAbout,
  address: {
    '@type': 'PostalAddress',
    addressLocality: profile.location.city,
    addressRegion: profile.location.region,
    addressCountry: profile.location.countryCode,
  },
  affiliation: profile.affiliations.map((org) => ({
    '@type': 'Organization',
    name: org.name,
    url: org.url,
  })),
}

export const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    person,
    {
      '@type': 'WebSite',
      '@id': `${profile.url}/#website`,
      name: profile.name,
      url: profile.url,
      description: profile.shortBio,
      publisher: { '@id': `${profile.url}/#person` },
    },
    {
      '@type': 'WebPage',
      '@id': `${profile.url}/#webpage`,
      url: profile.url,
      name: profile.headline,
      description: profile.shortBio,
      isPartOf: { '@id': `${profile.url}/#website` },
      about: { '@id': `${profile.url}/#person` },
      mainEntity: { '@id': `${profile.url}/#person` },
    },
  ],
}

// The project node is shared by three graphs: the projects index (hasPart), the
// API representation, and the project page. It carries no @context so it can be
// embedded as a node; the wrappers below add the context where a graph starts.
function projectNode(project: Project) {
  const node =
    project.type === 'research'
      ? { '@type': 'ResearchProject' }
      : project.type === 'open-source'
        ? {
          '@type': 'SoftwareSourceCode',
          codeRepository: project.repository,
          programmingLanguage: project.technologies[0],
          }
        : {
          '@type': 'SoftwareApplication',
          applicationCategory: 'WebApplication',
          }

  return {
    ...node,
    '@id': `${siteConfig.url}/projects/${project.slug}/#project`,
    name: project.name,
    description: project.description,
    url: `${siteConfig.url}/projects/${project.slug}`,
    keywords: project.technologies.join(', '),
    author: { '@id': `${profile.url}/#person` },
    ...(project.image ? { image: absoluteUrl(project.image) } : {}),
    ...((project.live || project.dataset || project.modelCard)
      ? { sameAs: [project.live, project.dataset, project.modelCard].filter(Boolean) }
      : {}),
    ...(project.registry ? { installUrl: project.registry } : {}),
  }
}

export function projectJsonLd(project: Project) {
  return {
    '@context': 'https://schema.org',
    ...projectNode(project),
  }
}

// A project page is a WebPage whose main entity is the selected project record.
export function projectPageJsonLd(project: Project) {
  const url = `${siteConfig.url}/projects/${project.slug}`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}/#webpage`,
        url,
        name: project.name,
        description: project.description,
        isPartOf: { '@id': `${profile.url}/#website` },
        about: { '@id': `${url}/#project` },
        mainEntity: { '@id': `${url}/#project` },
        breadcrumb: { '@id': `${url}/#breadcrumb` },
        inLanguage: 'en',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: profile.url },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: `${siteConfig.url}/projects` },
          { '@type': 'ListItem', position: 3, name: project.name, item: url },
        ],
      },
      projectNode(project),
    ],
  }
}

export function experienceJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteConfig.url}/experience/#collection`,
    url: `${siteConfig.url}/experience`,
    name: `Experience - ${profile.name}`,
    about: { '@id': `${profile.url}/#person` },
    isPartOf: { '@id': `${profile.url}/#website` },
    mainEntity: { '@id': `${profile.url}/#person` },
    hasPart: experiences.map((exp) => ({
      '@type': 'EmployeeRole',
      roleName: exp.role,
      description: exp.summary,
      startDate: exp.startDate,
      ...(exp.endDate ? { endDate: exp.endDate } : {}),
      worksFor: {
        '@type': 'Organization',
        name: exp.company,
      },
    })),
  }
}

export function projectsIndexJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteConfig.url}/projects/#collection`,
    name: `Projects by ${profile.name}`,
    url: `${siteConfig.url}/projects`,
    about: { '@id': `${profile.url}/#person` },
    hasPart: projects.map((p) => projectNode(p)),
  }
}

export function blogIndexJsonLd(posts: BlogPost[]) {
  const url = `${siteConfig.url}/blog`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${url}/#blog`,
        url,
        name: `Engineering Blog - ${profile.name}`,
        description: blogDescription,
        inLanguage: 'en',
        isPartOf: { '@id': `${profile.url}/#website` },
        author: { '@id': `${profile.url}/#person` },
        publisher: { '@id': `${profile.url}/#person` },
        blogPost: posts.map((post) => ({
          '@type': 'BlogPosting',
          '@id': `${siteConfig.url}/blog/${post.slug}/#article`,
          headline: post.title,
          description: post.description,
          url: `${siteConfig.url}/blog/${post.slug}`,
          datePublished: post.date,
          dateModified: post.updated || post.date,
          author: { '@id': `${profile.url}/#person` },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: profile.url },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: url },
        ],
      },
    ],
  }
}

export function articleJsonLd(post: BlogPost, slug: string) {
  const url = `${siteConfig.url}/blog/${slug}`

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}/#article`,
    headline: post.title,
    description: post.description,
    image: absoluteUrl(post.coverImage ?? '/opengraph-image'),
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: { '@id': `${profile.url}/#person` },
    publisher: { '@id': `${profile.url}/#person` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    isPartOf: { '@id': `${profile.url}/#website` },
    keywords: post.tags.join(', '),
    articleSection: post.tags[0],
    wordCount: post.wordCount,
    ...(post.about && post.about.length > 0
      ? {
          about: post.about.map((entity) => ({
            '@type': 'Thing',
            name: entity.name,
            ...(entity.sameAs && entity.sameAs.length > 0
              ? { sameAs: entity.sameAs }
              : {}),
          })),
        }
      : {}),
    inLanguage: 'en',
  }
}

export interface BreadcrumbItem {
  name: string
  url: string
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function profilePageJsonLd(recentPosts: BlogPost[] = []) {
  const url = `${profile.url}/about`

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${url}/#profilepage`,
    url,
    name: `About ${profile.name}`,
    description: profile.shortBio,
    dateModified: profile.updated,
    isPartOf: { '@id': `${profile.url}/#website` },
    mainEntity: person,
    ...(recentPosts.length > 0
      ? {
          hasPart: recentPosts.map((post) => ({
            '@type': 'Article',
            headline: post.title,
            url: `${profile.url}/blog/${post.slug}`,
            datePublished: post.date,
            author: { '@id': `${profile.url}/#person` },
          })),
        }
      : {}),
  }
}

/**
 * The hire page is the only page that offers work, so it is the only place that
 * claims a service and a coverage area. `Service.areaServed` is the property a
 * search engine reads for an "X in <city>" query, and `Person.seeks` is how an
 * open-to-work signal is expressed, so both are emitted here and nowhere else.
 */
export function hireJsonLd() {
  const url = `${siteConfig.url}/hire`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}/#webpage`,
        url,
        name: hire.title,
        description: hire.description,
        isPartOf: { '@id': `${profile.url}/#website` },
        about: { '@id': `${profile.url}/#person` },
        mainEntity: { '@id': `${url}/#service` },
        breadcrumb: { '@id': `${url}/#breadcrumb` },
        inLanguage: 'en',
      },
      {
        '@type': 'Service',
        '@id': `${url}/#service`,
        name: 'AI and machine learning engineering',
        description: hire.summary,
        serviceType: [
          'AI engineering',
          'Machine learning engineering',
          'Large language model systems',
          'Retrieval augmented generation',
          'Data engineering',
          'Full-stack web development',
        ],
        provider: { '@id': `${profile.url}/#person` },
        areaServed: [
          { '@type': 'City', name: profile.location.city },
          { '@type': 'Country', name: profile.location.country },
          { '@type': 'Place', name: 'Remote' },
        ],
      },
      {
        ...person,
        seeks: {
          '@type': 'Demand',
          name: 'Full-time AI and machine learning engineering roles and contract work',
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: profile.url },
          { '@type': 'ListItem', position: 2, name: 'Hire', item: url },
        ],
      },
    ],
  }
}
