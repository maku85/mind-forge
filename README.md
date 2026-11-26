# Mind Forge

Eleven short games based on classic neuropsychological tasks, plus a daily session that picks four of them for the areas where you score lowest. English and Italian. Progress stays in your browser, and after the first visit the app works offline and can be installed.

**Live demo:** https://maku85.github.io/mind-forge/

## What it is (and what it is not)

Each game is a browser version of a task used in cognitive psychology research, with the scoring that task is known for. Practice will make you better at these games. The research on brain training does not support the idea that it makes you smarter in general, and the app does not claim that.

## The games

| Domain | Game | Based on | What it reports |
| --- | --- | --- | --- |
| ● Memory | Memory Sequence | Corsi block-tapping / Simon | Longest sequence repeated |
| ● Memory | N-Back | n-back (2-back, 3-back) | Accuracy, response time |
| ● Memory | Delayed Recognition | Delayed recognition after a filled interval | Words recognised, false picks |
| ■ Attention | Visual Search | Conjunction search (Treisman & Gelade, 1980) | Accuracy, search time |
| ■ Attention | Sustained Attention | Continuous performance task | Hit rate, false alarms |
| ▲ Inhibition | Impulse Control | Go/No-Go | Go accuracy, No-Go inhibition, reaction time |
| ▲ Inhibition | Stroop | Stroop colour-word task (1935) | Accuracy, Stroop interference |
| ◆ Flexibility | Cognitive Flexibility | Cued task switching | Accuracy, switch cost |
| ◆ Flexibility | Rule Finder | Wisconsin Card Sorting Test (1948) | Rules found, perseverative errors |
| ⬢ Speed | Cognitive Speed | Parity judgement | Accuracy, reaction time |
| ⬢ Speed | Symbol Code | Symbol-digit substitution (WAIS Coding, SDMT) | Correct per minute, accuracy |

Delayed Recognition only runs inside the daily session, because it tests words memorised at the start of it.

## The daily session

1. Five words to memorise.
2. Four games: one from each of the four domains with the lowest recent scores, with difficulty set from your average in that domain (for example 3-back instead of 2-back above 85).
3. Delayed Recognition of the five words.
4. Results, and an updated cognitive profile averaged over the last seven sessions.

## Tech

- Next.js 16 (App Router, static export to GitHub Pages), React 19, TypeScript
- Tailwind CSS 4 with a small set of design tokens; one typeface (Gabarito)
- next-intl for English and Italian
- Vitest for the scoring, profile, routine and game-generation logic
- Biome for linting, pnpm for packages
- `localStorage` for persistence: no account, no server
- Offline: `scripts/build-sw.mjs` runs after the build and writes a service worker that precaches the whole static export, versioned by a hash of the build

## Design

Each cognitive domain is a shape as well as a colour (circle, square, triangle, diamond, hexagon), so the interface can be read without colour vision. The same shapes are the panels in Memory Sequence and the icons across the app.

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # unit tests
pnpm lint       # Biome
pnpm build      # static export in out/
```
