'use client';

import { useEffect, useTransition } from 'react';
import { DiagnosticIdBadge, RetryButton } from '@/components/ui/StatePanel';
import type { BoundaryProps } from './error';

export default function GlobalError({ error, reset, retry, unstable_retry }: BoundaryProps) {
  const [pending, startTransition] = useTransition();
  const recover = retry ?? unstable_retry ?? reset ?? (() => window.location.reload());

  useEffect(() => {
    console.error('Site failed to load', error);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <title>Site unavailable | Aditya Vikram Mahendru</title>
        {/* eslint-disable-next-line shadcn/no-inline-styles -- this document must work without the root stylesheet */}
        <style>{`
          :root {
            color-scheme: dark;
            --background: #11110f;
            --foreground: #f4f1e8;
            --signal: #ffcc00;
            --destructive: #ff6b6b;
          }
          * { box-sizing: border-box }
          body {
            margin: 0;
            min-height: 100svh;
            display: grid;
            place-items: center;
            padding: 1.5rem;
            background: var(--background);
            color: var(--foreground);
            font: 1rem/1.6 system-ui, sans-serif;
          }
          main {
            width: min(100%, 36rem);
            min-width: 0;
            padding-block: 1.5rem;
            border-top: 2px solid var(--destructive);
          }
          h1 { margin: 0; font: 400 clamp(2rem, 6vw, 3rem)/1.1 Georgia, serif }
          nav, .state-diagnostic {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: .75rem;
            margin-top: 1.5rem;
          }
          button, a {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: .4rem;
            padding: .75rem 1rem;
            color: var(--foreground);
            background: transparent;
            border: 1px solid currentColor;
            font: 500 .875rem monospace;
            cursor: pointer;
            text-decoration: none;
          }
          :focus-visible { outline: 2px solid var(--signal); outline-offset: 4px }
          button:disabled { cursor: progress }
          .state-retry-btn {
            min-width: 9.25rem;
            background: var(--signal);
            color: var(--background);
            border-color: var(--signal);
          }
          .state-diagnostic code { overflow-wrap: anywhere; user-select: all }
          .state-diagnostic-copy { padding: .5rem }
          .state-diagnostic-copy[data-state="error"] { color: var(--destructive) }
          .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
          @media (prefers-reduced-motion: no-preference) {
            .state-spin { animation: spin 900ms linear infinite }
            @keyframes spin { to { transform: rotate(360deg) } }
          }
        `}</style>
      </head>
      <body>
        <main id="main" tabIndex={-1}>
          <h1>The site couldn’t load</h1>
          <p role="alert">A problem on our end interrupted this page. Please try again.</p>
          {error.digest && <DiagnosticIdBadge id={error.digest} />}
          <nav aria-label="Recovery">
            <RetryButton onClick={() => startTransition(recover)} pending={pending} />
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the layout and router may be unavailable */}
            <a href="/">Home</a>
          </nav>
        </main>
      </body>
    </html>
  );
}
