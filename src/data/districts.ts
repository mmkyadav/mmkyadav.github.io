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
    y: 190,
    zoneWidth: 265,
    zoneDepth: 155,
    calloutOffset: { x: -165, y: 55 },
  },
  {
    id: "education",
    code: "D-02",
    name: "Education & Certifications",
    shortName: "EDUCATION",
    tagline: "Degrees, Industry Certifications & Publication",
    description:
      "Complete academic background (B.Tech AI & ML at GMRIT with 8.46/10 Honors; Diploma in Computer Engineering at SVEC with 85.97% Distinction), Databricks Certified Data Engineer Associate, 4 Anthropic certifications, IBM/freeCodeCamp credentials, and co-authored AR computer vision publication.",
    x: -330,
    y: -195,
    zoneWidth: 270,
    zoneDepth: 215,
    calloutOffset: { x: -145, y: -125 },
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
    y: -285,
    zoneWidth: 380,
    zoneDepth: 225,
    calloutOffset: { x: 0, y: -175 },
  },
  {
    id: "experience",
    code: "D-04",
    name: "Work Experience",
    shortName: "EXPERIENCE",
    tagline: "AI / Generative AI & ML Internships",
    description:
      "Industry experience across a 6-month AI / Generative AI Internship at TalentSmart Soft Solutions (Hyderabad, May 2026 – Oct 2026) and an AI/ML Developer Internship at ReNote AI (Aug 2024 – Nov 2024).",
    x: -330,
    y: 175,
    zoneWidth: 265,
    zoneDepth: 205,
    calloutOffset: { x: -155, y: 115 },
  },
  {
    id: "skills",
    code: "D-05",
    name: "Technical Skills",
    shortName: "SKILLS",
    tagline: "Agents & LLMs · RAG & Data · Backend · ML & APIs",
    description:
      "Organized technical capabilities across engineering domains: Agents & LLMs, RAG & Data, Backend Engineering, ML & Model APIs, and Evaluation & Observability — with detailed breakdowns of frameworks, databases, and tools used in production.",
    x: 335,
    y: -150,
    zoneWidth: 275,
    zoneDepth: 235,
    calloutOffset: { x: 165, y: -120 },
  },
  {
    id: "resume",
    code: "D-06",
    name: "Resume",
    shortName: "RESUME",
    tagline: "Full Resume Preview & PDF Download",
    description:
      "View and download Krishna_Yadav_Resume_.pdf alongside a structured overview of qualifications, work history, projects, and certifications.",
    x: 315,
    y: 190,
    zoneWidth: 245,
    zoneDepth: 175,
    calloutOffset: { x: 155, y: 100 },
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
    y: 410,
    zoneWidth: 425,
    zoneDepth: 120,
    calloutOffset: { x: 185, y: 80 },
  },
];

export const STREET_LIGHTS: Point2D[] = [
  // Along North-South Avenue
  { x: -16, y: -130 },
  { x: 16, y: -130 },
  { x: -16, y: -65 },
  { x: 16, y: -65 },
  { x: -16, y: 75 },
  { x: 16, y: 75 },
  { x: -16, y: 295 },
  { x: 16, y: 295 },
  // Along East-West Avenue
  { x: -240, y: -16 },
  { x: -240, y: 16 },
  { x: -110, y: -16 },
  { x: -110, y: 16 },
  { x: 110, y: -16 },
  { x: 110, y: 16 },
  { x: 240, y: -16 },
  { x: 240, y: 16 },
];

export const ROAD_NETWORK: RoadSegment[] = [
  // Main North-South arterial spine
  {
    id: "arterial-ns-1",
    kind: "main",
    points: [
      { x: 0, y: -420 },
      { x: 0, y: 455 },
    ],
  },
  // Main East-West arterial spine
  {
    id: "arterial-ew-1",
    kind: "main",
    points: [
      { x: -465, y: 0 },
      { x: 465, y: 0 },
    ],
  },
  // Connector to Education (NW)
  {
    id: "conn-edu",
    kind: "main",
    points: [
      { x: 0, y: 0 },
      { x: -165, y: 0 },
      { x: -165, y: -195 },
      { x: -330, y: -195 },
    ],
  },
  // Connector to Experience (SW)
  {
    id: "conn-exp",
    kind: "main",
    points: [
      { x: -165, y: 0 },
      { x: -165, y: 175 },
      { x: -330, y: 175 },
    ],
  },
  // Connector to Skills (NE)
  {
    id: "conn-skills",
    kind: "main",
    points: [
      { x: 0, y: 0 },
      { x: 175, y: 0 },
      { x: 175, y: -150 },
      { x: 335, y: -150 },
    ],
  },
  // Connector to Resume (SE)
  {
    id: "conn-resume",
    kind: "main",
    points: [
      { x: 175, y: 0 },
      { x: 175, y: 190 },
      { x: 315, y: 190 },
    ],
  },
  // Perimeter utility/flux-tube ring with chamfered bends
  {
    id: "flux-ring-outer",
    kind: "conduit",
    points: [
      { x: -455, y: -325 },
      { x: 455, y: -325 },
      { x: 480, y: -300 },
      { x: 480, y: 300 },
      { x: 455, y: 325 },
      { x: 265, y: 325 },
      { x: 245, y: 345 },
      { x: 245, y: 455 },
      { x: 225, y: 475 },
      { x: -225, y: 475 },
      { x: -245, y: 455 },
      { x: -245, y: 345 },
      { x: -265, y: 325 },
      { x: -455, y: 325 },
      { x: -480, y: 300 },
      { x: -480, y: -300 },
      { x: -455, y: -325 },
    ],
  },
  // Secondary district streets & perimeter boulevards connecting every district
  {
    id: "sec-edu-proj",
    kind: "secondary",
    points: [
      { x: -330, y: -195 },
      { x: -330, y: -285 },
      { x: 10, y: -285 },
    ],
  },
  {
    id: "sec-west-ave",
    kind: "secondary",
    points: [
      { x: -165, y: -285 },
      { x: -165, y: 175 },
    ],
  },
  {
    id: "sec-proj-skills",
    kind: "secondary",
    points: [
      { x: 10, y: -285 },
      { x: 335, y: -285 },
      { x: 335, y: -150 },
    ],
  },
  {
    id: "sec-east-ave",
    kind: "secondary",
    points: [
      { x: 335, y: -150 },
      { x: 345, y: -150 },
      { x: 345, y: 190 },
      { x: 315, y: 190 },
    ],
  },
  {
    id: "sec-exp-intro",
    kind: "secondary",
    points: [
      { x: -330, y: 190 },
      { x: 0, y: 190 },
    ],
  },
  {
    id: "sec-intro-resume",
    kind: "secondary",
    points: [
      { x: 0, y: 190 },
      { x: 315, y: 190 },
    ],
  },
  {
    id: "sec-south-east-loop",
    kind: "secondary",
    points: [
      { x: 315, y: 190 },
      { x: 255, y: 190 },
      { x: 255, y: 410 },
      { x: 0, y: 410 },
    ],
  },
  {
    id: "sec-south-west-loop",
    kind: "secondary",
    points: [
      { x: -330, y: 175 },
      { x: -260, y: 175 },
      { x: -260, y: 410 },
      { x: 0, y: 410 },
    ],
  },
  // Elevated skybridges
  {
    id: "bridge-proj-skills",
    kind: "bridge",
    z: 38,
    points: [
      { x: 165, y: -200 },
      { x: 245, y: -150 },
    ],
  },
  {
    id: "bridge-intro-hub",
    kind: "bridge",
    z: 30,
    points: [
      { x: 0, y: 125 },
      { x: 0, y: 45 },
    ],
  },
];

export interface RoadTourLeg {
  districtId: District["id"];
  pathToNext: Point2D[];
}

export const ROAD_TOUR_LEGS: RoadTourLeg[] = [
  {
    districtId: "intro",
    pathToNext: [
      { x: 0, y: 190 },
      { x: 0, y: 0 },
      { x: -165, y: 0 },
      { x: -165, y: -195 },
      { x: -330, y: -195 },
    ],
  },
  {
    districtId: "education",
    pathToNext: [
      { x: -330, y: -195 },
      { x: -330, y: -285 },
      { x: 10, y: -285 },
    ],
  },
  {
    districtId: "projects",
    pathToNext: [
      { x: 10, y: -285 },
      { x: -165, y: -285 },
      { x: -165, y: 175 },
      { x: -330, y: 175 },
    ],
  },
  {
    districtId: "experience",
    pathToNext: [
      { x: -330, y: 175 },
      { x: -165, y: 175 },
      { x: -165, y: 0 },
      { x: 175, y: 0 },
      { x: 175, y: -150 },
      { x: 335, y: -150 },
    ],
  },
  {
    districtId: "skills",
    pathToNext: [
      { x: 335, y: -150 },
      { x: 345, y: -150 },
      { x: 345, y: 190 },
      { x: 315, y: 190 },
    ],
  },
  {
    districtId: "resume",
    pathToNext: [
      { x: 315, y: 190 },
      { x: 255, y: 190 },
      { x: 255, y: 410 },
      { x: 0, y: 410 },
    ],
  },
  {
    districtId: "social",
    pathToNext: [{ x: 0, y: 410 }],
  },
];

function samplePolyline(pts: Point2D[], t: number): Point2D {
  if (pts.length === 0) return { x: 0, y: 0 };
  if (pts.length === 1 || t <= 0) return pts[0];
  if (t >= 1) return pts[pts.length - 1];

  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    lengths.push(len);
    total += len;
  }
  if (total <= 0) return pts[0];

  let targetDist = t * total;
  for (let i = 0; i < lengths.length; i++) {
    const segLen = lengths[i];
    if (targetDist <= segLen || i === lengths.length - 1) {
      const localT = segLen > 0 ? targetDist / segLen : 0;
      return {
        x: pts[i].x + (pts[i + 1].x - pts[i].x) * localT,
        y: pts[i].y + (pts[i + 1].y - pts[i].y) * localT,
      };
    }
    targetDist -= segLen;
  }
  return pts[pts.length - 1];
}

export function sampleRoadTour(progress: number): {
  x: number;
  y: number;
  districtId: District["id"];
} {
  const clamped = Math.min(0.9999, Math.max(0, progress));
  const totalLegs = ROAD_TOUR_LEGS.length;
  const scaled = clamped * totalLegs;
  const legIndex = Math.floor(scaled);
  const legT = scaled - legIndex;
  const leg = ROAD_TOUR_LEGS[legIndex];

  const dwellRatio = 0.4;
  const driveT = legT <= dwellRatio ? 0 : (legT - dwellRatio) / (1 - dwellRatio);
  const pos = samplePolyline(leg.pathToNext, driveT);

  const activeDistrictId =
    driveT > 0.72 && legIndex + 1 < totalLegs
      ? ROAD_TOUR_LEGS[legIndex + 1].districtId
      : leg.districtId;

  return { x: pos.x, y: pos.y, districtId: activeDistrictId };
}
