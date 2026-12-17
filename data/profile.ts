// Canonical person record. Everything machine-readable about Aditya Vikram
// derives from this object: metadata, JSON-LD, llms.txt, /api/profile,
// sitemap, and the on-page copy that imports it. Edit here, not downstream.

const accounts = {
  github: 'https://github.com/deathSurfing',
  linkedin: 'https://www.linkedin.com/in/aditya-vikram-mahendru/',
  substack: 'https://substack.com/@adityavikramdev',
  huggingface: 'https://huggingface.co/DeathSurfing',
  youtube: 'https://www.youtube.com/@VikramMahendru',
  instagram: 'https://www.instagram.com/vikk.sty/',
} as const;

export const profile = {
  name: 'Aditya Vikram Mahendru',
  // Shorter forms the site and search engines use.
  alternateNames: ['Aditya Vikram', 'Aditya Mahendru', 'Vikk'],

  headline: 'Aditya Vikram Mahendru - Full Stack Developer and ML Engineer',
  title: 'Full Stack Developer and ML Engineer',
  shortBio:
    'Full stack developer and machine learning engineer. Next.js, TypeScript, and Rust on the web; Python, PyTorch, and MLOps for ML systems.',

  url: 'https://adityavikram.dev',
  image: '/AdityaVikram.webp',
  // Display-only pictures for the site's own pages. `image` above stays the
  // 256x256 square that metadata and JSON-LD declare.
  portrait: '/portrait.webp',
  portraitWide: '/portrait-wide.webp',
  aboutPhoto: '/about-hackathon.webp',
  updated: '2026-12-04',
  email: 'jobs.aditya.vikram.mahendru@gmail.com',

  location: {
    city: 'Hyderabad',
    region: 'Telangana',
    country: 'India',
    countryCode: 'IN',
  },

  // Roles used for schema.org Person.jobTitle.
  jobTitles: ['Full Stack Developer', 'Machine Learning Engineer'],

  // schema.org Person.knowsAbout, in priority order.
  knowsAbout: [
    'TypeScript',
    'React',
    'Next.js',
    'Node.js',
    'PostgreSQL',
    'Docker',
    'Kubernetes',
    'Machine Learning',
    'MLOps',
    'Python',
    'PyTorch',
    'Rust',
  ],

  // Profiles that describe the same person. Drives schema.org Person.sameAs,
  // which is how search engines and LLMs link the site to known entities.
  accounts,
  sameAs: [
    accounts.github,
    accounts.linkedin,
    accounts.substack,
    accounts.huggingface,
    accounts.youtube,
    accounts.instagram,
  ],

  // Employer / project entities the person is tied to.
  affiliations: [
    { name: 'LexContra', url: 'https://tech.lexcontra.com/' },
    { name: 'featrs', url: 'https://github.com/featrs/featrs' },
  ],

  education: [
    {
      institution: 'Woxsen University',
      field: 'Computer Science (AI & ML)',
      startDate: '2024',
      endDate: '2028',
      status: 'in-progress',
    },
  ],

  certifications: [
    {
      name: 'Certified Data Protection Officer (CDPO)',
      issuer: 'DPO Club',
      dateAwarded: '2026-07',
    },
  ],
} as const;
