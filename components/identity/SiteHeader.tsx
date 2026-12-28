'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { profile } from '@/data/profile';

const nav = [
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/experience', label: 'Experience' },
  { href: '/blog', label: 'Blog' },
  { href: '/resume', label: 'Resume' },
  { href: '/hire', label: 'Hire' },
];

export default function SiteHeader({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <header className="site-header nav">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="wrap site-header-inner">
        <Link href="/" prefetch={false} className="brand" aria-label={`Vikk. ${profile.name}, home`}>
          Vikk<span aria-hidden>.</span>
        </Link>
        <nav className="primary-nav" aria-label="Primary">
          {nav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                className={item.href === '/hire' ? 'nav-link nav-link--cta' : 'nav-link'}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      {/* The mobile menu and the page wipe live inside the header, so the
          page is only header.nav, main and footer.closing. */}
      {children}
    </header>
  );
}
