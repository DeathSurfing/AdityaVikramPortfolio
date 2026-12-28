"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import {
  DownloadIcon,
  ExternalLinkIcon,
  GearIcon,
  PersonIcon,
  RocketIcon,
  TargetIcon,
} from "@radix-ui/react-icons";
import { profile } from "@/data/profile";

type ResumeOption = {
  id: string;
  label: string;
  icon: React.ReactNode;
  file: string;
  description: string;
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
  const [selected, setSelected] = useState<ResumeOption>(RESUME_OPTIONS[0]);

  const fileName = `Aditya_Vikram_Mahendru_${selected.label.replace(/[^A-Za-z0-9]+/g, "_")}.pdf`;

  return (
    <section className="resume-tool" aria-labelledby="resume-title">
      <div className="wrap resume-grid">
        <div className="resume-side">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <ol className="contents">
              <li className="contents">
                <Link href="/" prefetch={false}>home</Link>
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
                    onClick={() => setSelected(option)}
                    className="role-option"
                    aria-pressed={active}
                  >
                    <span className="role-option-name">
                      {option.icon}
                      {option.label}
                    </span>
                    <span className="role-option-desc">{option.description}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* The preview and both links change with the choice above. */}
          <p className="sr-only" role="status">
            {selected.label} resume selected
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
            <Link href="/experience" prefetch={false} className="link-underline text-foreground">
              experience page
            </Link>
            .
          </p>
        </div>

        {/* The page itself, as a sheet of paper on the first screen. It is the
            rendered first page of the PDF, so every browser shows the same
            thing; clicking it opens the real document. */}
        <div className="resume-view">
          <a
            href={selected.file}
            target="_blank"
            rel="noopener noreferrer"
            className="paper"
            aria-label={`Open the ${selected.label} resume as a PDF (opens in a new tab)`}
          >
            <Image
              key={selected.id}
              src={selected.file.replace(/\.pdf$/, ".webp")}
              alt=""
              width={1240}
              height={1605}
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="paper-img pdf-fade"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
