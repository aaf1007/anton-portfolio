import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { IconType } from "react-icons";
import { FaJava } from "react-icons/fa";
import {
  SiClaude,
  SiDocker,
  SiFastapi,
  SiGit,
  SiGooglegemini,
  SiLanggraph,
  SiModelcontextprotocol,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiPytorch,
  SiReact,
  SiRust,
  SiScikitlearn,
  SiSpringboot,
  SiSqlite,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiVite,
  SiVuedotjs,
} from "react-icons/si";

export type Project = {
  title: string;
  description: ReactNode;
  shortDescription: string;
  /** editorial paragraph shown in the Ink project list */
  summary: string;
  /** show in the home page's featured projects list */
  featured?: boolean;
  /** card / hero image (root-relative path) */
  image?: string;
  /** a screen recording: opens in the demo modal (and serves as hover preview if no image) */
  video?: string;
  stack: string[];
  live?: string;
  github?: string;
  caseStudy?: string;
  inProgress: boolean;
  dates: string;
  /** where it was made: a course, a hackathon, a client */
  context: string;
  /** small icon shown before the context */
  contextIcon?: string;
  /** a win worth flagging */
  award?: string;
  /** background of the card's image well */
  tint: string;
};

export type SkillCategory = "Languages" | "Frontend" | "Backend" | "AI / ML" | "Tools";

export type Skill = {
  name: string;
  icon: IconType;
  color?: string;
  category: SkillCategory;
};

export type Experience = {
  role: string;
  employmentType?: string;
  logo?: string;
  /** full-bleed logo tile without extra white padding (e.g. Loopy app icon) */
  logoBleed?: boolean;
  org: string;
  url?: string;
  location?: string;
  dates: string;
  current?: boolean;
  points: string[];
  stack: string[];
};

export type Education = {
  school: string;
  program: string;
  location?: string;
  url?: string;
  logo?: string;
  note?: string;
};

export type NewsItem = {
  date: string;
  featured?: boolean;
  body: ReactNode;
};

export const links = {
  linkedin: "https://www.linkedin.com/in/antonflorendo/",
  github: "https://github.com/aaf1007",
  antSkills: "https://github.com/aaf1007/ant-skills",
  splice: "https://github.com/aaf1007/splice",
  sfuSimulator: "https://github.com/aaf1007/sfusimulator",
  connect2: "https://github.com/aaf1007/connect2",
  loopy: "https://www.buildloopy.dev/",
  email: "antonflorendo7@gmail.com",
  resume: "/resume",
  resumePdf: "/resume.pdf",
};

export const agentSkills = [
  { name: "catch-up", description: "Summarizes where a thread left off, what changed, and what’s still open." },
  { name: "design-with-me", description: "Guides you through design decisions and tradeoffs before you start coding." },
  { name: "init-taste", description: "Asks about coding tradeoffs and saves your preferences." },
  { name: "taste", description: "Applies those preferences during design and code review." },
  { name: "component-scout", description: "Searches my bookmarked UI libraries before building a component from scratch." },
  { name: "unslop-code", description: "Simplifies a diff using the project’s conventions." },
  { name: "break-feature", description: "Tries to break a feature or PR and reports the shortest steps to reproduce each failure." },
  { name: "persist", description: "Keeps working on a task through setbacks, saving checkpoints and committing each verified change." },
  { name: "ship-pr", description: "Checks the code, opens or updates a PR, then follows up on CI and review comments." },
  { name: "ownership", description: "Walks you through a diff and quizzes you on what could break." },
  { name: "tutor", description: "Teaches a topic through questions, reviews, and a final test." },
];

export const profile: {
  name: string;
  short: string;
  roles: string[];
  location: string;
  status: string;
  banner?: string;
  avatar?: string;
} = {
  name: "Anton Florendo",
  short: "Anton",
  roles: ["SWE Intern @ SAP", "Data Science @ SFU", "Software Engineer"],
  location: "Greater Vancouver Metropolitan Area",
  status: "interning at sap · building projects · swarming agents",
  banner: "/banner.jpg",
  avatar: "/about-me.jpg",
};

/** The home page's bio paragraph (Ink editorial intro). */
export const introBio: ReactNode = (
  <>
    Hi! I&rsquo;m Anton a third year data science student at{" "}
    <a href="https://www.sfu.ca/" target="_blank" rel="noopener noreferrer">
      Simon Fraser University
    </a>
    . I&rsquo;m currently a software engineer intern at{" "}
    <a href="https://www.sap.com/" target="_blank" rel="noopener noreferrer">
      SAP
    </a>{" "}
    in Vancouver, where I most recently helped launch an AI documentation workspace serving 20,000 API requests on the first day of launch. On the side, I&rsquo;m building{" "}
    <a href={links.loopy} target="_blank" rel="noopener noreferrer">
      Loopy
    </a>
    , my own ade where I do all of my coding. I am always looking to expand my network so feel free to connect through {" "}
    <a href={`mailto:${links.email}`}>email</a> or{" "}
    <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
      LinkedIn
    </a>
    .
  </>
);

/** Legacy bullets kept for compatibility. */
export const about: ReactNode[] = [
  <>
    I&rsquo;m an <strong>AI-native software engineer</strong> obsessed with better developer workflows and practical AI
    tools — from <a href={links.loopy} target="_blank" rel="noopener noreferrer">Loopy</a> and{" "}
    <a href={links.antSkills} target="_blank" rel="noopener noreferrer">ant-skills</a> to{" "}
    <Link to="/projects/verifai">browser extensions</Link> and{" "}
    <Link to="/projects/careerconnect">matching engines</Link>.
  </>,
  <>
    I build with <strong>TypeScript, Java, Python, Rust, React, and Spring Boot</strong>, and I&rsquo;m shipping as a
    software engineer intern at <strong>SAP</strong>.
  </>,
  <>
    I study <strong>data science at Simon Fraser University</strong> after two years of computer science at Douglas
    College. I won SFU Surge SillyHacks 2026 with <Link to="/projects/bscode">BSCode</Link> and shipped Syllabyss at
    StormHacks 2026.
  </>,
];

// newest first
export const education: Education[] = [
  {
    school: "Simon Fraser University",
    program: "B.S. Data Science",
    location: "Burnaby, BC",
    url: "https://www.sfu.ca/",
    logo: "/sfu-logo.svg",
    note: "2025 – Present · Expected May 2028",
  },
  {
    school: "Douglas College",
    program: "Computer Science",
    location: "New Westminster, BC",
    url: "https://www.douglascollege.ca/",
    logo: "/douglas-college-logo.svg",
    note: "2023 – 2025",
  },
];

// Newest first; professional experience from 2027_Resume.pdf.
export const experience: Experience[] = [
  {
    role: "Software Engineer",
    employmentType: "Internship",
    org: "SAP",
    logo: "/sap-logo.svg",
    url: "https://www.sap.com/",
    location: "Vancouver, BC",
    dates: "Sep 2026 – Present",
    current: true,
    points: ["SAP User Assistance Content Platform"],
    stack: ["Java", "Spring Boot", "Vue 3", "Pinia", "LangChain", "Vitest"],
  },
  {
    role: "Teaching Assistant (CMPT 1109)",
    employmentType: "Contract · Part-time",
    org: "Douglas College",
    logo: "/douglas-college-logo.svg",
    url: "https://www.douglascollege.ca/",
    dates: "May 2024 – Aug 2024",
    points: [],
    stack: ["C++"],
  },
];

// leadership & community involvement
export const leadership: Experience[] = [
  {
    role: "Centre for Accessible Learning Note Taker",
    org: "Simon Fraser University",
    logo: "/sfu-logo.svg",
    url: "https://www.sfu.ca/",
    dates: "Sep 2025 – Dec 2025",
    points: [],
    stack: [],
  },
  {
    role: "Treasurer",
    org: "SFU Foodie Club",
    logo: "/sfu-foodie-club.png",
    dates: "Nov 2025 – Aug 2026",
    points: [],
    stack: [],
  },
  {
    role: "Tech Lead",
    org: "Student Energy at SFU",
    logo: "/student-energy.png",
    dates: "Dec 2025 – Present",
    current: true,
    points: [],
    stack: [],
  },
];

export const skills: Skill[] = [
  { name: "TypeScript", icon: SiTypescript, color: "#3178C6", category: "Languages" },
  { name: "Python", icon: SiPython, color: "#3776AB", category: "Languages" },
  { name: "Java", icon: FaJava, color: "#E76F00", category: "Languages" },
  { name: "Rust", icon: SiRust, category: "Languages" },
  { name: "React", icon: SiReact, color: "#61DAFB", category: "Frontend" },
  { name: "Vue", icon: SiVuedotjs, color: "#4FC08D", category: "Frontend" },
  { name: "Next.js", icon: SiNextdotjs, category: "Frontend" },
  { name: "Tailwind", icon: SiTailwindcss, color: "#06B6D4", category: "Frontend" },
  { name: "Vite", icon: SiVite, color: "#646CFF", category: "Frontend" },
  { name: "FastAPI", icon: SiFastapi, color: "#009688", category: "Backend" },
  { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E", category: "Backend" },
  { name: "Spring Boot", icon: SiSpringboot, color: "#6DB33F", category: "Backend" },
  { name: "PostgreSQL", icon: SiPostgresql, color: "#4169E1", category: "Backend" },
  { name: "SQLite", icon: SiSqlite, category: "Backend" },
  { name: "MCP", icon: SiModelcontextprotocol, category: "AI / ML" },
  { name: "Scikit", icon: SiScikitlearn, color: "#F7931E", category: "AI / ML" },
  { name: "PyTorch", icon: SiPytorch, color: "#EE4C2C", category: "AI / ML" },
  { name: "LangGraph", icon: SiLanggraph, color: "#7FC8FF", category: "AI / ML" },
  { name: "Gemini", icon: SiGooglegemini, color: "#4796E3", category: "AI / ML" },
  { name: "Claude", icon: SiClaude, color: "#D97757", category: "AI / ML" },
  { name: "Git", icon: SiGit, color: "#F05032", category: "Tools" },
  { name: "Docker", icon: SiDocker, color: "#2496ED", category: "Tools" },
  { name: "Vercel", icon: SiVercel, category: "Tools" },
];

export const skillGroups: { label: string; items: string[] }[] = [
  { label: "Languages", items: ["Python", "TypeScript", "JavaScript", "Java", "C++", "SQL"] },
  {
    label: "Frameworks",
    items: ["React", "Next.js", "Vue.js", "Spring Boot", "Express.js", "Node.js", "FastAPI", "LangGraph", "Electron", "Three.js", "FastMCP"],
  },
  { label: "Databases", items: ["PostgreSQL", "MongoDB", "Redis", "SQLite", "Supabase"] },
  {
    label: "Cloud & Tools",
    items: ["AWS", "Cloudflare", "Docker", "Git", "GitHub Actions", "Render", "MCP", "Claude Code", "Codex"],
  },
];

export const projects: Project[] = [
  {
    title: "Statify",
    shortDescription:
      "Full-stack music analytics dashboard for surfacing Spotify listening patterns across configurable time ranges.",
    summary:
      "Full-stack music analytics dashboard integrating the Spotify Web API to surface top artists, tracks, and listening history across configurable time ranges.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          Architected a <strong>full-stack music analytics dashboard</strong> integrating the{" "}
          <strong>Spotify Web API</strong> to surface top artists, tracks, and listening history across configurable
          time ranges.
        </li>
      </ul>
    ),
    image: "/thumbs/statify.webp",
    stack: ["React", "Next.js", "Tailwind CSS", "JavaScript", "Spotify API"],
    github: "https://github.com/aaf1007/statify",
    inProgress: false,
    dates: "2025",
    context: "Personal",
    tint: "#ebeaf2",
  },
  {
    title: "Rubik's Cube Solver",
    shortDescription:
      "Java implementation of Kociemba's two-phase algorithm — solves any valid cube in under a second, in 20–25 moves.",
    summary:
      "Java implementation of Herbert Kociemba's two-phase algorithm for CMPT 225. Encodes cube states as integer coordinates with precomputed O(1) move tables and 4-bit nibble-packed BFS pruning tables — solves any valid cube in under a second and ~2 MB of memory.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          Implemented Herbert Kociemba&rsquo;s <strong>two-phase algorithm</strong> in <strong>Java</strong> for{" "}
          <strong>CMPT 225</strong>, cutting the search space from roughly 4.3 &times; 10<sup>19</sup> cube states down
          to about 10<sup>7</sup> + 10<sup>6</sup> by first solving into the <strong>G1 subgroup</strong>, then
          finishing with a restricted move set.
        </li>
        <li>
          Encoded cube state as <strong>integer coordinates</strong> (twist, flip, slice, and permutations) backed by
          precomputed <strong>move tables</strong>, reducing each move application during <strong>IDA* search</strong>{" "}
          to an O(1) lookup.
        </li>
        <li>
          Built admissible heuristics from <strong>pruning tables</strong> generated by backward BFS and{" "}
          <strong>nibble-packed</strong> to 4 bits per entry, halving memory — the solver runs in ~2 MB.
        </li>
      </ul>
    ),
    image: "/rubiks-solver.svg",
    stack: ["Java", "Kociemba Two-Phase", "IDA* Search", "Pruning Tables"],
    github: "https://github.com/aaf1007/rubiks-cube-solver-working-kociemba",
    inProgress: false,
    dates: "Dec 2025",
    context: "CMPT 225",
    tint: "#e4e3df",
  },
  {
    title: "SFU CareerConnect",
    shortDescription:
      "AI-powered internship matching platform ranking live postings against coursework and resume context.",
    summary:
      "AI internship matching platform ranking live LinkedIn postings against a student's SFU coursework and resume through a multi-phase Gemini pipeline in under 15 seconds. Built on Next.js App Router with MongoDB, a Redis caching tier (30-min session, 24-hr listing TTLs), Web Streams status updates, and round-robin API key rotation.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          Built an <strong>AI-powered internship matching platform</strong> using <strong>Gemini AI</strong> and the{" "}
          <strong>LinkedIn Jobs API</strong>, scraping live postings and ranking them against a user&rsquo;s SFU
          coursework and resume via a <strong>multi-phase prompt pipeline</strong>.
        </li>
      </ul>
    ),
    image: "/thumbs/sfucareer.webp",
    video: "/careerconnect.mp4",
    stack: ["Next.js", "React", "Gemini", "MongoDB", "Redis", "SQLite", "Supabase", "Google OAuth"],
    live: "https://sfu-careerconnect.vercel.app",
    github: "https://github.com/aaf1007/sfu-careerconnect",
    caseStudy: "/projects/careerconnect",
    inProgress: false,
    dates: "Jan 2026",
    context: "Personal",
    contextIcon: "/sfu-logo.svg",
    tint: "#f4e3e1",
  },
  {
    title: "PantryPal",
    shortDescription:
      "AI-powered recipe generation app that turns available ingredients into structured meal suggestions.",
    summary:
      "Full-stack React, TypeScript, and Spring Boot web app that turns whatever ingredients you have on hand into structured meal suggestions with Gemini.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          Built an <strong>AI-powered recipe generation app</strong> that transforms available ingredients into
          structured meal suggestions using <strong>Gemini AI</strong>, helping users quickly create recipes from what
          they already have on hand.
        </li>
      </ul>
    ),
    video: "https://res.cloudinary.com/dkmpatozu/video/upload/v1773298485/Loom_Cropping_-_11_March_2026_ictqqs.mp4",
    stack: ["React", "TypeScript", "Spring Boot", "Java"],
    live: "https://pantry-pal-umber.vercel.app",
    github: "https://github.com/aaf1007/PantryPal",
    inProgress: false,
    dates: "Feb 2026",
    context: "Personal",
    tint: "#f8eedf",
  },
  {
    title: "Stock Market Predictor",
    shortDescription:
      "Per-ticker ML pipeline forecasting next-day close prices, served through a FastAPI backend that caches and auto-retrains its models.",
    summary:
      "Per-ticker regression pipeline (StandardScaler → LinearRegression) validated with TimeSeriesSplit on yfinance market data (~1.64% average RMSE across saved models). Served behind a FastAPI backend that caches joblib artifacts and returns 202 Accepted with background retraining whenever a model is missing or 7 days stale.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          Built a stock forecasting service that trains <strong>one regression pipeline per ticker</strong> (
          <strong>StandardScaler</strong> &rarr; <strong>LinearRegression</strong>) on <strong>yfinance</strong> market
          data, predicting the next-day close from price, volume, a 20-day moving average, and 20-day volatility,
          validated with <strong>TimeSeriesSplit</strong>.
        </li>
        <li>
          A <strong>FastAPI</strong> backend caches each trained model as a <strong>joblib</strong> artifact and
          retrains it in a background task whenever it is missing or more than 7 days stale, returning{" "}
          <strong>202 Accepted</strong> with a polling endpoint so clients never block on a cold train.
        </li>
        <li>
          Current saved models average <strong>~1.64% RMSE</strong> on next-day return error (AAPL 2.10%, T.TO 1.17%).
        </li>
      </ul>
    ),
    image: "/stock-predictor.svg",
    stack: ["Python", "FastAPI", "scikit-learn", "yfinance", "pandas", "joblib"],
    github: "https://github.com/aaf1007/stock-market-predictor",
    inProgress: false,
    dates: "Feb 2026",
    context: "Personal",
    tint: "#dfe6f2",
  },
  {
    title: "SFU MyProfessor",
    shortDescription:
      "Chrome extension that injects Rate My Professor context directly into SFU MySchedule.",
    summary:
      "Manifest V3 Chrome extension published on the Chrome Web Store that injects Rate My Professor ratings, difficulty, and would-take-again scores inline into SFU MySchedule, with name normalization and service-worker caching.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          A <strong>Chrome extension</strong> that injects <strong>Rate My Professor</strong> ratings directly into the{" "}
          <strong>SFU MySchedule</strong> course schedule using a <strong>Manifest V3</strong> content script and
          background service worker.
        </li>
      </ul>
    ),
    image: "/thumbs/sfu-my-prof.webp",
    stack: ["TypeScript", "JavaScript", "Manifest V3", "Tailwind CSS"],
    live: "https://chromewebstore.google.com/detail/agcnjhkelnjokbchcjkldkphdkdclonp",
    github: "https://github.com/aaf1007/SFU-MyProfessor",
    caseStudy: "/projects/myprofessor",
    inProgress: false,
    dates: "Mar 2026",
    context: "Chrome Web Store",
    contextIcon: "/sfu-logo.svg",
    tint: "#f6e5e5",
  },
  {
    title: "VerifAI",
    shortDescription:
      "Chrome extension and FastAPI backend for instant AI fact-checking with verdicts, confidence, and cited sources.",
    summary:
      "Right-click fact-checker for the open web. Extracts highlighted claims with Groq, verifies them via Gemini Search Grounding, and streams verdicts, confidence scores, and clickable citations into a Manifest V3 browser sidepanel with saved history and a contextual follow-up chat.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          A <strong>Chrome extension</strong> and <strong>FastAPI backend</strong> that lets users highlight any text on
          the web, right-click, and receive an instant <strong>AI-powered fact-check</strong> with verdict, confidence
          score, and cited sources.
        </li>
      </ul>
    ),
    image: "/thumbs/verifai-new.webp",
    stack: ["TypeScript", "React", "Python", "FastAPI", "WXT", "Groq", "Gemini"],
    github: "https://github.com/aaf1007/verifai",
    caseStudy: "/projects/verifai",
    inProgress: false,
    dates: "Mar 2026",
    context: "Personal",
    tint: "#e4eaf6",
  },
  {
    title: "Breast Cancer Diagnostic Classifier",
    shortDescription:
      "Machine-learning classifier comparison for breast tumor diagnosis, tuned to prioritize recall.",
    summary:
      "CMPT 310 comparative diagnostic pipeline on the UCI Breast Cancer Wisconsin dataset (569 samples, 30 features): logistic regression from scratch alongside tuned KNN and decision tree models, achieving ~96% accuracy with F2-score threshold tuning to minimize missed malignant cases.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          As part of <strong>CMPT 310</strong>, built and compared multiple{" "}
          <strong>machine learning classifiers</strong> to diagnose breast tumors as benign or malignant on the{" "}
          <strong>UCI Breast Cancer Wisconsin</strong> dataset.
        </li>
      </ul>
    ),
    image: "/thumbs/cmpt310.webp",
    stack: ["Python", "scikit-learn", "NumPy", "pandas", "Matplotlib"],
    github: "https://github.com/kunaljoshi2/Tumor-Classifier",
    caseStudy: "/projects/tumor-classifier",
    inProgress: false,
    dates: "Jan – Apr 2026",
    context: "CMPT 310",
    tint: "#f7e4ea",
  },
  {
    title: "BSCode",
    shortDescription:
      "Web-based code editor with Monaco, Gemini chat, and intentionally chaotic focus tools.",
    summary:
      "Monaco-powered browser IDE with file-aware Google Gemini chat and first-class brain-rot split panels, built in 12 hours and awarded winner at SFU Surge SillyHacks 2026.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          A <strong>web-based code editor</strong> built with <strong>Next.js</strong> and{" "}
          <strong>Monaco Editor</strong>, featuring an integrated <strong>AI chat</strong> panel powered by{" "}
          <strong>Google Gemini</strong>.
        </li>
        <li>
          Won at <strong>SFU Surge SillyHacks 2026</strong>.
        </li>
      </ul>
    ),
    image: "/thumbs/bscode.webp",
    stack: ["Next.js", "React", "Monaco Editor", "Tailwind CSS", "Gemini"],
    github: "https://github.com/ChakornK/bscode",
    live: "https://bscode-alpha.vercel.app/",
    caseStudy: "/projects/bscode",
    inProgress: false,
    dates: "Apr 2026",
    context: "SFU Surge SillyHacks 2026",
    award: "Winner",
    tint: "#e6e8ee",
  },
  {
    title: "Solar Calculator & Recommendation System",
    shortDescription:
      "MPPT solar charge controller calculator and recommendation system built for Xantrex Technology.",
    summary:
      "Dockerized full-stack MPPT solar charge-controller sizing tool shipped to Xantrex Technology Inc. over a 4-month development cycle and acquired for deployment to their customer base. Cross-references panel specs, array configuration, battery voltage, and NEC constraints against a live PostgreSQL product catalog, cutting manual sizing to one form submission.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          Shipped a Dockerized full-stack solar charge-controller sizing tool to <strong>Xantrex Technology Inc.</strong>{" "}
          over a 4-month development cycle, with the client acquiring the project and deploying it to their customer base.
        </li>
        <li>
          Built a <strong>PostgreSQL</strong>-backed recommendation engine cross-referencing solar configurations
          against NEC constraints and a live product catalog, cutting manual sizing to one form submission.
        </li>
      </ul>
    ),
    image: "/thumbs/xantrex-calculator.webp",
    stack: ["Java", "Spring Boot", "PostgreSQL", "Docker", "Spring Security", "Thymeleaf"],
    github: "https://github.com/aaf1007/xantrex-calculator",
    inProgress: false,
    dates: "Apr 2026",
    context: "Client · Xantrex",
    tint: "#e2e9f1",
  },
  {
    title: "Syllabyss",
    shortDescription:
      "Turns your own course notes into pixel-art study games — rarer answers sink deeper.",
    summary:
      "AI study platform built at StormHacks 2026 that turns uploaded slides and notes into 6 study games via a Gemini structured-output pipeline with a second verification pass confirming 98% of cited answer evidence. Engineered a server-authoritative game engine with typo-tolerant SQL answer matching streaming every guess into a TimescaleDB hypertable for live continuous-aggregate leaderboards.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          Built an AI platform that turns uploaded course materials into 6 study games through a{" "}
          <strong>Gemini structured-output</strong> pipeline, with a second verification pass confirming{" "}
          <strong>98%</strong> of cited answer evidence.
        </li>
        <li>
          Engineered a server-authoritative game engine with typo-tolerant SQL answer matching, streaming every guess
          into a <strong>TimescaleDB</strong> hypertable that drives real-time leaderboards through continuous
          aggregates.
        </li>
      </ul>
    ),
    image: "/thumbs/syllabyss.webp",
    stack: ["TypeScript", "Next.js", "PostgreSQL", "TimescaleDB", "LangGraph", "Clerk", "Docker"],
    live: "https://syllabyss.tech",
    github: "https://github.com/aaf1007/Syllabyss",
    inProgress: false,
    dates: "Oct 2026",
    context: "StormHacks 2026",
    contextIcon: "/stormhacks.webp",
    tint: "#dce4f3",
  },
  {
    title: "Loopy",
    featured: true,
    shortDescription:
      "The calm control room for running Claude Code, Codex, Cursor, and ACP coding agents in parallel.",
    summary:
      "The calm control room for your coding agents. A graph-based workflow engine hands work between coding agents and human reviewers, with retries, revisions and nested runs. Concurrent agents edit in isolated Git worktrees, sessions survive a server restart, and every MCP tool call from Claude Code and Codex is checked against per-tool permissions on the host.",
    description: (
      <ul className="space-y-1 pl-5 list-disc">
        <li>
          Automated handoffs between coding agents and human reviewers with a <strong>graph-based workflow engine</strong>{" "}
          that passed end-to-end engineering workflows covering retries, revisions and nested runs.
        </li>
        <li>
          Kept edits to the same file isolated across 4 concurrent coding agents using <strong>Git worktrees</strong>,
          and verified all 4 sessions reopened after a server restart in a replay test.
        </li>
        <li>
          Enforced per-tool <strong>MCP</strong> permissions for Claude Code and Codex by checking each request on the
          host, keeping private agent memory separate from shared project context.
        </li>
      </ul>
    ),
    image: "/thumbs/loopy.png",
    stack: ["TypeScript", "Node.js", "React", "Electron", "Claude Agent SDK", "MCP", "SQLite"],
    live: "https://www.buildloopy.dev/",
    github: "https://github.com/aaf1007/loopy",
    inProgress: true,
    dates: "Nov 2026 – Present",
    context: "Personal · In Progress",
    contextIcon: "/loopy-logo.svg",
    tint: "#0e0e0e",
  },
  {
    title: "Connect2",
    shortDescription: "A résumé editor for job applications.",
    summary:
      "I’m building Connect2 to help job seekers tailor a résumé to a job posting. The goal is to see which requirements your experience covers, review each edit, and export a PDF while keeping your original résumé intact.",
    description: "Match experience from a private career profile to a job posting and review suggested résumé edits.",
    stack: ["Next.js", "TypeScript", "FastAPI", "Python", "Supabase"],
    image: "/thumbs/connect2.png",
    github: links.connect2,
    inProgress: true,
    dates: "Dec 2026 – Present",
    context: "Personal",
    tint: "#193654",
  },
  {
    title: "SFU Simulator",
    shortDescription: "A 3D walk through SFU’s Burnaby campus.",
    summary:
      "Explore Simon Fraser University in your browser. Start by the reflecting pond in the Academic Quadrangle, walk into a lecture theatre, or search for a room and jump straight there.",
    description: "A first-person tour of SFU’s Burnaby campus with searchable rooms and landmarks.",
    stack: ["Three.js", "WebGL", "JavaScript", "Vite"],
    image: "/thumbs/sfu-simulator.jpg",
    video: "/sfu-simulator.mp4",
    github: links.sfuSimulator,
    inProgress: false,
    dates: "Dec 2026 – Present",
    context: "Personal",
    tint: "#722333",
  },
  {
    title: "Splice",
    featured: true,
    shortDescription: "Shared project memory for AI coding agents.",
    summary:
      "I built Splice so I can plan in ChatGPT, pick up the work in Codex or Claude Code, and bring the results back. The MCP server keeps a version history and asks me to approve changes to project decisions.",
    description: "An MCP server for sharing project handoffs and reviewing proposed changes across AI clients.",
    stack: ["Python", "MCP", "FastMCP", "SQLite", "OAuth", "Docker"],
    github: links.splice,
    inProgress: true,
    dates: "Dec 2026 – Present",
    context: "Personal",
    tint: "#193654",
  },
  {
    title: "Prune",
    shortDescription: "A 3D voxel bonsai that is a neural network.",
    summary:
      "A bonsai grown by a neural network. Drag through it to cut a branch and the tree grows itself back. Each cell follows the same 19,392 weights, and a built-in lab lets you switch off parts of the network and retrain it in your browser.",
    description: "A 3D voxel bonsai that is a neural network.",
    stack: ["JavaScript", "WebGL", "WebGPU", "Python", "MLX"],
    image: "/thumbs/prune.webp",
    github: "https://github.com/aaf1007/prune",
    inProgress: true,
    dates: "Dec 2026",
    context: "Personal",
    tint: "#e9e4da",
  },
  {
    title: "Snoodle",
    featured: true,
    shortDescription: "A cozy apartment and minigames for two.",
    summary:
      "A game for two people who share a little apartment. Answer a daily question, look after a pet bunny and play 13 minigames, on one iPhone or across two phones over Wi-Fi.",
    description: "A cozy apartment and minigames for two.",
    stack: ["TypeScript", "Swift", "SwiftUI", "Node.js", "WebSockets"],
    image: "/thumbs/snoodle.webp",
    github: "https://github.com/aaf1007/snoodle",
    inProgress: true,
    dates: "Dec 2026 – Present",
    context: "Personal",
    tint: "#f3e6dc",
  },
  {
    title: "Offstage",
    shortDescription: "Virtual displays where AI agents test Mac apps.",
    summary:
      "Lets two AI agents test different Mac apps at the same time while I keep working. Each agent gets its own virtual display and controls one app over MCP, without moving my pointer or using my keyboard.",
    description: "Virtual displays where AI agents test Mac apps.",
    stack: ["Rust", "Objective-C", "MCP", "macOS"],
    github: "https://github.com/aaf1007/offstage",
    inProgress: true,
    dates: "Dec 2026 – Present",
    context: "Personal",
    tint: "#d9d3ea",
  },
  {
    title: "beli-mcp",
    shortDescription: "Ask an AI assistant about your restaurant history.",
    summary:
      "An MCP server for asking an AI assistant where I ate, how I scored it and which saved places I still haven’t tried. It’s read-only, and the records stay on my computer.",
    description: "Ask an AI assistant about your restaurant history.",
    stack: ["TypeScript", "Python", "MCP", "FastAPI", "PostgreSQL", "Docker"],
    github: "https://github.com/aaf1007/beli-mcp",
    inProgress: true,
    dates: "Dec 2026 - Present",
    context: "Personal",
    tint: "#cfe3df",
  },
  {
    title: "Cue",
    featured: true,
    shortDescription: "An AI-native video editor for Mac.",
    summary:
      "A local video editor for footage and motion graphics, with an AI agent that can make the first cut. Moving export builds to a worker thread cut the longest event loop delay from 30.3 s to 30 ms in local tests, and all 448 sampled preview frames matched the exported video.",
    description: "An AI-native video editor for Mac.",
    stack: ["TypeScript", "Node.js", "Electron", "Remotion", "FFmpeg"],
    github: "https://github.com/aaf1007/cue",
    inProgress: true,
    dates: "Dec 2026 – Present",
    context: "Personal",
    tint: "#dfe3ea",
  },
];

// merged contributions to other people's projects, newest first
export const openSource: { project: string; url: string; date: string; description: string; pr: string }[] = [
  {
    project: "T3 Code",
    url: "https://github.com/pingdotgg/t3code",
    date: "Dec 2026",
    description:
      "Fixed a bug where an agent retrying a create_threads call got an error if its model had since been delisted, even though the thread already existed. The retry now returns the original thread.",
    pr: "https://github.com/pingdotgg/t3code/pull/66752",
  },
  {
    project: "Icarus",
    url: "https://github.com/SunkenInTime/icarus",
    date: "Dec 2026",
    description:
      "Fixed connection cleanup in the live presence server of this Valorant strategy creator. It no longer closes sockets that are already closing, and everyone else in the room still sees a player leave if closing their connection fails.",
    pr: "https://github.com/SunkenInTime/icarus/pull/1199",
  },
];

export const news: NewsItem[] = [
  {
    date: "Dec 2026",
    featured: true,
    body: (
      <>
        I built{" "}
        <a href={links.splice} target="_blank" rel="noopener noreferrer">
          <strong>Splice</strong>
        </a>{" "}
        to share project decisions across AI chats. Now I can ask “Should we switch databases?” without the next agent assuming I said yes.
      </>
    ),
  },
  {
    date: "Dec 2026",
    featured: true,
    body: (
      <>
        I’m recreating SFU’s Burnaby campus in{" "}
        <a href={links.sfuSimulator} target="_blank" rel="noopener noreferrer">
          <strong>SFU Simulator</strong>
        </a>
        . You can walk from the AQ pond to the back row of a lecture theatre in your browser.
      </>
    ),
  },
  {
    date: "Dec 2026",
    featured: true,
    body: (
      <>
        I’m building{" "}
        <a href={links.connect2} target="_blank" rel="noopener noreferrer">
          <strong>Connect2</strong>
        </a>
        {" "}to help job seekers tailor their résumé to each posting and review every edit before exporting a PDF.
      </>
    ),
  },
  {
    date: "Nov 2026",
    featured: true,
    body: (
      <>
        Building{" "}
        <a href={links.loopy} target="_blank" rel="noopener noreferrer">
          <strong>Loopy</strong>
        </a>
        , a calm control room for running parallel coding agents in Git worktrees, and open-sourcing my agent
        skills in{" "}
        <a href={links.antSkills} target="_blank" rel="noopener noreferrer">
          ant-skills
        </a>
        .
      </>
    ),
  },
  {
    date: "Oct 2026",
    featured: true,
    body: (
      <>
        Shipped <strong>Syllabyss</strong> at StormHacks 2026 — turns course notes into 6 study games backed by a
        two-pass Gemini citation pipeline (98% verified citations) and TimescaleDB hypertables at{" "}
        <a href="https://syllabyss.tech" target="_blank" rel="noopener noreferrer">
          syllabyss.tech
        </a>
        .
      </>
    ),
  },
  {
    date: "Sep 2026",
    featured: true,
    body: (
      <>
        Started at <strong>SAP</strong> in Vancouver as a software engineer intern — helped launch an AI documentation
        workspace serving 20,000 API requests on day one and designed the pure event reducer behind its agent runs.
      </>
    ),
  },
  {
    date: "Apr 2026",
    featured: true,
    body: (
      <>
        Won <strong>SFU Surge SillyHacks 2026</strong> with <Link to="/projects/bscode">BSCode</Link> and shipped the
        Dockerized <strong>Solar Calculator &amp; Recommendation System</strong> acquired and deployed by{" "}
        <strong>Xantrex Technology Inc.</strong>
      </>
    ),
  },
  {
    date: "Mar 2026",
    body: (
      <>
        Published <Link to="/projects/myprofessor">SFU MyProfessor</Link> to the Chrome Web Store and wrote up{" "}
        <Link to="/projects/verifai">VerifAI</Link>, a right-click fact-checker using Groq and Gemini Search Grounding.
      </>
    ),
  },
  {
    date: "Jan 2026",
    body: (
      <>
        Launched <Link to="/projects/careerconnect">SFU CareerConnect</Link>, an AI internship matcher ranking live
        postings against SFU coursework and resumes in under 15 seconds.
      </>
    ),
  },
  {
    date: "Sep 2025",
    body: (
      <>
        Volunteered as a Note Taker with SFU&rsquo;s Centre for Accessible Learning, served as Treasurer of the{" "}
        <strong>SFU Foodie Club</strong>, and joined <strong>Student Energy at SFU</strong>, where I now lead the website team.
      </>
    ),
  },
];

export const caseStudyEntries: { date: string; title: string; to: string; note: string }[] = [
  {
    date: "Apr 2026",
    title: "BSCode — winning SillyHacks with a working Monaco + Gemini web IDE",
    to: "/projects/bscode",
    note: "SFU Surge SillyHacks 2026 Winner",
  },
  {
    date: "Apr 2026",
    title: "Comparative Diagnostic System — why recall beats accuracy in tumor classification",
    to: "/projects/tumor-classifier",
    note: "CMPT 310",
  },
  {
    date: "Mar 2026",
    title: "VerifAI — right-click fact-checking with Groq and Gemini Search Grounding",
    to: "/projects/verifai",
    note: "Chrome Extension + FastAPI",
  },
  {
    date: "Mar 2026",
    title: "SFU MyProfessor — injecting Rate My Professor context into SFU MySchedule",
    to: "/projects/myprofessor",
    note: "Chrome Web Store",
  },
  {
    date: "Jan 2026",
    title: "SFU CareerConnect — turning internship matching from a prompt into a pipeline",
    to: "/projects/careerconnect",
    note: "Next.js + MongoDB + Redis",
  },
];

export const recruiterFaq: { q: string; a: string }[] = [
  {
    q: "When do you graduate?",
    a: "Expected May 2028, with a B.S. in Data Science from Simon Fraser University (after completing two years of Computer Science at Douglas College).",
  },
  {
    q: "What kind of roles are you looking for?",
    a: "Software Engineering Intern / Co-op roles across full-stack, backend, developer tools, and applied AI / ML engineering — anywhere I can own features end-to-end and ship to real users.",
  },
  {
    q: "What stack do you work in day to day?",
    a: "Python, TypeScript, Java, C++ and SQL; React / Next.js, Vue.js, Spring Boot, Express.js, FastAPI and LangGraph; PostgreSQL, MongoDB, Redis and SQLite; AWS, Cloudflare, Docker and GitHub Actions, with Claude Code and Codex in my daily workflow.",
  },
  {
    q: "Where are you based, and are you open to relocating?",
    a: "Based in Vancouver, BC, and open to relocating across Canada or the US (or working remotely) for internships and co-op terms.",
  },
];

/**
 * Captions for the photos page, keyed by the file's name in src/assets/gallery/.
 * Optional: a photo with no entry just has no caption.
 */
export const photoCaptions: Record<string, string> = {
  "2026-06-04-late-night.jpg": "Late night, mid-build",
  "2026-06-04-udon.jpg": "Udon run",
};
