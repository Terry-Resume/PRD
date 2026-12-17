# AI quality

**Live: [terry-resume.github.io/PRD](https://terry-resume.github.io/PRD/)**

A quality check for AI features. It holds the test cases, the scoring rules and the prompt versions, then turns a run into a decision: ship it, review it, or do not ship.

Built with React and Vite. All people, games and numbers are fictional.

## What it shares

- Reports can be saved to Documents
- The worked example is a support reply drafter with 14 labeled cases and two prompt versions

Three decisions shape it:

1. **A case passes only when every criterion clears its own minimum.** A strong average cannot hide one disqualifying failure.
2. **Regressions block, latency and cost warn.** A slow but correct candidate is reviewed, not rejected.
3. **The AI judge gets measured too.** You label a sample by hand, and agreement with the judge is its own check.

The published site shows saved runs. Starting a new run needs model access, which a static site does not have.

## How the apps share data

This is one of twelve apps for Lantern Row Games, a fictional studio. They are all published under one address, so they share storage in the visitor’s browser. `studio/` answers `fetch('/api/…')` calls from that storage and tells every open tab when something changes. There is no server and no sign-in. Each visitor has their own copy of the data, and “Reset sample data” in the app menu restores the original.

Every repository carries the same `studio/` folder, so a change to it needs copying to the other eleven.

The other apps: [Projects](https://terry-resume.github.io/PM-Tool/), [Calendar](https://terry-resume.github.io/Calendar-Scheduler/), [Documents](https://terry-resume.github.io/Document-Repo/), [People](https://terry-resume.github.io/HR-Tool/), [Assistant](https://terry-resume.github.io/Executive-Assistant/), [Job search](https://terry-resume.github.io/Job-Agent/), [Video](https://terry-resume.github.io/Video-Editor/), [Social](https://terry-resume.github.io/Social-Media-Dash/), [Finance](https://terry-resume.github.io/burnrate-finance/), [Analytics](https://terry-resume.github.io/prism-analytics/), [Legal](https://terry-resume.github.io/Legal-Agent/).

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

Run on its own, an app works with its own copy of the sample data. Pushing to `main` publishes the site through GitHub Actions.
