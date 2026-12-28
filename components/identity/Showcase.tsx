import Image from 'next/image';
import Link from 'next/link';

import type { Project } from '@/data/projects';
import { ProjectLinks } from './ProjectRow';

export default function Showcase({
  projects,
  headingLevel = 3,
  sizes = '(min-width: 1024px) 30vw, (min-width: 640px) 48vw, 92vw',
}: {
  projects: Project[];
  headingLevel?: 2 | 3;
  sizes?: string;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <div className="showcase grid">
      {projects.map((project) => (
        <article key={project.slug} className="card showcase-card">
          <div className="frame showcase-media" data-visual>
            <Image
              src={project.image}
              alt=""
              fill
              sizes={sizes}
              className="showcase-img"
            />
          </div>
          <div className="showcase-body">
            <p className="showcase-tech">{project.technologies.slice(0, 4).join('\u00a0· ')}</p>
            <Heading className="showcase-title">
              <Link href={`/projects/${project.slug}`} prefetch={false}>{project.name}</Link>
            </Heading>
            <p className="showcase-desc">{project.description}</p>
            <div className="showcase-links">
              <span className="card-cta" aria-hidden="true">
                <span>View project</span>
                <span className="arrow">→</span>
              </span>
              <ProjectLinks project={project} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
