"use client"

import { useEffect, useState } from "react"

// The module is only imported in the browser and shared by every diagram on
// the page, so the ~large Mermaid bundle loads once and only on posts that
// actually contain a diagram.
let mermaidPromise: Promise<typeof import("mermaid").default> | null = null
let renderCount = 0

function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily: "var(--font-mono)",
        fontSize: 14,
        themeVariables: {
          darkMode: true,
          background: "transparent",
          fontFamily: "var(--font-mono)",
          primaryColor: "#133024",
          primaryTextColor: "#eef0e6",
          primaryBorderColor: "#4a7562",
          secondaryColor: "#153427",
          secondaryTextColor: "#eef0e6",
          secondaryBorderColor: "#4a7562",
          tertiaryColor: "#0b2119",
          tertiaryTextColor: "#eef0e6",
          tertiaryBorderColor: "#4a7562",
          lineColor: "#a6baad",
          textColor: "#eef0e6",
          mainBkg: "#133024",
          nodeBorder: "#4a7562",
          clusterBkg: "#0b2119",
          clusterBorder: "#2b5241",
          edgeLabelBackground: "#0b2119",
          noteBkgColor: "#1a3d2e",
          noteTextColor: "#eef0e6",
          noteBorderColor: "#e4b45a",
          actorBkg: "#133024",
          actorBorder: "#4a7562",
          actorTextColor: "#eef0e6",
          actorLineColor: "#2b5241",
          signalColor: "#a6baad",
          signalTextColor: "#eef0e6",
          labelBoxBkgColor: "#133024",
          labelBoxBorderColor: "#4a7562",
          labelTextColor: "#eef0e6",
          loopTextColor: "#eef0e6",
          activationBkgColor: "#1a3d2e",
          activationBorderColor: "#e4b45a",
          sequenceNumberColor: "#0b2119",
        },
        flowchart: {
          curve: "linear",
          htmlLabels: true,
          padding: 12,
          nodeSpacing: 32,
          rankSpacing: 40,
          useMaxWidth: true,
        },
      })

      return mermaid
    })
  }

  return mermaidPromise
}

export default function MermaidDiagram({ chart }: { chart: string }) {
  const [svg, setSvg] = useState("")
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    const source = chart.trim()

    async function render() {
      try {
        const mermaid = await loadMermaid()
        // Render with the real webfont metrics; otherwise Mermaid measures a
        // fallback font and clips labels when the font swaps in.
        await document.fonts?.ready
        const result = await mermaid.render(`mermaid-${++renderCount}`, source)
        if (!cancelled) setSvg(result.svg)
      } catch {
        if (!cancelled) setFailed(true)
      }
    }

    render()

    return () => {
      cancelled = true
    }
  }, [chart])

  return (
    <figure className="my-8 overflow-hidden border border-line bg-surface">
      <figcaption className="flex items-center justify-between gap-4 border-b border-line bg-surface-2 px-4 py-2">
        <span className="font-mono text-label uppercase tracking-heading text-muted-foreground">
          diagram
        </span>
      </figcaption>

      <div className="overflow-x-auto bg-background p-4 sm:p-6" tabIndex={0}>
        {failed ? (
          <pre className="m-0 overflow-x-auto font-mono text-sm leading-relaxed text-foreground">
            <code>{chart.trim()}</code>
          </pre>
        ) : svg ? (
          <div
            data-mermaid
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <div
            className="flex min-h-32 items-center justify-center font-mono text-label uppercase tracking-heading text-muted-foreground"
            aria-busy="true"
          >
            rendering diagram
          </div>
        )}
      </div>
    </figure>
  )
}
