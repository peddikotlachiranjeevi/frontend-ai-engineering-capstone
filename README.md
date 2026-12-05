# Frontend AI Engineering Capstone

This repository is a frontend engineering capstone. It is the working home for a typed, component-based web application. The repository is in early setup: it currently contains project documentation, an MIT license, and ignore rules prepared for a Next.js workflow. Application source has not been added.

## Technology stack

The stack below is the planned application stack, recorded in the project instructions. These tools are not installed in the repository yet.

| Technology | Role |
| --- | --- |
| Next.js (App Router) | Application framework, routing, and rendering |
| React | User interface built from functional components |
| TypeScript | Application code with strict type checking |
| Tailwind CSS | Utility-first styling and responsive layout |
| npm | Package installation and scripts |

Server Components are the default. Client Components are reserved for browser-side interactivity.

## Project status

**Early setup.** The repository has been initialized. Application development has not started.

Present today:

- Project documentation (`README.md`, `CLAUDE.md`)
- MIT license
- `.gitignore` covering dependencies, Next.js build output, environment files, coverage, logs, and editor files

Still ahead:

- Next.js application scaffold (`package.json` and source files are not in the repository)
- Installed dependencies
- Pages, components, and product features
- Setup and run instructions (these will be added once the application exists)

## FE-07 – Tool Results and Structured Output

### Server tool: `scoreProjectReadiness`

**Definition:** `frontend/src/lib/tools/project-readiness.ts`

**Schema:** `frontend/src/lib/tools/project-readiness-schema.ts`

**Purpose:** Evaluate a software project's delivery readiness using a transparent checklist.

**Input contract (Zod):**
- `projectName`: string, 2–60 characters.
- `projectSummary`: string, 20–500 characters.
- `completedMilestones`: integer from 0 to 5.
- `hasAutomatedTests`: boolean.
- `hasReadme`: boolean.
- `hasPublicDeployment`: boolean.
- `simulateFailure`: optional boolean, used only for the deliberate error demonstration.

**Return shape:**
- `projectName`: evaluated project name.
- `score`: integer from 0 to 100.
- `readiness`: Ready for review, Nearly ready, or Needs more work.
- `summary`: explanation of the checklist score.
- `checks`: named checks with passed or attention status and details.
- `recommendations`: actionable next steps.

**Execution:** The server validates the tool input with Zod, calculates a deterministic checklist score, validates the result, and returns structured data. The score is an estimate based on supplied evidence, not a code audit.

**UI lifecycle:** The chat renders `input-streaming`, `input-available`, `output-available`, and `output-error` as separate visual states. Successful output is rendered as a project readiness score card. Failed execution displays a dedicated error state.

**Error testing:** Set `simulateFailure` to true only when explicitly testing the designed tool failure state.

