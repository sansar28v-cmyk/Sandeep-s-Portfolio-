export type ArtworkVariant =
  | "neural"
  | "orbital"
  | "waveform"
  | "mesh"
  | "pipeline"
  | "matrix";

export interface AccentOption {
  id: string;
  label: string;
  hex: string;
  rgb: string;
}

export interface StatItem {
  value: string;
  caption: string;
}

export interface TimelineEntry {
  year: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  description: string;
  tech: string[];
  /** Leave out a link and its button is simply not shown. */
  liveUrl?: string;
  githubUrl?: string;
  artwork: ArtworkVariant;
  /** Optional: the card spans two columns on desktop. */
  featured?: boolean;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  /** Optional one-line detail, e.g. "Certificate of Participation". */
  note?: string;
  /** File in public/certificates/, e.g. "/certificates/my-cert.jpg" or ".pdf" */
  fileUrl: string;
}

export interface CertificateGroup {
  id: string;
  heading: string;
  items: CertificateItem[];
}

export interface StackTab {
  id: string;
  label: string;
  chips: string[];
}

export interface PortfolioContent {
  meta: {
    siteTitle: string;
    siteDescription: string;
  };
  accents: AccentOption[];
  cursorSwarm: {
    desktopCount: number;
    mobileCount: number;
    labels: string[];
  };
  nav: {
    brand: string;
    availabilityLabel: string;
    links: { label: string; href: string }[];
  };
  links: {
    email: string;
    linkedin: string;
    github: string;
    resume: string;
  };
  hero: {
    headlineWord: string;
    greetingPrefix: string;
    displayName: string;
    particleWord: string;
    roleLine: string;
    introParagraph: string;
    primaryCta: string;
    secondaryCta: string;
    portraitSrc: string;
    locationSticker: string;
    statusLines: [string, string, string];
    stats: [StatItem, StatItem, StatItem];
  };
  about: {
    eyebrow: string;
    heading: string;
    paragraphs: string[];
    educationBadge: string;
    locationLine: string;
    timeline: TimelineEntry[];
  };
  projectsSection: {
    eyebrow: string;
    heading: string;
    subline: string;
    projects: ProjectItem[];
  };
  certificatesSection: {
    eyebrow: string;
    heading: string;
    subline: string;
    emptyStateLabel: string;
    /** One card per group. Add, remove or reorder groups freely. */
    groups: CertificateGroup[];
  };
  stackSection: {
    eyebrow: string;
    heading: string;
    subline: string;
    tabs: StackTab[];
  };
  contactSection: {
    eyebrow: string;
    heading: string;
    subtext: string;
    emailButtonLabel: string;
    linkedinButtonLabel: string;
    githubButtonLabel: string;
    resumeButtonLabel: string;
    footerHint: string;
  };
}

export const content: PortfolioContent = {
  meta: {
    siteTitle: "Sandeep V — AI Engineer & Full-Stack Developer",
    siteDescription:
      "Sandeep V — AI Engineer and Full-Stack Developer. Second-year B.Tech, Artificial Intelligence and Data Science, Agni College of Technology. Based in Chennai, Tamil Nadu, India.",
  },

  accents: [
    { id: "yellow", label: "Electric Yellow", hex: "#f5e600", rgb: "245, 230, 0" },
    { id: "mint", label: "Mint Green", hex: "#2ef2a3", rgb: "46, 242, 163" },
    { id: "pink", label: "Neon Pink", hex: "#ff4da6", rgb: "255, 77, 166" },
    { id: "orange", label: "Signal Orange", hex: "#ff6b1a", rgb: "255, 107, 26" },
    { id: "violet", label: "Electric Violet", hex: "#9b6dff", rgb: "155, 109, 255" },
  ],

  cursorSwarm: {
    desktopCount: 24,
    mobileCount: 8,
    labels: [
      "bug fixer",
      "ml model",
      "api",
      "deploy",
      "data science",
      "full-stack",
      "inference",
      "clean ui",
      "pipeline",
      "feature eng",
      "endpoint",
      "ship it",
      "vector",
      "schema",
      "webhook",
      "train loop",
      "types",
      "refactor",
      "ux polish",
      "eval",
      "git push",
      "edge",
      "automation",
      "metrics",
    ],
  },

  nav: {
    brand: "SANDEEP V.",
    availabilityLabel: "Open to internships",
    links: [
      { label: "About", href: "#about" },
      { label: "Work", href: "#work" },
      { label: "Certificates", href: "#certificates" },
      { label: "Stack", href: "#stack" },
      { label: "Contact", href: "#contact" },
    ],
  },

  links: {
    email: "sansar28v@gmail.com",
    linkedin: "https://www.linkedin.com/in/sandeep-v-5b7351375",
    github: "https://github.com/sansar28v-cmyk",
    resume: "/Sandeep_V_Resume.pdf",
  },

  hero: {
    headlineWord: "ENGINEER",
    greetingPrefix: "Hello, I'm",
    displayName: "SANDEEP V.",
    /** Word the cursors spell in the finale. */
    particleWord: "SANDEEP",
    roleLine: "AI Engineer and Full-Stack Developer",
    introParagraph:
      "AI engineer and second-year B.Tech student in Artificial Intelligence & Data Science at Agni College of Technology, Chennai (9.0 CGPA). I build full-stack AI products end to end — from an AI mentor to clinical-documentation tooling — and sharpen my skills through an AI/ML internship, freelance web work, industry job simulations and national-level hackathons.",
    primaryCta: "See the work",
    secondaryCta: "Connect on LinkedIn",
    /** Transparent PNG works best: the accent circle shows behind you. */
    portraitSrc: "/images/portrait.png",
    locationSticker: "Chennai, IN",
    statusLines: [
      "B.Tech AI & Data Science, 2025–2029 · CGPA 9.0",
      "2nd place, CodeSprint 2026 coding contest",
      "Open to internships and freelance work",
    ],
    stats: [
      { value: "9.0", caption: "CGPA, B.Tech AI & Data Science" },
      { value: "3", caption: "ML models built and deployed as an AI & ML intern" },
      { value: "10+", caption: "Local businesses served as a freelance web developer" },
    ],
  },

  about: {
    eyebrow: "01 // ORIGIN & DIRECTION",
    heading: "HOW I GOT HERE",
    paragraphs: [
      "B.Tech Artificial Intelligence & Data Science, Agni College of Technology, Chennai (2025–2029), CGPA 9.0. Schooling: Velankanni Public School, Kodungaiyur, Chennai (Computer Science stream, completed 2025).",
      "AI & ML internship: built and deployed 3 machine learning models and 3 data pipelines, integrating REST APIs and TensorFlow tooling into product features with a team of 5 engineers.",
      "Freelance web developer: web development, UI design and digital marketing for 10+ local businesses, from concept to deployment with React and WordPress.",
    ],
    educationBadge: "B.Tech AI & Data Science · Agni College of Technology",
    locationLine: "Based in Chennai, Tamil Nadu, India",
    timeline: [
      {
        year: "2025",
        description:
          "Completed schooling (Computer Science stream) and joined Agni College of Technology for B.Tech in AI & Data Science.",
      },
      {
        year: "Nov 2025",
        description:
          "Took part in the National Level Hackathon 360° 2.0 — the first of several hackathons.",
      },
      {
        year: "Feb 2026",
        description:
          "Participated in CreateX 2026, a national-level idea & prototype fest.",
      },
      {
        year: "Jun–Jul 2026",
        description:
          "Data AI & Machine Learning internship at DVein Innovations; completed job simulations with Tata, British Airways and Deloitte.",
      },
      {
        year: "Sep 2026",
        description:
          "Took 2nd place in the CodeSprint 2026 coding contest at Agni College of Technology.",
      },
      {
        year: "Oct 2026",
        description: "Participated in YODHA 2.0, a 48-hour national hackathon.",
      },
    ],
  },

  projectsSection: {
    eyebrow: "02 // SELECTED WORK",
    heading: "RECENT BUILDS",
    subline:
      "Machine learning, web development, API integration, and data science builds.",
    projects: [
      {
        id: "lumora",
        title: "Lumora — AI Mentor",
        category: "AI Education",
        description:
          "An AI-powered educational platform that gives learners personalised mentoring and guidance through a conversational interface, designed and built end to end.",
        tech: [
          "React",
          "Vite",
          "Tailwind CSS",
          "Node.js",
          "LLM APIs",
          "Vercel",
        ],
        liveUrl: "https://lumora-ai-mentor.vercel.app/",
        githubUrl: "https://github.com/sansar28v-cmyk/Lumora-AI-Mentor",
        artwork: "neural",
      },
      {
        id: "clinical-docs",
        title: "AI Clinical Documentation Assistant",
        category: "Clinical AI",
        description:
          "An AI assistant that helps clinicians turn raw inputs into clear, structured clinical documentation, reducing manual paperwork.",
        tech: ["Python", "LLMs", "FastAPI", "React", "Vercel"],
        liveUrl: "https://ai-clinical-documentation-ass.vercel.app/",
        githubUrl:
          "https://github.com/sansar28v-cmyk/Ai-clinical-documentation-ass",
        artwork: "mesh",
      },
      {
        id: "trendz",
        title: "Trendz",
        category: "AI Site Builder",
        description: "AI static site builder with local LLM inference.",
        tech: ["React", "TanStack Start", "Tailwind CSS", "Ollama"],
        artwork: "matrix",
      },
    ],
  },

  certificatesSection: {
    eyebrow: "03 // VERIFIED CREDENTIALS",
    heading: "CERTIFICATES",
    subline: "Grouped by area. Select View to open a certificate.",
    emptyStateLabel: "Add your first certificate",
    /**
     * To add a certificate: drop the image or PDF into public/certificates/
     * and add { id, title, issuer, date, note?, fileUrl } to a group below.
     */
    groups: [
      {
        id: "ai-ml",
        heading: "AI / ML & Generative AI",
        items: [
          {
            id: "cii-hp-applied-ml",
            title: "Foundational Course on Applied Machine Learning and AI",
            issuer: "Confederation of Indian Industry (CII) × HP Centre for AI — recognised by NCVET",
            date: "20 September 2026",
            note: "30-hour course assessment cleared",
            fileUrl: "/certificates/01-cii-hp-applied-ml-ai.jpg",
          },
          {
            id: "gemini-certified-student",
            title: "Gemini Certified Student (University)",
            issuer: "Google for Education",
            date: "27 June 2026 (valid through 27 June 2029)",
            note: "Google AI competencies",
            fileUrl: "/certificates/02-gemini-certified-student.jpg",
          },
          {
            id: "aws-prompt-engineering",
            title: "Foundations of Prompt Engineering",
            issuer: "AWS Training & Certification",
            date: "2 August 2026",
            note: "Completion certificate",
            fileUrl: "/certificates/03-aws-prompt-engineering.jpg",
          },
          {
            id: "claude-mastery",
            title: "Claude Mastery: Zero to Hero",
            issuer: "Airtribe",
            date: "14 June 2026",
            note: "Certificate of completion",
            fileUrl: "/certificates/04-claude-mastery-zero-to-hero.jpg",
          },
        ],
      },
      {
        id: "hackathons",
        heading: "Hackathons",
        items: [
          {
            id: "yodha-2-0",
            title: "YODHA 2.0 — 48 Hours National Level Hackathon",
            issuer: "Jyothi Engineering College (AIDA)",
            date: "1–3 October 2026",
            note: "Certificate of Participation",
            fileUrl: "/certificates/12-yodha-2-0-48h-national.jpg",
          },
          {
            id: "genie-x-hub-eclipse",
            title: "Genie X Hub — Project: Eclipse Hackathon",
            issuer: "Genie Hive Private Limited (via Unstop)",
            date: "Date not shown on certificate",
            note: "Participated as Team ADOLFYN, representing Agni College of Technology, Chennai",
            fileUrl: "/certificates/13-genie-x-hub-project-eclipse.jpg",
          },
          {
            id: "hackathon-360",
            title: "National Level Hackathon 360° 2.0 — Round 1",
            issuer: "St. Joseph’s College of Engineering & ECLearnix EdTech",
            date: "15 November 2025",
            note: "Certificate of Participation",
            fileUrl: "/certificates/14-hackathon-360-2-0-round-1.jpg",
          },
          {
            id: "createx-2026",
            title: "CreateX 2026 — National Level Idea & Prototype Fest",
            issuer: "Marudhar Kesari Jain College for Women, Vaniyambadi — with StartupTN & Anna University ED Cell",
            date: "27 February 2026",
            note: "Certificate of Participation",
            fileUrl: "/certificates/15-createx-2026-prototype-fest.jpg",
          },
        ],
      },
      {
        id: "programming",
        heading: "Programming",
        items: [
          {
            id: "master-in-c",
            title: "Master in C Programming",
            issuer: "Code Galatta (Cogtis Technologies Pvt Ltd)",
            date: "27 September 2025",
            note: "Certificate no. 001107",
            fileUrl: "/certificates/08-master-in-c.jpg",
          },
          {
            id: "master-in-cpp",
            title: "Master in C++ Programming",
            issuer: "Code Galatta (Cogtis Technologies Pvt Ltd)",
            date: "27 September 2025",
            note: "Certificate no. 001089",
            fileUrl: "/certificates/09-master-in-cpp.jpg",
          },
          {
            id: "master-in-python",
            title: "Master in Python Programming",
            issuer: "Code Galatta (Cogtis Technologies Pvt Ltd)",
            date: "27 September 2025",
            note: "Certificate no. 001071",
            fileUrl: "/certificates/10-master-in-python.jpg",
          },
          {
            id: "logic-throne-laureate",
            title: "Logic Throne Laureate Certificate",
            issuer: "Code Galatta (Cogtis Technologies Pvt Ltd)",
            date: "19 October 2026",
            note: "Certificate no. 003248",
            fileUrl: "/certificates/11-logic-throne-laureate.jpg",
          },
        ],
      },
      {
        id: "data-science",
        heading: "Data Science & Analytics",
        items: [
          {
            id: "british-airways-simulation",
            title: "Data Science Job Simulation",
            issuer: "British Airways via Forage",
            date: "4 June 2026",
            note: "Modeling lounge eligibility at Heathrow Terminal 3; predicting customer buying behaviour",
            fileUrl: "/certificates/05-british-airways-data-science.jpg",
          },
          {
            id: "tata-simulation",
            title: "GenAI Powered Data Analytics Job Simulation",
            issuer: "Tata via Forage",
            date: "2 June 2026",
            note: "EDA & risk profiling; predicting delinquency with AI; data storytelling; AI-driven collections strategy",
            fileUrl: "/certificates/06-tata-genai-data-analytics.jpg",
          },
          {
            id: "deloitte-simulation",
            title: "Data Analytics Job Simulation",
            issuer: "Deloitte via Forage",
            date: "1 July 2026",
            note: "Data analysis; forensic technology",
            fileUrl: "/certificates/07-deloitte-data-analytics.jpg",
          },
        ],
      },
      {
        id: "competitions",
        heading: "Competitions",
        items: [
          {
            id: "codesprint-2026",
            title: "CodeSprint 2026 — Coding Challenge",
            issuer: "Agni College of Technology",
            date: "2026 (date not shown)",
            note: "Certificate of Achievement — Second Prize",
            fileUrl: "/certificates/16-codesprint-2026-second-prize.jpg",
          },
          {
            id: "brainoff-2026",
            title: "BrainOff 2026 — India’s Biggest AI Quiz (Main Quiz)",
            issuer: "Campus Unite (via Unstop)",
            date: "Date not shown on certificate",
            note: "Certificate of Participation",
            fileUrl: "/certificates/19-brainoff-2026-ai-quiz.jpg",
          },
        ],
      },
      {
        id: "internship-industry",
        heading: "Internship & Industry Visit",
        items: [
          {
            id: "dvein-internship",
            title: "Data AI & Machine Learning Internship",
            issuer: "DVein Innovations Pvt Ltd",
            date: "11 June 2026 – 11 July 2026",
            note: "Worked on AI projects and presented the project outcome",
            fileUrl: "/certificates/17-dvein-innovations-ai-ml-internship.jpg",
          },
          {
            id: "8queens-industrial-visit",
            title: "Industrial Visit Certificate",
            issuer: "8Queens Software Technologies Pvt Ltd, Chennai",
            date: "18 September 2026",
            note: "One-day industrial visit; Cert. No. 920261810482",
            fileUrl: "/certificates/18-8queens-industrial-visit.jpg",
          },
        ],
      },
    ],
  },

  stackSection: {
    eyebrow: "04 // TOOLKIT",
    heading: "WHAT I BUILD WITH",
    subline: "Switch tabs to explore the stack.",
    tabs: [
      {
        id: "ai-ml",
        label: "AI / ML",
        chips: [
          "Machine Learning",
          "Deep Learning",
          "NLP",
          "Neural Networks",
          "LLM Pipelines",
          "RAG",
          "Agentic Workflows",
          "LangChain",
          "Prompt Engineering",
          "Vector Databases",
          "scikit-learn",
          "PyTorch",
          "TensorFlow",
          "OpenCV",
          "DeepFace",
        ],
      },
      {
        id: "web",
        label: "Web",
        chips: [
          "React",
          "Vite",
          "Tailwind CSS",
          "TanStack Start",
          "Node.js",
          "Express",
          "Flask",
          "FastAPI",
          "WordPress",
          "REST APIs",
          "Supabase",
        ],
      },
      {
        id: "languages",
        label: "Languages",
        chips: ["Python", "C", "C++", "SQL", "TypeScript", "JavaScript"],
      },
      {
        id: "data",
        label: "Data",
        chips: [
          "Pandas",
          "NumPy",
          "Tableau",
          "Excel",
          "Jupyter",
          "Data Preprocessing",
        ],
      },
      {
        id: "tools",
        label: "Tools",
        chips: [
          "Git",
          "GitHub",
          "VS Code",
          "Docker",
          "Vercel",
          "Netlify",
          "npm",
          "Chrome DevTools",
          "Postman",
          "Google Colab",
          "Hugging Face",
          "Figma",
          "Canva",
        ],
      },
      {
        id: "ai-tools",
        label: "AI Tools",
        chips: [
          "Ollama",
          "Google Antigravity",
          "OpenCode",
          "Claude",
          "Gemini",
          "Groq",
          "LangChain",
        ],
      },
    ],
  },

  contactSection: {
    eyebrow: "05 // LET'S COLLABORATE",
    heading: "GOT SOMETHING TO BUILD?",
    subtext:
      "Open to internships and freelance work — web development, social media, design, and digital marketing for local businesses.",
    emailButtonLabel: "Email me",
    linkedinButtonLabel: "LinkedIn",
    githubButtonLabel: "GitHub",
    resumeButtonLabel: "Resume",
    footerHint: "Built live by 24 cursors. Click anything to inspect it.",
  },
};
