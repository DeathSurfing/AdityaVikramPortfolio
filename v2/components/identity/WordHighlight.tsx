'use client';

import { useEffect, useRef } from 'react';

// One statement whose words turn from grey to ink as it crosses the middle of
// the screen. The words are server-rendered as plain text in spans, so the
// sentence is indexed and readable without script; reduced motion shows it
// in full ink.
export default function WordHighlight({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const words = Array.from(root.querySelectorAll<HTMLSpanElement>('.wh-word'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      words.forEach((w) => w.classList.add('is-on'));
      return;
    }
    root.classList.add('wh-live');

    let lit = -1;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.85;
      const end = vh * 0.45;
      const t = Math.min(1, Math.max(0, (start - r.top) / Math.max(1, start - end + r.height)));
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const k = atEnd ? words.length : Math.round(t * words.length);
      if (k === lit) return;
      lit = k;
      words.forEach((w, i) => w.classList.toggle('is-on', i < k));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const words = text.split(' ');

  return (
    <p ref={ref} className={`wh${className ? ` ${className}` : ''}`} data-moment="word-highlight">
      {words.map((word, i) => (
        <span key={i}>
          <span className="wh-word">{word}</span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}
