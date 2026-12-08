# Chinese UI (`ui/src/i18n/`)

The Chinese interface is an additive layer. Upstream's TypeScript and example files stay
English, so `git merge upstream/main` or `git rebase upstream/main` only conflicts where this
layer hooks into the app (three small places, listed below). A label upstream adds after this
branch simply stays English until a line is added to `zh/ui.json`; it never breaks the build.

## Switch the language

- **Menu**: View > Language > 中文 / English. The choice is remembered in `localStorage`
  (`bs.lang`).
- **URL**: `?lang=zh` or `?lang=en` (useful for the browser build and screenshots).
- **Build / config file**: set `VITE_BSPICE_LANG=zh` in `ui/.env.local` (or the environment)
  before `npm run build` / `npm run dev`.
- **One-off from the console**: `localStorage.setItem('bs.lang', 'zh'); location.reload()`.

English is the default, also for automated runs (`navigator.webdriver` or `?e2e`), so the
existing UI tests keep asserting English text. `?lang=zh` overrides that.

## How it works

`index.ts` watches the DOM with a `MutationObserver` and replaces text nodes and the attributes
`title`, `placeholder`, `aria-label`, `aria-description` and `alt` with entries from
`zh/ui.json`. Dynamic strings that cannot be looked up word for word are handled by
`patterns.ts` (counts, "Search N example circuits", tab states, and so on). Anything without a
translation stays English.

This means:

- No component has to import `t()`, and no English string is edited in place.
- Text drawn on the schematic canvas is **not** touched, because it is painted pixels: user net
  names and notes are safe. Example notes are translated when the example document is loaded
  instead (see below).
- `<code>`, `<pre>`, `<textarea>`, `translate="no"` and `.notranslate` subtrees are skipped.
- Input values are never changed; only the labels and placeholders around them.

`examples.ts` localizes the Examples browser and example documents:

- `zh/examples/<folder>.json` maps an example path to a Chinese `name` and `description`.
  `examples` in `panels/examples/data.ts` is a computed over the English rows, so changing the
  language re-renders the list, and search matches Chinese text too.
- `zh/notes/<folder>.json` maps an example path to `{ "<English note>": "<Chinese note>" }`.
  `openExample` applies it to the loaded document (`name`, `description`, canvas notes) before
  the tab opens. An example already open keeps the language it was opened in; reopen it after
  switching. This branch ships `notes/basics.json` (31 examples, 100 notes) as the first
  category; other folders fall back to their English notes until a file is added.

## Files

| File | What it does |
|---|---|
| `index.ts` | Language signal, exact/pattern lookup, DOM translation and observer, persistence. |
| `patterns.ts` | Narrow regexes for dynamic strings. Add one only when an exact entry cannot work. |
| `examples.ts` | Example index/name/description and canvas-note localization; category labels. |
| `zh/ui.json` | English UI string → Chinese. The main translation catalog. |
| `zh/examples/*.json` | Examples browser names and descriptions, one file per example folder. |
| `zh/notes/*.json` | Canvas notes of example circuits, one file per example folder. |

## Adding a translation

UI label:

```json
"Save as…": "另存为…"
```

The key is the exact English text as rendered (without surrounding whitespace). Do not add
entries for text with a variable inside; use a pattern in `patterns.ts`:

```ts
[/^(\d+) results?$/, '$1 条结果'],
```

Example name/description:

```json
{
  "filters/rc-low-pass.bsc": {
    "name": "RC 低通滤波器",
    "description": "……"
  }
}
```

Canvas notes use the complete English note as the key, including its line breaks. Copy it from
the `.bsc` file; the full text is not translated if the key differs by one character.

## Upstream hooks

Only these four changes touch upstream files:

1. `ui/src/main.tsx` — `import './i18n';` (before the first render).
2. `ui/src/shell/coreCommands.ts` — two View > Language commands.
3. `ui/src/panels/examples/data.ts` — the `examples` computed, plus `localizeExampleDoc` in
   `openExample`, and the category label in `categories`.
4. `ui/src/shell/Palette.tsx` — one import and one extra fuzzy match, so the command palette
   finds a command by its Chinese label as well as its English one.

`ui/src/panels/examples/menu.ts`, `Examples.tsx` and `thumbs.tsx` use the translated label/path
so the category menu and thumbnails stay stable. Keep new localizable data in this folder to
keep future merges cheap.

## Check

```sh
cd ui
npx tsc --noEmit -p .

# translation coverage and note keys that no longer match their .bsc
cd ..
node tools/i18n-check.mjs
```
