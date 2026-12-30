import { createHash } from "node:crypto"
import type { CSSProperties } from "react"
import { ExclamationTriangleIcon } from "@radix-ui/react-icons"

import diagrams from "@/data/mermaid-diagrams.json"
import CopyButton from "./CopyButton"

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
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line bg-surface-2 px-4 py-2">
        <span className="min-w-0 truncate flex-1 font-mono text-label uppercase tracking-heading text-muted-foreground">
          diagram
        </span>
        {!entry?.svg?.trim() && source.length > 0 && <CopyButton code={source} />}
      </figcaption>

      <div
        className="overflow-x-auto bg-background p-4 sm:p-6"
        role="group"
        aria-label="Diagram"
        tabIndex={0}
      >
        {entry?.svg?.trim() ? (
          <div
            data-mermaid=""
            data-wide={entry.wide ? "" : undefined}
            style={{ "--natural-width": String(entry.width) } as CSSProperties}
            dangerouslySetInnerHTML={{ __html: entry.svg }}
          />
        ) : (
          <div className="mermaid-fallback" role="status">
            <div className="mermaid-fallback-head">
              <div className="state-panel-head">
                <span className="state-panel-icon" data-tone="warning" aria-hidden>
                  <ExclamationTriangleIcon className="size-4 shrink-0" />
                </span>
                <p className="eyebrow state-panel-eyebrow">Diagram preview unavailable</p>
              </div>
              <p className="text-sm text-muted-foreground">
                {source ? "You can read or copy the Mermaid source below." : "This diagram has no source to display."}
              </p>
            </div>
            {source && (
              <pre className="mermaid-fallback-source" tabIndex={0}>
                <code>{source}</code>
              </pre>
            )}
          </div>
        )}
      </div>
    </figure>
  )
}
