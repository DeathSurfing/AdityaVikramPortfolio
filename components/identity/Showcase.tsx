import Image from 'next/image';
import Link from 'next/link';

import { StatePanel } from '@/components/ui/StatePanel';
import type { Project } from '@/data/projects';
import { ProjectLinks } from './ProjectRow';

function projectInitials(name: string) {
  return name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase() || 'PR';
}

export default function Showcase({
  projects,
  headingLevel = 3,
}: {
  projects: Project[];
  headingLevel?: 2 | 3;
}) {
  if (projects.length === 0) {
    return (
      <StatePanel
        tone="empty"
        compact
        eyebrow="Projects"
        title="No projects listed yet"
        description="Selected engineering work and open-source projects will appear here once published."
      />
    );
  }

  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <div className="showcase grid">
      {projects.map((project) => (
        <article key={project.slug} className="card showcase-card">
          <div className="frame showcase-media" data-visual>
            {project.image ? (
              <Image
                src={project.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 45vw, (min-width: 640px) 50vw, 100vw"
                className="showcase-img"
              />
            ) : (
              <div className="project-monogram size-full border-0" aria-hidden="true">
                <span>{projectInitials(project.name)}</span>
              </div>
            )}
          </div>
          <div className="showcase-body">
            {project.technologies.length > 0 && (
              <p className="showcase-tech">{project.technologies.slice(0, 4).join('\u00a0· ')}</p>
            )}
            <Heading className="showcase-title">
              <Link href={`/projects/${project.slug}`}>{project.name}</Link>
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
