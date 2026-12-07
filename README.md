# The Living Blueprint (`MK-001`)

Interactive architectural city portfolio for **Mungara Muddu Krishna Yadav** — AI Engineer specializing in Agentic AI, LangGraph, MCP, RAG, and FastAPI.

## Architecture

- **Framework**: Next.js 16 + TypeScript + Tailwind CSS v4
- **Rendering**: Custom mathematically projected 3D-to-2D wireframe SVG engine (`src/lib/projection.ts`) sharing one unified coordinate system across Top-Down Blueprint, Construction, Isometric City, District Exploration, and Exploded-View Building states.
- **Navigation**:
  - Scroll-driven blueprint-to-isometric transformation (`LivingBlueprintApp.tsx`) with **Skip to Isometric**
  - Direct district selection (`D-01`–`D-07`) with interruptible camera focus and `RETURN TO CITY MAP`
  - Dedicated mobile sector map & expandable building cards (`MobileCityView.tsx`)
  - Full `prefers-reduced-motion` and keyboard navigation support (`Tab`, `Enter`/`Space`, `Escape`)

## Seven Districts

| Code | District | Contents |
|---|---|---|
| `D-01` | Intro Street | MK-001 Identity Tower & Welcome Monument |
| `D-02` | Education District | B.Tech AI & ML (GMRIT), Diploma (SVEC), Databricks & Anthropic Certifications, AR Navigation Publication |
| `D-03` | Project City | Aura AI, Sentio, Cyber Intelligence System, Resume RAG, Terminal AI, Visionary AI + R&D Archive Wing |
| `D-04` | Experience City | TalentSmart Soft Solutions & ReNote AI internships |
| `D-05` | Technical Skill City | Agents & LLMs, RAG & Data, Backend & Infra, ML & Model APIs |
| `D-06` | Resume Street | Interactive preview & download of `Krishna_Yadav_Resume_.pdf` |
| `D-07` | Social City | GitHub, LinkedIn, Email, Hashnode, Medium, and Phone |

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
```
