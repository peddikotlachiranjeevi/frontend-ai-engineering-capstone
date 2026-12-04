# AI Engineering Project Instructions

## Project Stack

- Next.js with the App Router
- React
- TypeScript with strict type checking
- Tailwind CSS
- npm for package management

## Coding Conventions

1. Use TypeScript for all application code.
2. Prefer functional React components and reusable components.
3. Use Next.js App Router conventions.
4. Prefer Server Components; use Client Components only when browser-side interactivity is required.
5. Use Tailwind CSS for styling.
6. Build responsive layouts for mobile, tablet, and desktop.
7. Use semantic HTML and accessible controls.
8. Keep components small, readable, and focused.
9. Avoid unnecessary dependencies.
10. Handle loading, empty, and error states.
11. Never commit API keys, passwords, tokens, or environment secrets.
12. Keep code formatted and remove unused imports.

## AI Assistant Workflow

- Inspect existing files before editing.
- Explain important changes briefly.
- Make focused changes instead of rewriting unrelated files.
- Run relevant checks after making changes.
- Do not claim a test passed unless it was actually run.
- Ask before installing major dependencies or changing the project architecture.

## Git Conventions

Use Conventional Commits:

- feat: add a feature
- fix: fix a bug
- docs: update documentation
- chore: maintenance and configuration
- refactor: restructure code without changing behavior
- test: add or update tests

Use lowercase commit descriptions and keep commits focused.

## FE-03 Project-Specific Rules

1. All forms must use a shared Zod schema with React Hook Form. Do not duplicate validation rules inside individual components.
2. Every form input must have an associated label, accessible validation feedback, and appropriate aria-invalid and aria-describedby attributes.
3. Form validation errors must use accessible announcements: role="alert" for errors and role="status" for success messages.
4. Every interactive form must have React Testing Library tests for valid input, invalid input, and important edge cases.
5. Run npm test, npm run lint, and npm run build before committing frontend feature changes.
6. Never claim that a form saves data to a server unless a real persistence API has been implemented.
