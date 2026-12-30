import { isValidElement, type ComponentProps, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import type { MDXComponents as MDXComponentsType } from "mdx/types"

import { NewTabHint } from "@/components/NewTabHint"
import CodeBlock from "./CodeBlock"
import MermaidDiagram from "./MermaidDiagram"
import { slugifyHeading } from "@/lib/slug"

// rehype-highlight turns code into nested spans, so the plain text has to be
// collected from the React tree for the copy button.
function textFromNode(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textFromNode).join("")
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return textFromNode(node.props.children)
  }
  return ""
}

export const mdxComponents: MDXComponentsType = {
  img: (props: ComponentProps<"img">) => {
    const src = typeof props.src === "string" ? props.src.trim() : ""
    if (!src) {
      return (
        <span
          className="mdx-img-fallback"
          role="img"
          aria-label={props.alt || "Image unavailable"}
        >
          {props.alt || "Image unavailable"}
        </span>
      )
    }

    return (
      <Image
        src={src}
        alt={props.alt || ""}
        width={800}
        height={450}
        className="my-8 h-auto w-full border border-line object-cover"
      />
    )
  },
  a: (props: ComponentProps<"a">) => {
    const href = typeof props.href === "string" ? props.href.trim() : ""
    if (!href) {
      return <span className="text-foreground">{props.children}</span>
    }

    const isExternal = /^https?:\/\//i.test(href)
    return (
      <Link
        href={href}
        className="link-underline text-foreground"
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
      >
        {props.children}
        {isExternal && <NewTabHint />}
      </Link>
    )
  },
  pre: (props: ComponentProps<"pre">) => {
    const child = Array.isArray(props.children) ? props.children[0] : props.children
    const childProps = isValidElement<{
      className?: string
      children?: ReactNode
    }>(child)
      ? child.props
      : null

    const className =
      typeof childProps?.className === "string" ? childProps.className : undefined
    const language = /language-([\w-]+)/.exec(className ?? "")?.[1]
    const code = textFromNode(childProps?.children ?? props.children).replace(/\n$/, "")

    if (language === "mermaid") {
      return <MermaidDiagram chart={code} />
    }

    if (!code.trim()) {
      const langLabel = language || "text"
      return (
        <figure
          aria-label={langLabel === "text" ? "Code example" : `Code example, ${langLabel}`}
          className="my-8 overflow-hidden border border-line bg-surface"
        >
          <figcaption className="flex items-center justify-between gap-4 border-b border-line bg-surface-2 px-4 py-2">
            <span className="font-mono text-label uppercase tracking-heading text-muted-foreground">
              {langLabel}
            </span>
          </figcaption>
          <pre
            className="m-0 overflow-x-auto bg-background p-4 font-mono text-body-sm leading-relaxed text-ring sm:p-5"
            tabIndex={0}
          >
            <code className={className}>{childProps?.children ?? props.children}</code>
          </pre>
        </figure>
      )
    }

    return (
      <CodeBlock code={code} language={language} className={className}>
        {childProps?.children ?? props.children}
      </CodeBlock>
    )
  },
  h1: (props: ComponentProps<"h1">) => (
    <h1
      className="mt-14 mb-4 border-b border-line pb-3 text-3xl font-semibold tracking-tight text-foreground lg:text-4xl"
      {...props}
    />
  ),
  h2: (props: ComponentProps<"h2">) => (
    <h2
      {...props}
      id={props.id ?? (slugifyHeading(textFromNode(props.children)) || undefined)}
      className="mt-12 mb-4 border-t border-line pt-6 text-2xl font-semibold tracking-tight text-foreground lg:text-3xl"
    />
  ),
  h3: (props: ComponentProps<"h3">) => (
    <h3
      {...props}
      id={props.id ?? (slugifyHeading(textFromNode(props.children)) || undefined)}
      className="mt-8 mb-2 text-xl font-medium tracking-tight text-foreground"
    />
  ),
  h4: (props: ComponentProps<"h4">) => (
    <h4 className="mt-6 mb-2 text-lg font-medium text-foreground" {...props} />
  ),
  p: (props: ComponentProps<"p">) => (
    <p className="mb-5 text-base leading-body text-ring" {...props} />
  ),
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote
      className="my-8 border-l-2 border-signal bg-surface px-5 py-4 text-body leading-relaxed italic text-ring"
      {...props}
    />
  ),
  ul: (props: ComponentProps<"ul">) => (
    <ul className="my-5 list-disc space-y-2 pl-5 marker:text-muted-foreground" {...props} />
  ),
  ol: (props: ComponentProps<"ol">) => (
    <ol className="my-5 list-decimal space-y-2 pl-5 marker:text-muted-foreground" {...props} />
  ),
  li: (props: ComponentProps<"li">) => (
    <li className="text-base leading-body text-ring" {...props} />
  ),
  hr: () => <hr className="my-12 border-t border-line" />,
  table: (props: ComponentProps<"table">) => (
    // A wide table scrolls inside its frame on a phone, so the frame takes
    // focus for keyboard scrolling.
    <div
      className="my-8 overflow-x-auto border border-line"
      role="group"
      aria-label="Scrollable table"
      tabIndex={0}
    >
      <table className="w-full text-sm" data-edge-free {...props} />
    </div>
  ),
  thead: (props: ComponentProps<"thead">) => (
    <thead className="border-b border-line bg-surface" {...props} />
  ),
  th: (props: ComponentProps<"th">) => (
    <th scope="col" className="px-4 py-2.5 text-left font-medium text-foreground" {...props} />
  ),
  td: (props: ComponentProps<"td">) => (
    <td className="border-t border-line px-4 py-2.5 text-ring" {...props} />
  ),
  strong: (props: ComponentProps<"strong">) => (
    <strong className="font-semibold text-foreground" {...props} />
  ),
  em: (props: ComponentProps<"em">) => <em className="italic text-ring" {...props} />,
}
