// Example circuits in Chinese.
//
// Upstream's `examples/index.json` and `.bsc` files stay English. Translations live in
// `zh/examples/<category>.json` (the Examples browser: name and description) and
// `zh/notes/<category>.json` (the notes drawn on the schematic, keyed by their English text).
// A missing entry simply shows the English text, so a new upstream example needs no code change.
//
// Add a category file with:
//   { "basics/voltage-divider.bsc": { "name": "…", "description": "…" } }
// and a notes file with:
//   { "basics/voltage-divider.bsc": { "WHAT IT DOES: …": "……" } }
import { lang, translateZh } from './index';

export interface ExampleText { name?: string; description?: string }

const modules = import.meta.glob('./zh/examples/*.json', { eager: true, import: 'default' }) as Record<string, Record<string, ExampleText>>;
const noteModules = import.meta.glob('./zh/notes/*.json') as Record<string, () => Promise<{ default: Record<string, Record<string, string>> }>>;

/** `C:\…\examples\basics\x.bsc`, `examples/basics/x.bsc` and `basics/x.bsc` all become `basics/x.bsc`. */
export function exampleKey(path: string): string {
  let p = String(path ?? '').replace(/\\/g, '/').replace(/^\.\//, '');
  const at = p.toLowerCase().lastIndexOf('examples/');
  if (at >= 0) p = p.slice(at + 'examples/'.length);
  return p.replace(/^\/+/, '');
}

const texts: Record<string, ExampleText> = {};
for (const part of Object.values(modules)) {
  for (const [path, value] of Object.entries(part)) texts[exampleKey(path)] = value;
}

/** The Chinese name and description of an example, or null when this example has no translation. */
export function exampleText(path: string): ExampleText | null {
  return texts[exampleKey(path)] ?? null;
}

/** Localize one Examples-browser row. Reads `lang`, so a computed around it follows the menu switch. */
export function localizeExampleEntry<T extends { path: string; name: string; description: string }>(entry: T): T {
  if (lang.value !== 'zh') return entry;
  const t = exampleText(entry.path);
  if (!t) return entry;
  return { ...entry, name: t.name ?? entry.name, description: t.description ?? entry.description };
}

/** The category name as shown in the UI; the canonical English name stays in the data and in the URL/state. */
export function categoryLabel(name: string): string {
  return lang.value === 'zh' ? translateZh(name) : name;
}

const noteCache = new Map<string, Record<string, Record<string, string>> | null>();

async function notesFor(path: string): Promise<Record<string, Record<string, string>> | null> {
  const key = exampleKey(path);
  const category = key.split('/')[0];
  if (!category) return null;
  if (noteCache.has(category)) return noteCache.get(category)!;
  const load = noteModules[`./zh/notes/${category}.json`];
  if (!load) { noteCache.set(category, null); return null; }
  try {
    const mod = await load();
    noteCache.set(category, mod.default ?? null);
  } catch { noteCache.set(category, null); }
  return noteCache.get(category)!;
}

interface DocLike {
  name?: string;
  description?: string;
  graphics?: { kind?: string; text?: string }[];
}

/** Translate an opened example's title, description and canvas notes in place. */
export async function localizeExampleDoc<D extends DocLike>(path: string, doc: D): Promise<D> {
  if (!doc || lang.value !== 'zh') return doc;
  const t = exampleText(path);
  if (t?.name) doc.name = t.name;
  if (t?.description) doc.description = t.description;
  const notes = await notesFor(path);
  const map = notes?.[exampleKey(path)];
  if (map && Array.isArray(doc.graphics)) {
    for (const g of doc.graphics) {
      if (g && g.kind === 'text' && typeof g.text === 'string' && map[g.text]) g.text = map[g.text];
    }
  }
  return doc;
}
