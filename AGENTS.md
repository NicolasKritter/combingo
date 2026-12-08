# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is **pnpm**. There are no tests (`pnpm test` is a stub).

- `pnpm dev` is not defined in `package.json`; run `npx vite` to start the dev server (Vite root is `src/`, base path `/combingo/`).
- `pnpm build` — production build into `dist/` (deployed to GitHub Pages via `.github/workflows/main.yml`).
- `npx eslint src` — lint (flat config in `eslint.config.mjs`, stylistic plugin).

## Architecture

Vanilla TypeScript + Vite + Tailwind v4 (no framework). UI text is in French. A 5x5 bingo card for stream/cast events.

- `src/app.ts` — entry point: reads `seed`/`state` URL params, wires DOM (sidebar word list, share link, new game), owns the default word list.
- `src/BingoCard.ts` — game model: seeded shuffle, `LINES`, per-line "levels" (a line can be completed multiple times as cell counters rise), win = all 12 lines completed. Centre cell (index 12) is FREE with a preset counter.
- `src/classes.ts` — `Cell` and `SeededRandom` (custom LCG; the same seed must always yield the same grid, since share links encode only `seed` + selected cell indexes).
- `src/GameView.ts` — DOM rendering/animations for a `BingoCard`; `app.ts` supplies the click callback.
- `src/index.html` — single page; elements are looked up by id from `app.ts`.

Share/save state lives entirely in the URL (`?seed=...&state=1,4,7`); changing shuffle or `SeededRandom` behaviour breaks existing links.

## Theming (strict — see `theme-design-rules.md`)

Read `theme-design-rules.md` before touching any styling. Key points:

- `src/theme.css` defines **every** token on `:root` (default theme) plus the Tailwind `@theme inline` bridge. Never rename/remove a token.
- Extra themes are one file each: `src/themes/theme.<name>.css` containing a single `:root[data-theme="<name>"]` block that overrides custom properties only. They are auto-registered by `src/theme.ts` via `import.meta.glob`; nothing to register.
- `style.css`, `index.html` and `.ts` files must contain **no raw colors, fonts, shadows or timings** and no theme names, and must not use Tailwind palette utilities (use `bg-surface`, `text-primary`, etc. or semantic classes like `.btn`, `.panel`). If a theme needs something new, add a token with a default to `:root`.
- New themes must pass the WCAG AA contrast checklist in section 4 of that file.

## Code quality (see `CODE_QUALITY.md`)

- Minimal, surgical changes; no speculative abstractions or unrelated refactors.
- **No explanatory comments** — only comment tricks, non-obvious patterns or to justify a choice.
- **Do not run tests/test suites** unless asked.
