# Mind Forge

Eleven short games based on classic cognitive psychology tasks, plus a daily session that picks four of them for the areas where your recent scores are lowest. In English and Italian, with no account: progress stays in your browser, and after the first visit the app works offline and can be installed.

**Live demo:** https://maku85.github.io/mind-forge/

![Home page: today's session and the four domain shapes](docs/screenshots/home.png)

## What it is, and what it is not

Each game is a browser version of a task used in research, scored the way that task is usually scored: Stroop reports interference, the card-sorting task reports perseverative errors, the symbol-digit task reports correct answers per minute.

Practice will make you better at these games. The research on brain training does not show that it makes you smarter in general or improves everyday memory, and the app does not claim that. The profile page says so too.

## Screenshots

| | |
| --- | --- |
| ![Daily session plan with five games](docs/screenshots/daily-session.png) | ![Rule Finder: sort the card onto one of four key cards](docs/screenshots/game-rule-finder.png) |
| **Daily session**: four games chosen from your weakest areas, then a delayed memory test | **Rule Finder**: sort cards by a hidden rule that changes without warning |
| ![Memory Sequence: four shape panels, one lit](docs/screenshots/game-memory-sequence.png) | ![Stroop: the word BLUE written in orange, four colour buttons](docs/screenshots/game-stroop.png) |
| **Memory Sequence**: the panels are the domain shapes, so it works without colour vision | **Stroop**: name the ink colour, not the word |
| ![Results screen with score and Stroop interference](docs/screenshots/game-results.png) | ![Progress dashboard with trend, scores by area and suggestions](docs/screenshots/dashboard.png) |
| **Results**: the score plus the measure the task is known for | **Progress**: trend, score by area, and suggestions based on your own data |

<p>
  <img src="docs/screenshots/mobile-home.png" alt="Home page on a phone" width="260">
  <img src="docs/screenshots/mobile-symbol-code.png" alt="Symbol Code on a phone, in Italian" width="260">
  <img src="docs/screenshots/profile.png" alt="Cognitive profile with five areas" width="300">
</p>

## The games

| Domain | Game | Based on | What it reports |
| --- | --- | --- | --- |
| ● Memory | Memory Sequence | Corsi block-tapping / Simon | Longest sequence repeated |
| ● Memory | N-Back | n-back (2-back, 3-back) | Accuracy, response time |
| ● Memory | Delayed Recognition | Recognition after a filled delay | Words recognised, false picks |
| ■ Attention | Visual Search | Conjunction search (Treisman & Gelade, 1980) | Accuracy, search time |
| ■ Attention | Sustained Attention | Continuous performance task | Hit rate, false alarms |
| ▲ Inhibition | Impulse Control | Go/No-Go | Go accuracy, No-Go inhibition, reaction time |
| ▲ Inhibition | Stroop | Stroop colour-word task (1935) | Accuracy, Stroop interference |
| ◆ Flexibility | Cognitive Flexibility | Cued task switching | Accuracy, switch cost |
| ◆ Flexibility | Rule Finder | Wisconsin Card Sorting Test (1948) | Rules found, perseverative errors |
| ⬢ Speed | Cognitive Speed | Parity judgement | Accuracy, reaction time |
| ⬢ Speed | Symbol Code | Symbol-digit substitution (WAIS Coding, SDMT) | Correct per minute, accuracy |

Delayed Recognition only runs inside the daily session, because it tests the words memorised at the start of it.

## How the daily session and the profile work

1. Five words to memorise.
2. Four games, one from each of the four domains with the lowest average over your last seven sessions. Difficulty follows that average: for example 3-back instead of 2-back above 85.
3. Delayed recognition of the five words.
4. Results, saved to the history.

Each domain score is the average of the games of that domain you have actually played, so a domain is never pulled down by a game you have not met yet. A domain with no games played shows as "not measured yet" rather than 0.

## Technical notes

- **Next.js 16** (App Router) with **static export** to GitHub Pages, React 19, TypeScript.
- **Offline**: [`scripts/build-sw.mjs`](scripts/build-sw.mjs) runs after `next build` and writes a service worker that precaches the whole export: pages under their extensionless URLs, chunks, RSC payloads, fonts and icons. The cache name is a hash of the build, so each deploy replaces the old cache. Pages are network-first, everything else cache-first. No PWA library.
- **Game logic as pure functions** with unit tests, separate from the React components: card sorting ([`ruleFinder.ts`](lib/games/ruleFinder.ts)), symbol-digit keys and scoring ([`symbolDigit.ts`](lib/games/symbolDigit.ts)), conjunction-search grids, the daily routine and the cognitive profile. Randomness is injectable, so tests are deterministic.
- **Design**: one typeface (Gabarito), a handful of colour tokens in [`globals.css`](app/globals.css), and one shape per domain ([`CategoryShape.tsx`](components/CategoryShape.tsx)), so colour is never the only cue.
- **i18n** with next-intl; page titles and descriptions are localized too.
- **Tooling**: pnpm, Vitest, Biome. CI runs the tests before every deploy.
- **Storage**: `localStorage` only. No account, no server, no tracking.

## Project structure

```
app/                 routes (per locale), layout, icons
components/          pages and shared UI (header, dashboard, profile, shapes)
games/               one component per game, plus shared game screens
lib/games/           game logic and its tests
lib/                 scoring, profile, daily routine, storage
messages/            English and Italian copy
scripts/build-sw.mjs service worker generator
```

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # unit tests
pnpm lint       # Biome
pnpm build      # static export in out/, plus out/sw.js
```

The service worker exists only in the production build, which uses the `/mind-forge` base path. To try offline mode locally, serve the `out/` folder under that path.
