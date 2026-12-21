// Site config and Next.js metadata, derived from the canonical profile record.
// Nothing here restates a fact by hand: edit data/profile.ts instead.

import type { Metadata } from 'next';

import { profile } from './profile';

export const blogDescription =
  'Engineering notes by Aditya Vikram Mahendru on Rust, TypeScript, React, Postgres and self-hosting, with code examples and lessons from open-source projects.';

export const siteConfig = {
  name: profile.name,
  title: profile.title,
  url: profile.url,
  email: profile.email,
  github: {
    username: 'deathSurfing',
    url: profile.accounts.github,
  },
  linkedin: {
    username: 'aditya-vikram-mahendru',
    url: profile.accounts.linkedin,
  },
  description: profile.shortBio,
};

// Home is the only page whose metadata comes from here; every other route calls
// pageMetadata in lib/seo.ts. The social titles repeat this string because the
// headline it used to use runs past 60 characters.
const homeTitle = `${profile.name} | Full Stack & ML Engineer`;

export const siteMetadata: Metadata = {
  title: homeTitle,
  description: profile.shortBio,

  applicationName: `${profile.name} Portfolio`,

  metadataBase: new URL(profile.url),
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': '/feed.xml',
      'text/markdown': '/index.md',
    },
  },

  keywords: [
    profile.alternateNames[0],
    profile.name,
    profile.alternateNames[1],
    profile.alternateNames[2],
    'full stack developer',
    'machine learning engineer',
    'ML engineer',
    'MLOps',
    'developer',
    'TypeScript',
    'React',
    'Next.js',
    'Python',
    'PyTorch',
    'Kubernetes',
    'Rust',
    'open source',
  ],

  authors: [{ name: profile.name, url: profile.url }],
  creator: profile.name,
  publisher: profile.name,

  openGraph: {
    title: homeTitle,
    description: profile.shortBio,
    url: profile.url,
    siteName: profile.name,
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: profile.headline,
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: homeTitle,
    description: profile.shortBio,
    images: ['/opengraph-image'],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },

  category: 'technology',
};
