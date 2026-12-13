// Single source of truth for all portfolio content.
// Extracted from github.com/CallMeSon/Gerson, the CallMeSon profile README,
// and the public READMEs of each repo listed below.

export const person = {
  name: 'Gerson Sebastian',
  short: 'Gerson',
  handle: 'CallMeSon',
  location: 'Jakarta, Indonesia',
  roles: ['Front-End Engineer', 'UI/UX Designer', 'Fullstack Dev', 'Problem Solver', 'Best Unemployment'],
  tagline: 'I love to explore design and build software. If there is a problem, I will create a solution.',
  bio: [
    "Front-end engineer with a strong interest in UI/UX design, based in Indonesia.",
    'Main stack: React, Tailwind CSS and Figma. Currently going deeper into the backend with Express.js and PostgreSQL to become properly full-stack.',
    'Right now building an early-stage project called Ajarin.',
  ],
  status: 'Available for work',
  joke: 'Because I have no job :(',
  jokePro:
    'Tapi secara profesional: saya bersemangat di fullstack web development dan siap mendedikasikan waktu untuk membangun solusi digital hebat bersama tim Anda.',
  funFacts: [
    { icon: 'coffee', text: 'Big coffee lover' },
    { icon: 'plane', text: 'Loves traveling and exploring new places' },
    { icon: 'anime', text: 'Anime enthusiast' },
    { icon: 'build', text: 'Hobbies: designing, coding, building things' },
  ],
  email: 'sebastiangerson24@gmail.com',
  links: {
    github: 'https://github.com/CallMeSon',
    linkedin: 'https://www.linkedin.com/in/gerson-sebastian-860124261/',
    site: 'https://gersons.my.id',
  },
} as const;

export const disciplines = [
  {
    id: 'ux',
    title: 'UI/UX Design',
    img: 'img/ux.webp',
    desc: 'Merancang antarmuka yang intuitif, estetis, dan mudah digunakan.',
    tools: ['Figma', 'Design Systems', 'Prototyping', 'User Flow'],
  },
  {
    id: 'eng',
    title: 'UI Engineering',
    img: 'img/ui-engineer.webp',
    desc: 'Mengubah desain pixel-perfect jadi kode frontend yang responsif dan cepat.',
    tools: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
  },
  {
    id: 'solve',
    title: 'Problem Solving',
    img: 'img/problemsolv.webp',
    desc: 'Memecahkan tantangan teknis yang kompleks dengan solusi kode yang efisien.',
    tools: ['Algorithms', 'System Design', 'Debugging', 'Coffee'],
  },
] as const;

// Grouped tech stack, every item appears in at least one repo.
export const stack = {
  Frontend: ['React 19', 'TypeScript', 'Next.js', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Three.js', 'Vanilla JS', 'HTML/CSS'],
  Backend: ['Node.js', 'Express', 'FastAPI', 'PHP', 'PostgreSQL', 'MongoDB', 'MySQL'],
  'Desktop & Mobile': ['Electron', 'Rust', 'Slint', 'Kotlin', 'Android'],
  'Ops & AI': ['Docker', 'Nginx', 'GitHub Actions', 'YOLOv8', 'Odoo'],
  Design: ['Figma', 'Design Systems', 'Prototyping'],
} as const;

export type Project = {
  slug: string;
  name: string;
  kicker: string; // one-line category
  year: string;
  blurb: string; // 1-2 sentences
  blurbLang?: 'id'; // set when the blurb is written in Indonesian
  highlights: string[]; // 2-3 short bullets
  tech: string[];
  repo: string;
  live?: string;
  featured?: boolean;
  hue: number; // accent hue used for the project's generative cover art
};

export const projects: Project[] = [
  {
    slug: 'bridgecast',
    name: 'Bridgecast',
    kicker: 'Desktop app · Live presentation',
    year: '2026',
    blurb: 'From slide to screen, live. A desktop presentation app built on Electron, React and TypeScript, shipped as Linux .deb and AppImage builds.',
    highlights: ['Electron + React + TypeScript', 'Documented architecture, IPC and subsystems', 'Packaged releases for Linux'],
    tech: ['Electron', 'React', 'TypeScript'],
    repo: 'https://github.com/CallMeSon/Bridgecast',
    featured: true,
    hue: 14,
  },
  {
    slug: 'openpresenter',
    name: 'OpenPresenter',
    kicker: 'Open source · Native app',
    year: '2026',
    blurb: 'Aplikasi presentasi live gratis dan open source, ditulis dengan Rust dan Slint.',
    blurbLang: 'id',
    highlights: ['Native Rust performance', 'Slint UI toolkit', 'Free and open source'],
    tech: ['Rust', 'Slint'],
    repo: 'https://github.com/CallMeSon/OpenPresenter',
    featured: true,
    hue: 28,
  },
  {
    slug: 'enamelist',
    name: 'Enamelist',
    kicker: 'Web · 3D product customizer',
    year: '2026',
    blurb: 'Upload a logo, get a real-time 3D keychain or enamel pin in the browser, then order straight to WhatsApp.',
    highlights: ['Marching Squares contour tracing', 'Ramer-Douglas-Peucker + Chaikin smoothing', 'Three.js extrusion with dynamic UV mapping'],
    tech: ['Three.js', 'Vanilla JS', 'Tailwind CSS'],
    repo: 'https://github.com/CallMeSon/Enamelist',
    featured: true,
    hue: 330,
  },
  {
    slug: 'visitor-counter',
    name: 'Event Visitor Counter',
    kicker: 'Computer vision · Real-time dashboard',
    year: '2026',
    blurb: 'Real-time event visitor counting with YOLOv8 across multiple entry and exit cameras, streamed to a live dashboard over WebSockets.',
    highlights: ['YOLOv8 people detection', 'FastAPI REST + WebSockets', 'Multi-node camera deployment'],
    tech: ['Python', 'YOLOv8', 'FastAPI', 'Docker'],
    repo: 'https://github.com/CallMeSon/visitor-counter-wondrx',
    featured: true,
    hue: 190,
  },
  {
    slug: 'absensi',
    name: 'Absensi DigiOH THL',
    kicker: 'Web app · Attendance',
    year: '2026',
    blurb: 'Fitur absensi untuk THL DigiOH menggunakan face recognition dan location tracking.',
    blurbLang: 'id',
    highlights: ['Face recognition check-in', 'Location tracking', 'TypeScript'],
    tech: ['TypeScript', 'Face Recognition', 'Geolocation'],
    repo: 'https://github.com/CallMeSon/absensi-digioh-thl',
    hue: 150,
  },
  {
    slug: 'weatherin',
    name: 'Weatherin',
    kicker: 'Web · Weather dashboard',
    year: '2026',
    blurb: 'Dashboard cuaca modern dan real-time, tanpa API key dan 100% gratis, lengkap dengan prakiraan 6 hari dan kualitas udara.',
    blurbLang: 'id',
    highlights: ['React 19 + Vite', 'Open-Meteo API, no key needed', 'Air quality, sunrise and sunset'],
    tech: ['React', 'Vite', 'Open-Meteo'],
    repo: 'https://github.com/CallMeSon/Weatherin',
    live: 'https://weatherin-project.vercel.app',
    featured: true,
    hue: 205,
  },
  {
    slug: 'portfolio-platform',
    name: 'Portfolio Platform',
    kicker: 'Full-stack · Self-hosted',
    year: '2026',
    blurb: 'A containerized full-stack portfolio with a guest site, an admin dashboard, an Express API and PostgreSQL, deployed by a self-hosted GitHub Actions runner.',
    highlights: ['React 19, Express, raw SQL on PostgreSQL', 'Docker Compose with Nginx', 'CI deploy on push to main'],
    tech: ['React', 'Express', 'PostgreSQL', 'Docker'],
    repo: 'https://github.com/CallMeSon/Gerson',
    live: 'https://gersons.my.id',
    hue: 220,
  },
  {
    slug: 'ngopiyuk',
    name: 'NgopiYuk',
    kicker: 'Android · Coffee shop discovery',
    year: '2026',
    blurb: 'Aplikasi Android untuk menemukan kedai kopi butik, dengan design system Modern-Organic: espresso, crema dan matcha.',
    blurbLang: 'id',
    highlights: ['Smart search and lifestyle filter chips', 'Custom design system', 'Kotlin native'],
    tech: ['Kotlin', 'Android'],
    repo: 'https://github.com/CallMeSon/NgopiYuk',
    hue: 24,
  },
  {
    slug: 'radal-beans',
    name: 'Radal&Beans',
    kicker: 'Web · Coffee e-commerce',
    year: '2025',
    blurb: 'E-commerce kedai kopi online: katalog, keranjang real-time via AJAX, checkout transaksional dan review produk.',
    blurbLang: 'id',
    highlights: ['Native PHP + MySQL', 'Database transactions on checkout', 'Order tracking and reviews'],
    tech: ['PHP', 'MySQL', 'JavaScript'],
    repo: 'https://github.com/CallMeSon/Project-Pemweb',
    hue: 36,
  },
  {
    slug: 'jmk48-api',
    name: 'JMK48 Ticket API',
    kicker: 'Backend · REST API',
    year: '2026',
    blurb: 'REST API for concert ticket booking: buyers, ticket categories, performer lineup and payment status.',
    highlights: ['Express 5 + Mongoose', 'MongoDB Atlas', 'Validated schemas'],
    tech: ['Node.js', 'Express', 'MongoDB'],
    repo: 'https://github.com/CallMeSon/finpro-sc-be',
    hue: 280,
  },
  {
    slug: 'inventory',
    name: 'Inventory Management',
    kicker: 'Android · Final project',
    year: '2025',
    blurb: 'Native Android stock management app with role-based login, CRUD and a Material purple theme.',
    highlights: ['Kotlin + Material Components', 'Admin and Staff roles', 'RecyclerView + Parcelable'],
    tech: ['Kotlin', 'Android'],
    repo: 'https://github.com/CallMeSon/SC-Android-Final-Project',
    hue: 265,
  },
  {
    slug: 'odoo-mamma-roti',
    name: 'Odoo Mamma Roti',
    kicker: 'ERP · Dockerized',
    year: '2026',
    blurb: 'Odoo 17 development environment for the Mamma Roti project, orchestrated with Docker Compose.',
    highlights: ['Odoo 17', 'PostgreSQL', 'Docker Compose'],
    tech: ['Odoo', 'Python', 'Docker'],
    repo: 'https://github.com/CallMeSon/odoo',
    hue: 45,
  },
];

export const affiliations = [
  { name: 'UPN Veteran Jakarta', img: 'img/upnvj.webp' },
  { name: 'Veterantech', img: 'img/veterantech.webp' },
] as const;
