# SkillBridge AI

**AI-enabled learning platform that identifies competency gaps, recommends personalized training, and closes the loop with re-assessment.**

Built for **Smart India Hackathon 2026 — Problem Statement 26101** (Theme: Smart Education).

🔗 Live demo: _add your Vercel URL here after deploying_

---

## What this is

A self-contained, working prototype (single HTML file, no backend, no build step) that demonstrates the full pipeline of an AI-driven competency-gap and personalized-learning system:

1. **Competency Framework** — roles defined as weighted target-skill vectors (e.g. Data Analyst, Frontend Developer).
2. **Adaptive Assessment** — question difficulty adapts per answer (IRT-inspired), producing a calibrated 0–100 proficiency score per skill.
3. **Gap Detection Engine** — compares current vs. target proficiency per skill into an explainable gap matrix (not a single opaque score).
4. **Recommendation Engine** — ranks gaps by `gap size × skill weight` so the highest-impact training surfaces first, with a plain-language "why this was recommended."
5. **Closed-Loop Re-assessment** — after studying a resource, the learner answers two unseen questions; the score rises only if both are correct.
6. **Learner Dashboard** — KPI cards, a live radar chart (current vs. target), full gap matrix, and activity log.
7. **Admin / Manager Dashboard** — team-wide competency heatmap grouped by role, an average-gap bar chart, and an auto-generated insight on the most common organization-wide skill gap.

## Tech stack

- Plain HTML / CSS / JavaScript — no framework, no build tooling.
- [Chart.js](https://www.chartjs.org/) (via CDN) for the radar and bar charts.
- Browser `localStorage` for persistence — data is scoped to whichever browser it's used in.

Because there's no build step, this deploys as a static site with zero configuration.

## Run it locally

Just open `index.html` in any browser — no server required.

Or serve it locally:
```bash
npx serve .
```

## Deploy on Vercel

1. Push this repo to GitHub (see below).
2. Go to [vercel.com](https://vercel.com), sign in with GitHub.
3. **Add New → Project**, select this repository.
4. Leave all build settings blank/default (it's a static site) and click **Deploy**.
5. Vercel gives you a live URL (`your-project.vercel.app`) within ~30 seconds. Every future `git push` to `main` auto-redeploys it.

## Push this repo to GitHub

```bash
git init
git add .
git commit -m "Initial commit: SkillBridge AI prototype"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

## Project structure

```
.
├── index.html      # the entire application (markup, styles, logic)
├── README.md
└── .gitignore
```

## Notes / known limitations of this prototype

- The question banks (36 assessment and 72 re-test questions across 12 skills) and scoring buckets are hand-authored for demo purposes. A production version would use a real Item Response Theory model and a larger, validated item bank.
- Learning resources are links to external sites (`CONTENT` in `index.html`).
- Retaking the full assessment reuses the same questions.
- Data persists via `localStorage`, so it's per-browser, not shared across users/devices. For a real deployment this would move to a proper backend + database so admins see live data from every learner.
- Two sample role frameworks (Data Analyst, Frontend Developer) are included; the framework/role/skill data is fully data-driven in `index.html` (`ROLES`, `QUESTIONS`, `CONTENT` objects), so adding more roles or aligning to a real taxonomy (e.g. NSQF) is a matter of extending those objects.

## License

Prototype built for SIH 2026 submission purposes.
