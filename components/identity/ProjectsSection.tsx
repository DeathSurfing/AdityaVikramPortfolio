import Link from 'next/link';

import { StatePanel } from '@/components/ui/StatePanel';
import { projects } from '@/data/projects';
import { pluralize } from '@/lib/format';
import ProjectRow from './ProjectRow';
import { Section } from './Section';
import Showcase from './Showcase';

export default function ProjectsSection() {
  const featuredSlugs = new Set(['featrs', 'bare-metal-kubernetes-cluster']);
  const featured = projects.filter((project) => featuredSlugs.has(project.slug));
  const remaining = projects.filter((project) => !featuredSlugs.has(project.slug));
  const visible = remaining.slice(0, 4);
  const extra = remaining.slice(4);

  if (projects.length === 0) {
    return (
      <Section
        id="projects"
        index="04"
        label="// selected projects"
        action={
          <Link href="/projects" className="link-chip">
            <span>All projects</span>
            <span className="arrow" aria-hidden>→</span>
          </Link>
        }
      >
        <StatePanel
          tone="empty"
          compact
          eyebrow="Projects"
          title="No projects listed yet"
          description="Selected engineering work and open-source releases will appear here once published."
        />
      </Section>
    );
  }

  const hasFeatured = featured.length > 0;
  const hasRemaining = visible.length > 0;

  const remainingList = hasRemaining ? (
    <>
      <ol className="project-index">
        {visible.map((project, i) => (
          <ProjectRow key={project.slug} project={project} index={i + 1} />
        ))}
      </ol>

      {extra.length > 0 && (
        <details className="more-block">
          <summary>
            {pluralize(extra.length, { one: '{n} more project', many: '{n} more projects' })}
          </summary>
          <ol className="project-index mt-4" start={visible.length + 1}>
            {extra.map((project, i) => (
              <ProjectRow key={project.slug} project={project} index={visible.length + i + 1} />
            ))}
          </ol>
        </details>
      )}
    </>
  ) : undefined;

  return (
    <Section
      id="projects"
      hm={hasFeatured && hasRemaining ? 2 : undefined}
      index="04"
      label="// selected projects"
      action={
        <Link href="/projects" className="link-chip">
          <span>All projects</span>
          <span className="arrow" aria-hidden>→</span>
        </Link>
      }
      second={hasFeatured ? remainingList : undefined}
    >
      {hasFeatured ? <Showcase projects={featured} /> : remainingList}
    </Section>
  );
}
