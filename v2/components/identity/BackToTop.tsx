'use client';

export default function BackToTop() {
  const scrollToTop = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <button type="button" onClick={scrollToTop} className="footer-link">
      top ↑
    </button>
  );
}
