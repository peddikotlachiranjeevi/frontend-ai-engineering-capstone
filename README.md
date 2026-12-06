# Project Readiness Studio

An AI-assisted frontend engineering workspace for reviewing project delivery readiness, exploring frontend engineering questions, and demonstrating interaction, 3D, and shader experiments.

**Production:** https://chiru-fe-aa3-signature-shader.netlify.app  
**GitHub:** https://github.com/peddikotlachiranjeevi/frontend-ai-engineering-capstone

## Live demos

| Route | What to explore |
| --- | --- |
| [`/`](https://chiru-fe-aa3-signature-shader.netlify.app/) | Project Readiness Studio: structured assessment form, AI-generated guidance, and a deterministic readiness score card |
| [`/chat`](https://chiru-fe-aa3-signature-shader.netlify.app/chat) | Streaming AI assistant with local conversation history, retry, stop, and error states |
| [`/button-brain`](https://chiru-fe-aa3-signature-shader.netlify.app/button-brain) | Accessible button lifecycle: idle, hover/focus, loading, success, error, and disabled |
| [`/3d-experience`](https://chiru-fe-aa3-signature-shader.netlify.app/3d-experience) | Interactive 3D readiness core with material controls, touch/orbit interaction, and reduced-motion fallback |
| [`/signature-hero`](https://chiru-fe-aa3-signature-shader.netlify.app/signature-hero) | Fullscreen custom GLSL/WebGL shader with time, resolution, and pointer uniforms |

## Screenshots

Capture the live-page screenshots into `frontend/screenshots/` with the commands in [Verification](#verification), then commit the image files.

| Project Studio | Streaming AI Chat |
| --- | --- |
| ![Project Readiness Studio](frontend/screenshots/home.png) | ![Streaming AI Chat](frontend/screenshots/chat.png) |
| Button Brain | 3D Readiness Core |
| ![Button Brain](frontend/screenshots/button-brain.png) | ![3D Readiness Core](frontend/screenshots/3d-experience.png) |

### Signature Shader Hero

![Signature Shader Hero](frontend/screenshots/signature-hero.png)

## Technology

- Next.js 16 App Router, React 19, and TypeScript
- Tailwind CSS 4 for the primary application styling
- AI SDK streaming with OpenRouter (OpenAI-compatible endpoint) or Anthropic
- Zod schemas for the project-readiness tool input and output
- Three.js and React Three Fiber for the interactive 3D experience
- Native WebGL and GLSL for the fullscreen shader; no shader framework is required
- Vitest, React Testing Library, and Playwright for automated checks
- Netlify Functions/Next.js Runtime for production hosting

## Run locally

### Prerequisites

- Node.js 24 (see `frontend/.node-version`)
- npm bundled with Node.js
- Git

### Install

```powershell
git clone https://github.com/peddikotlachiranjeevi/frontend-ai-engineering-capstone.git
cd frontend-ai-engineering-capstone/frontend
npm.cmd ci
Copy-Item .env.example .env.local
```

Open `frontend/.env.local` and add at least one AI provider key. Then start the app:

```powershell
npm.cmd run dev
```

Open http://localhost:3000.

### Environment variables

All provider keys are server-only. Do not add a `NEXT_PUBLIC_` prefix to a secret and do not commit `.env.local`.

| Variable | Required | Purpose / default |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | One provider key required | Server-side OpenRouter key. Preferred when both providers are configured. |
| `OPENROUTER_MODEL` | No | OpenRouter model identifier; defaults to `openrouter/free`. |
| `ANTHROPIC_API_KEY` | One provider key required | Server-side Anthropic key; used when the OpenRouter key is absent. |
| `ANTHROPIC_MODEL` | No | Anthropic model identifier; defaults to `claude-sonnet-5-5`. |
| `NEXT_PUBLIC_SITE_URL` | No | Public URL sent as provider request metadata; defaults to the production Netlify URL in the chat handler. This is not a secret. |

The chat handler checks `OPENROUTER_API_KEY` first and falls back to `ANTHROPIC_API_KEY`. No provider key is required to run the UI or the mocked Playwright chat test, but a key is required for real AI responses.

## Architecture overview

```text
Browser
  Next.js App Router pages and client components
  Project Readiness Studio / Chat / Button Brain / 3D / Shader Hero
        |
        | POST /api/chat (AI SDK UI message stream)
        v
Next.js Route Handler: src/app/api/chat/route.ts
  Request validation + input limits + per-instance IP request limiter
  Provider selection (OpenRouter first, otherwise Anthropic)
  streamText + bounded tool steps + abort handling
        |
        +---- scoreProjectReadiness tool
        |       Zod input/output validation
        |       deterministic checklist score and recommendations
        |
        +---- external AI provider

Browser storage
  Chat conversation saved in localStorage (per browser; no account/database)
```

### Main request flow

1. The browser sends the conversation to `/api/chat` using the AI SDK.
2. The server validates the message array, latest prompt, conversation text size, and request body size.
3. A best-effort per-IP request limiter rejects excessive requests before a provider call.
4. The route selects OpenRouter or Anthropic and streams the response to the browser.
5. When the request asks for a readiness review, the model can call `scoreProjectReadiness`.
6. The server-side tool validates input with Zod and computes a transparent checklist score. It is not a source-code audit and does not verify claims independently.

## Production safety and limits

The streaming route includes these safeguards:

- Maximum JSON request body: 128 KiB when a `Content-Length` header is present
- Maximum conversation size: 40 messages and 32,000 combined text characters
- Maximum latest user message: 4,000 characters (also enforced in the chat textarea)
- Best-effort limit: 10 accepted requests per IP in a 10-minute window per warm serverless instance
- Maximum generated output: 1,200 tokens
- Tool execution stops after 4 steps
- Next.js route declares `maxDuration = 30` seconds
- The route honours the request abort signal so a stopped client can cancel generation

**Rate-limit limitation:** the in-memory request counter is instance-local. Serverless cold starts and multiple instances do not share one global counter, so it is a useful demo-level abuse barrier, not a complete distributed quota system. For a high-traffic or paid public product, replace it with a shared Redis/Upstash limiter or an edge-level per-route rule and set provider-side spend limits. Input and output caps remain active independently.

## Verification

Run from `frontend/`:

```powershell
npm.cmd run build
npm.cmd run test:run
npm.cmd run test:e2e
```

The existing Playwright config runs the Chromium end-to-end suite with provider keys blanked so the test does not spend AI credits. To run the same E2E suite with browser-engine coverage:

```powershell
npx.cmd playwright install chromium firefox webkit
npx.cmd playwright test --config=playwright.cross-browser.config.ts
```

The cross-browser config covers Chromium, Firefox, desktop WebKit (Safari engine), and iPhone-sized WebKit emulation. WebKit emulation is not a substitute for a final check on a physical iPhone/iPad running mobile Safari. That hardware check should be recorded separately when a real iOS device is available.

### Capture production screenshots

Run from `frontend/` after the production deployment is live:

```powershell
New-Item -ItemType Directory -Force .\screenshots | Out-Null
npx.cmd playwright install chromium
npx.cmd playwright screenshot --browser chromium --viewport-size "1440,1000" --full-page https://chiru-fe-aa3-signature-shader.netlify.app/ .\screenshots\home.png
npx.cmd playwright screenshot --browser chromium --viewport-size "1440,1000" --full-page https://chiru-fe-aa3-signature-shader.netlify.app/chat .\screenshots\chat.png
npx.cmd playwright screenshot --browser chromium --viewport-size "1440,1000" --full-page https://chiru-fe-aa3-signature-shader.netlify.app/button-brain .\screenshots\button-brain.png
npx.cmd playwright screenshot --browser chromium --viewport-size "1440,1000" --full-page https://chiru-fe-aa3-signature-shader.netlify.app/3d-experience .\screenshots\3d-experience.png
npx.cmd playwright screenshot --browser chromium --viewport-size "1440,1000" --full-page https://chiru-fe-aa3-signature-shader.netlify.app/signature-hero .\screenshots\signature-hero.png
```

The screenshots above are documentation assets, not automated accessibility evidence. See `frontend/audit-reports/` for the FE-10 Lighthouse reports if present in the checkout.

## Deployment (Netlify)

The production site is linked to this local workspace through the ignored `frontend/.netlify/` folder. The app is deployed manually with the Netlify CLI; this site was not set up for Git-connected auto-deploys.

From `frontend/`:

```powershell
npx.cmd netlify-cli login
npx.cmd netlify-cli link
npx.cmd netlify-cli env:import .env.local
npx.cmd netlify-cli deploy --prod
```

Import only a project-specific `.env.local` file. Netlify does not automatically read local `.env` files during a cloud build; import the required values into the site's environment settings first. Environment changes require another build and deploy.

## Engineering decisions

- **Server-side provider keys:** the browser only calls the app route; provider credentials are read by server code and never bundled into client JavaScript.
- **Explainable readiness score:** a Zod-validated checklist tool computes a deterministic estimate from supplied milestones, tests, README, deployment, and project-summary evidence. The UI explains that it is not a code audit.
- **Bounded AI work:** input limits, output-token limits, a tool-step ceiling, abort support, and a best-effort request limiter reduce unnecessary provider usage.
- **No database for chat:** conversation history is stored in localStorage for this browser. It is not synced between devices or users.
- **Progressive graphics:** the 3D experience is lazy-loaded and has a reduced-motion/low-power fallback. The shader caps DPR at 1.5, pauses when the tab is hidden, responds to pointer position, and retains a static gradient fallback when WebGL or motion is unavailable.
- **Native GLSL:** the shader uses a small WebGL program and uniforms (`u_time`, `u_resolution`, `u_mouse`) rather than a heavy shader dependency.

## How AI tools were used

ChatGPT was used during development to propose implementation steps, draft and refine React/TypeScript components, explore the native WebGL/GLSL shader structure, debug Next.js build and type errors, draft test scenarios and verification commands, and organize the project documentation. Generated code was treated as a starting point: changes were reviewed and adjusted against the actual repository, Windows PowerShell output, successful production builds, and browser behavior. No claim is made that an AI coding agent independently tested or approved the release.

The application's runtime assistant is a separate AI use. The browser calls a server-side Next.js route, which selects OpenRouter or Anthropic and exposes a Zod-validated `scoreProjectReadiness` tool to the model. Provider keys stay on the server. The readiness tool computes a deterministic score from the submitted evidence; it does not let the model invent completed milestones or independently inspect a repository.

Human ownership included choosing the product scope and visual direction, checking generated code, validating route and schema contracts, reviewing API-key boundaries, running builds and tests, checking browser behavior, and deciding which suggestions were safe to keep. The final score is explicitly labelled as a checklist estimate, not a code audit.

## Known limitations

- The in-memory rate limiter is not globally shared between serverless instances.
- Physical mobile Safari remains unverified. The Playwright iPhone/WebKit project is an emulation check, not a test on a real iPhone or iPad.
- The readiness score is a checklist estimate, not an automated repository/code review.
- AI responses can be wrong; verify important technical and operational advice.
- The chat has no user authentication or shared server-side conversation database.

## License

MIT. See [LICENSE](LICENSE).
