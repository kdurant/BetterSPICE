#!/usr/bin/env node
// Report the Chinese translation coverage of the Examples browser and canvas notes.
//
//   node tools/i18n-check.mjs
//
// Exit code 1 when an example has no name/description translation or a note key does not match
// the text in its .bsc file. New upstream examples are reported as missing, never as errors in
// the app itself.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const examples = JSON.parse(readFileSync(join(root, 'examples/index.json'), 'utf8'));
const dir = join(root, 'ui/src/i18n/zh/examples');
const notesDir = join(root, 'ui/src/i18n/zh/notes');

const catalog = {};
for (const name of existsSync(dir) ? readdirSync(dir) : []) {
  if (!name.endsWith('.json')) continue;
  Object.assign(catalog, JSON.parse(readFileSync(join(dir, name), 'utf8')));
}

const missing = [];
const bad = [];
for (const e of examples) {
  const t = catalog[e.file];
  if (!t?.name || !t?.description) missing.push(e.file);
}

const unknown = Object.keys(catalog).filter(k => !examples.some(e => e.file === k));

let notes = 0, badNotes = [];
for (const name of existsSync(notesDir) ? readdirSync(notesDir) : []) {
  if (!name.endsWith('.json')) continue;
  const map = JSON.parse(readFileSync(join(notesDir, name), 'utf8'));
  for (const [file, pairs] of Object.entries(map)) {
    const bsc = join(root, 'examples', file);
    let doc;
    try { doc = JSON.parse(readFileSync(bsc, 'utf8')); } catch { badNotes.push(`${file}: missing or invalid .bsc`); continue; }
    const texts = new Set((doc.graphics ?? []).filter(g => g.kind === 'text').map(g => g.text));
    for (const key of Object.keys(pairs)) {
      notes++;
      if (!texts.has(key)) badNotes.push(`${file}: note key not found (${JSON.stringify(key.slice(0, 60))}…)`);
    }
  }
}

console.log(`examples: ${examples.length}, translated: ${examples.length - missing.length}, missing: ${missing.length}`);
if (missing.length) console.log('  missing:\n' + missing.map(x => '    ' + x).join('\n'));
if (unknown.length) console.log(`  unknown paths (check the path spelling):\n` + unknown.map(x => '    ' + x).join('\n'));
console.log(`canvas notes: ${notes}, unmatched keys: ${badNotes.length}`);
if (badNotes.length) console.log(badNotes.map(x => '    ' + x).join('\n'));
process.exit(missing.length || unknown.length || badNotes.length ? 1 : 0);
