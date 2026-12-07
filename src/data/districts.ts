import type { District, Point2D, RoadSegment } from "@/types/city";

export const DISTRICTS: District[] = [
  {
    id: "intro",
    code: "D-01",
    name: "About Me",
    shortName: "ABOUT",
    tagline: "AI Engineer — Agentic AI, RAG & FastAPI",
    description:
      "Introduction to Mungara Muddu Krishna Yadav: AI engineer (B.Tech AI & ML, GPA 8.46/10, Honors) specializing in LangGraph state machines, MCP tool calling, RAG pipelines, multi-provider LLM fallbacks, prompt-injection guardrails, and async FastAPI + PostgreSQL backends.",
    x: 0,
    y: 145,
    zoneWidth: 195,
    zoneDepth: 125,
    calloutOffset: { x: -145, y: 45 },
  },
  {
    id: "education",
    code: "D-02",
    name: "Education & Certifications",
    shortName: "EDUCATION",
    tagline: "Degrees, Industry Certifications & Publication",
    description:
      "Complete academic background (B.Tech AI & ML at GMRIT with 8.46/10 Honors; Diploma in Computer Engineering at SVEC with 85.97% Distinction), Databricks Certified Data Engineer Associate, 4 Anthropic certifications, IBM/freeCodeCamp credentials, and co-authored AR computer vision publication.",
    x: -245,
    y: -145,
    zoneWidth: 205,
    zoneDepth: 165,
    calloutOffset: { x: -130, y: -105 },
  },
  {
    id: "projects",
    code: "D-03",
    name: "Projects",
    shortName: "PROJECTS",
    tagline: "Agentic AI, RAG, Guardrails & Computer Vision Systems",
    description:
      "End-to-end AI engineering projects from your resume and 20 GitHub repositories: Aura AI (LangGraph + FastMCP), Sentio (AI-Moderated Social Platform), Cyber Intelligence System, Resume RAG, Terminal AI Assistant, Visionary AI, AI/AR Navigation System, Indian Legal RAG, and Computer Vision applications.",
    x: 10,
    y: -215,
    zoneWidth: 300,
    zoneDepth: 185,
    calloutOffset: { x: 0, y: -160 },
  },
  {
    id: "experience",
    code: "D-04",
    name: "Work Experience",
    shortName: "EXPERIENCE",
    tagline: "AI / Generative AI & ML Internships",
    description:
      "Industry experience across a 6-month AI / Generative AI Internship at TalentSmart Soft Solutions (Hyderabad, May 2026 – Oct 2026) and an AI/ML Developer Internship at ReNote AI (Aug 2024 – Nov 2024).",
    x: -245,
    y: 135,
    zoneWidth: 200,
    zoneDepth: 155,
    calloutOffset: { x: -140, y: 100 },
  },
  {
    id: "skills",
    code: "D-05",
    name: "Technical Skills",
    shortName: "SKILLS",
    tagline: "Agents & LLMs · RAG & Data · Backend · ML & APIs",
    description:
      "Organized technical capabilities across four engineering areas: Agents & LLMs, RAG & Data, Backend Engineering, and ML & Model APIs — with detailed breakdowns of frameworks, databases, and tools used in production.",
    x: 250,
    y: -110,
    zoneWidth: 205,
    zoneDepth: 185,
    calloutOffset: { x: 145, y: -105 },
  },
  {
    id: "resume",
    code: "D-06",
    name: "Resume",
    shortName: "RESUME",
    tagline: "Full Resume Preview & PDF Download",
    description:
      "View and download Krishna_Yadav_Resume_.pdf alongside a structured overview of qualifications, work history, projects, and certifications.",
    x: 235,
    y: 145,
    zoneWidth: 180,
    zoneDepth: 135,
    calloutOffset: { x: 135, y: 85 },
  },
  {
    id: "social",
    code: "D-07",
    name: "Contact & Social",
    shortName: "CONTACT",
    tagline: "GitHub, LinkedIn, Email, Blogs & Phone",
    description:
      "Direct contact details and external profiles for Mungara Muddu Krishna Yadav (Hyderabad, India): GitHub, LinkedIn, Email, Hashnode, Medium, and Phone.",
    x: 0,
    y: 315,
    zoneWidth: 335,
    zoneDepth: 100,
    calloutOffset: { x: 155, y: 70 },
  },
];

export const STREET_LIGHTS: Point2D[] = [
  // Along North-South Avenue
  { x: -14, y: -100 },
  { x: 14, y: -100 },
  { x: -14, y: -45 },
  { x: 14, y: -45 },
  { x: -14, y: 55 },
  { x: 14, y: 55 },
  { x: -14, y: 225 },
  { x: 14, y: 225 },
  // Along East-West Avenue
  { x: -180, y: -14 },
  { x: -180, y: 14 },
  { x: -85, y: -14 },
  { x: -85, y: 14 },
  { x: 85, y: -14 },
  { x: 85, y: 14 },
  { x: 185, y: -14 },
  { x: 185, y: 14 },
];

export const ROAD_NETWORK: RoadSegment[] = [
  // Main North-South arterial spine
  {
    id: "arterial-ns-1",
    kind: "main",
    points: [
      { x: 0, y: -305 },
      { x: 0, y: 345 },
    ],
  },
  // Main East-West arterial spine
  {
    id: "arterial-ew-1",
    kind: "main",
    points: [
      { x: -345, y: 0 },
      { x: 345, y: 0 },
    ],
  },
  // Connector to Education (NW)
  {
    id: "conn-edu",
    kind: "main",
    points: [
      { x: 0, y: 0 },
      { x: -120, y: 0 },
      { x: -120, y: -145 },
      { x: -245, y: -145 },
    ],
  },
  // Connector to Experience (SW)
  {
    id: "conn-exp",
    kind: "main",
    points: [
      { x: -120, y: 0 },
      { x: -120, y: 135 },
      { x: -245, y: 135 },
    ],
  },
  // Connector to Skills (NE)
  {
    id: "conn-skills",
    kind: "main",
    points: [
      { x: 0, y: 0 },
      { x: 130, y: 0 },
      { x: 130, y: -110 },
      { x: 250, y: -110 },
    ],
  },
  // Connector to Resume (SE)
  {
    id: "conn-resume",
    kind: "main",
    points: [
      { x: 130, y: 0 },
      { x: 130, y: 145 },
      { x: 235, y: 145 },
    ],
  },
  // Perimeter utility/flux-tube ring with chamfered bends
  {
    id: "flux-ring-outer",
    kind: "conduit",
    points: [
      { x: -340, y: -240 },
      { x: 340, y: -240 },
      { x: 360, y: -220 },
      { x: 360, y: 235 },
      { x: 340, y: 255 },
      { x: 195, y: 255 },
      { x: 180, y: 270 },
      { x: 180, y: 358 },
      { x: 162, y: 375 },
      { x: -162, y: 375 },
      { x: -180, y: 358 },
      { x: -180, y: 270 },
      { x: -195, y: 255 },
      { x: -340, y: 255 },
      { x: -360, y: 235 },
      { x: -360, y: -220 },
      { x: -340, y: -240 },
    ],
  },
  // Secondary district streets
  {
    id: "sec-edu-proj",
    kind: "secondary",
    points: [
      { x: -245, y: -215 },
      { x: 0, y: -215 },
    ],
  },
  {
    id: "sec-proj-skills",
    kind: "secondary",
    points: [
      { x: 0, y: -215 },
      { x: 250, y: -215 },
      { x: 250, y: -110 },
    ],
  },
  {
    id: "sec-exp-intro",
    kind: "secondary",
    points: [
      { x: -245, y: 145 },
      { x: 0, y: 145 },
    ],
  },
  {
    id: "sec-intro-resume",
    kind: "secondary",
    points: [
      { x: 0, y: 145 },
      { x: 235, y: 145 },
    ],
  },
  // Elevated skybridges
  {
    id: "bridge-proj-skills",
    kind: "bridge",
    z: 36,
    points: [
      { x: 115, y: -155 },
      { x: 185, y: -110 },
    ],
  },
  {
    id: "bridge-intro-hub",
    kind: "bridge",
    z: 28,
    points: [
      { x: 0, y: 95 },
      { x: 0, y: 35 },
    ],
  },
];
