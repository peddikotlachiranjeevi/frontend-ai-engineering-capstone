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


## FE-AA1 - Buttons with a Brain

Demo route: `/button-brain`

The reusable stateful action button demonstrates idle, hover/focus, loading, success, error, and disabled states. The demo includes repeatable success and failure triggers.

Motion choices: hover and press use a 180ms cubic-bezier transform; label and state-color changes use 220ms opacity transitions; the loading ring rotates over 800ms; error feedback uses one 320ms shake. Terminal feedback remains visible for 1.55 seconds before returning to idle. The button keeps a stable footprint and avoids width/layout animation. Under `prefers-reduced-motion`, movement and rotation are removed while state labels, status colors, and accessible announcements remain.
## FE-09 - Testing pass

The frontend uses Vitest, React Testing Library, and Playwright.

Run component tests from `frontend` with `npm ci` and `npm run test:run`.
Run browser tests with `npx playwright install chromium` and `npm run test:e2e`.

The component tests mock the AI SDK chat hook. The Playwright test intercepts `/api/chat` and returns a mock UI message stream; no real AI provider or API key is used. GitHub Actions runs component tests, the Chromium browser test, and a production build on every push and pull request.
## FE-AA2 - Your First 3D Experience

Demo route: `/3d-experience`

Built the Readiness Core, a procedural 3D scene using React Three Fiber, Three.js, and Drei. It includes orbit/touch controls, four material color presets, wireframe mode, and an energy-pulse animation.

### Performance notes (FE-10 lens)

- Observed local browser FPS sample: 60 FPS during the interactive scene test.
- Production output contained 16 JavaScript chunks totalling 1,885.94 KB raw across the application. This is an app-wide emitted-chunk measurement, not the 3D route's initial transfer size.
- The canvas is dynamically imported near the viewport, device pixel ratio is capped at 1.5, and the scene uses procedural geometry without external model or texture downloads.
- Reduced-motion and detected low-power contexts receive a static SVG fallback with material controls.
- A throttled mobile-device performance run has not yet been measured.

### What I would add next

I would capture route-specific network and GPU measurements on a throttled mobile device, and add a compressed GLB model only if a more detailed product scene is needed.