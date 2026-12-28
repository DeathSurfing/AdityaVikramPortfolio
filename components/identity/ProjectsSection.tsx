import Link from 'next/link';

import { projects } from '@/data/projects';
import ProjectRow from './ProjectRow';
import { Section } from './Section';
import Showcase from './Showcase';

export default function ProjectsSection() {
  const featuredSlugs = new Set(['featrs', 'bare-metal-kubernetes-cluster']);
  const featured = projects.filter((project) => featuredSlugs.has(project.slug));
  const remaining = projects.filter((project) => !featuredSlugs.has(project.slug));
  const visible = remaining.slice(0, 4);
  const extra = remaining.slice(4);

  return (
    <Section
      id="projects"
      hm={2}
      index="04"
      label="// selected projects"
      action={
        <Link href="/projects" className="link-chip">
          <span>All projects</span>
          <span className="arrow" aria-hidden>→</span>
        </Link>
      }
      second={
        <>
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
                  <ProjectRow key={project.slug} project={project} index={visible.length + i + 1} />
                ))}
              </ol>
            </details>
          )}
        </>
      }
    >
      {featured.length > 0 && (
        <Showcase projects={featured} sizes="(min-width: 640px) 45vw, 92vw" />
      )}
    </Section>
  );
}
