# Life & Habits Tracker

A personal tracker for getting back to work and building toward financial freedom:
daily habits, a step-by-step roadmap, a job-application pipeline, money tracking,
and a daily mood/energy check-in.

Built with React + Vite. Deploys on Vercel with zero configuration
(framework preset: Vite, build command: `npm run build`, output: `dist`).

## Run locally

```bash
npm install
npm run dev
```

## Data & privacy

**All data is stored only in your browser's `localStorage`.**
There is no backend, no database, and no account/login. That means:

- Your habits, applications, money entries and check-ins never leave your device.
- Data does **not** sync between devices or browsers.
- Clearing browser/site data will erase everything.
- Anyone with access to your unlocked browser can see the data, so treat the
  deployed URL as personal even though the code itself contains no secrets.

The three seeded job applications and the roadmap steps are starter data —
edit or delete them freely in the UI.

## Sections

- **Today** — daily habits (applications, DSA, Docker/Kubernetes/Helm, project,
  workout, sleep, no phone first hour) with a progress ring and streak.
- **Roadmap** — 27 steps from resume → application sprint → interview prep →
  freelance bridge income → investing.
- **Jobs** — application pipeline with company, role, salary, location, status,
  applied/follow-up dates and notes, plus a daily application counter (target 15–20).
- **Money** — income / expenses / savings with running totals.
- **Review** — daily mood & energy check-in with a short note.
