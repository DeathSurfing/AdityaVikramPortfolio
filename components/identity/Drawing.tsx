import drawings from '@/data/drawings.json';

export type DrawingName = keyof typeof drawings;

// A page illustration, inlined so it takes the site's colors and needs no
// request. The paths are traced by `bun run thumbnails --pages`.
export default function Drawing({ name }: { name: DrawingName }) {
  const { viewBox, yellow, ivory } = drawings[name];
  return (
    <svg
      className="drawing"
      viewBox={viewBox}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      <path className="drawing-yellow" d={yellow} />
      <path className="drawing-ivory" d={ivory} />
    </svg>
  );
}
