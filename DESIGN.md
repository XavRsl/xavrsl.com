# Design

Reference (pinned by Xavier): the calm, technical product look of laravel.com/cloud. Near-white page framed by hairlines, one clean sans, dark green buttons, and small animated "product demos" that show the work instead of illustrations.

## Color (tokens in `src/styles/global.css`)

| Token | Value | Role |
|---|---|---|
| `--bg` / `--surface` / `--sunk` | `#fbfbfc` / `#fff` / `#f4f4f6` | Page, panels, wells |
| `--ink` / `--ink-2` / `--ink-3` | `#16161a` / `#5b5b66` / `#6b6b76` | Text, secondary text, meta (all AA on white) |
| `--line` / `--line-2` | `#e7e7eb` / `#d6d6dc` | Hairlines, input borders |
| `--accent` (+ `-soft`) | `#0e7352` | "OK" states, toggles, success |
| `--warn` / `--danger` (+ `-soft`) | `#8f5200` / `#b42318` | "À mettre à jour", "À corriger" |
| `--focus` | `#2f6fdb` | Focus rings |
| `--forest` / `--forest-2` | `#123c2e` / `#1b5341` | Primary buttons (and hover), logo mark |
| `--mint` / `--mint-soft` | `#c3ead3` / `#eef8f2` | Diagnostic backdrop, contact section, text selection |
| `--lilac` / `--sun` (+ `-ink`) | `#e6dffb` / `#faecb4` | Avatars and category labels inside demos only |

Strategy: restrained. Near-white page with small green touches; red and orange only carry status. The two hero words are set in bold dark green (no brush). The green brush (`public/img/brush.svg`) marks only "gratuit".

## Type

- Geist (text and headings, weight 500 for headings, tracking -0.03 to -0.04em), Geist Mono for timestamps, labels and data only. Self-hosted.
- Lead pattern: a sentence in ink (`strong`) followed by its continuation in `--ink-2`.

## Layout

- `.frame`: 72rem column with 1px side borders; every section starts with a `.band` top hairline.
- Content cells sit in bordered 2-column grids (`.cells`, `.promises`) and a 4-column `.steps` row. No cards for structure; `.panel` is only for demo UI.

## Motion

- Each `[data-demo]` plays once when 35% visible (`public/js/demos.js` adds `.is-on`). Rows rise with a slight blur, badges swap from "Analyse" to the result, text types in, toggles switch on, a dot travels along the automation flow.
- Without JS or with `prefers-reduced-motion`, demos render in their final state.
- Delays use classes `.d1` to `.d9` (no inline styles, required by the CSP).

## Constraints

- One small first-party script, no inline scripts or styles. CSP in `netlify.toml`.
- Demo content is fictional and labelled so where it could be mistaken for real data.
