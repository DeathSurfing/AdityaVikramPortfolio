import Image from 'next/image';
import Link from 'next/link';

import type { Project } from '@/data/projects';

export default function ProjectCard({
  project,
  variant = 'compact',
  headingLevel = 3,
}: {
  project: Project;
  variant?: 'feature' | 'compact';
  headingLevel?: 2 | 3;
}) {
  const detailHref = `/projects/${project.slug}`;
  const feature = variant === 'feature';
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  return (
    <article
      className={`project-card${feature ? ' project-card--feature' : ' project-card--compact'}${feature && !project.image ? ' project-card--text' : ''}`}
    >
      {feature && project.image && (
        <Link
          href={detailHref}
          className="project-media"
          aria-label={`Open ${project.name}`}
          tabIndex={-1}
        >
          <Image
            src={project.image}
            alt={`${project.name} preview`}
            fill
            sizes="(min-width: 760px) 36rem, 100vw"
            className="object-cover"
            loading="eager"
          />
        </Link>
      )}

      <div className="project-card-heading">
        <Heading className="project-card-title">
          <Link href={detailHref}>{project.name}</Link>
        </Heading>
      </div>

      <p className={'project-card-description'}>
        {project.description}
      </p>

      <p className="project-tech">
        {project.technologies.slice(0, feature ? 4 : 3).join(', ')}
      </p>

      <div className="project-card-footer">
        {feature && (
          <Link href={detailHref} className="project-detail-link">
            Read about it<span className="sr-only">: {project.name}</span>
          </Link>
        )}
        <span className="flex flex-wrap items-center gap-3">
          {project.live && (
            <a
              href={project.live}
              target={project.live.startsWith('/') ? undefined : '_blank'}
              rel={project.live.startsWith('/') ? undefined : 'noopener noreferrer'}
              className="action-link"
            >
              Live site <span className="arrow" aria-hidden>↗</span>
            </a>
          )}
          {project.repository && (
            <a
              href={project.repository}
              target="_blank"
              rel="noopener noreferrer"
              className="action-link"
            >
              Source <span className="arrow" aria-hidden>↗</span>
            </a>
          )}
          {project.registry && (
            <a
              href={project.registry}
              target="_blank"
              rel="noopener noreferrer"
              className="action-link"
            >
              Registry <span className="arrow" aria-hidden>↗</span>
            </a>
          )}
          {project.dataset && (
            <a href={project.dataset} target="_blank" rel="noopener noreferrer" className="action-link">
              Dataset <span className="arrow" aria-hidden>↗</span>
            </a>
          )}
          {project.modelCard && (
            <a href={project.modelCard} target="_blank" rel="noopener noreferrer" className="action-link">
              Model card <span className="arrow" aria-hidden>↗</span>
            </a>
          )}
        </span>
      </div>
    </article>
  );
}
