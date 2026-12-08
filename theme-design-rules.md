# Theme Design Rules

How the theme system works, and the contract every theme (human- or AI-generated) must follow so that all themes are interchangeable.

## 1. Architecture

| File | Role | May contain |
| :--- | :--- | :--- |
| `src/theme.css` | **Default theme + token definitions.** Defines *every* token. | CSS custom properties, font `@import`, `@theme inline` bridge |
| `src/themes/theme.<name>.css` | **One extra theme per file.** Auto-registered. | One `:root[data-theme="<name>"]` block (+ font `@import`) |
| `src/style.css` | **Skeleton & components.** Layout, states, animations. | Rules that read `var(--token)`; never raw colors/fonts/shadows |
| `src/theme.ts` | **Registry & switcher.** Globs `src/themes/theme.*.css`, fills the in-app theme `<select>`, sets `data-theme` on `<html>`, persists to `localStorage`. | No theme list to maintain |
| `src/index.html`, `GameView.ts` | Markup & behaviour. | Semantic classes (`.btn`, `.panel`, `.bingo-cell`...) |

How it resolves:

1. `:root` in `theme.css` defines the **complete** default theme, named `default` (no `data-theme` overrides apply).
2. Each `src/themes/theme.<name>.css` contains a `:root[data-theme="<name>"]` block that **overrides only what differs**. Anything not overridden falls back to `:root`. The `:root[...]` form (higher specificity than plain `:root`) guarantees the override wins regardless of CSS load order.
3. `style.css` reads tokens, so switching `data-theme` re-skins everything with no JS beyond setting the attribute.

**Registration & live switching.** `theme.ts` uses Vite's `import.meta.glob('./themes/theme.*.css', { eager: true })`. Dropping a file in `src/themes/` is all it takes: it is bundled (dev and build), its name is parsed from the file name (`theme.zerg-hive.css` → `zerg-hive`), and it appears in the theme `<select>` at the top-left of the app. Selecting a theme sets `<html data-theme="name">` instantly (no reload) and is remembered in `localStorage` (`combingo-theme`). Themes sorted alphabetically after `default`. All themes' CSS is loaded at once; only the one matching `data-theme` applies.
4. `@theme inline` exposes tokens to Tailwind (`bg-surface`, `text-fg-muted`, `font-display`...), so Tailwind utilities follow the active theme too.

## 2. Hard rules

1. **No raw colors, fonts, shadows or timings in `style.css`, `index.html` or `.ts` files.** No hex, `rgb()`, font names or `ms` values. Use `var(--token)`, or `color-mix(in srgb, var(--token) N%, ...)` to derive shades.
2. **Do not use Tailwind palette utilities** (`bg-cyan-700`, `text-gray-400`...). Use only the mapped ones (`bg-surface`, `text-primary`, ...) or the semantic component classes.
3. **A theme is a single file in `src/themes/`** and touches nothing else. If a theme needs something a token can't express, add a new token to `:root` (with a sensible default) and use it in `style.css`; do not special-case a theme in `style.css`.
4. **Never rename or remove a token.** Adding is fine. Themes rely on the names.
5. **Never use theme names in `style.css`** (no `[data-theme="cream"] .btn {...}`).
6. A theme changes **look, not structure**: only custom property values; no `display`, `position`, `grid`, sizes of layout containers, or selectors in theme blocks. Only custom property values.

## 3. Token contract

Every theme inherits all of these from `:root`. A theme may override any subset, but **must keep the pairing rules in section 4**.

### Brand
| Token | Meaning |
| :--- | :--- |
| `--brand-primary` | Main accent: buttons, selected cells, title, victory text |
| `--brand-primary-shadow` | Darker shade of primary: 3D extrusion, pressed states |
| `--brand-on-primary` | Text/icons placed on `--brand-primary` |
| `--brand-cream` | Light highlight: stickers, count badges, free cell (default) |
| `--text-on-cream` | Text placed on `--brand-cream` |
| `--live` | "Live" pulse dot |

### Surfaces & text
| Token | Meaning |
| :--- | :--- |
| `--bg-canvas` | Page background |
| `--bg-surface` / `--bg-surface-hover` | Cards, panels, idle cells, sidebar / their hover state |
| `--bg-cell-selected` | Selected cell fill (default: `--brand-primary`) |
| `--bg-cell-free` / `--text-on-cell-free` | FREE cell fill / text |
| `--text-primary` / `--text-secondary` | Main text / muted metadata |

### Lines & accents
| Token | Meaning |
| :--- | :--- |
| `--border-ink` | Heavy outer strokes around panels, buttons, cells |
| `--border-soft` | Subtle borders (inputs) |
| `--success` | Positive state: victory status, line toast, "copied" button |
| `--terran` `--zerg` `--protoss` | Faction accents (semantic; keep them recognisably blue / purple / gold-ish) |

### Typography
| Token | Meaning |
| :--- | :--- |
| `--font-display` | Hero title, B-I-N-G-O heads, FREE, victory, toast |
| `--font-ui` | Buttons, labels, cells, stats |
| `--font-body` | Inputs, body text |

Fonts must be loaded by an `@import url(...)` at the **top** of `theme.css` (CSS requires `@import` first), and each stack must end with a generic family (`sans-serif`, `monospace`...).

### Shape, depth, motion, texture
| Token | Meaning |
| :--- | :--- |
| `--radius` | Corner radius for buttons, panels, cells, inputs |
| `--stroke` | Border width for inked outlines |
| `--shadow-block` / `--shadow-block-pressed` | Hard-offset shadow of primary elements / when pressed |
| `--shadow-ink` | Hard shadow of neutral elements (panels, idle cells) |
| `--ease` / `--speed` | Transition easing / base duration |
| `--bg-pattern` / `--bg-pattern-size` | Background texture; use `none` to disable |

### Component skins (cells, panels, buttons, title)
Let a theme restyle components beyond flat colours. All have a neutral default in `:root` (`none` / current look), so a theme only sets them to change the finish. Values are gradients, colours, shadows or keywords; never layout.
| Token | Meaning |
| :--- | :--- |
| `--cell-bg-image` / `--cell-selected-bg-image` / `--cell-free-bg-image` | Gradient/texture layered over the idle / selected / FREE cell fill (`none` = flat). Keep it subtle at the centre so cell text still passes contrast |
| `--cell-border` / `--cell-selected-border` | Border colour of idle / selected cells (default `--border-ink`) |
| `--cell-text-transform` / `--cell-letter-spacing` | Cell label casing and tracking |
| `--panel-bg-image` | Gradient over panels and ghost buttons |
| `--accent-bg-image` | Gradient over primary buttons and B-I-N-G-O heads |
| `--shadow-ink-pressed` | Pressed shadow of neutral elements/idle cells (must be smaller than `--shadow-ink`) |
| `--title-shadow` | `text-shadow` of the hero title |
| `--title-tilt` / `--sticker-tilt` | Rotation of the title / stickers |

Glow, inset or gradient looks are allowed (change all `--shadow-*` tokens together). `--border-ink` may be a light "frame" colour instead of near-black if the theme's look needs it, as long as it still contrasts with canvas and surface.

Pressed shadows must be **smaller** than their resting version (the button moves 2px toward it on `:active`).

### Celebration (line complete / victory)
Fireworks are drawn on a canvas (`src/Fireworks.ts`) that reads these tokens at each burst.
| Token | Meaning |
| :--- | :--- |
| `--firework-color-1..4` | Particle palette (default: primary, cream, success, text) |
| `--firework-particles` / `--firework-speed` / `--firework-gravity` / `--firework-duration` | Unitless numbers: particles per burst, px/s, px/s², lifetime in ms |
| `--firework-shape` | `circle`, `square` or `star` |
| `--celebrate-flash` / `--celebrate-ring` / `--celebrate-shake` | Screen flash colour, shockwave/winning-cell ring colour, shake amplitude (`0px` disables) |

## 4. Compatibility checklist (every theme must pass)

- [ ] **Contrast (WCAG AA, 4.5:1)** for: `--text-primary` on `--bg-canvas`, `--bg-surface` and `--bg-surface-hover`; `--text-secondary` on `--bg-canvas` and `--bg-surface`; `--brand-on-primary` on `--brand-primary`; `--text-on-cream` on `--brand-cream`; `--text-on-cell-free` on `--bg-cell-free`; `--text-primary` on `--bg-cell-selected`.
- [ ] `--brand-primary` is distinguishable from `--bg-surface` (selected cells must visibly differ from idle ones; ≥ 3:1).
- [ ] `--border-ink` contrasts with both `--bg-canvas` and `--bg-surface` (outlines must read).
- [ ] File name is `theme.<name>.css`, `<name>` is kebab-case (`[a-z0-9-]+`, not `default`), and matches the `data-theme="<name>"` selector exactly.
- [ ] If `--bg-cell-selected` is overridden, `--text-primary` still passes contrast on it. Also check the title/toast text, which is drawn in `--brand-primary` / `--success` with an outline of `--border-ink`.
- [ ] Hover is distinguishable from rest: `--bg-surface-hover` ≠ `--bg-surface`.
- [ ] `--speed` ≤ 200ms and `--ease` is snappy (no slow floaty fades). Animations already honour `prefers-reduced-motion`.
- [ ] No token is left with an empty value, and no theme introduces a token that `:root` doesn't define.
- [ ] Any `--cell-*-bg-image` leaves `--text-primary` / `--brand-on-primary` readable (4.5:1) at the cell centre, where text sits.
- [ ] Looks right on: idle cell, selected cell (×1 and ×N badge), FREE cell, winning line, status panel (3 states), sidebar, victory screen, light and dark backgrounds of the share input.

## 5. How to create a new theme

1. Pick a name (kebab-case, e.g. `zerg-hive`) and create `src/themes/theme.zerg-hive.css`.
2. Put one block in it (optionally a font `@import` url line first):
   ```css
   :root[data-theme="zerg-hive"] {
     --bg-canvas: #0d0a14;
     --bg-surface: #171126;
     --bg-surface-hover: #221a38;
     --brand-primary: #a855f7;
     --brand-primary-shadow: #5b21b6;
     --brand-on-primary: #ffffff;
     --text-primary: #f3e8ff;
     --text-secondary: #b9a6d6;
     --border-ink: #05030a;
     --border-soft: #2d2247;
   }
   ```
3. Override only the tokens that change. Derived tokens (`--shadow-*`, `--bg-cell-selected`, `--cell-border`) update automatically: `data-theme` is set on `<html>`, the same element as `:root`, so their `var()` references resolve against the theme's values. This only holds while `data-theme` stays on `<html>`; if it ever moves, derived tokens would have to be re-declared in each theme.
4. **That's it, there is nothing to register.** Run `pnpm dev` (or reload): the theme shows up in the in-app selector. (If the dev server was running, a newly added file may need a reload for the glob to pick it up.)
5. Run `pnpm build` and `npx eslint src`, then walk the checklist in section 4 on every state, switching live with the selector.
6. If you need a new token: add it to `:root` in `theme.css` with a default, document it in section 3, use it in `style.css`, and make sure all existing themes still look right without overriding it.

## 6. Instructions for an AI generating a theme

Input: a brand/mood description or logo colors. Output: **one file** `src/themes/theme.<name>.css` containing a single `:root[data-theme="<name>"]` block (and optionally one font `@import`). Nothing else.

- Do not modify `style.css`, `index.html`, `GameView.ts`, `theme.ts` or `theme.css`.
- Use only tokens listed in section 3. Never invent token names.
- Start from the palette: choose `--bg-canvas`, `--bg-surface` (slightly lighter/darker), `--bg-surface-hover`, one `--brand-primary` plus its darker `--brand-primary-shadow`, then derive text colors that pass the section 4 contrast checks. State the contrast ratios you computed.
- Keep `--border-ink` near-black on dark themes and near-black/very dark on light themes: the "inked" look relies on heavy outlines in every theme.
- Keep `--terran`, `--zerg`, `--protoss` semantically recognisable unless the theme demands otherwise.
- Keep hard-offset, blur-free shadows to stay consistent with the art direction (`--shadow-*` use `0` blur) unless the theme explicitly wants soft depth; if so, change all three shadow tokens together.
- Do not re-declare derived tokens just because their inputs changed; only override them to change their shape (e.g. a different shadow offset).
- Fonts: at most 3 families, loaded via one `@import url(...)` line at the top of the theme's own file, each with a generic fallback. Prefer fonts for which a French character set (accents, `œ`, `«»`) is supported, as the UI is in French.
