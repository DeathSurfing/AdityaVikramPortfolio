import Image from 'next/image';
import Link from 'next/link';

import { NewTabHint } from '@/components/NewTabHint';
import type { Project } from '@/data/projects';

export interface ProjectResourceLink {
  kind: 'live' | 'writeup' | 'source' | 'registry' | 'dataset' | 'model';
  label: string;
  heroLabel: string;
  href: string;
  internal: boolean;
}

// Single source of truth for outbound and write-up links across cards,
// index rows, and project detail heroes. Internal /blog/* URLs are labeled
// as write-ups rather than live demos.
export function getProjectResourceLinks(project: Project): ProjectResourceLink[] {
  const links: ProjectResourceLink[] = [];
  if (project.live) {
    const internal = project.live.startsWith('/');
    links.push({
      kind: internal ? 'writeup' : 'live',
      label: internal ? 'Write-up' : 'Live',
      heroLabel: internal ? 'Read write-up' : 'Visit live site',
      href: project.live,
      internal,
    });
  }
  if (project.repository) {
    links.push({
      kind: 'source',
      label: 'Source',
      heroLabel: 'View source',
      href: project.repository,
      internal: false,
    });
  }
  if (project.registry) {
    links.push({
      kind: 'registry',
      label: 'Registry',
      heroLabel: 'View package',
      href: project.registry,
      internal: false,
    });
  }
  if (project.dataset) {
    links.push({
      kind: 'dataset',
      label: 'Dataset',
      heroLabel: 'View dataset',
      href: project.dataset,
      internal: false,
    });
  }
  if (project.modelCard) {
    links.push({
      kind: 'model',
      label: 'Model',
      heroLabel: 'View model card',
      href: project.modelCard,
      internal: false,
    });
  }
  return links;
}

function projectInitials(name: string) {
  return name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase() || 'PR';
}

// One project as a row of an index: number, name, one line, stack, links.
export default function ProjectRow({ project, index }: { project: Project; index: number }) {
  const detailHref = `/projects/${project.slug}`;
  return (
    <li className="project-row">
      <span className="project-row-num" aria-hidden>
        {String(index).padStart(2, '0')}
      </span>
      <div className="project-row-main">
        <h3 className="project-row-title">
          <Link href={detailHref}>
            {project.image ? (
              <Image
                src={project.image}
                alt=""
                width={1200}
                height={630}
                sizes="(min-width: 1024px) 112px, 80px"
                className="project-row-art"
              />
            ) : (
              <span className="project-row-art project-monogram p-2" aria-hidden="true">
                <span className="text-xl leading-none">{projectInitials(project.name)}</span>
              </span>
            )}
            <span>{project.name}</span>
            <span className="project-row-arrow" aria-hidden>→</span>
          </Link>
        </h3>
        <p className="project-row-desc">{project.description}</p>
      </div>
      {project.technologies.length > 0 && (
        <p className="project-row-tech">{project.technologies.slice(0, 4).join('\u00a0· ')}</p>
      )}
      <ProjectLinks project={project} />
    </li>
  );
}

export function ProjectLinks({ project }: { project: Project }) {
  const links = getProjectResourceLinks(project);
  if (links.length === 0) return null;

  return (
    <span className="project-row-links">
      {links.map((link) => {
        if (link.internal) {
          return (
            <Link key={link.kind} href={link.href} className="link-chip">
              <span>{link.label}</span>
              <span className="sr-only"> for {project.name}</span>
              <span className="arrow" aria-hidden>→</span>
            </Link>
          );
        }
        return (
          <a
            key={link.kind}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="link-chip"
          >
            <span>{link.label}</span>
            <span className="sr-only"> for {project.name}</span>
            <NewTabHint />
            <span className="arrow" aria-hidden>↗</span>
          </a>
        );
      })}
    </span>
  );
}
