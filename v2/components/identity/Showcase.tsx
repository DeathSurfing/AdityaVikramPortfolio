import Image from 'next/image';
import Link from 'next/link';

import type { Project } from '@/data/projects';
import ClusterDiagram from './ClusterDiagram';

// A drawn visual stands in where the project's own image is only a logo.
const showcaseVisuals: Record<string, () => React.ReactElement> = {
  'bare-metal-kubernetes-cluster': ClusterDiagram,
};

// Large cards for the projects that have a picture.
export default function Showcase({
  projects,
  headingLevel = 3,
}: {
  projects: Project[];
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <div className="showcase grid">
      {projects.map((project) => (
        <article key={project.slug} className="card showcase-card">
          <Link
            href={`/projects/${project.slug}`}
            className="frame showcase-media"
              data-visual
            aria-label={`Open ${project.name}`}
            tabIndex={-1}
          >
            {showcaseVisuals[project.slug] ? (
              showcaseVisuals[project.slug]()
            ) : (
              <Image
                src={project.image as string}
                alt={`${project.name} preview`}
                fill
                sizes="(min-width: 900px) 40rem, 100vw"
                className="showcase-img"
              />
            )}
          </Link>
          <div className="showcase-body">
            <p className="showcase-tech">{project.technologies.slice(0, 4).join(' · ')}</p>
            <Heading className="showcase-title">
              <Link href={`/projects/${project.slug}`}>{project.name}</Link>
            </Heading>
            <p className="showcase-desc">{project.description}</p>
            <div className="showcase-links">
              <Link href={`/projects/${project.slug}`} className="project-detail-link">
                View project <span className="sr-only">{project.name}</span>
                <span aria-hidden>↗</span>
              </Link>
              {project.live && (
                <a
                  href={project.live}
                  target={project.live.startsWith('/') ? undefined : '_blank'}
                  rel={project.live.startsWith('/') ? undefined : 'noopener noreferrer'}
                  className="action-link"
                >
                  live <span className="sr-only">{project.name}</span>
                  <span className="arrow" aria-hidden>
                    ↗
                  </span>
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
