import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";

import "./globals.css";

import StaggeredMenu from "@/components/identity/StaggeredMenu";
import PageWipe from "@/components/identity/PageWipe";
import SiteHeader from "@/components/identity/SiteHeader";
import { siteMetadata } from "@/data/site";
import { profile } from "@/data/profile";
import { siteJsonLd } from "@/lib/schema";

const menuItems = [
  { label: "Home", ariaLabel: "Go to home page", link: "/" },
  { label: "About", ariaLabel: "Read about Aditya", link: "/about" },
  { label: "Projects", ariaLabel: "View projects", link: "/projects" },
  { label: "Experience", ariaLabel: "View experience", link: "/experience" },
  { label: "Blog", ariaLabel: "Read the blog", link: "/blog" },
  { label: "Resume", ariaLabel: "View resume", link: "/resume" },
  { label: "Hire", ariaLabel: "Work with Aditya", link: "/hire" },
];

const socialItems = [
  {
    label: "LinkedIn",
    link: profile.accounts.linkedin,
  },
  { label: "GitHub", link: profile.accounts.github },
  { label: "Substack", link: profile.accounts.substack },
  { label: "Hugging Face", link: profile.accounts.huggingface },
  { label: "YouTube", link: profile.accounts.youtube },
  { label: "Instagram", link: profile.accounts.instagram },
];

/* One family across the site. Its width axis does the work a second face
   would: expanded for display, regular for reading, semi-condensed for detail. */
const archivo = Archivo({
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
  display: "swap",
});

/* ─────────────────────── Metadata ─────────────────────── */

export const metadata: Metadata = siteMetadata;

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0f2a20' },
    { media: '(prefers-color-scheme: dark)', color: '#0f2a20' },
  ],
};

/* ─────────────────────── Layout ─────────────────────── */

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${archivo.variable} ${plexMono.variable}`}
    >
      <body className="bg-background text-foreground antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        <SiteHeader />
        {/* The menu is rendered before the page content so the mobile toggle is
            early in the tab order. The fixed panel is inert while closed and
            has no headings, so the page h1 remains the first heading. */}
        <StaggeredMenu
          isFixed
          items={menuItems}
          socialItems={socialItems}
          displaySocials={true}
          displayItemNumbering={false}
          closeOnClickAway={true}
          colors={['#0b2119', '#153427']}
          menuButtonColor="#eef0e6"
          openMenuButtonColor="#e4b45a"
          accentColor="#e4b45a"
        />
        {children}
        <PageWipe />
      </body>
    </html>
  );
}
