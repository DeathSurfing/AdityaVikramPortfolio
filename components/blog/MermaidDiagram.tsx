import { createHash } from "node:crypto"
import type { CSSProperties } from "react"

import diagrams from "@/data/mermaid-diagrams.json"

interface PrerenderedDiagram {
  svg: string
  width: number
  height: number
  wide: boolean
}

const diagramMap = diagrams as Record<string, PrerenderedDiagram>

function hashChart(source: string): string {
  return createHash("sha256").update(source).digest("hex")
}

export default function MermaidDiagram({ chart }: { chart: string }) {
  const source = chart.replace(/\r\n/g, "\n").trim()
  const entry = diagramMap[hashChart(source)]

  return (
    <figure className="my-8 overflow-hidden border border-line bg-surface">
      <figcaption className="flex items-center justify-between gap-4 border-b border-line bg-surface-2 px-4 py-2">
        <span className="font-mono text-label uppercase tracking-heading text-muted-foreground">
          diagram
        </span>
      </figcaption>

      <div
        className="overflow-x-auto bg-background p-4 sm:p-6"
        role="group"
        aria-label="Diagram"
        tabIndex={0}
      >
        {entry ? (
          <div
            data-mermaid=""
            data-wide={entry.wide ? "" : undefined}
            style={{ "--natural-width": String(entry.width) } as CSSProperties}
            dangerouslySetInnerHTML={{ __html: entry.svg }}
          />
        ) : (
          <pre className="m-0 overflow-x-auto font-mono text-sm leading-relaxed text-foreground">
            <code>{source}</code>
          </pre>
        )}
      </div>
    </figure>
  )
}
