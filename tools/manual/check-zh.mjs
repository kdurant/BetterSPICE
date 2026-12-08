#!/usr/bin/env node
// Check the Chinese manual sources against the English originals: same exports, same
// cross-reference targets, every content file actually translated.
//
//   node tools/manual/check-zh.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const en = join(here, 'content');
const zh = join(here, 'content-zh');
const files = readdirSync(en).filter(f => f.endsWith('.mjs')).sort();
const refs = s => [...s.matchAll(/\bref\(\s*'([^']+)'/g)].map(m => m[1]);
const exportsOf = s => [...s.matchAll(/^export\s+(?:const|function|class|let|var)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
const cjk = s => (s.match(/[\u4e00-\u9fff]/g) ?? []).length;
let bad = 0;
for (const file of files) {
  const a = readFileSync(join(en, file), 'utf8');
  const p = join(zh, file);
  let b = '';
  try { b = readFileSync(p, 'utf8'); } catch { console.log(`missing  ${file}`); bad++; continue; }
  const exA = exportsOf(a), exB = exportsOf(b);
  const lost = exA.filter(x => !exB.includes(x));
  const extra = exB.filter(x => !exA.includes(x));
  const rA = refs(a), rB = refs(b);
  const refLost = rA.filter(x => !rB.includes(x));
  const n = cjk(b);
  const flag = lost.length || extra.length || refLost.length || n < 50;
  console.log(`${flag ? 'CHECK ' : 'ok    '} ${file.padEnd(22)} cjk ${String(n).padStart(5)} exports ${exB.length}/${exA.length} refs ${rB.length}/${rA.length}`);
  if (lost.length) console.log(`   missing exports: ${lost.join(', ')}`);
  if (extra.length) console.log(`   extra exports: ${extra.join(', ')}`);
  if (refLost.length) console.log(`   missing ref targets: ${refLost.slice(0, 5).join(', ')}`);
  if (flag) bad++;
}
process.exit(bad ? 1 : 0);
