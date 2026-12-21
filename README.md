# AI quality

**Live: [terry-resume.github.io/PRD](https://terry-resume.github.io/PRD/)**

A quality check for AI features. It holds the test cases, the scoring rules and the prompt versions, then turns a run into a decision: ship it, review it, or do not ship.

Built with React and Vite. All people, games and numbers are fictional.

## The problem

Teams ship AI features on a feeling: a few good-looking outputs in a demo. Then a prompt change quietly breaks the cases that matter most, and nobody notices until a customer does.

## Who it's for

The PM and engineer deciding whether a prompt or model change is ready to ship.

## What it shares

- Reports can be saved to Documents
- The worked example is a support reply drafter with 14 labeled cases and two prompt versions

Three decisions shape it:

1. **A case passes only when every criterion clears its own minimum.** A strong average cannot hide one disqualifying failure.
2. **Regressions block, latency and cost warn.** A slow but correct candidate is reviewed, not rejected.
3. **The AI judge gets measured too.** You label a sample by hand, and agreement with the judge is its own check.

The published site shows saved runs. Starting a new run needs model access, which a static site does not have.

## What I left out

- Running models from the published site. It shows saved runs and says why the Run button is missing.
- Automatic test-case generation. Cases are labeled by hand on purpose.

## How I'd measure it

- Regressions caught before release against those found after.
- Agreement between the AI judge and human labels.
- Time from a prompt change to a ship decision.

## How the apps share data

This is one of twelve apps for Lantern Row Games, a fictional studio. They are all published under one address, so they share storage in the visitor’s browser. `studio/` answers `fetch('/api/…')` calls from that storage and tells every open tab when something changes. There is no server and no sign-in. Each visitor has their own copy of the data, and “Reset sample data” in the app menu restores the original.

Every repository carries the same `studio/` folder, so a change to it needs copying to the other eleven.

The twelve apps, with the repository each one lives in:

| App | Repository | What it does |
| --- | --- | --- |
| [Projects](https://terry-resume.github.io/PM-Tool/) | `PM-Tool` | Roadmap, Gantt, sprints, burndown and project health |
| [Calendar](https://terry-resume.github.io/Calendar-Scheduler/) | `Calendar-Scheduler` | Meetings, availability and time-zone-aware booking |
| [Documents](https://terry-resume.github.io/Document-Repo/) | `Document-Repo` | Design docs, policies and templates with a naming rule |
| [People](https://terry-resume.github.io/HR-Tool/) | `HR-Tool` | Roster, hiring, onboarding, agreements and compliance |
| [Assistant](https://terry-resume.github.io/Executive-Assistant/) | `Executive-Assistant` | Action items, and follow-ups pulled from meeting notes |
| [Job search](https://terry-resume.github.io/Job-Agent/) | `Job-Agent` | The candidate side of hiring: openings scored against a profile |
| [Video](https://terry-resume.github.io/Video-Editor/) | `Video-Editor` | Edit plans, clips and captions from a transcript |
| [Social](https://terry-resume.github.io/Social-Media-Dash/) | `Social-Media-Dash` | Content pipeline, schedule and reach |
| [Finance](https://terry-resume.github.io/burnrate-finance/) | `burnrate-finance` | Burn, runway, budget against actual, and what-if runway |
| [Analytics](https://terry-resume.github.io/prism-analytics/) | `prism-analytics` | Self-serve charts and reports |
| **AI quality** (this app) | `PRD` | Tests and a ship gate for AI features |
| [Legal](https://terry-resume.github.io/Legal-Agent/) | `Legal-Agent` | A wording checklist for studio agreements |

Open any app and choose **How these apps connect** in the top bar for a three-step tour.

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

Run on its own, an app works with its own copy of the sample data. Pushing to `main` publishes the site through GitHub Actions.
