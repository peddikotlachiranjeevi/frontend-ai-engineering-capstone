# FE-03: AI Workflow Comparison

## Experimental setup

Both implementations started from the same Next.js baseline commit, 225d783. The experiments were isolated in two Git branches: fe03/vague-prompt and fe03/spec-driven. Round one used a deliberately vague, single-sentence request. Round two used an explicit specification covering file references, validation rules, accessibility, technical constraints, expected behaviour, and automated verification.

The original round-one commit is 8c3d6ac. It modified layout.tsx and the home page, and introduced the settings route, user-settings-form.tsx, and user-settings.ts. Its production build passed. However, that commit contained no dedicated form test suite, so correctness evidence was primarily compilation and build output.

## Correctness and edge cases

Round two introduced a shared user-settings-schema.ts using Zod, React Hook Form integration, and a dedicated Vitest test configuration. Its five tests cover an empty name, a one-character name, invalid email, successful submission, and notification checkbox behaviour. The schema also defines trimmed name validation, a two-to-sixty-character name limit, and a maximum email length of 254 characters.

The second implementation passed all five tests, ESLint, and the Next.js production build. It gives more repeatable evidence of correctness than a successful build alone.

## Accessibility and review

Round two explicitly associates labels with inputs and connects validation messages through aria-invalid and aria-describedby. Errors use role="alert"; the success message uses role="status". Focus indicators and keyboard-operable native controls are included. This makes accessibility requirements visible in code and review rather than leaving them implicit.

One AI-generated mistake was caught during testing: the test setup did not clean up rendered components between tests. Old forms remained in the document, so queries found multiple Save Settings buttons. Adding afterEach(cleanup) fixed the isolation problem. Review also caught an unused callback parameter and an input maximum length that did not match the schema.

## Time and conclusion

Exact elapsed times were not recorded, so no numerical speed comparison is claimed. Round two required more upfront dependency and test configuration and more initial review, but its tests exposed problems that the build could not detect. The vague version was quicker to generate, while the specification-driven version produced stronger verification and clearer acceptance criteria.

The second round used ChatGPT as the AI assistant after the Cursor usage limit was reached. The Git branch was independently based on the original baseline, although the AI conversation itself was not a fresh Cursor session. This limitation is recorded rather than claiming a separate Cursor Plan session.

The main lesson is that precise specifications, accessible behaviour, automated tests, and human review make AI-generated code easier to trust and maintain.
