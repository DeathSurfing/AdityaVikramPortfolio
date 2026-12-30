'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

/* Curtain panels: warm near-black layers ending in the signal colour. */
const PANELS = ['#121210', '#181815', '#1e1c18', '#2a2823', '#ffcc00'];
const STAGGER = 35; // ms
const TOTAL_MS = 350 + STAGGER * (PANELS.length - 1);

/**
 * Page-transition curtain. Starts navigation immediately instead of stalling
 * behind a blocking overlay, preserves URL hashes for deep links, and cleans
 * up every timer on unmount or route changes.
 */
export default function PageWipe() {
  const router = useRouter();
  const pathname = usePathname();

  const pathnameRef = useRef(pathname);
  const timer = useRef<number | undefined>(undefined);
  const pendingRef = useRef(false);
  const [phase, setPhase] = useState<'idle' | 'cover' | 'reveal'>('idle');

  const reveal = useCallback(() => {
    window.clearTimeout(timer.current);
    pendingRef.current = false;
    setPhase('reveal');
    timer.current = window.setTimeout(() => setPhase('idle'), TOTAL_MS);
  }, []);

  useEffect(() => {
    if (pathnameRef.current === pathname) return;
    pathnameRef.current = pathname;
    // The router handles fragment targets, including those that mount later.
    if (!window.location.hash) {
      document.getElementById('main')?.focus({ preventScroll: true });
      if (pendingRef.current) window.scrollTo(0, 0);
    }
    if (pendingRef.current) reveal();
  }, [pathname, reveal]);

  /* Intercept internal link clicks → start navigation immediately + brief non-blocking wipe */
  useEffect(() => {
    const cancel = () => {
      window.clearTimeout(timer.current);
      pendingRef.current = false;
      setPhase('idle');
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      const anchor = e.target instanceof Element ? e.target.closest('a') : null;
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || !href.startsWith('/')) return;
      if (anchor.getAttribute('type') === 'text/markdown') return;

      const url = new URL(href, window.location.origin);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === pathnameRef.current) {
        cancel();
        return;
      }

      // Non-page resources keep their native navigation.
      if (
        url.pathname.startsWith('/api/') ||
        url.pathname.startsWith('/uploads/') ||
        url.pathname.startsWith('/.well-known/') ||
        url.pathname === '/feed.xml' ||
        url.pathname === '/sitemap.xml' ||
        url.pathname === '/openapi.json'
      ) {
        return;
      }

      e.preventDefault();
      cancel();
      const destination = url.pathname + url.search + url.hash;
      if (url.hash || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        router.push(destination);
        return;
      }

      pendingRef.current = true;
      setPhase('cover');
      timer.current = window.setTimeout(reveal, 900);
      router.push(destination);
    };

    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', cancel);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', cancel);
      window.clearTimeout(timer.current);
    };
  }, [router, reveal]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-wipe flex"
    >
      {PANELS.map((color, i) => {
        const delay = `${(phase === 'reveal' ? PANELS.length - 1 - i : i) * STAGGER}ms`;
        return (
          <div
            key={color}
            className="wipe-panel h-full flex-1"
            style={{ backgroundColor: color, animationDelay: delay }}
            data-cover={phase === 'cover'}
            data-reveal={phase === 'reveal'}
          />
        );
      })}
    </div>
  );
}
