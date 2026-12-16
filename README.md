# BrainTease — Hebrew RTL Cognitive Training Demo

Clean-room Next.js App Router rebuild of the 5-stage Hebrew RTL cognitive demo flow:

`/demo/select` → level selection (`התחלתית` / `בינונית` / `מאתגרת`) → 5-stage training sequence (overview → intros → guided tutorials → countdown → timed practice → stage summaries + retry → skippable promo video after stage 4 → final average) → `/demo/end`.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000):

- **`/` & `/games`** — All Games Website Hub: browse all 5 cognitive games, switch difficulty (`התחלתית` / `בינונית` / `מאתגרת`), and launch any game directly (with tutorial or quick play).
- **`/games/[stageId]`** — Standalone player for any individual game (`missing-piece`, `rolling`, `lost-in-space`, `swim-with-the-flow`, `frequent-passenger`) with live difficulty switching and unlimited replay.
- **`/demo/select` → `/demo/training/[level]` → `/demo/end`** — Full 5-stage guided demo sequence with journey map, promo video gate, and final average score.

### Production Build & Run

```bash
npm run build
npm run start
```

### Verification Commands

```bash
npm run typecheck      # TypeScript strict check (tsc --noEmit)
npm run test:unit      # Lean Vitest sanity tests (foundation, store, all 5 game engines)
npm run test:e2e       # Lean Playwright E2E smoke suite (requires prior `npm run build`)
```

> **Note:** On systems with long `TMPDIR` paths, run `TMPDIR=/tmp npm run test:e2e` so Chromium's Unix socket path stays within OS limits.

## Included Stages & Difficulty Levels

| Stage | Hebrew Title | Focus | Basic (35s) | Advanced (40s) | Difficult (45s) |
| --- | --- | --- | --- | --- | --- |
| 1 | החתיכה החסרה | קישוריות, זיכרון עבודה | אותיות/מספרים (2–4, 4s) | פירות/ירקות (3–4, 3.5s) | מנדלות (4–5, 3s) |
| 2 | מתגלגלים | קשב מתמשך, עיכוב תגובה | 4–7 מטרות, 180px/s | 6–13 + מסיחים/אין תגובה, 250px/s | 8–15 + החלפות אזור וצבע, 320px/s |
| 3 | אבודים בחלל | זיכרון עבודה, קשב מרחבי | 4–7 בחירות, 3s, 0% tint | 6–9 בחירות, 2s, 50% tint | 10–13 בחירות, 1.5s, 85% tint |
| 4 | לשחות עם הזרם | גמישות קוגניטיבית, עיכוב תגובה | דגים, 120px/s, 6s | דגים+צבים, 200px/s, 4s | דגים+צבים+גדלים, 300px/s, 3s |
| 5 | הנוסע המתמיד | זיהוי פרצופים | 1 מטרה + 3 מסיחים, 260px/s | 2 מטרות + 4 מסיחים, 360px/s | 3 מטרות + 5 מסיחים, 480px/s |

## Architecture Highlights

- **100% Clean-Room & Offline-Capable:** local Rubik Hebrew+Latin `.woff2` fonts (`app/fonts/`), locally generated VP9+Opus promo video (`public/media/demo-promo.webm`), original inline SVGs, and synthesized Web Audio cues + `speechSynthesis` (`he-IL`) tutorial narration.
- **Deterministic Pure Engines:** seeded Mulberry32 PRNG (`?seed=<uint32>` supported and preserved from `/demo/select`), single pause-aware `requestAnimationFrame` clock (`lib/engine/useGameRuntime.ts`), and Game 5 `isStageClockActive` gating (`bus` phase only).
- **Accessible Hebrew RTL:** `lang="he" dir="rtl"`, centralized copy deck (`lib/demo/copy.ts`), keyboard support (`Escape`/`P` pause, `Space` in Stage 2, arrow keys in Stage 4, `1`–`8` seat keys in Stage 5), text-size scaling (`100% / 115% / 130%`), `prefers-reduced-motion` support, and landscape-mobile rotate overlay.
