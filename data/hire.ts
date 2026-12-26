// One source for the hire page and its markdown twin. The search-facing claims
// (location, role, availability) live here rather than in the page body, so the
// HTML and the .md representation cannot disagree about what is on offer.

import { profile } from "@/data/profile"
import type { DrawingName } from "@/components/identity/Drawing"

export interface HireCapability {
  title: string
  detail: string
  evidence: { label: string; href: string }
}

export interface HireEngagement {
  title: string
  // Drawn from scripts/page-scenes.json.
  drawing: DrawingName
  detail: string
}

export interface HireProof {
  value: string
  label: string
  href: string
}

export const hire = {
  // The name, the specialism, and the city in one string, because that is the
  // query a hiring manager or a client actually types.
  title: `${profile.name}, AI/ML engineer in Hyderabad`,
  description:
    "Aditya Vikram Mahendru is an AI and ML engineer in Hyderabad, open to full-time roles and contract work on LLM agents, evaluation, and the services around them.",
  summary:
    "I build machine learning systems and the software that runs them: agents with a tool budget, models with an honest evaluation, and services I can operate myself. Available for full-time roles and for contract work.",
  location: `${profile.location.city}, ${profile.location.region}, ${profile.location.country}`,
  modes: ["Full-time", "Contract", "Retainer", "Advisory"],
  capabilities: [
    {
      title: "LLM agents and retrieval",
      detail:
        "Agents with a fixed tool budget, citations that resolve to a real source, and memory that records when a fact was learned. I keep the loop small enough to debug and measure the latency a user actually feels.",
      evidence: { label: "Askline, one tool and cited answers", href: "/projects/askline" },
    },
    {
      title: "Machine learning and evaluation",
      detail:
        "Training, evaluation, and leakage-free comparison. I prefer walk-forward splits over a single held-out set, because the single split is how a model looks excellent and is not.",
      evidence: {
        label: "Kronos vs AlphaZeroBeta, 22 walk-forward folds",
        href: "/blog/kronos-vs-alphazerobeta",
      },
    },
    {
      title: "Data and feature platforms",
      detail:
        "I maintain featrs, a Rust library for feature engineering on Polars, and build APIs with Axum to serve applications and their data.",
      evidence: { label: "My work as a Rust developer in Hyderabad", href: "/blog/hyderabad-rust-developer" },
    },
    {
      title: "Full-stack delivery",
      detail:
        "Next.js and TypeScript over Postgres or Convex, in containers, on hardware I administer. A model that cannot be served, observed, and restarted is still a notebook.",
      evidence: { label: "Running the stack, including the memory work", href: "/blog/the-ram-chase" },
    },
  ] satisfies HireCapability[],
  engagements: [
    {
      title: "Full-time",
      drawing: "engage-full-time",
      detail:
        "Embedded with a product team, owning a system end to end: the model, the service, and the deployment. Hyderabad on-site or hybrid.",
    },
    {
      title: "Contract",
      drawing: "engage-contract",
      detail:
        "A scoped build with a date and a definition of done. Remote, with working overlap across IST and your team's hours.",
    },
    {
      title: "Retainer and advisory",
      drawing: "engage-advisory",
      detail:
        "Ongoing delivery, architecture review, model evaluation, or privacy engineering under DPDP. DPO certified, so the same person can read the clause and the schema.",
    },
  ] satisfies HireEngagement[],
  proof: [
    {
      value: "97.46%",
      label: "MNIST accuracy from a Rust MLP written without an ML crate",
      href: "/projects/mlp-from-scratch",
    },
    {
      value: "22",
      label: "walk-forward folds in a leakage-free fund comparison",
      href: "/blog/kronos-vs-alphazerobeta",
    },
    {
      value: "1.4 GB to 459 MB",
      label: "memory in a self-hosted bot stack, after measuring it",
      href: "/blog/the-ram-chase",
    },
    {
      value: "6,000+",
      label: "users on a production ERP platform I contributed to",
      href: "/experience",
    },
    {
      value: "600+",
      label: "students on a platform I built as Technical Secretary",
      href: "/experience",
    },
  ] satisfies HireProof[],
}
