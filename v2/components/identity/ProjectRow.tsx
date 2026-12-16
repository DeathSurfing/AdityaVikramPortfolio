import Link from 'next/link';

import type { Project } from '@/data/projects';

// One project as a row of an index: number, name, one line, stack, links.
export default function ProjectRow({ project, index }: { project: Project; index: number }) {
  const detailHref = `/projects/${project.slug}`;
  const external = [
    project.live && { label: 'live', href: project.live },
    project.repository && { label: 'source', href: project.repository },
    project.registry && { label: 'registry', href: project.registry },
    project.dataset && { label: 'dataset', href: project.dataset },
    project.modelCard && { label: 'model', href: project.modelCard },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <li className="project-row">
      <span className="project-row-num" aria-hidden>
        {String(index).padStart(2, '0')}
      </span>
      <div className="project-row-main">
        <h3 className="project-row-title">
          <Link href={detailHref}>
            {project.name}
            <span className="project-row-arrow" aria-hidden>↗</span>
          </Link>
        </h3>
        <p className="project-row-desc">{project.description}</p>
      </div>
      <p className="project-row-tech">{project.technologies.slice(0, 4).join(' · ')}</p>
      <span className="project-row-links">
        {external.map((link) => {
          const internal = link.href.startsWith('/');
          return (
            <a
              key={link.label}
              href={link.href}
              {...(internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
              className="action-link"
            >
              {link.label}
              <span className="sr-only"> for {project.name}</span>
              <span className="arrow" aria-hidden>↗</span>
            </a>
          );
        })}
      </span>
    </li>
  );
}
