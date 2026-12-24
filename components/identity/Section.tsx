import type { ReactNode } from 'react';
import Doodle, { type Drawing } from './Doodle';

interface HeadProps {
  label: string;
  // Two-digit chapter number shown beside the heading.
  index?: string;
  // A short line set opposite the heading on wide screens.
  intro?: ReactNode;
  // A link set at the end of the header row (for example "All posts").
  action?: ReactNode;
  headingId?: string;
  drawing?: Drawing;
}

// Labels are written "// name" in the callers; the slashes were decoration.
function visibleLabel(label: string) {
  return label.replace(/^\/\/\s*/, '');
}

export function SectionHead({ label, index, intro, action, headingId, drawing }: HeadProps) {
  return (
    // A div, not a header: in the footer a header would count as a second
    // site banner for screen readers.
    <div className="section-head">
      <div className="section-title-row">
        {index && (
          <span className="section-index" aria-hidden>
            {index}
          </span>
        )}
        <h2 id={headingId} className="section-label">
          {visibleLabel(label)}
          {drawing && <Doodle name={drawing} />}
        </h2>
        {action && <div className="section-action">{action}</div>}
      </div>
      {intro && <div className="section-intro">{intro}</div>}
    </div>
  );
}

interface SectionProps extends Omit<HeadProps, 'headingId'> {
  id?: string;
  children: ReactNode;
  className?: string;
  // Screens the section fills on a desktop (1 or 2). On a phone a section is
  // at least one screen and grows with its content; `hm: 2` holds one that
  // runs past a screen and a half to exactly two.
  h?: 1 | 2;
  hm?: 1 | 2 | 3;
  // Skip the screen rhythm: a long read or a long list that cannot be cut
  // into screens.
  free?: boolean;
  // A two-screen section in two groups: `children` (with the heading) fill
  // the first screen and `second` the next one.
  second?: ReactNode;
}

export function Section({
  id,
  label,
  index,
  intro,
  action,
  drawing,
  children,
  className,
  h,
  hm,
  free,
  second,
}: SectionProps) {
  const headingId = id ? `${id}-heading` : undefined;
  const screens = second ? 2 : (h ?? 1);
  const classes = [
    'section',
    second ? 'g2' : '',
    screens === 2 ? 'screens-2' : '',
    hm === 2 ? 'screens-m2' : hm === 3 ? 'screens-m3' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  const head = (
    <SectionHead label={label} index={index} intro={intro} action={action} headingId={headingId} drawing={drawing} />
  );

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={classes}
      data-screen={free ? 'free' : undefined}
    >
      <div className="wrap">
        {second ? (
          <>
            <div className="group">
              {head}
              {children}
            </div>
            <div className="group">{second}</div>
          </>
        ) : (
          <>
            {head}
            <div className="section-body">{children}</div>
          </>
        )}
      </div>
    </section>
  );
}
