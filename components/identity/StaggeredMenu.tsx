'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { NewTabHint } from '@/components/NewTabHint';
import './StaggeredMenu.css';

// Navigation works immediately through CSS [data-open] rules; gsap only
// enhances the open/close choreography once loaded and never gates usability.
import type { gsap as GsapInstance } from 'gsap';

type Gsap = typeof GsapInstance;

let animationLibrary: Gsap | undefined;
let gsapPromise: Promise<Gsap> | null = null;
function loadGsap(): Promise<Gsap> {
  gsapPromise ??= import('gsap')
    .then((m) => {
      animationLibrary = m.gsap;
      return m.gsap;
    })
    .catch((err) => {
      // Clear failed import so a later retry can recover if the network returns.
      gsapPromise = null;
      throw err;
    });
  return gsapPromise;
}

interface StaggeredMenuItem {
  label: string;
  link: string;
}

interface StaggeredMenuSocialItem {
  label: string;
  link: string;
}

interface StaggeredMenuProps {
  position?: 'left' | 'right';
  colors?: string[];
  items?: StaggeredMenuItem[];
  socialItems?: StaggeredMenuSocialItem[];
  displaySocials?: boolean;
  displayItemNumbering?: boolean;
  menuButtonColor?: string;
  openMenuButtonColor?: string;
  accentColor?: string;
  changeMenuColorOnOpen?: boolean;
  isFixed?: boolean;
  closeOnClickAway?: boolean;
  onMenuOpen?: () => void;
  onMenuClose?: () => void;
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function StaggeredMenu({
  position = 'right',
  colors = ['var(--primary)', 'var(--muted-foreground)'],
  items = [],
  socialItems = [],
  displaySocials = true,
  displayItemNumbering = true,
  menuButtonColor = '#e5e5e5',
  openMenuButtonColor = '#e5e5e5',
  accentColor = '#ffcc00',
  changeMenuColorOnOpen = true,
  isFixed = false,
  closeOnClickAway = true,
  onMenuOpen,
  onMenuClose,
}: StaggeredMenuProps) {
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const panelRef = useRef<HTMLElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const safeItems = items.length ? items : [{ label: 'Home', link: '/' }];

  // CSS owns the panel, toggle and backdrop. Loading GSAP never replays a
  // previous click. Once cached it can stagger the contents on the next open.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel || prefersReducedMotion()) return;
    const gsap = animationLibrary;
    if (!gsap) {
      void loadGsap().catch(() => { /* The CSS transition is sufficient. */ });
      return;
    }
    const context = gsap.context(() => {
      gsap.from('.sm-panel-itemLabel', {
        yPercent: 110,
        rotate: 8,
        duration: 0.28,
        ease: 'power4.out',
        stagger: 0.025,
      });
      const socials = panel.querySelectorAll('.sm-socials-title, .sm-socials-link');
      if (socials.length) {
        gsap.from(socials, {
          y: 20,
          opacity: 0,
          duration: 0.22,
          ease: 'power3.out',
          stagger: 0.025,
          clearProps: 'opacity,transform',
        });
      }
    }, panel);
    // Revert cancels pending tweens and restores styles on close or unmount.
    return () => context.revert();
  }, [open]);

  const closeMenu = useCallback(() => {
    if (!openRef.current) return;
    if (panelRef.current?.contains(document.activeElement)) {
      toggleBtnRef.current?.focus();
    }
    openRef.current = false;
    setOpen(false);
    onMenuClose?.();
  }, [onMenuClose]);

  function toggleMenu() {
    if (openRef.current) return closeMenu();
    openRef.current = true;
    setOpen(true);
    onMenuOpen?.();
  }

  // Close the mobile menu automatically if the viewport widens past 900px so
  // background inertness can never remain trapped when the toggle hides.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const handleViewport = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches && openRef.current) {
        closeMenu();
      }
    };
    handleViewport(mq);
    mq.addEventListener('change', handleViewport);
    return () => mq.removeEventListener('change', handleViewport);
  }, [closeMenu]);

  useEffect(() => {
    if (!closeOnClickAway || !open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node) &&
        toggleBtnRef.current &&
        !toggleBtnRef.current.contains(event.target as Node)
      ) {
        closeMenu();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [closeOnClickAway, open, closeMenu]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const background = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.skip-link:not([inert]), .site-header-inner:not([inert]), main:not([inert]), .site-footer:not([inert])',
      ),
    );
    background.forEach((element) => element.setAttribute('inert', ''));

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        toggleBtnRef.current?.focus();
        closeMenu();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      background.forEach((element) => element.removeAttribute('inert'));
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, closeMenu]);

  return (
    <div
      className={isFixed ? 'staggered-menu-wrapper staggered-menu-fixed' : 'staggered-menu-wrapper'}
      style={{
        '--sm-accent': accentColor,
        '--sm-color': menuButtonColor,
        '--sm-open-color': changeMenuColorOnOpen ? openMenuButtonColor : menuButtonColor,
      } as React.CSSProperties}
      data-position={position}
      data-open={open || undefined}
    >
      <div className="sm-prelayers" aria-hidden="true">
        {(() => {
          const raw =
            colors && colors.length
              ? colors.slice(0, 4)
              : ['#1e1e22', '#35353c'];
          const arr = [...raw];
          if (arr.length >= 3) {
            const mid = Math.floor(arr.length / 2);
            arr.splice(mid, 1);
          }
          return arr.map((c, i) => (
            <div key={i} className="sm-prelayer" style={{ background: c }} />
          ));
        })()}
      </div>
      <div className="staggered-menu-header">
        <button
          ref={toggleBtnRef}
          className="sm-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="staggered-menu-panel"
          onClick={toggleMenu}
          type="button"
        >
          <span className="sm-toggle-textWrap" aria-hidden="true">
            <span className="sm-toggle-textInner">
              <span className="sm-toggle-line">Menu</span>
              <span className="sm-toggle-line">Close</span>
            </span>
          </span>
          <span className="sm-icon" aria-hidden="true">
            <span className="sm-icon-line" />
            <span className="sm-icon-line sm-icon-line-v" />
          </span>
        </button>
      </div>

      <nav
        id="staggered-menu-panel"
        ref={panelRef}
        className="staggered-menu-panel"
        aria-label="Menu"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="sm-panel-inner">
          <ul
            className="sm-panel-list"
            data-numbering={displayItemNumbering || undefined}
          >
            {safeItems.map((it, idx) => (
              <li className="sm-panel-itemWrap" key={it.label + idx}>
                <a
                  className="sm-panel-item"
                  href={it.link}
                  aria-current={
                    pathname === it.link ||
                    (it.link !== '/' && pathname.startsWith(`${it.link}/`))
                      ? 'page'
                      : undefined
                  }
                  data-index={idx + 1}
                  onClick={(e) => {
                    if (e.defaultPrevented) {
                      closeMenu();
                      return;
                    }
                    if (
                      e.metaKey ||
                      e.ctrlKey ||
                      e.shiftKey ||
                      e.altKey ||
                      e.button !== 0
                    ) {
                      return;
                    }
                    e.preventDefault();
                    closeMenu();
                    if (it.link === pathname) window.scrollTo(0, 0);
                    router.push(it.link);
                  }}
                >
                  <span className="sm-panel-itemLabel">{it.label}</span>
                </a>
              </li>
            ))}
          </ul>
          {displaySocials && socialItems && socialItems.length > 0 && (
            <div className="sm-socials">
              <p id="sm-socials-title" className="sm-socials-title">Socials</p>
              <ul className="sm-socials-list" aria-labelledby="sm-socials-title">
                {socialItems.map((s, i) => (
                  <li key={s.label + i} className="sm-socials-item">
                    <a
                      href={s.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sm-socials-link"
                    >
                      {s.label}
                      <NewTabHint />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}

export default StaggeredMenu;
