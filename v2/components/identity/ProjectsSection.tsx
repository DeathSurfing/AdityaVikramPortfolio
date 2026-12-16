import Image from 'next/image';
import Link from 'next/link';

import { projects } from '@/data/projects';
import ClusterDiagram from './ClusterDiagram';
import ProjectRow from './ProjectRow';
import { Section } from './Section';

// A drawn visual stands in where the project's own image is only a logo.
const showcaseVisuals: Record<string, () => React.ReactElement> = {
  'bare-metal-kubernetes-cluster': ClusterDiagram,
};

export default function ProjectsSection() {
  const featured = projects.filter((project) => Boolean(project.image));
  const remaining = projects.filter((project) => !project.image);
  const visible = remaining.slice(0, 4);
  const extra = remaining.slice(4);

  return (
    <Section
      contained
      id="projects"
      index="04"
      label="// selected projects"
      action={
        <Link href="/projects" className="action-link">
          All projects <span className="arrow" aria-hidden>→</span>
        </Link>
      }
    >
      <div className="flex flex-col gap-12">
        {featured.length > 0 && (
          <div className="showcase">
            {featured.map((project) => (
              <article key={project.slug} className="showcase-card">
                <Link
                  href={`/projects/${project.slug}`}
                  className="showcase-media"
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
                  <p className="showcase-tech">
                    {project.technologies.slice(0, 4).join(' · ')}
                  </p>
                  <h3 className="showcase-title">
                    <Link href={`/projects/${project.slug}`}>{project.name}</Link>
                  </h3>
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
                        <span className="arrow" aria-hidden>↗</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <ol className="project-index">
          {visible.map((project, i) => (
            <ProjectRow key={project.slug} project={project} index={i + 1} />
          ))}
        </ol>

        {extra.length > 0 && (
          <details className="more-block">
            <summary>More projects ({extra.length})</summary>
            <ol className="project-index mt-4" start={visible.length + 1}>
              {extra.map((project, i) => (
                <ProjectRow
                  key={project.slug}
                  project={project}
                  index={visible.length + i + 1}
                />
              ))}
            </ol>
          </details>
        )}
      </div>
    </Section>
  );
}
