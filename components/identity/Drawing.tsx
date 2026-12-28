import drawings from '@/data/drawings.json';

export type DrawingName = keyof typeof drawings;

// Reserve the traced aspect ratio before the lazy SVG loads.
export default function Drawing({ name }: { name: DrawingName }) {
  const [, , width, height] = drawings[name].viewBox.split(' ').map(Number);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Already a scalable, two-color SVG.
    <img
      className="drawing"
      src={`/drawings/${name}.svg`}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      width={width}
      height={height}
    />
  );
}
