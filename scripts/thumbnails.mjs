import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { rename } from "node:fs/promises"
import { setTimeout as sleep } from "node:timers/promises"
import { parseArgs } from "node:util"
import sharp from "sharp"
import matter from "gray-matter"

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    check: { type: "boolean" },
    projects: { type: "boolean" },
    pages: { type: "boolean" },
    force: { type: "boolean" },
    preview: { type: "boolean" },
    export: { type: "boolean" },
  },
})
const collection = values.projects ? "projects" : values.pages ? "pages" : "blog"
const source = {
  blog: "scripts/thumbnail-scenes.json",
  projects: "scripts/project-scenes.json",
  pages: "scripts/page-scenes.json",
}[collection]
const scenes = JSON.parse(readFileSync(source, "utf8"))
const records = values.projects
  ? (await import("../data/projects.ts")).projects.map(project => [project.slug, { coverImage: project.image }])
  : values.pages
  // Page art has no data record. The scene list is the list of drawings.
  ? Object.keys(scenes).map(slug => [slug, {}])
  : readdirSync("content/blog").filter(file => file.endsWith(".mdx")).map(file => [
    file.slice(0, -4), matter(readFileSync(`content/blog/${file}`, "utf8")).data,
  ])
const entries = new Map(records)
// Retain the traced layers so the public SVGs can be rebuilt without a GPU.
const drawingsFile = "data/drawings.json"
const slugs = positionals.length ? positionals : [...entries.keys()]
const server = (process.env.COMFY_URL || "http://127.0.0.1:8188").replace(/\/$/, "")
const folder = values.preview ? (values.projects ? ".thumbnails/projects" : ".thumbnails") : `public/${collection}/covers`

// Hand-written Ideogram captions keep the art direction stable across the series.
function workflow(slug) {
  const { scene, seed = 4242 } = typeof scenes[slug] === "string" ? { scene: scenes[slug] } : scenes[slug]
  const text = JSON.stringify({
    high_level_description: "A witty, wordless hand-drawn editorial cartoon. Very loose, human and imperfect. Bold wobbly warm white paint marker strokes and one flat signal yellow spot color on dark charcoal paper. A single large playful vignette centered in a wide field with breathing room on all sides.",
    compositional_deconstruction: {
      background: "Uniform matte near-black charcoal paper #11110F with a subtle tooth. A few lively white pen squiggles for motion. The paper extends to all four edges.",
      elements: [{
        type: "obj",
        desc: scene + " Drawn with charmingly shaky, spontaneous ivory ink outlines of uneven thickness, solid warm white shapes #F4F1E8, expressive dot eyes and absurd proportions. A bold patch of signal yellow #FFCC00 colored in by hand slightly outside the lines. Sparse, graphic, flat two-color zine drawing. Entire silhouette visible.",
      }],
    },
  })
  const size = { width: 1280, height: 672 }
  const node = (class_type, inputs) => ({ class_type, inputs })
  return {
    1: node("UNETLoader", { unet_name: "ideogram_4.6_int8_convrot.safetensors", weight_dtype: "default" }),
    2: node("CLIPLoader", { clip_name: "qwen3vl_8b_int8_convrot.safetensors", type: "ideogram4", device: "default" }),
    3: node("VAELoader", { vae_name: "flux2-vae.safetensors" }),
    4: node("CLIPTextEncode", { clip: ["2", 0], text }),
    5: node("BasicGuider", { model: ["1", 0], conditioning: ["4", 0] }),
    6: node("RandomNoise", { noise_seed: seed }),
    7: node("KSamplerSelect", { sampler_name: "euler" }),
    8: node("Ideogram4Scheduler", { ...size, steps: 12, mu: 1.25, std: 2.25, alpha: 0.25 }),
    9: node("EmptyFlux2LatentImage", { ...size, batch_size: 1 }),
    10: node("SamplerCustomAdvanced", {
      noise: ["6", 0], guider: ["5", 0], sampler: ["7", 0], sigmas: ["8", 0], latent_image: ["9", 0],
    }),
    11: node("VAEDecode", { samples: ["10", 0], vae: ["3", 0] }),
    12: node("PreviewImage", { images: ["11", 0] }),
  }
}

async function request(path, options) {
  const response = await fetch(server + path, { signal: AbortSignal.timeout(30000), ...options })
  if (!response.ok) throw new Error(`ComfyUI ${response.status}: ${await response.text()}`)
  return response
}

async function render(prompt) {
  const { prompt_id: id } = await (await request("/prompt", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ prompt }),
  })).json()
  const deadline = Date.now() + 15 * 60_000
  while (Date.now() < deadline) {
    await sleep(1000)
    const job = (await (await request("/history/" + id)).json())[id]
    if (!job) continue
    const image = job.outputs?.["12"]?.images?.[0]
    if (!image) {
      const error = job.status.messages.find(([kind]) => kind === "execution_error")
      throw new Error(error?.[1].exception_message || "ComfyUI returned no image for " + id)
    }
    return Buffer.from(await (await request("/view?" + new URLSearchParams(image))).arrayBuffer())
  }
  throw new Error("Timed out waiting for ComfyUI job " + id)
}

// Turn a rendered page into two flat layers, yellow under ivory, and leave the
// paper out so the drawing sits on whatever is behind it. The blue channel
// separates ivory from both yellow and paper; the red channel separates ink
// from paper.
async function trace(png) {
  const { vectorize, optimize, ColorMode, Hierarchical, PathSimplifyMode } = await import("@neplex/vectorizer")
    .catch(() => { throw new Error("Tracing needs one extra package: bun add --no-save @neplex/vectorizer@0.1.0") })
  const { data, info: { width, height } } = await sharp(png).removeAlpha()
    .resize({ width: 2560, kernel: "lanczos3" }).blur(1.2).raw().toBuffer({ resolveWithObject: true })
  const size = width * height
  const raw = { raw: { width, height, channels: 1 } }
  const spot = Buffer.alloc(size)
  for (let i = 0; i < size; i++) spot[i] = data[i * 3] - data[i * 3 + 2] > 95 ? 255 : 0
  const nearSpot = await sharp(spot, raw).blur(3).toColourspace("b-w").raw().toBuffer()
  const yellow = Buffer.alloc(size, 255), ivory = Buffer.alloc(size, 255)
  let left = width, top = height, right = 0, bottom = 0
  for (let i = 0; i < size; i++) {
    const ink = data[i * 3] > 135
    if (data[i * 3 + 2] > 125) ivory[i] = 0
    // Yellow runs a little way under the ivory beside it, so no gap shows between them.
    if (ink && (spot[i] || (!ivory[i] && nearSpot[i] > 12))) yellow[i] = 0
  }
  const path = async mask => {
    const svg = await vectorize(await sharp(mask, raw).png().toBuffer(), {
      colorMode: ColorMode.Binary, hierarchical: Hierarchical.Cutout, mode: PathSimplifyMode.Spline,
      filterSpeckle: 8, colorPrecision: 6, layerDifference: 16, cornerThreshold: 70,
      lengthThreshold: 8, maxIterations: 10, spliceThreshold: 60, pathPrecision: 1,
    })
    const small = await optimize(svg, {
      multipass: true,
      plugins: ["preset-default", { name: "convertPathData", params: { floatPrecision: 0 } }, { name: "mergePaths", params: { force: true } }],
    })
    if (small.includes("transform=")) throw new Error("The optimizer left a transform the page cannot use")
    return [...small.matchAll(/ d="([^"]+)"/g)].map(match => match[1]).join("")
  }
  const layers = { yellow: await path(yellow), ivory: await path(ivory) }
  // Crop to the ink that survived tracing, with room for the wobble at its edge.
  const { data: ink } = await sharp(drawingSvg({ viewBox: `0 0 ${width} ${height}`, ...layers }))
    .resize(width, height).extractChannel("alpha").raw().toBuffer({ resolveWithObject: true })
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (ink[y * width + x] < 128) continue
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y)
  }
  return { viewBox: [left - 6, top - 6, right - left + 12, bottom - top + 12].join(" "), ...layers }
}

function drawingSvg({ viewBox, yellow, ivory }) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="xMidYMax meet"><path fill="#ffcc00" d="${yellow}"/><path fill="#f4f1e8" d="${ivory}"/></svg>\n`)
}

// Check broad color coverage after downsampling. The paper grain and antialiasing
// make exact comparisons against CSS hex values unreliable.
function checkPalette(slug, rgb) {
  let dark = 0, ivory = 0, yellow = 0
  for (let i = 0; i < rgb.length; i += 3) {
    const r = rgb[i], g = rgb[i + 1], b = rgb[i + 2]
    if (Math.max(r, g, b) < 64) dark++
    if (Math.min(r, g, b) > 165) ivory++
    if (r > 180 && g > 130 && b < 100) yellow++
  }
  const pixels = rgb.length / 3
  if (dark < pixels * 0.6 || ivory < pixels * 0.01 || yellow < pixels * 0.003) {
    throw new Error(`Review the charcoal, ivory and yellow balance for ${slug}`)
  }
}

for (const slug of slugs) {
  if (!entries.has(slug) || !Object.hasOwn(scenes, slug)) throw new Error("Missing entry or scene for " + slug)
}
if (values.export) {
  if (slugs.length !== 1) throw new Error("Export one cover at a time")
  console.log(JSON.stringify(workflow(slugs[0]), null, 2))
  process.exit(0)
}

if (values.pages) {
  const drawings = existsSync(drawingsFile) ? JSON.parse(readFileSync(drawingsFile, "utf8")) : {}
  if (!values.check) {
    for (const slug of slugs) {
      if (drawings[slug] && !values.force) continue
      console.log("Rendering", slug)
      drawings[slug] = await trace(await render(workflow(slug)))
      console.log(slug, Math.round(JSON.stringify(drawings[slug]).length / 1024), "KiB")
    }
    if (!values.preview) writeFileSync(drawingsFile, JSON.stringify(drawings, null, 2) + "\n")
  }
  const extra = Object.keys(drawings).filter(slug => !entries.has(slug))
  if (extra.length) throw new Error("No scene for " + extra.join(", "))
  if (!values.check && !values.preview) mkdirSync("public/drawings", { recursive: true })
  mkdirSync(".thumbnails", { recursive: true })
  const tiles = []
  for (const [i, slug] of slugs.entries()) {
    if (!drawings[slug]?.yellow || !drawings[slug].ivory) throw new Error("Missing a color layer for " + slug)
    const svg = drawingSvg(drawings[slug])
    const file = `public/drawings/${slug}.svg`
    if (values.check) {
      if (!existsSync(file) || readFileSync(file, "utf8").trimEnd() !== svg.toString().trimEnd()) {
        throw new Error(`Missing or stale ${file}. Run bun run thumbnails --pages`)
      }
    } else if (!values.preview) {
      writeFileSync(file, svg)
    }
    tiles.push({
      input: await sharp(svg).resize(480, 320, { fit: "contain", background: "#11110f" }).png().toBuffer(),
      left: (i % 3) * 500, top: Math.floor(i / 3) * 340,
    })
  }
  const sheet = ".thumbnails/page-sheet.png"
  await sharp({ create: { width: 1480, height: Math.ceil(slugs.length / 3) * 340 - 20, channels: 3, background: "#11110f" } })
    .composite(tiles).png().toFile(sheet)
  console.log(`Verified ${slugs.length} page drawings. Review ${sheet}`)
  process.exit(0)
}

const seen = new Set()
const columns = Math.min(4, slugs.length)
const tiles = []
for (const [i, slug] of slugs.entries()) {
  const file = `${folder}/${slug}.jpg`
  if (values.check) {
    const bytes = readFileSync(file)
    const info = await sharp(bytes).metadata()
    const data = entries.get(slug)
    if (info.format !== "jpeg" || info.width !== 1200 || info.height !== 630 ||
        data.coverImage !== `/${collection}/covers/${slug}.jpg` ||
        (data.coverWidth ?? 1200) !== 1200 || (data.coverHeight ?? 630) !== 630) {
      throw new Error("Check dimensions and coverImage for " + slug)
    }
    const key = createHash("sha256").update(bytes).digest("hex")
    if (seen.has(key)) throw new Error("Duplicate thumbnail for " + slug)
    seen.add(key)
    const input = await sharp(bytes).resize(200, 105).toColourspace("srgb").raw().toBuffer()
    checkPalette(slug, input)
    tiles.push({
      input, raw: { width: 200, height: 105, channels: 3 },
      left: (i % columns) * 206, top: Math.floor(i / columns) * 111,
    })
    console.log(i + 1, slug)
  } else if (values.force || !existsSync(file)) {
    mkdirSync(folder, { recursive: true })
    console.log("Rendering", slug)
    const bytes = await render(workflow(slug))
    const jpeg = await sharp(bytes).resize(1200, 630).jpeg({ quality: 88, mozjpeg: true }).toBuffer()
    const temp = `${file}.${process.pid}.tmp`
    writeFileSync(temp, jpeg)
    await rename(temp, file)
    console.log(file, Math.round(jpeg.length / 1024), "KiB")
  }
}
if (values.check) {
  // Review at roughly the size of a blog row, in the same order as the console list.
  mkdirSync(".thumbnails", { recursive: true })
  const sheet = values.projects ? ".thumbnails/project-sheet.png" : ".thumbnails/contact-sheet.png"
  await sharp({
    create: {
      width: columns * 206 - 6, height: Math.ceil(slugs.length / columns) * 111 - 6,
      channels: 3, background: "#11110f",
    },
  }).composite(tiles).png().toFile(sheet)
  console.log(`Verified ${seen.size} distinct ${values.projects ? "project" : "blog"} covers. Review ${sheet}`)
}
