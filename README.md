# adityavikram.dev

Personal portfolio, blog, and machine-readable identity endpoints built with Next.js and Bun.

## Development

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Blog and project illustrations

For projects, add the scene to [project-scenes.json](scripts/project-scenes.json) and set the project's `image` in [data/projects.ts](data/projects.ts) to `/projects/covers/<slug>.jpg`. Add `--projects` to any thumbnail command below. For example, `bun run thumbnails --projects --check` validates the project gallery and writes `.thumbnails/project-sheet.png`. The separate `screenshot` field keeps product screenshots on the detail page.

Page illustrations (the 404, the hire cards, the about page) live in [page-scenes.json](scripts/page-scenes.json). Run `bun run thumbnails --pages` to export the traced paths in [data/drawings.json](data/drawings.json) to [public/drawings](public/drawings). [`Drawing`](components/identity/Drawing.tsx) uses each viewBox to reserve space while the SVG loads. Run `bun run thumbnails --pages --check` to verify the exports. Tracing new artwork requires `bun add --no-save @neplex/vectorizer@0.1.0`.

The site serves finished 1200 × 630 JPEGs from `public/blog/covers` and `public/projects/covers`. Only new artwork needs a GPU. The drawing style uses the site's charcoal paper (`#11110f`), ivory marker (`#f4f1e8`) and signal yellow (`#ffcc00`). Keep the title in HTML. Choose one visual joke, a clear silhouette and an expressive gesture that survives at 150 pixels wide.

### Make a cover

1. Add a scene under the MDX filename without its extension in [thumbnail-scenes.json](scripts/thumbnail-scenes.json). For example, the performance guide uses a racing snail with a stopwatch for a shell. A string uses seed 4242. Use `{ "scene": "...", "seed": 73 }` to try a different composition.
2. Set `coverImage: "/blog/covers/<slug>.jpg"` in the post's frontmatter. Omit `coverWidth` and `coverHeight` to use the 1200 × 630 defaults.
3. Start ComfyUI and run the commands below from the portfolio root, replacing the example slug. Preview files stay in the ignored `.thumbnails` folder.

```sh
bun run thumbnails --preview --force designing-for-performance
bun run thumbnails --force designing-for-performance
bun run thumbnails --check
```

The second command replaces the published file. Commit it with the scene and MDX. Running `bun run thumbnails` alone fills missing files and skips existing ones. The offline check verifies the cover paths, dimensions, uniqueness and palette, then writes `.thumbnails/contact-sheet.png` in the printed order. Review it for stray text, cropped limbs and confusing silhouettes. To inspect the ComfyUI API graph without rendering, run `bun run thumbnails --export designing-for-performance`.

### Local renderer

Use [ComfyUI](https://github.com/Comfy-Org/ComfyUI/tree/2fc215745ef863d513117bf581df75c3a3053106) with native Ideogram 4.6 support. This setup was tested with Python 3.12, CUDA-enabled PyTorch, and a 16 GB RTX 4080 SUPER. Review the [Ideogram model terms](https://huggingface.co/ideogram-ai/Ideogram-4.6-dev-Comfy) and sign in to the Hugging Face CLI with an account that has model access. From the ComfyUI directory with its environment active, run

```sh
hf download ideogram-ai/Ideogram-4.6-dev-Comfy diffusion_models/ideogram_4.6_int8_convrot.safetensors text_encoders/qwen3vl_8b_int8_convrot.safetensors vae/flux2-vae.safetensors --local-dir models
python main.py --listen 127.0.0.1 --port 8188 --offline
```

On the original Windows setup, start the installed copy from PowerShell with `& "$HOME\ComfyUI-portfolio\.venv\Scripts\python.exe" "$HOME\ComfyUI-portfolio\main.py" --offline`. Set `COMFY_URL` to use another trusted ComfyUI instance. [The generator](scripts/thumbnails.mjs) sends structured captions directly to the text encoder and uses the [official sampling settings](https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_ideogram_4_6_text_to_image.json). No Magic Prompt LoRA or custom nodes are needed.

## Build & Run

```bash
bun run build
bun run start
```

## Deployment

The repository root works out of the box with any of the following build types (port `3000`):

- **Dockerfile** (recommended) — multi-stage `oven/bun:1` standalone build via [`Dockerfile`](./Dockerfile).
- **Railpack** — auto-detects Bun via `bun.lock` and runs `bun install`, `bun run build`, and `bun run start`.
- **Nixpacks** — auto-detects Bun via `bun.lock` and runs `bun install`, `bun run build`, and `bun run start`.
