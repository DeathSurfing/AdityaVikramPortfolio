# adityavikram.dev

Personal portfolio, blog, and machine-readable identity endpoints built with Next.js and Bun.

## Development

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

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
