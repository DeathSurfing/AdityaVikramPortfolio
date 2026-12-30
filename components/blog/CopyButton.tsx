"use client"

import { useEffect, useRef, useState } from "react"
import { CheckIcon, CopyIcon, Cross2Icon, ReloadIcon } from "@radix-ui/react-icons"

type CopyStatus = "idle" | "copying" | "copied" | "error"

export default function CopyButton({ code }: { code: string }) {
  const copying = useRef(false)
  const [status, setStatus] = useState<CopyStatus>("idle")

  useEffect(() => {
    if (status !== "copied") return
    const timer = window.setTimeout(() => setStatus("idle"), 2000)
    return () => window.clearTimeout(timer)
  }, [status])

  async function copy() {
    if (copying.current) return
    copying.current = true
    setStatus("copying")
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable")
      }
      await navigator.clipboard.writeText(code)
      setStatus("copied")
    } catch {
      setStatus("error")
    } finally {
      copying.current = false
    }
  }

  return (
    <>
      {status === "error" && (
        <span className="copy-feedback-error order-last min-w-0 basis-full" aria-hidden>
          <Cross2Icon className="size-3 shrink-0" aria-hidden />
          <span>Copy failed. Select the code to copy it manually.</span>
        </span>
      )}
      <button
        type="button"
        onClick={copy}
        disabled={status === "copying"}
        data-state={status}
        aria-busy={status === "copying" || undefined}
        aria-label={
          status === "copied"
            ? "Code copied to clipboard"
            : status === "error"
              ? "Copy failed. Retry copying code to clipboard"
              : "Copy code to clipboard"
        }
        className="copy-button inline-flex w-24 shrink-0 items-center border border-line-strong bg-surface px-2.5 py-1 font-mono text-label uppercase tracking-heading text-foreground hover:border-signal hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
      >
        {status === "copying" ? (
          <ReloadIcon className="size-3 shrink-0 state-spin" aria-hidden />
        ) : status === "copied" ? (
          <CheckIcon className="size-3 shrink-0" aria-hidden />
        ) : status === "error" ? (
          <Cross2Icon className="size-3 shrink-0" aria-hidden />
        ) : (
          <CopyIcon className="size-3 shrink-0" aria-hidden />
        )}
        <span className="copy-button-label">
          {status === "copied" ? "Copied" : status === "error" ? "Retry" : "Copy"}
        </span>
      </button>
      <span aria-live="polite" className="sr-only">
        {status === "copied"
          ? "Copied to clipboard."
          : status === "error"
            ? "Copy failed. Select the code to copy it manually."
            : ""}
      </span>
    </>
  )
}
