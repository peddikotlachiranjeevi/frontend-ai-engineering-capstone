# FE-10 Accessibility and Performance Audit

**Date:** December 6, 2026
**Tool:** Lighthouse 13.7.0
**Test mode:** Mobile emulation
**Environment:** Local optimized production build

## Lighthouse results

| Route | Before Performance | After Performance | Before Accessibility | After Accessibility | After Best Practices | After SEO |
|---|---:|---:|---:|---:|---:|---:|
| Home | 98 | 99 | 96 | 96 | 100 | 100 |
| Chat | 95 | 99 | 96 | 100 | 100 | 100 |
| Button Brain | 100 | 100 | 96 | 100 | 100 | 100 |
| 3D Experience | 82 | 100 | 95 | 100 | 100 | 100 |

## Changes made

- Improved text contrast on the homepage, chat, Button Brain, and 3D experience.
- Added polite live announcements to assistant response text.
- Preserved the keyboard-accessible Stop generating response control.
- Deferred loading the 3D renderer until the user requests it.
- Reduced the 3D renderer pixel ratio to 1.25 and disabled antialiasing.
- Used demand rendering when the energy animation is disabled.
- Rebuilt the production output to eliminate stale asset errors.

## Performance findings

The 3D experience improved from 82 to 100 Performance points in the initial mobile page-load audit.

The interactive 3D scene is deferred until the user activates its load control. The 100 score measures the initial page-load experience, not the performance of the scene after activation.

## Accessibility findings

The Lighthouse color-contrast audit passed on all four routes after the changes.

Keyboard-only end-to-end testing and WAVE review still need manual verification.

## Report evidence

Baseline HTML and JSON:
- audit-reports/before-home.report.html
- audit-reports/before-home.report.json
- audit-reports/before-chat.report.html
- audit-reports/before-chat.report.json
- audit-reports/before-button-brain.report.html
- audit-reports/before-button-brain.report.json
- audit-reports/before-3d-experience.report.html
- audit-reports/before-3d-experience.report.json

Final HTML and JSON:
- audit-reports/final-home.report.html
- audit-reports/final-home.report.json
- audit-reports/final-chat.report.html
- audit-reports/final-chat.report.json
- audit-reports/final-button-brain.report.html
- audit-reports/final-button-brain.report.json
- audit-reports/final-3d-experience.report.html
- audit-reports/final-3d-experience.report.json

## Remaining verification

- Run WAVE on all four key routes and record errors and reviewed alerts.
- Test the primary flow using keyboard only, including chat send and stop.
- Verify streamed announcements with a screen reader.
- Run Lighthouse against a deployed preview and record its URL and scores.
- Add before/after Lighthouse screenshots.
