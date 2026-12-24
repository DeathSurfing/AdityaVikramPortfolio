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
  // Page art has no data record. The scene list is the list of files.
  ? Object.keys(scenes).map(slug => [slug, { coverImage: `/pages/covers/${slug}.jpg` }])
  : readdirSync("content/blog").filter(file => file.endsWith(".mdx")).map(file => [
    file.slice(0, -4), matter(readFileSync(`content/blog/${file}`, "utf8")).data,
  ])
const entries = new Map(records)
const slugs = positionals.length ? positionals : [...entries.keys()]
const server = (process.env.COMFY_URL || "http://127.0.0.1:8188").replace(/\/$/, "")
const folder = values.preview ? (collection === "blog" ? ".thumbnails" : `.thumbnails/${collection}`) : `public/${collection}/covers`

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
  const sheet = `.thumbnails/${{ blog: "contact", projects: "project", pages: "page" }[collection]}-sheet.png`
  await sharp({
    create: {
      width: columns * 206 - 6, height: Math.ceil(slugs.length / columns) * 111 - 6,
      channels: 3, background: "#11110f",
    },
  }).composite(tiles).png().toFile(sheet)
  console.log(`Verified ${seen.size} distinct ${{ blog: "blog", projects: "project", pages: "page" }[collection]} covers. Review ${sheet}`)
}
