# Chinese manual translation rules (`tools/manual/content-zh/`)

This folder mirrors `tools/manual/content/`. Every file keeps the same imports, exports,
function names and JS structure as its English original. Translate only what a reader sees.

## Keep unchanged

- Imports, exports, function and variable names, object keys (`key`, `title`, `short`, `kind`,
  `body`, ...), and the order of chapters and sections.
- HTML tags, classes, ids, attributes, `style=`, `href=`, `src=`, and `${...}` expressions.
- Helper calls and their first argument:
  - `fig('image-name', ...)`: image name and options stay, caption translates.
  - `ref('chapter#English section title')`: the **target string stays English**. If a display
    label is given, translate only the label after `|`.
  - `{{ref:chapter#English section title|label}}`: same rule.
  - `term('...')` / `idx('...')`: these are index terms, translate them. For `term`, keep the
    `>` separator.
  - `k('Ctrl+S')`, `code(...)`, `pin`, `callout` coordinates, `pair`, `tbl` classes: unchanged.
- Code samples, file paths, command lines, parameter keys, diagnostic codes (`E_...`, `W_...`),
  file extensions, URLs, email addresses, part numbers and model names.
- Numbers, units and formulas: `10 kΩ`, `1 µF`, `3.3 V`, `f = 1/(2πRC)`, `R1.r`, etc.
- Menu names in `m('File', 'Save as')` **may be translated** to the Chinese UI words
  (`m('文件', '另存为')`), but keep product names as they are (`m('帮助', '关于 BetterSPICE')`).
- `VERSION` stays `'1.1.0'`. `DATE` becomes a Chinese date, e.g. `'2026 年 12 月 6 日'`.

## Translate

All human-readable text:

- chapter `title`, `short`, `tab`, `blurb`
- headings `<h1>`, `<h2>`, `<h3>`, `<h4>`
- paragraphs, list items, table headers and cells, captions, figure captions, `alt` text
- `note`, `tip`, `caution`, `adm`, `steps`, `bullets`, `see`, `ifsee`, `example` text
- comments are optional; leave them English if unsure

Use Simplified Chinese, natural technical prose, not word-for-word translation. Keep the
meaning, the examples and the numbers exact.

## Glossary

| English | Chinese |
|---|---|
| live view / live simulation | 实时视图 / 实时仿真 |
| schematic, canvas | 原理图、画布 |
| part | 元件 |
| net | 网络 |
| ground | 地、接地 |
| probe | 探头 |
| scope | 示波器 |
| inspector | 检查器 |
| library | 元件库 |
| dock | 停靠区 |
| analysis | 分析 |
| transient | 瞬态 |
| operating point | 工作点 |
| AC sweep / DC sweep | AC 扫描 / DC 扫描 |
| parameter step | 参数扫描 |
| tolerance | 容差 |
| Monte Carlo / worst case | 蒙特卡洛 / 最坏情况 |
| model, vendor model | 模型、厂商模型 |
| subcircuit | 子电路 |
| netlist | 网表 |
| report | 报告 |
| simulation | 仿真 |
| Part Wizard | 元件向导 |
| My parts | 我的元件 |
| Symbol editor | 符号编辑器 |
| Quick model | 快速模型 |
| Analysis view | 分析视图 |
| Measurements | 测量 |
| Diagnostics | 诊断 |
| Console | 控制台 |
| Activity | 活动 |
| Examples | 示例 |

Keep these names in English: BetterSPICE, SPICE, ngspice, PSpice, KiCad, EasyEDA, LTspice,
Altium, Multisim, MNA, MCU, PWM, ADC, DAC, FFT, Bode, EDA, USB, UART, I2C, SPI.

`Simulate`, `Live view`, `Part Wizard`, `Quick model` may stay as feature names or be written
as `Simulate（精确仿真）` / `实时视图` etc. Be consistent within a file.

## Cross-references

The build resolves `ref('chapter#English section title')` by a structural alias: the Chinese
section at the same position in the same chapter. Therefore **do not translate the target
string**. Translate only the visible label if there is one.

Example:

```js
ref('concepts#Exact and approximate')                 // keep target English
ref('concepts#Exact and approximate', '精确与近似')     // keep target, translate label
```

## Check

```sh
node --check tools/manual/content-zh/<file>.mjs
```
