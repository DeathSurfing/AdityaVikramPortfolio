import type { Experience } from '@/data/identity';

// Roles as dated rows: when and what kind, the role and company, what it did.
export default function Ledger({
  items,
  showLocation = false,
}: {
  items: Experience[];
  showLocation?: boolean;
}) {
  return (
    <ol className="ledger">
      {items.map((exp) => (
        <li key={`${exp.role}-${exp.company}`} className="ledger-row">
          <div className="ledger-meta">
            <span>{exp.duration}</span>
            <span className="ledger-type">{exp.type}</span>
            {showLocation && <span>{exp.location}</span>}
          </div>
          <div className="ledger-head">
            <h3 className="ledger-role">{exp.role}</h3>
            <p className="ledger-company">{exp.company}</p>
          </div>
          <p className="ledger-summary">{exp.summary}</p>
        </li>
      ))}
    </ol>
  );
}
