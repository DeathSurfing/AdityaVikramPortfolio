import Image from 'next/image';
import Link from 'next/link';

import type { Project } from '@/data/projects';
import { ProjectLinks } from './ProjectRow';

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
            <Image
              src={project.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 45vw, (min-width: 640px) 50vw, 100vw"
              className="showcase-img"
            />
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
              <ProjectLinks project={project} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
