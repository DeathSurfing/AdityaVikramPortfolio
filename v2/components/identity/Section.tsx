import type { ReactNode } from 'react';

interface SectionProps {
  id?: string;
  label: string;
  // Two-digit chapter number shown beside the heading. Optional so inner
  // pages can use the same header without numbering.
  index?: string;
  // A short line set opposite the heading on wide screens.
  intro?: ReactNode;
  // A link set at the end of the header row (for example "All posts").
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  // Wrap the content in the page container. The home page places sections
  // directly in <main> so each one can own its width; inner pages already
  // sit inside a container.
  contained?: boolean;
}

export function Section({
  id,
  label,
  index,
  intro,
  action,
  children,
  className,
  contained = false,
}: SectionProps) {
  // Labels are written "// name" in the callers; the slashes were decoration.
  const visible = label.replace(/^\/\/\s*/, '');
  const headingId = id ? `${id}-heading` : undefined;

  const content = (
    <>
      <header className="section-head">
        <div className="section-title-row">
          {index && (
            <span className="section-index" aria-hidden>
              {index}
            </span>
          )}
          <h2 id={headingId} className="section-label">
            {visible}
          </h2>
          {action && <div className="section-action">{action}</div>}
        </div>
        {intro && <div className="section-intro">{intro}</div>}
      </header>
      <div className="section-body">{children}</div>
    </>
  );

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`section${className ? ` ${className}` : ''}`}
    >
      {contained ? <div className="shell section-inner">{content}</div> : content}
    </section>
  );
}
