'use client';

export default function BackToTop() {
  const scrollToTop = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('main')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <button type="button" onClick={scrollToTop} className="footer-link footer-top" aria-label="Back to top">
      <span>top</span>
      <span className="arrow" aria-hidden>↑</span>
    </button>
  );
}
