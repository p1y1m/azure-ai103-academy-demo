# AI-103 Hands-On Academy — Interactive Demo

A deliberately small, independent, browser-only educational demo: three guided Azure AI workflows, 45 validated actions, no Azure account, no paid calls, and no backend.

Independent educational simulator. Not affiliated with, endorsed by, or sponsored by Microsoft. No actual Azure resources are created. All model, agent, Search, and answer outputs are deterministic local fixtures.

## Run locally

Node.js 24 or later is recommended.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite, including `/azure-ai103-academy-demo/`.

## Verify

```bash
npm test
npm run build
npm run test:e2e
```

Playwright tests the production build at the intended GitHub Pages subpath. Install Chromium first if needed: `npx playwright install chromium`.

## Progress and feedback

Progress lives only in the current browser's `localStorage`. Clearing browser data erases it; there is no cross-device sync. Visitors can pause, resume, repeat, and clear the demo. No visitor data reaches an application server.

Copy `.env.example` to `.env.local` and set `VITE_FEEDBACK_URL` to a published HTTPS responder form link. Without a valid URL, **Share Feedback** remains visibly disabled. A separate early-access waitlist requires both `VITE_WAITLIST_URL` and `VITE_WAITLIST_PRIVACY_URL`; the visitor must explicitly consent before its link becomes available. See [the exact questionnaire and setup steps](FEEDBACK_SETUP.md). No analytics or tracking script is installed.

## Deployment

The Vite base path is `/azure-ai103-academy-demo/`. The GitHub Actions workflow builds, tests, and deploys `dist/` on a push to `main` after GitHub Pages is configured to use GitHub Actions.
