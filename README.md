# AI-103 Hands-On Academy — Interactive Demo

A browser-only educational demo with three playable Azure AI workflows (45 validated actions) and a 59-topic course catalog. The other 56 entries are locked metadata previews only: no private lab steps, simulator logic, or learner records are published. No Azure account, paid calls, or backend are needed.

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

**Give Feedback** opens the repository's [GitHub Issue Form](https://github.com/p1y1m/azure-ai103-academy-demo/issues/new?template=feedback.yml) in a new tab, on both the landing page and lab-completion screens. Submitting requires a GitHub sign-in and creates a public issue. The demo collects no personal data itself. No Google Form, external survey service, analytics, or tracking script is installed.

## Deployment

The Vite base path is `/azure-ai103-academy-demo/`. The GitHub Actions workflow builds, tests, and deploys `dist/` on a push to `main` after GitHub Pages is configured to use GitHub Actions.
