import { NextRequest, NextResponse } from "next/server"

import {
  aboutMarkdown,
  blogIndexMarkdown,
  experiencePageMarkdown,
  hireMarkdown,
  homeMarkdown,
  llmsFullTxt,
  llmsTxt,
  postMarkdown,
  projectMarkdown,
  projectsIndexMarkdown,
  resumeMarkdown,
} from "@/lib/markdown"

// Markdown for Agents: agents sending `Accept: text/markdown` get plain text
// instead of the styled React tree. Everything else falls through to HTML.
// https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/
//
// pruned: no second copy of the copy. Markdown is rendered from the same data
// modules and raw .mdx bodies the HTML pages already use (see lib/markdown.ts).
//
// Proxy runs on the Node.js runtime by default, which is required here because
// markdown rendering reads the .mdx files from disk. Do not add a `runtime`
// option: it is not supported in proxy files and throws.
export const config = {
  matcher: [
    "/",
    "/blog",
    "/blog/:slug",
    "/about",
    "/resume",
    "/projects",
    "/projects/:slug",
    "/experience",
    "/hire",
    "/hire.md",
    "/llms.txt",
    "/llms-full.txt",
    "/index.md",
    "/blog.md",
    "/blog/:slug.md",
    "/about.md",
    "/resume.md",
    "/projects.md",
    "/projects/:slug.md",
    "/experience.md",
  ],
}

// ~4 chars per token, the usual rough estimate agents expect.
function approxTokens(text: string): number {
  return Math.ceil(text.length / 4)
}

// A deploy replaces every page at once. Next marks prerendered HTML
// `s-maxage=31536000`, so the edge kept serving the previous build for a year
// and a rebuild on the host never reached readers. Revalidate within a minute
// instead. Fingerprinted files under /_next/static keep their long cache and
// are not matched here.
const pageCacheControl = "public, max-age=0, s-maxage=60, must-revalidate"

function markdownResponse(body: string): NextResponse {
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "x-markdown-tokens": String(approxTokens(body)),
      // Without this, an edge cache can key on URL alone and hand cached HTML
      // to an agent (or markdown to a browser).
      Vary: "Accept",
      "Cache-Control": pageCacheControl,
    },
  })
}

function textResponse(body: string): NextResponse {
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      Vary: "Accept",
      "Cache-Control": pageCacheControl,
    },
  })
}

export function proxy(request: NextRequest) {
  const accept = request.headers.get("accept") ?? ""
  const path = request.nextUrl.pathname

  // A `.md` suffix asks for the same representation as `Accept: text/markdown`,
  // at an address of its own, so a cache keyed on the URL cannot hand HTML to an
  // agent. Content negotiation stays for clients that cannot pick a URL.
  const suffixMarkdown = path.endsWith(".md")
  const markdownPath = suffixMarkdown ? (path === "/index.md" ? "/" : path.slice(0, -3)) : path
  const wantsMarkdown = suffixMarkdown || accept.includes("text/markdown")

  // llms.txt is plain text by convention, served regardless of Accept.
  if (path === "/llms.txt") return textResponse(llmsTxt())
  if (path === "/llms-full.txt") return textResponse(llmsFullTxt())

  if (!wantsMarkdown) {
    const response = NextResponse.next()
    response.headers.set("Cache-Control", pageCacheControl)
    return response
  }

  if (markdownPath === "/") return markdownResponse(homeMarkdown())
  if (markdownPath === "/about") return markdownResponse(aboutMarkdown())
  if (markdownPath === "/blog") return markdownResponse(blogIndexMarkdown())
  if (markdownPath === "/resume") return markdownResponse(resumeMarkdown())
  if (markdownPath === "/projects") return markdownResponse(projectsIndexMarkdown())
  if (markdownPath === "/experience") return markdownResponse(experiencePageMarkdown())
  if (markdownPath === "/hire") return markdownResponse(hireMarkdown())

  const projectPrefix = "/projects/"
  if (path.startsWith(projectPrefix)) {
    const body = projectMarkdown(markdownPath.slice(projectPrefix.length))
    if (body) return markdownResponse(body)
  }

  const postPrefix = "/blog/"
  if (path.startsWith(postPrefix)) {
    const body = postMarkdown(markdownPath.slice(postPrefix.length))
    if (body) return markdownResponse(body)
  }

  return NextResponse.next()
}
