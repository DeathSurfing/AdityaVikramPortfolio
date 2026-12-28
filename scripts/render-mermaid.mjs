import { spawn } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const blogDir = path.join(root, "content", "blog")
const outFile = path.join(root, "data", "mermaid-diagrams.json")
const mermaidBundle = path.join(root, "node_modules", "mermaid", "dist", "mermaid.min.js")

const checkOnly = process.argv.includes("--check")

export function normalizeChart(chart) {
  return chart.replace(/\r\n/g, "\n").trim()
}

export function hashChart(chart) {
  return createHash("sha256").update(normalizeChart(chart)).digest("hex")
}

function collectCharts() {
  const files = fs
    .readdirSync(blogDir)
    .filter((f) => f.endsWith(".mdx"))
    .sort()

  const byHash = new Map()
  let totalDiagrams = 0
  let postCount = 0

  for (const file of files) {
    const text = fs.readFileSync(path.join(blogDir, file), "utf8")
    const matches = [...text.matchAll(/```mermaid\r?\n([\s\S]*?)```/g)]
    if (matches.length === 0) continue
    postCount++
    for (const match of matches) {
      totalDiagrams++
      const source = normalizeChart(match[1])
      const hash = hashChart(source)
      if (!byHash.has(hash)) {
        byHash.set(hash, { hash, source, files: [file] })
      } else {
        byHash.get(hash).files.push(file)
      }
    }
  }

  return {
    postCount,
    totalDiagrams,
    charts: [...byHash.values()].sort((a, b) => a.hash.localeCompare(b.hash)),
  }
}

function findChromium() {
  const envPath = process.env.CHROMIUM_PATH || process.env.CHROME_PATH
  if (envPath && fs.existsSync(envPath)) return envPath

  const msPlaywrightDirs = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    path.join(process.env.LOCALAPPDATA || "", "ms-playwright"),
    path.join(os.homedir(), ".cache", "ms-playwright"),
    path.join(os.homedir(), "Library", "Caches", "ms-playwright"),
  ].filter(Boolean)

  for (const dir of msPlaywrightDirs) {
    if (!fs.existsSync(dir)) continue
    const entries = fs
      .readdirSync(dir)
      .filter((name) => name.startsWith("chromium-"))
      .sort()
      .reverse()
    for (const entry of entries) {
      const candidates = [
        path.join(dir, entry, "chrome-win64", "chrome.exe"),
        path.join(dir, entry, "chrome-win", "chrome.exe"),
        path.join(dir, entry, "chrome-linux", "chrome"),
        path.join(dir, entry, "chrome-mac-arm64", "Google Chrome for Testing.app", "Contents", "MacOS", "Google Chrome for Testing"),
        path.join(dir, entry, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"),
      ]
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) return candidate
      }
    }
  }

  const systemCandidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ]
  for (const candidate of systemCandidates) {
    if (fs.existsSync(candidate)) return candidate
  }

  throw new Error(
    "No Chromium/Chrome binary found. Set CHROMIUM_PATH or install Playwright Chromium.",
  )
}

class CDP {
  constructor(ws) {
    this.ws = ws
    this.id = 0
    this.pending = new Map()
    ws.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data)
      if (!msg.id) return
      const pending = this.pending.get(msg.id)
      if (!pending) return
      this.pending.delete(msg.id)
      if (msg.error) pending.reject(new Error(`${msg.error.code}: ${msg.error.message}`))
      else pending.resolve(msg.result)
    })
  }
  send(method, params = {}, sessionId = undefined) {
    const id = ++this.id
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
      const payload = { id, method, params }
      if (sessionId) payload.sessionId = sessionId
      this.ws.send(JSON.stringify(payload))
    })
  }
  close() {
    this.ws.close()
  }
}

async function launchChromium() {
  const binary = findChromium()
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "mermaid-prerender-"))
  const proc = spawn(
    binary,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--remote-debugging-port=0",
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ],
    { stdio: ["ignore", "pipe", "pipe"] },
  )

  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = ""
    const timer = setTimeout(() => reject(new Error("Chromium launch timed out:\n" + stderr)), 20000)
    const onData = (chunk) => {
      stderr += chunk.toString()
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/)
      if (match) {
        clearTimeout(timer)
        resolve(match[1])
      }
    }
    proc.stderr.on("data", onData)
    proc.stdout.on("data", onData)
    proc.on("exit", (code) => {
      clearTimeout(timer)
      reject(new Error(`Chromium exited (${code}):\n${stderr}`))
    })
  })

  const ws = new WebSocket(wsUrl)
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve)
    ws.addEventListener("error", reject)
  })

  const cdp = new CDP(ws)
  return {
    cdp,
    async close() {
      try {
        await Promise.race([
          cdp.send("Browser.close"),
          new Promise((r) => setTimeout(r, 1000)),
        ])
      } catch {}
      try {
        cdp.close()
      } catch {}
      try {
        proc.kill("SIGKILL")
      } catch {}
      try {
        fs.rmSync(userDataDir, { recursive: true, force: true })
      } catch {}
    },
  }
}

function startHarnessServer() {
  const html = `<!doctype html>
<html lang="en" class="dark">
<head>
  <meta charset="utf-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&display=swap" />
  <style>
    :root {
      --font-plex: "IBM Plex Mono", ui-monospace, monospace;
      --font-mono: var(--font-plex), ui-monospace, monospace;
    }
    body {
      margin: 0;
      padding: 24px;
      background: #11110f;
      color: #f4f1e8;
      font-family: var(--font-mono);
      font-size: 16px;
    }
  </style>
  <script src="/mermaid.min.js"></script>
</head>
<body>
  <div id="stage"></div>
  <script>
    window.__renderDiagram = async function(idPrefix, source) {
      if (!window.__mermaidReady) {
        // Wait for IBM Plex Mono (up to 4s so offline environments still succeed).
        try {
          await Promise.race([
            Promise.all([
              document.fonts.load('400 14px "IBM Plex Mono"'),
              document.fonts.load('500 14px "IBM Plex Mono"'),
              document.fonts.ready,
            ]),
            new Promise((r) => setTimeout(r, 4000)),
          ]);
        } catch {}

        window.mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          fontFamily: "var(--font-mono)",
          fontSize: 14,
          themeVariables: {
            darkMode: true,
            background: "transparent",
            fontFamily: "var(--font-mono)",
            primaryColor: "#121210",
            primaryTextColor: "#f4f1e8",
            primaryBorderColor: "#3d3932",
            secondaryColor: "#181815",
            secondaryTextColor: "#f4f1e8",
            secondaryBorderColor: "#3d3932",
            tertiaryColor: "#0a0a09",
            tertiaryTextColor: "#f4f1e8",
            tertiaryBorderColor: "#3d3932",
            lineColor: "#a8a49a",
            textColor: "#f4f1e8",
            mainBkg: "#121210",
            nodeBorder: "#3d3932",
            clusterBkg: "#0a0a09",
            clusterBorder: "#2a2823",
            edgeLabelBackground: "#0a0a09",
            noteBkgColor: "#1e1c18",
            noteTextColor: "#f4f1e8",
            noteBorderColor: "#ffcc00",
            actorBkg: "#121210",
            actorBorder: "#3d3932",
            actorTextColor: "#f4f1e8",
            actorLineColor: "#2a2823",
            signalColor: "#a8a49a",
            signalTextColor: "#f4f1e8",
            labelBoxBkgColor: "#121210",
            labelBoxBorderColor: "#3d3932",
            labelTextColor: "#f4f1e8",
            loopTextColor: "#f4f1e8",
            activationBkgColor: "#1e1c18",
            activationBorderColor: "#ffcc00",
            sequenceNumberColor: "#0a0a09",
          },
          flowchart: {
            curve: "linear",
            htmlLabels: true,
            padding: 12,
            nodeSpacing: 32,
            rankSpacing: 40,
            useMaxWidth: true,
          },
        });
        window.__mermaidReady = true;
      }

      const fontLoaded = document.fonts.check('14px "IBM Plex Mono"');
      const { svg } = await window.mermaid.render(idPrefix, source);

      const stage = document.getElementById("stage");
      stage.innerHTML = svg;
      const el = stage.querySelector("svg");
      if (!el) throw new Error("Mermaid did not produce an <svg> element for " + idPrefix);

      // Accessibility attributes matching components/blog/MermaidDiagram.tsx
      el.setAttribute("role", "img");
      if (!el.hasAttribute("aria-labelledby")) {
        el.setAttribute("aria-label", "Diagram");
      }

      // Measure natural dimensions from viewBox / width / height
      const vbWidth = el.viewBox?.baseVal?.width || 0;
      const vbHeight = el.viewBox?.baseVal?.height || 0;
      const width = vbWidth || parseFloat(el.getAttribute("width") || "0");
      const height = vbHeight || parseFloat(el.getAttribute("height") || "0");
      if (!(width > 0 && height > 0)) {
        throw new Error("Non-positive SVG dimensions for " + idPrefix + ": " + width + "x" + height);
      }

      // Strip inline max-width so app/blog/blog.css controls sizing via --natural-width
      el.style.removeProperty("max-width");
      if (el.getAttribute("style") !== null && el.getAttribute("style").trim() === "") {
        el.removeAttribute("style");
      }

      // Namespace every internal ID that does not already include idPrefix so
      // multiple diagrams on one page never collide on #id, markers, or aria-labelledby.
      const idMap = new Map();
      const allWithId = [el, ...el.querySelectorAll("[id]")];
      for (const node of allWithId) {
        const oldId = node.getAttribute("id");
        if (!oldId || oldId.includes(idPrefix)) continue;
        const newId = idPrefix + "_" + oldId;
        idMap.set(oldId, newId);
        node.setAttribute("id", newId);
      }

      if (idMap.size > 0) {
        const escapeRe = (s) => s.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&");
        const sortedOld = [...idMap.keys()].sort((a, b) => b.length - a.length);
        const idPattern = sortedOld.map(escapeRe).join("|");
        const urlRe = new RegExp("url\\\\((['\\\"]?)#(" + idPattern + ")\\\\1\\\\)", "g");
        const cssHashRe = new RegExp("#(" + idPattern + ")(?![A-Za-z0-9_-])", "g");

        const allNodes = [el, ...el.querySelectorAll("*")];
        for (const node of allNodes) {
          for (const attr of [...node.attributes]) {
            const name = attr.name;
            let val = attr.value;
            if (name === "aria-labelledby" || name === "aria-describedby") {
              val = val
                .split(/\\s+/)
                .map((tok) => idMap.get(tok) || tok)
                .join(" ");
            } else if ((name === "href" || name === "xlink:href") && val.startsWith("#")) {
              const target = val.slice(1);
              if (idMap.has(target)) val = "#" + idMap.get(target);
            } else if (val.includes("url(")) {
              val = val.replace(urlRe, (_, q, id) => "url(" + q + "#" + idMap.get(id) + q + ")");
            }
            if (val !== attr.value) node.setAttribute(name, val);
          }
        }

        for (const styleEl of el.querySelectorAll("style")) {
          if (!styleEl.textContent) continue;
          let css = styleEl.textContent;
          css = css.replace(urlRe, (_, q, id) => "url(" + q + "#" + idMap.get(id) + q + ")");
          css = css.replace(cssHashRe, (_, id) => "#" + idMap.get(id));
          styleEl.textContent = css;
        }
      }

      const finalIds = [el, ...el.querySelectorAll("[id]")]
        .map((n) => n.getAttribute("id"))
        .filter(Boolean);

      return {
        svg: el.outerHTML,
        width: Math.round(width * 100) / 100,
        height: Math.round(height * 100) / 100,
        wide: height > 0 && width > height * 1.6,
        fontLoaded,
        ids: finalIds,
      };
    };
  </script>
</body>
</html>`

  const mermaidJs = fs.readFileSync(mermaidBundle)

  const server = http.createServer((req, res) => {
    if (req.url === "/mermaid.min.js") {
      res.writeHead(200, { "content-type": "application/javascript; charset=utf-8" })
      res.end(mermaidJs)
      return
    }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" })
    res.end(html)
  })

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address()
      resolve({
        url: `http://127.0.0.1:${addr.port}/`,
        close: () => new Promise((r) => server.close(r)),
      })
    })
  })
}

async function main() {
  const { postCount, totalDiagrams, charts } = collectCharts()

  if (checkOnly) {
    if (!fs.existsSync(outFile)) {
      console.error(`render-mermaid: ${outFile} is missing. Run \`bun run diagrams\`.`)
      process.exit(1)
    }
    const existing = JSON.parse(fs.readFileSync(outFile, "utf8"))
    const missing = charts.filter((c) => !existing[c.hash])
    if (missing.length > 0) {
      console.error(
        `render-mermaid: ${missing.length} diagram(s) missing from data/mermaid-diagrams.json (${missing.map((m) => m.files.join(",")).join("; ")})`,
      )
      process.exit(1)
    }
    console.log(
      `render-mermaid: all ${charts.length} unique diagrams (${totalDiagrams} total across ${postCount} posts) present in data/mermaid-diagrams.json`,
    )
    return
  }

  if (!fs.existsSync(mermaidBundle)) {
    throw new Error(`Missing ${mermaidBundle}. Run \`bun install\` first.`)
  }

  const harness = await startHarnessServer()
  const browser = await launchChromium()
  try {
    const { targetId } = await browser.cdp.send("Target.createTarget", { url: "about:blank" })
    const { sessionId } = await browser.cdp.send("Target.attachToTarget", {
      targetId,
      flatten: true,
    })

    await browser.cdp.send("Page.enable", {}, sessionId)
    await browser.cdp.send("Runtime.enable", {}, sessionId)
    await browser.cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    }, sessionId)

    await browser.cdp.send("Page.navigate", { url: harness.url }, sessionId)
    // Wait until window.mermaid and window.__renderDiagram are ready
    for (let i = 0; i < 100; i++) {
      const ready = await browser.cdp.send("Runtime.evaluate", {
        expression: "Boolean(window.mermaid && window.__renderDiagram)",
        returnByValue: true,
      }, sessionId)
      if (ready.result?.value) break
      await new Promise((r) => setTimeout(r, 100))
    }

    const output = {}
    const globalIds = new Map()
    let fontLoadedAny = false

    for (const { hash, source, files } of charts) {
      const idPrefix = `mermaid-${hash.slice(0, 12)}`
      const evalRes = await browser.cdp.send("Runtime.evaluate", {
        expression: `window.__renderDiagram(${JSON.stringify(idPrefix)}, ${JSON.stringify(source)})`,
        awaitPromise: true,
        returnByValue: true,
      }, sessionId)

      if (evalRes.exceptionDetails) {
        const msg =
          evalRes.exceptionDetails.exception?.description ||
          evalRes.exceptionDetails.text ||
          "Unknown Mermaid render error"
        throw new Error(`Failed rendering ${idPrefix} (${files.join(", ")}): ${msg}`)
      }

      const result = evalRes.result.value
      fontLoadedAny = fontLoadedAny || result.fontLoaded

      for (const id of result.ids) {
        if (globalIds.has(id)) {
          throw new Error(
            `Duplicate SVG id "${id}" between ${globalIds.get(id)} and ${idPrefix}`,
          )
        }
        globalIds.set(id, idPrefix)
      }

      output[hash] = {
        svg: result.svg,
        width: result.width,
        height: result.height,
        wide: result.wide,
      }
      console.log(
        `  rendered ${idPrefix} (${files.join(", ")}) -> ${result.width}x${result.height}${result.wide ? " [wide]" : ""} (${(result.svg.length / 1024).toFixed(1)} KB)`,
      )
    }

    fs.mkdirSync(path.dirname(outFile), { recursive: true })
    fs.writeFileSync(outFile, JSON.stringify(output, null, 2) + "\n")

    console.log(
      `render-mermaid: wrote ${charts.length} unique diagrams (${totalDiagrams} total across ${postCount} posts) to data/mermaid-diagrams.json (IBM Plex Mono loaded: ${fontLoadedAny})`,
    )
  } finally {
    await browser.close()
    await harness.close()
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
