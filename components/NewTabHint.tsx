// Said after the name of every link that opens a new tab, so the change of
// context is not a surprise to someone who cannot see it happen.
export function NewTabHint() {
  return <span className="sr-only"> (opens in a new tab)</span>;
}
