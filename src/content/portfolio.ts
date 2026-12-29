export interface Project {
  slug: string;
  index: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  stack: string[];
  repoUrl: string;
  artwork: string;
  artworkLight: string;
  stages?: string[];
  accent: 'cyan' | 'amethyst';
}

export interface SkillGroup {
  name: string;
  code: string;
  skills: string[];
}

export interface EducationEntry {
  institution: string;
  program: string;
  detail: string;
  years: string;
  result: string;
  isCurrent: boolean;
}

export interface CommunityItem {
  title: string;
  meta: string;
  description: string;
}

export interface LanguageEntry {
  name: string;
  level: string;
  meter: number;
}

export interface CertificateItem {
  id: string;
  filename: string;
  title: string;
  issuer: string;
  category: string;
  imagePath: string;
}

export interface ContactLink {
  id: string;
  label: string;
  displayValue: string;
  href: string;
  type: 'tel' | 'mailto' | 'external' | 'download';
  shortTag: string;
}

const certUrl = (file: string) => `./certificates/${encodeURIComponent(file)}`;

export const identity = {
  firstName: 'Numan',
  lastName: 'Khan',
  fullName: 'Numan Khan M',
  initials: 'NK',
  roleLine: 'Full-Stack Web Developer · BCA Student · Open-Source Contributor',
  location: 'Villupuram, India',
  coords: '11.9401° N · 79.4861° E',
  email: 'm.numankhan2007@gmail.com',
  phone: '+91 8610264946',
  resumePath: './Numan-Khan-Resume.pdf',
  githubProfile: 'https://github.com/numankhan2007',
  portfolioUrl: 'https://numankhan2007.github.io/Portfolio',
};

export const typewriterRoles = [
  'Full-Stack Web Developer',
  '3rd-Year BCA Student',
  'Open-Source Contributor',
  'VGLUG Foundation Member',
  'Linux & FastAPI Architect',
];

export const professionalSummary = [
  "I'm a 3rd-year BCA student and a self-taught full-stack web developer from Villupuram, India, focused on building practical, production-oriented web applications from scratch.",
  'My work emphasizes hands-on engineering, open-source contribution, Linux-based workflows, and community participation through the VGLUG Foundation.',
  'I enjoy solving real-world problems through code, collaborating with teams, and continuously improving technical depth.',
];

export const projects: Project[] = [
  {
    slug: 'unimart',
    index: '01',
    name: 'UNIMART',
    tagline: 'Identity-Verified Campus Marketplace',
    description:
      'A full-stack, identity-verified campus marketplace where only registry-confirmed students can trade goods — eliminating fraud and scams prevalent on traditional platforms.',
    highlights: [
      'Multi-step registration pipeline with CSV master-registry verification and SMTP-delivered OTP authentication',
      '4-stage order lifecycle (Pending → Confirmed → Completed / Cancelled) with OTP-based physical delivery verification',
      'Matrix-themed admin panel with dashboard analytics, user suspension, product moderation, and full audit logging with IP tracking',
      'JWT + refresh token auth, per-order real-time chat (auto-deleted 24h post-completion), and Redis-backed rate limiting',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'JavaScript', 'JWT', 'SMTP'],
    repoUrl: 'https://github.com/numankhan2007/UNIMART',
    artwork: './assets/project-unimart.jpg',
    artworkLight: './assets/project-unimart-light.jpg',
    stages: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
    accent: 'cyan',
  },
  {
    slug: 'careeros',
    index: '02',
    name: 'CareerOS',
    tagline: 'Career Management SaaS Platform',
    description:
      'A modern SaaS platform for students to discover, track, and manage internships & hackathons with analytics dashboards and AI-powered recommendations.',
    highlights: [
      '5-stage Kanban application tracker (Not Applied → Applied → Interview → Rejected → Selected) with inline status updates',
      'Interactive analytics dashboard with timeline charts, status distribution, and selection rate metrics using Recharts',
      "Tag-based recommendation engine that scores and ranks opportunities against the user's skill profile",
      'Secure httpOnly cookie sessions with JWT, bcrypt password hashing, and 401 auto-interceptor for token refresh',
    ],
    stack: ['FastAPI', 'PostgreSQL', 'JavaScript', 'JWT', 'Recharts', 'bcrypt'],
    repoUrl: 'https://github.com/numankhan2007/CareerOS',
    artwork: './assets/project-careeros.jpg',
    artworkLight: './assets/project-careeros-light.jpg',
    stages: ['Not Applied', 'Applied', 'Interview', 'Rejected', 'Selected'],
    accent: 'amethyst',
  },
  {
    slug: 'sharenova',
    index: '03',
    name: 'ShareNova',
    tagline: 'Secure Digital Sharing Platform',
    description:
      'A next-generation platform for secure, seamless transfer of files, media, and sensitive data across devices and users.',
    highlights: [
      'Secure file transfer modules supporting documents, videos, audio, and encrypted data payloads',
      'Cross-platform sharing workflows with real-time transfer status updates',
      'Granular access control mechanisms designed for sensitive payloads',
    ],
    stack: ['JavaScript', 'Node.js', 'REST APIs', 'Encryption'],
    repoUrl: 'https://github.com/numankhan2007/ShareNova',
    artwork: './assets/project-sharenova.jpg',
    artworkLight: './assets/project-sharenova-light.jpg',
    accent: 'cyan',
  },
];

export const skillGroups: SkillGroup[] = [
  {
    name: 'Core Web',
    code: 'LAYER_01',
    skills: ['HTML5', 'CSS3', 'JavaScript'],
  },
  {
    name: 'Backend & APIs',
    code: 'LAYER_02',
    skills: ['Python', 'FastAPI', 'Node.js', 'REST APIs'],
  },
  {
    name: 'Data & Infrastructure',
    code: 'LAYER_03',
    skills: ['PostgreSQL', 'Redis', 'JWT Auth', 'SMTP'],
  },
  {
    name: 'Tooling & Platform',
    code: 'LAYER_04',
    skills: ['Git', 'GitHub', 'VS Code', 'Linux', 'Recharts'],
  },
];

export const kineticRowOne = [
  'PYTHON',
  'FASTAPI',
  'POSTGRESQL',
  'REDIS',
  'JAVASCRIPT',
  'NODE.JS',
  'REST APIS',
  'JWT SECURITY',
];

export const kineticRowTwo = [
  'HTML5',
  'CSS3',
  'LINUX',
  'GIT & GITHUB',
  'RECHARTS',
  'VGLUG FOSS',
  'HACKTOBERFEST',
  'VS CODE',
];

export const community: CommunityItem[] = [
  {
    title: 'VGLUG Foundation Member',
    meta: 'FOSS Community',
    description:
      'Active student member of the Villupuram GNU/Linux User Group (VGLUG), a FOSS community dedicated to promoting free and open-source software adoption.',
  },
  {
    title: 'Workshops & Technical Talks',
    meta: 'Sprints & Learning',
    description:
      'Participated in hands-on workshops, technical talks, and community-driven development sprints focused on Linux, open-source tools, and collaborative coding.',
  },
  {
    title: 'Hacktoberfest 2025 Contributor',
    meta: 'Merged Pull Requests',
    description:
      "Contributed to open-source repositories as part of DigitalOcean's annual Hacktoberfest initiative through VGLUG with merged pull requests.",
  },
  {
    title: 'Collaboration & Code Review',
    meta: 'Upstream Workflow',
    description:
      'Gained practical experience in collaborative version control, code review workflows, and upstream contribution etiquette.',
  },
];

export const education: EducationEntry[] = [
  {
    institution: 'Arignar Anna Govt. Arts College, Villupuram',
    program: 'Bachelor of Computer Applications (BCA)',
    detail: '3rd Year — Pursuing',
    years: '2023–2026',
    result: 'Pursuing',
    isCurrent: true,
  },
  {
    institution: 'Siga Higher Secondary School, Kappiyampuliyur',
    program: 'Higher Secondary (12th Grade)',
    detail: 'Senior Secondary',
    years: '2022–2023',
    result: '84.3%',
    isCurrent: false,
  },
  {
    institution: 'Siga Higher Secondary School, Kappiyampuliyur',
    program: 'Secondary (11th Grade)',
    detail: 'Higher Secondary I',
    years: '2021–2022',
    result: '76.67%',
    isCurrent: false,
  },
  {
    institution: 'Evergreen English High School',
    program: 'SSLC (10th Grade)',
    detail: 'Secondary Schooling',
    years: 'Completed 2021',
    result: '72.6%',
    isCurrent: false,
  },
];

export const languages: LanguageEntry[] = [
  { name: 'Tamil', level: 'Native Speaker', meter: 100 },
  { name: 'English', level: 'Proficient', meter: 88 },
  { name: 'Urdu', level: 'Proficient', meter: 84 },
  { name: 'Hindi', level: 'Conversational', meter: 62 },
];

export const certificates: CertificateItem[] = [
  {
    id: 'ibm-practitioner',
    filename: 'IBMDesign20250830-31-9xzql1.pdf',
    title: 'IBM Enterprise Design Thinking — Practitioner',
    issuer: 'IBM',
    category: 'Design Thinking',
    imagePath: certUrl('IBMDesign20250830-31-9xzql1.png'),
  },
  {
    id: 'ibm-ai-fundamentals',
    filename: 'IBMDesign20260615-31-ubb4w2.pdf',
    title: 'Getting Started with Artificial Intelligence',
    issuer: 'IBM SkillsBuild',
    category: 'AI & Analytics',
    imagePath: certUrl('IBMDesign20260615-31-ubb4w2.png'),
  },
  {
    id: 'nm-web-dev',
    filename: 'NM -Web development.pdf',
    title: 'Web Application Development',
    issuer: 'Naan Mudhalvan · Govt. of Tamil Nadu',
    category: 'Web & Full Stack',
    imagePath: certUrl('NM -Web development.png'),
  },
  {
    id: 'nm-program',
    filename: 'NM_Certificate.pdf',
    title: 'Naan Mudhalvan Program Certificate',
    issuer: 'Govt. of Tamil Nadu',
    category: 'Web & Full Stack',
    imagePath: certUrl('NM_Certificate.png'),
  },
  {
    id: 'full-stack',
    filename: 'FULL STACK DEVELOPMENT.pdf',
    title: 'Full Stack Development',
    issuer: 'Professional Development',
    category: 'Web & Full Stack',
    imagePath: certUrl('FULL STACK DEVELOPMENT.png'),
  },
  {
    id: 'simplilearn-sd',
    filename: 'Simplilearn Certificate.pdf',
    title: 'Introduction to Software Development',
    issuer: 'Simplilearn SkillUp',
    category: 'Web & Full Stack',
    imagePath: certUrl('Simplilearn Certificate.png'),
  },
  {
    id: 'forage',
    filename: 'Forage.pdf',
    title: 'Forage Virtual Experience',
    issuer: 'Forage',
    category: 'Career & Growth',
    imagePath: certUrl('Forage.png'),
  },
  {
    id: 'ai-work-tools',
    filename: 'AI work tools.pdf',
    title: 'AI Work Tools',
    issuer: 'Industry Skills Certification',
    category: 'AI & Analytics',
    imagePath: certUrl('AI work tools.png'),
  },
  {
    id: 'excel-ai',
    filename: 'Excel using AI workshop.pdf',
    title: 'Excel Using AI Workshop',
    issuer: 'Workshop Credential',
    category: 'AI & Analytics',
    imagePath: certUrl('Excel using AI workshop.png'),
  },
  {
    id: 'power-bi',
    filename: 'Power BI.pdf',
    title: 'Power BI',
    issuer: 'Microsoft',
    category: 'AI & Analytics',
    imagePath: certUrl('Power BI.png'),
  },
  {
    id: 'ats-resume',
    filename: 'ATS-RESUME.pdf',
    title: 'ATS Resume Building',
    issuer: 'Professional Development',
    category: 'Career & Growth',
    imagePath: certUrl('ATS-RESUME.png'),
  },
  {
    id: 'modern-resume',
    filename: 'MODERN-RESUME.pdf',
    title: 'Modern Resume Building',
    issuer: 'Professional Development',
    category: 'Career & Growth',
    imagePath: certUrl('MODERN-RESUME.png'),
  },
  {
    id: 'tech-cert',
    filename: 'Certificate.pdf',
    title: 'Technical Certificate',
    issuer: 'Verified Credential',
    category: 'Career & Growth',
    imagePath: certUrl('Certificate.png'),
  },
  {
    id: 'numan-khan-cert',
    filename: 'NUMAN KHAN.pdf',
    title: 'Numan Khan — Certificate',
    issuer: 'Verified Credential',
    category: 'Career & Growth',
    imagePath: certUrl('NUMAN KHAN.png'),
  },
];

export const certificateCategories = [
  'All',
  'Design Thinking',
  'Web & Full Stack',
  'AI & Analytics',
  'Career & Growth',
];

export const contactLinks: ContactLink[] = [
  {
    id: 'email',
    label: 'Email',
    displayValue: 'm.numankhan2007@gmail.com',
    href: 'mailto:m.numankhan2007@gmail.com',
    type: 'mailto',
    shortTag: 'MAIL',
  },
  {
    id: 'github',
    label: 'GitHub',
    displayValue: 'github.com/numankhan2007',
    href: 'https://github.com/numankhan2007',
    type: 'external',
    shortTag: 'GH',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    displayValue: 'linkedin.com/in/numan-khan-a5396937b',
    href: 'https://www.linkedin.com/in/numan-khan-a5396937b',
    type: 'external',
    shortTag: 'IN',
  },
  {
    id: 'phone',
    label: 'Phone',
    displayValue: '+91 8610264946',
    href: 'tel:+918610264946',
    type: 'tel',
    shortTag: 'TEL',
  },
  {
    id: 'resume',
    label: 'Resume',
    displayValue: 'Numan Khan — Resume.pdf',
    href: './Numan-Khan-Resume.pdf',
    type: 'download',
    shortTag: 'CV',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    displayValue: '@__mr_naruto_uzumaki__',
    href: 'https://instagram.com/__mr_naruto_uzumaki__',
    type: 'external',
    shortTag: 'IG',
  },
  {
    id: 'portfolio',
    label: 'Live Site',
    displayValue: 'numankhan2007.github.io/Portfolio',
    href: 'https://numankhan2007.github.io/Portfolio',
    type: 'external',
    shortTag: 'WEB',
  },
];

export const navChapters = [
  { id: 'hero', code: '01', label: 'Home' },
  { id: 'walkthrough', code: '02', label: 'Story' },
  { id: 'about', code: '03', label: 'About' },
  { id: 'projects', code: '04', label: 'Work' },
  { id: 'skills', code: '05', label: 'Stack' },
  { id: 'certificates', code: '06', label: 'Credentials' },
  { id: 'education', code: '07', label: 'Education' },
  { id: 'contact', code: '08', label: 'Contact' },
];
