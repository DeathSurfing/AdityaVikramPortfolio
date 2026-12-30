"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import {
  CheckIcon,
  DownloadIcon,
  ExternalLinkIcon,
  GearIcon,
  PersonIcon,
  ReloadIcon,
  RocketIcon,
  TargetIcon,
} from "@radix-ui/react-icons";
import { RetryButton, StatePanel } from "@/components/ui/StatePanel";
import { profile } from "@/data/profile";
import { useDelayedLoading } from "@/lib/useDelayedLoading";

type ResumeOption = {
  id: string;
  label: string;
  icon: React.ReactNode;
  file: string;
  description: string;
};

type Preview = { option: ResumeOption; retryNonce: number };
type PreviewState = {
  current: Preview;
  loaded: Preview | null;
  status: "loading" | "loaded" | "error";
};

const RESUME_OPTIONS: ResumeOption[] = [
  {
    id: "fullstack",
    label: "Full Stack Engineer",
    icon: <PersonIcon className="size-3.5 shrink-0" aria-hidden />,
    file: "/uploads/Resume-FullStack.pdf",
    description:
      "General software engineering: full-stack, backend, and technical leadership.",
  },
  {
    id: "ai-ml",
    label: "AI / ML Engineer",
    icon: <RocketIcon className="size-3.5 shrink-0" aria-hidden />,
    file: "/uploads/Resume-AI-ML.pdf",
    description:
      "Machine learning, deep learning, NLP, and AI research experience.",
  },
  {
    id: "mlops",
    label: "MLOps Engineer",
    icon: <GearIcon className="size-3.5 shrink-0" aria-hidden />,
    file: "/uploads/Resume-MLOps.pdf",
    description:
      "Kubernetes, CI/CD, infrastructure automation, and deployment of AI workloads.",
  },
  {
    id: "forward-deployed",
    label: "Forward Deployed Engineer",
    icon: <TargetIcon className="size-3.5 shrink-0" aria-hidden />,
    file: "/uploads/Resume-Forward-Deployed.pdf",
    description:
      "Embedded, client-facing engineering - privacy compliance and PII ML discovery.",
  },
];

export default function ResumeClient() {
  const [preview, setPreview] = useState<PreviewState>({
    current: { option: RESUME_OPTIONS[0], retryNonce: 0 },
    loaded: null,
    status: "loading",
  });
  const { current, loaded, status: previewState } = preview;
  const selected = current.option;
  const isLoadingPreview = previewState === "loading";
  const { showIndicator, isLongWait } = useDelayedLoading(isLoadingPreview, {
    delayMs: 350,
    minVisibleMs: 200,
    longWaitMs: 3000,
  });

  const fileName = `Aditya_Vikram_Mahendru_${selected.label.replace(/[^A-Za-z0-9]+/g, "_")}.pdf`;
  function handleSelect(option: ResumeOption) {
    setPreview((previous) => {
      if (option === previous.current.option && previous.status !== "error") return previous;
      if (previous.loaded?.option === option) {
        return { ...previous, current: previous.loaded, status: "loaded" };
      }
      return {
        current: { option, retryNonce: previous.current.retryNonce + 1 },
        loaded: previous.loaded,
        status: "loading",
      };
    });
  }

  function settle(request: Preview, status: "loaded" | "error") {
    setPreview((previous) => {
      // A slow decode can finish after another role (or retry) has taken over.
      if (previous.current !== request || previous.status !== "loading") return previous;
      return { ...previous, status, loaded: status === "loaded" ? request : previous.loaded };
    });
  }

  // Keep the decoded image mounted until its replacement is ready.
  const images = isLoadingPreview && loaded ? [loaded, current] : [current];

  return (
    <section className="resume-tool" aria-labelledby="resume-title">
      <div className="wrap resume-grid">
        <div className="resume-side">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <ol className="contents">
              <li className="contents">
                <Link href="/">home</Link>
              </li>
              <li className="contents">
                <span className="sep" aria-hidden>
                  /
                </span>
                <span aria-current="page">resume</span>
              </li>
            </ol>
          </nav>

          <h1 id="resume-title" className="page-title">
            Resume
            <span className="sr-only"> of {profile.name}</span>
          </h1>

          <p className="resume-lead">
            {profile.shortBio} Pick a role and the PDF swaps to the tailored version.
          </p>

          <ul className="role-list" aria-label="Resume versions">
            {RESUME_OPTIONS.map((option) => {
              const active = selected.id === option.id;
              return (
                <li key={option.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(option)}
                    className="role-option"
                    aria-pressed={active}
                  >
                    <span className="role-option-head">
                      <span className="role-option-name">
                        {option.icon}
                        <span>{option.label}</span>
                      </span>
                      {active && (
                        <CheckIcon className="role-option-check size-3.5" aria-hidden />
                      )}
                    </span>
                    <span className="role-option-desc">{option.description}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* The preview and both links change with the choice above. */}
          <p className="sr-only" role="status">
            {previewState === "error"
              ? `${selected.label} resume selected. Preview unavailable. You can still download the PDF.`
              : `${selected.label} resume selected`}
          </p>

          <div className="resume-actions flex flex-wrap items-center gap-3">
            <a href={selected.file} download={fileName} className="action-primary">
              <DownloadIcon className="size-3.5" aria-hidden />
              <span>
                Download the PDF
                <span className="sr-only"> of the {selected.label} resume</span>
              </span>
            </a>
            <a
              href={selected.file}
              target="_blank"
              rel="noopener noreferrer"
              className="action-ghost"
            >
              <ExternalLinkIcon className="size-3.5" aria-hidden />
              <span>
                Open in a new tab
                <span className="sr-only">, {selected.label} resume PDF</span>
              </span>
            </a>
          </div>

          <p className="resume-note">
            Each PDF is tailored to one kind of role. Every role, and how its numbers were
            measured, is on the{" "}
            <Link href="/experience" className="link-underline text-foreground">
              experience page
            </Link>
            .
          </p>
        </div>

        {/* The page itself, as a sheet of paper on the first screen. Keeping the
            previous preview faded while switching avoids flashing a blank frame. */}
        <div className="resume-view">
          <div className="paper-stage" aria-busy={isLoadingPreview || undefined}>
            {previewState === "error" ? (
              <div className="paper-error-frame">
                <StatePanel
                  tone="error"
                  compact
                  title="Preview unavailable"
                  description={`The ${selected.label} preview didn’t load. You can still download the PDF or open it in a new tab.`}
                  actions={
                    <RetryButton
                      onClick={() => handleSelect(selected)}
                      label="Retry preview"
                      pendingLabel="Retrying…"
                    />
                  }
                />
              </div>
            ) : (
              <>
                <a
                  href={selected.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="paper"
                  aria-label={`Open the ${selected.label} resume as a PDF (opens in a new tab)`}
                >
                  {images.map((image) => (
                    <Image
                      key={`${image.option.id}-${image.retryNonce}`}
                      src={image.option.file.replace(/\.pdf$/, ".webp")}
                      alt=""
                      width={1240}
                      height={1605}
                      priority
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className={
                        image !== current
                          ? "paper-img paper-img-stale"
                          : isLoadingPreview && loaded
                            ? "sr-only"
                            : "paper-img"
                      }
                      onLoad={() => settle(image, "loaded")}
                      onError={() => settle(image, "error")}
                    />
                  ))}
                </a>
                {showIndicator && (
                  <div className="paper-status-overlay" role="status">
                    <span className="paper-status-pill">
                      <ReloadIcon className="size-3.5 shrink-0 state-spin" aria-hidden />
                      <span>
                        {isLongWait
                          ? `Still loading ${selected.label} preview…`
                          : "Loading preview…"}
                      </span>
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
