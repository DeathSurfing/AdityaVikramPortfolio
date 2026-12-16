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
import PageHero from "@/components/identity/PageHero";
import { Section } from "@/components/identity/Section";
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
    icon: <PersonIcon className="size-3.5" aria-hidden />,
    file: "/uploads/Resume-FullStack.pdf",
    description:
      "General software engineering: full-stack, backend, and technical leadership.",
  },
  {
    id: "ai-ml",
    label: "AI / ML Engineer",
    icon: <RocketIcon className="size-3.5" aria-hidden />,
    file: "/uploads/Resume-AI-ML.pdf",
    description:
      "Machine learning, deep learning, NLP, and AI research experience.",
  },
  {
    id: "mlops",
    label: "MLOps Engineer",
    icon: <GearIcon className="size-3.5" aria-hidden />,
    file: "/uploads/Resume-MLOps.pdf",
    description:
      "Kubernetes, CI/CD, infrastructure automation, and deployment of AI workloads.",
  },
  {
    id: "forward-deployed",
    label: "Forward Deployed Engineer",
    icon: <TargetIcon className="size-3.5" aria-hidden />,
    file: "/uploads/Resume-Forward-Deployed.pdf",
    description:
      "Embedded, client-facing engineering - privacy compliance and PII ML discovery.",
  },
];

export default function ResumeClient() {
  const [selected, setSelected] = useState<ResumeOption>(RESUME_OPTIONS[0]);

  return (
    <>
      <PageHero
        crumbs={[{ label: "home", href: "/" }, { label: "resume" }]}
        title={
          <>
            <span className="sr-only">{"// "}</span>resume
            <span className="sr-only"> - {profile.name}</span>
          </>
        }
        lead={`${profile.shortBio} Pick a role and the PDF below swaps to the tailored version.`}
      >
        <div className="flex flex-col gap-3">
          <div className="role-grid">
            {RESUME_OPTIONS.map((option) => {
              const active = selected.id === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSelected(option)}
                  className="role-button"
                  aria-pressed={active}
                >
                  {option.icon}
                  {option.label}
                </button>
              );
            })}
          </div>

          <p key={selected.id} className="role-fade text-sm text-muted-foreground">
            {selected.description}
          </p>
          <p className="measure text-sm leading-relaxed text-muted-foreground">
            These PDFs are tailored snapshots. The current full record, including LexContra and
            iGlobus, is on the{" "}
            <Link href="/experience" className="link-underline text-foreground">
              experience page
            </Link>
            .
          </p>
        </div>

        <div className="link-row">
          <a
            href={selected.file}
            download={`Aditya_Vikram_Mahendru_${selected.label.replace(/[^A-Za-z0-9]+/g, "_")}.pdf`}
            className="action-primary"
          >
            <DownloadIcon className="size-3.5" aria-hidden />
            download pdf
          </a>
          <a
            href={selected.file}
            target="_blank"
            rel="noopener noreferrer"
            className="action-ghost"
          >
            <ExternalLinkIcon className="size-3.5" aria-hidden />
            open in new tab
          </a>
        </div>
      </PageHero>

      <Section id="preview" label="// preview" h={2}>
        <figure className="pdf-frame fill hidden lg:block" data-visual>
          <iframe
            key={selected.id}
            src={selected.file}
            className="pdf-fade h-full w-full"
            title={`${profile.name} Resume - ${selected.label}`}
          />
        </figure>

        {/* Phones and tablets show the page as a picture: few mobile
            browsers render a PDF inside a frame. It opens the PDF. */}
        <a
          href={selected.file}
          target="_blank"
          rel="noopener noreferrer"
          className="pdf-sheet lg:hidden"
          data-visual
        >
          <Image
            key={selected.id}
            src={selected.file.replace(/\.pdf$/, ".webp")}
            alt={`First page of the ${selected.label} resume`}
            width={1240}
            height={1605}
            sizes="(min-width: 640px) 36rem, 100vw"
            className="pdf-fade h-auto w-full"
          />
        </a>
      </Section>
    </>
  );
}
