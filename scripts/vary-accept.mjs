import fs from "node:fs"
import path from "node:path"

// Next 16.5's app-page runtime replaces the proxy's Vary header with its
// RSC fields, then appends the prerendered page headers. Include Accept at
// that last step too. The Docker image serves the standalone copy.
const builds = [".next"]
if (process.env.NEXT_STANDALONE === "1") builds.push(".next/standalone/.next")

for (const build of builds) {
  const app = path.join(build, "server", "app")
  const files = fs.readdirSync(app, { recursive: true })
  for (const file of files) {
    if (!file.endsWith(".html") || file.startsWith("_")) continue
    const metaPath = path.join(app, file.replace(/\.html$/, ".meta"))
    const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"))
    const key = Object.keys(meta.headers).find((name) => name.toLowerCase() === "vary") ?? "vary"
    const vary = meta.headers[key] ?? ""
    if (vary.split(",").some((name) => name.trim().toLowerCase() === "accept")) continue
    meta.headers[key] = vary ? `${vary}, Accept` : "Accept"
    fs.writeFileSync(metaPath, JSON.stringify(meta))
  }
}
