# CIEE App Prototype

Interactive prototype for the CIEE “App That Does It All” concept:
- Study Planner (catalog -> cart -> checkout plan generator)
- AI Match (quiz -> top 3 recommendations)
- Citizen Pass wallet + payment flow
- Parent approval + spending controls
- Community join flow
- AI Advisor bot (deterministic prototype responses)
- AI Ops workflow status simulation
- UI system: Bootstrap 5.3.6 + CIEE theme preset

## Requirements

- A modern browser (Chrome, Safari, Edge, Firefox)
- No npm install required

## How To Run

Run this app from a local server (recommended for ES modules).

1. In this project folder, run:
```bash
python3 -m http.server 8000
```
2. Open:
```text
http://localhost:8000/student/
```

Role-specific routes:
- Student: `http://localhost:8000/student/`
- Parent: `http://localhost:8000/parent/`
- Admin: `http://localhost:8000/admin/`
- Root (`/`) also defaults to Student view.

Alternative:
- VS Code Live Server on `index.html`

## Project Structure

```text
index.html
styles/
  app.css
src/
  main.js
  data/
    programs.js
  modules/
    ai-bot.js
    community.js
    match.js
    match-engine.js
    ops.js
    parent.js
    wallet.js
  state/
    app-state.js
  ui/
    render-admin-shell.js
    render-shell.js
  admin-main.js
docs/
  ciee-admin-console.md
  ciee-app-architecture.md
  qa-ship-check.md
```

## Demo Flow

1. In `Student View`, run `AI Match`.
2. In `Study Planner`, add items to cart and click `Checkout Study Plan`.
3. Run `AI Match`.
4. Add funds/referral credits in `Citizen Pass Wallet` until fully funded.
5. Click `Apply & Pay` (moves to pending parent approval).
6. Switch to `Parent View` and click `Approve Pending Payment`.
7. Join the cohort and interact with the AI Advisor bot.

## Notes

- This is a prototype with in-memory state (refresh resets progress).
- AI bot replies are rule-based for now and can be swapped with real LLM/API calls later.

## Troubleshooting

- If you open `index.html` directly as `file://...`, module imports may fail and look like broken links.
- Use `http://localhost:8000` (or VS Code Live Server) so `src/main.js` and module imports load correctly.

## Deploy To GitHub Pages

This repo now includes a GitHub Actions workflow for Pages deployment:
- `.github/workflows/pages.yml`

### One-time setup in GitHub

1. Push this repo to GitHub (branch: `main`).
2. Go to **Settings -> Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Go to **Actions** tab and run (or wait for auto-run) **Deploy to GitHub Pages**.

### Expected URLs

- Root app: `https://<username>.github.io/<repo>/`
- Student view: `https://<username>.github.io/<repo>/student/`
- Parent view: `https://<username>.github.io/<repo>/parent/`

Notes:
- A `404.html` fallback is included to route unknown paths back to student/parent entry pages.
- `.nojekyll` is included to avoid Pages processing issues with static assets.
