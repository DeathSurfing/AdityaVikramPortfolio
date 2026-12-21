// Fails the build when a page ships a title that search results clip or drop,
// a description past the point where it is clipped, or a missing Open Graph tag. It reads the prerendered HTML in .next/server/app, which is the same
// bytes a crawler fetches, so it catches template and frontmatter regressions.
//
// Run by `bun run build` after `next build`; also runnable alone.

import fs from "node:fs"
import path from "node:path"

const ORIGIN = "https://adityavikram.dev"

const TITLE_MIN = 30
const TITLE_MAX = 60
const DESCRIPTION_MAX = 160
// Pages that are server-rendered on demand have no HTML here, so the walk
// cannot read their tags. Listing them keeps the gap visible: a new dynamic page
// fails this check until someone either prerenders it or adds it with a reason.
const DYNAMIC_PAGES = new Map([["/blog", "renders on demand because tag filtering reads searchParams"]])

const REQUIRED_OG = [
  "og:title",
  "og:description",
  "og:type",
  "og:url",
  "og:image",
  "og:site_name",
  "og:locale",
]

// Route-specific signals that no length check would catch. The hire page is the
// only page that offers work, so it must keep its Service node, the coverage
// area inside it, and the city name a searcher actually types.
const LOCAL_SIGNALS = new Map([["/hire", ['"@type":"Service"', '"areaServed"', "Hyderabad"]]])

const appDir = path.join(process.cwd(), ".next", "server", "app")

if (!fs.existsSync(appDir)) {
  console.error(`check-seo: ${appDir} is missing. Run \`next build\` first.`)
  process.exit(1)
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return walk(full)
    return entry.name.endsWith(".html") ? [full] : []
  })
}

function decode(value) {
  return value
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
}

function length(value) {
  return [...decode(value)].length
}

function metaTags(html) {
  const tags = new Map()
  const pattern = /<meta\s+([^>]+?)\/?>/g
  let match
  while ((match = pattern.exec(html))) {
    const attributes = match[1]
    const key = /(?:name|property)="([^"]+)"/.exec(attributes)?.[1]
    const content = /content="([^"]*)"/.exec(attributes)?.[1]
    if (!key || content === undefined) continue
    tags.set(key, content)
  }
  return tags
}

const problems = []
const pages = walk(appDir).filter((file) => {
  const name = path.basename(file)
  return name !== "404.html" && name !== "500.html" && !name.startsWith("_")
})

function expectedPath(file) {
  const route = `/${path.relative(appDir, file).split(path.sep).join("/").replace(/\.html$/, "")}`
  return route.replace(/\/index$/, "") || "/"
}

const checked = new Set()
const blogTitles = new Map()
const blogDescriptions = new Map()
const sitemap = fs.readFileSync(path.join(appDir, "sitemap.xml.body"), "utf8")

function checkUnique(seen, field, value, page) {
  if (!value) return
  const key = decode(value).trim().toLowerCase()
  const previous = seen.get(key)
  if (previous) problems.push(`${page}: same ${field} as ${previous}`)
  seen.set(key, page)
}

for (const file of pages) {
  const page = expectedPath(file)
  checked.add(page)
  const html = fs.readFileSync(file, "utf8")
  const tags = metaTags(html)
  const expectedUrl = page === "/" ? ORIGIN : `${ORIGIN}${page}`

  const title = /<title>([\s\S]*?)<\/title>/.exec(html)?.[1]
  if (!title) {
    problems.push(`${page}: no <title>`)
  } else if (length(title) > TITLE_MAX) {
    problems.push(`${page}: title is ${length(title)} chars (max ${TITLE_MAX}): ${decode(title)}`)
  } else if (length(title) < TITLE_MIN) {
    problems.push(`${page}: title is ${length(title)} chars (min ${TITLE_MIN}): ${decode(title)}`)
  }

  const description = tags.get("description")
  if (page.startsWith("/blog/")) {
    checkUnique(blogTitles, "title", title, page)
    checkUnique(blogDescriptions, "description", description, page)
    if (/<meta name="(?:robots|googlebot)" content="[^"]*\bnoindex\b/i.test(html)) {
      problems.push(`${page}: marked noindex`)
    }
    if ((html.match(/<h1\b/g) ?? []).length !== 1) {
      problems.push(`${page}: expected one article heading`)
    }
    const article = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map(([, json]) => JSON.parse(json))
      .find((node) => node["@type"] === "BlogPosting")
    if (article?.mainEntityOfPage?.["@id"] !== expectedUrl) {
      problems.push(`${page}: missing BlogPosting or incorrect mainEntityOfPage`)
    }
    if (!sitemap.includes(`<loc>${expectedUrl}</loc>`)) {
      problems.push(`${page}: missing from sitemap`)
    }
  }
  if (!description) {
    problems.push(`${page}: no meta description`)
  } else if (length(description) > DESCRIPTION_MAX) {
    problems.push(
      `${page}: description is ${length(description)} chars (max ${DESCRIPTION_MAX}): ${decode(description)}`,
    )
  }

  for (const key of REQUIRED_OG) {
    if (!tags.get(key)) problems.push(`${page}: missing ${key}`)
  }

  const ogImage = tags.get("og:image")
  if (ogImage && !/^https?:\/\//.test(ogImage)) {
    problems.push(`${page}: og:image is not absolute: ${ogImage}`)
  }

  const canonical = /<link\s+rel="canonical"\s+href="([^"]+)"/.exec(html)?.[1]
  if (!canonical) {
    problems.push(`${page}: no canonical link`)
  } else if (canonical !== expectedUrl) {
    problems.push(`${page}: canonical is ${canonical}, expected ${expectedUrl}`)
  }

  const markdownAlternate = /<link\s+rel="alternate"\s+type="text\/markdown"\s+href="([^"]+)"/.exec(
    html,
  )?.[1]
  const expectedMarkdown = page === "/" ? "/index.md" : `${page}.md`
  if (!markdownAlternate) {
    problems.push(`${page}: no markdown alternate link`)
  } else if (!markdownAlternate.endsWith(expectedMarkdown)) {
    problems.push(
      `${page}: markdown alternate is ${markdownAlternate}, expected it to end with ${expectedMarkdown}`,
    )
  }

  for (const mailto of html.matchAll(/href="mailto:[^"]*"/g)) {
    const open = html.lastIndexOf("<!--email_off-->", mailto.index)
    const close = html.lastIndexOf("<!--/email_off-->", mailto.index)
    if (open === -1 || close > open) {
      problems.push(
        `${page}: mailto link is outside an email_off region, so Cloudflare rewrites it to a 404`,
      )
    }
  }

  for (const needle of LOCAL_SIGNALS.get(page) ?? []) {
    if (!html.includes(needle)) problems.push(`${page}: missing local signal ${needle}`)
  }

  const ogUrl = tags.get("og:url")
  if (ogUrl && ogUrl !== expectedUrl) {
    problems.push(`${page}: og:url is ${ogUrl}, expected ${expectedUrl}`)
  }
}

// The route manifest only lists /blog/[slug], so check the individual files too.
for (const file of fs.readdirSync(path.join(process.cwd(), "content/blog"))) {
  if (!file.endsWith(".mdx")) continue
  const page = `/blog/${path.basename(file, ".mdx")}`
  if (!checked.has(page)) problems.push(`${page}: missing prerendered blog post`)
}

const manifestPath = path.join(process.cwd(), ".next", "server", "app-paths-manifest.json")
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"))
  for (const key of Object.keys(manifest)) {
    if (!key.endsWith("/page") || key.includes("[") || key.includes("/api/") || key.includes("/_")) continue
    const route = key.replace(/\/page$/, "") || "/"
    if (checked.has(route) || DYNAMIC_PAGES.has(route)) continue
    problems.push(`${route}: no prerendered HTML and not listed in DYNAMIC_PAGES, so its tags are unchecked`)
  }
}

for (const route of DYNAMIC_PAGES.keys()) {
  if (!route.startsWith("/")) problems.push(`${route}: DYNAMIC_PAGES keys are root-relative paths`)
}

if (problems.length > 0) {
  console.error(`check-seo: ${problems.length} problem(s)`)
  for (const problem of problems) console.error(`  ${problem}`)
  process.exit(1)
}

const skipped = [...DYNAMIC_PAGES.keys()].join(", ")
console.log(
  `check-seo: ${pages.length} pages pass title, description, Open Graph, and URL checks` +
    (skipped ? `; not prerendered: ${skipped}` : ""),
)
