export interface BioSegment {
  text: string;
  href?: string;
}

export interface Experience {
  role: string;
  company: string;
  duration: string;
  location: string;
  type: string;
  summary: string;
  // ISO 8601, for schema.org. `endDate` is omitted while the role is current.
  // `duration` stays the human-readable form the UI renders.
  startDate: string;
  endDate?: string;
}

export const heroCopy = {
  role: 'Engineer and Open Source Creator',
  status: 'Building Open Source Sauce',
};

export const bioParagraphs: BioSegment[][] = [
  [
    {
      text: "I build open source tools and digital products, from Rust libraries to web platforms with Next.js and TypeScript. I'm the founder of ",
    },
    { text: 'LexContra', href: 'https://tech.lexcontra.com/' },
    {
      text: ", a corporate law practice, and I run its tech arm, Tech by LexContra, a studio and managed hosting agency. I'm a certified data protection officer (CDPO, DPO Club, July 2026), which lets me work across privacy engineering and legal compliance.",
    },
  ],
  [
    {
      text: 'I study Computer Science (AI & ML) at Woxsen University, 2024 to 2028, where I served as Technical Secretary of the Student Council',
    },
    {
      text: ', building platforms for 600+ core student users and supporting council events that reached 2,000+ across 10+ organisations, while migrating campus infrastructure in-house. Previously I interned at the Woxsen AI Research Center, contributing to a production ERP platform used by 6,000+ users.',
    },
  ],
  [
    {
      text: "I was a Forward Deployed ML Intern at iGlobus, embedded with US client teams to turn DPDP duties into working product controls. My machine learning work runs on Python and PyTorch, with MLOps practices for training, evaluation, and deployment. I maintain ",
    },
    { text: 'featrs', href: 'https://github.com/featrs/featrs' },
    {
      text: ', a Polars-native feature engineering library for Rust, and send fixes to projects I depend on: a merged correction to the Burn deep learning framework\'s cosine annealing schedule, plus patches to exo and stremio-core. I also run a bare-metal K3s cluster on Raspberry Pis and recycled hardware. The through-line is systems I can operate end to end: the model, the service, and the machine it runs on.',
    },
  ],
];

// The home page's first line. The job title sits right above it, so it does not
// repeat it (profile.shortBio does, for pages that show no title).
export const heroIntro =
  'I build open source tools and digital products: Next.js, TypeScript, and Rust on the web; Python, PyTorch, and MLOps for ML systems.';

export interface HeroFact {
  value: string;
  label: string;
}

// Hard numbers for the home page's first screen. Each one is stated in the
// project or experience records below; change them there first.
export const heroFacts: HeroFact[] = [
  { value: '74', label: 'GitHub stars on featrs, 579 crates.io downloads' },
  { value: '6,000+', label: 'users on a production ERP I contributed to' },
  { value: '5', label: 'DPDP client engagements with US teams' },
  { value: '55%', label: 'hosting cost cut by moving services in-house' },
];

// The one statement the home page's about section is built around. It is
// the closing sentence of the third bio paragraph.
export const throughLine =
  'The through-line is systems I can operate end to end: the model, the service, and the machine it runs on.';

export interface AboutFact {
  label: string;
  value: string;
}

export const aboutFacts: AboutFact[] = [
  { label: 'Studying', value: 'Computer Science (AI & ML), Woxsen University, 2024 to 2028' },
  { label: 'Founder', value: 'LexContra, a corporate law practice, and Tech by LexContra' },
  { label: 'Certified', value: 'Data protection officer (CDPO), DPO Club, July 2026' },
  { label: 'Maintaining', value: 'featrs, a Polars-native feature engineering library for Rust' },
];

export interface UpstreamContribution {
  project: string;
  repo: string;
  title: string;
  url: string;
  state: 'merged' | 'open';
}

// Pull requests sent to projects this work depends on. Titles are the PR
// titles as filed; state as of December 2026.
export const upstreamContributions: UpstreamContribution[] = [
  {
    project: 'Burn',
    repo: 'tracel-ai/burn',
    title: 'Remove an erroneous restart so CosineAnnealingLR matches PyTorch',
    url: 'https://github.com/tracel-ai/burn/pull/5191',
    state: 'merged',
  },
  {
    project: 'stremio-core',
    repo: 'Stremio/stremio-core',
    title: 'Discard stale addon collection pulls',
    url: 'https://github.com/Stremio/stremio-core/pull/1174',
    state: 'merged',
  },
  {
    project: 'exo',
    repo: 'exo-explore/exo',
    title: 'Contain model deletion and download paths against path traversal',
    url: 'https://github.com/exo-explore/exo/pull/2273',
    state: 'open',
  },
  {
    project: 'Burn',
    repo: 'tracel-ai/burn',
    title: 'Wrap unsigned integer negation in the backend',
    url: 'https://github.com/tracel-ai/burn/pull/6900',
    state: 'open',
  },
];

export const ctaLine = "Got something to build? Let's make it happen.";

export const stackSummary =
  'Rust and Python for systems work. Next.js with TypeScript and Tailwind on the front, Convex or PostgreSQL on the back, Docker everywhere. For infrastructure: K3s on Proxmox. This is the stack I reach for most, not an exhaustive inventory.';

export const experiences: Experience[] = [
  {
    role: 'Forward Deployed ML Intern',
    company: 'iGlobus Corporate Consulting',
    duration: 'Aug 2026 - Nov 2026',
    startDate: '2026-08',
    endDate: '2026-11',
    location: 'Hyderabad, India',
    type: 'Internship',
    summary:
      'DPDP compliance across 5 client engagements with US teams - 2 readiness assessments and 3 PII ML discovery projects. Found personal data clients did not know they held by running rules plus ML classification over databases, logs, tickets, and backups.',
  },
  {
    role: 'Founder',
    company: 'LexContra',
    duration: '2025 - Present',
    startDate: '2025-01',
    location: 'Hyderabad, India',
    type: 'Founder',
    summary:
      'Corporate law practice with the content and review tooling built in-house - a human-verified legal fact pack pipeline, a POI compliance portal, and a security-audited research stack.',
  },
  {
    role: 'AI Engineering Intern',
    company: 'Symboynt',
    duration: 'May 2026 - Jul 2026',
    startDate: '2026-05',
    endDate: '2026-07',
    location: 'Hyderabad, India',
    type: 'Internship',
    summary:
      'Python backend services, REST APIs, and RAG pipelines integrating LLMs, SQL, and cloud infrastructure. Built multi-agent systems with LangGraph and LangChain, plus Kubernetes orchestration and CI/CD for AI workloads.',
  },
  {
    role: 'Technical Secretary',
    company: 'Woxsen Student Council',
    duration: 'Mar 2025 - Mar 2026',
    startDate: '2025-03',
    endDate: '2026-03',
    location: 'Hyderabad, India',
    type: 'Leadership',
    summary:
      'Campus-wide digital transformation - 6 projects and 4 internal tools. Platforms served 600+ core student users; council events and tools reached 2,000+ across 10+ organisations. Cut hosting costs 55% (INR 20,000 to 9,000 per month) by moving vendor services in-house.',
  },
  {
    role: 'Software Engineering Intern',
    company: 'Woxsen AI Research Centre, Woxsen University',
    duration: 'Jan 2025 - Aug 2025',
    startDate: '2025-01',
    endDate: '2025-08',
    location: 'Hyderabad, India',
    type: 'Internship',
    summary:
      'Contributed to a production ERP platform used by 6,000+ users, owning the Flask APIs for leave, holiday, and outing workflows. Cut deployment time 50% (40s to 20s) by containerizing three microservices and streamlining CI/CD with GitHub Actions.',
  },
];

export interface MetricNote {
  label: string;
  detail: string;
}

// Keep the raw numbers beside every percentage. A percentage alone cannot be
// checked, and a wrong denominator turns a 55% cut into a nonsensical claim.
export const metricNotes: MetricNote[] = [
  {
    label: 'Deployment time',
    detail:
      'Measured from CI start to the ERP service being reachable. 40s before containerization, 20s after. The 50% reduction is (40 - 20) / 40.',
  },
  {
    label: 'Hosting cost',
    detail:
      'Monthly vendor invoice before and after the in-house migration: INR 20,000 to INR 9,000. The 55% reduction is (20,000 - 9,000) / 20,000.',
  },
  {
    label: 'User counts',
    detail:
      'ERP platform active users (6,000+). Student-council platform core users (600+). The 2,000+ figure is event and tool reach across 10+ organisations, not monthly active accounts.',
  },
];

