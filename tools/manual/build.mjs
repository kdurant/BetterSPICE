#!/usr/bin/env node
// BetterSPICE user manual: tools/manual/content/*.mjs -> docs/manual/manual.html -> docs/manual/BetterSPICE-User-Manual.pdf.
// Layout: tools/manual/lib.mjs. Screenshots: tools/manual/capture.mjs (crops are cut here, see CROPS).
// One Chrome render holds everything (cover, front matter, parts, index), so the PDF keeps its tags, /Lang and
// bookmarks, and the printed folio is the viewer's page number. Running heads come from CSS margin boxes on named
// pages, one per chapter. Page numbers in the contents, the mini contents, cross-references and the index come
// from a first render (named destinations). Then PyMuPDF adds metadata and page labels incrementally, and the
// build checks every internal link and that the tag tree survived.
//   node tools/manual/build.mjs
import { createRequire } from 'node:module';
import { writeFileSync, existsSync, mkdirSync, readFileSync, statSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import os from 'node:os';
import { emitGuide } from './guide.mjs';
import { root, outDir, imgDir, esc, has, CSS, MARK, resetFigures, CROPS, FONTDIR, writeSure } from './lib.mjs';

// The Chinese manual uses the same layout and build steps as the English one. `BS_MANUAL_LANG=zh`
// selects tools/manual/content-zh/ and the Chinese cover, running heads, index and PDF metadata.
const LANG = process.env.BS_MANUAL_LANG === 'zh' ? 'zh' : 'en';
const CONTENT = await import(LANG === 'zh' ? './content-zh/index.mjs' : './content/index.mjs');
const { PARTS, FRONT, VERSION, DATE, INDEX_SEE, INDEX_DEFINED } = CONTENT;
const EN_CONTENT = LANG === 'zh' ? await import('./content/index.mjs') : null;
const L = LANG === 'zh' ? {
  lang: 'zh-CN',
  title: 'BetterSPICE 用户手册',
  description: 'BetterSPICE 用户手册',
  coverTag: '实时电路仿真器',
  coverFoot: ['用户手册', `版本 ${VERSION} · ${DATE}`, 'Windows 桌面应用与浏览器'],
  tocTitle: '目录',
  tocNote: '仅列章节。每章开头有自己的小节列表，PDF 书签保留完整结构。这里的页码就是 PDF 阅读器显示的页码。',
  contents: '目录',
  indexTitle: '索引',
  indexNum: '索引',
  indexNote: '术语、任务、界面文字、诊断码、参数键、文件类型和环境变量。斜体“见”指向本手册使用的词。子条目注明章节或元件。',
  indexSymbols: '符号与数字',
  see: '见',
  reference: '参考',
  referenceTitle: '每个窗口、元件、字段、文件和命令',
  referenceBlurb: '从这里开始，按应用中的顺序描述每个窗口或每类元件。用这里查阅。要学习应用，回到第一部分；要完成任务，使用第二部分；出问题时，使用第三部分。',
  partLabel: '第',
  partWord: '部分',
  backTitle: '事实来源',
  backText: '本手册是生成结果，不是原始文件。若手册与文件不一致，以文件为准，本手册已过时。',
  backRows: [
    ['<code>docs/USER_GUIDE.md</code>', '本手册扩展的简短指南'],
    ['<code>docs/HOTKEYS.md</code>', '每个快捷键，由应用生成。速查卡和快捷键章节都来自它。'],
    ['<code>docs/AGENT_API.md</code>', 'AI 代理可以调用的每个工具'],
    ['<code>docs/DEVICES.md</code>', '每个器件、参数和方程'],
    ['<code>docs/MODELS.md</code>', '模型目录如何构建和检查'],
    ['<code>docs/VERIFICATION.md</code>', '精度如何测量，以及结果'],
    ['<code>tools/manual/capture.mjs</code>', '从运行中的应用截取本手册的每张图片'],
    ['<code>tools/manual/build.mjs</code>', '从 <code>tools/manual/content</code> 生成这份 PDF'],
  ],
  backNote: '本手册中的每张图片都由脚本从应用中截取，不是手工绘制。修改后请运行 node tools/manual/capture.mjs 和 node tools/manual/build.mjs 重建手册。',
  backFoot: `BetterSPICE · 用户手册 · 版本 ${VERSION} · ${DATE}`,
  kinds: { tutorial: '教程', howto: '操作指南', explanation: '说明', reference: '参考', lookup: '速查' },
} : {
  lang: 'en',
  title: 'BetterSPICE User Manual',
  description: `User manual for BetterSPICE ${VERSION}`,
  coverTag: 'Live circuit simulator',
  coverFoot: ['User manual', `Version ${VERSION} &nbsp;&middot;&nbsp; ${DATE}`, 'Windows desktop app and browser'],
  tocTitle: 'Contents',
  tocNote: 'Chapters only. Every chapter opens with its own list of sections, and the PDF bookmarks hold the full tree. Page numbers here are the page numbers your PDF viewer shows.',
  contents: 'Contents',
  indexTitle: 'Index',
  indexNum: 'A–Z',
  indexNote: 'Terms, tasks, on-screen words, diagnostic codes, parameter keys, file types and environment variables. <i>see</i> sends you to the word this manual uses. Sub-entries name the chapter or the part.',
  indexSymbols: 'Symbols and numbers',
  see: 'see',
  reference: 'Reference',
  referenceTitle: 'Every window, part, field, file and command',
  referenceBlurb: 'Everything from here on describes the app as it is, one window or one kind of part at a time. Look things up here. To learn the app, go back to Part I. To get a job done, use Part II. When something is wrong, use Part III.',
  partLabel: 'Part',
  partWord: '',
  backTitle: 'The source of truth',
  backText: 'This manual is a rendering, not an original. Where it and the files disagree, the files win and this manual is out of date.',
  backRows: [
    ['<code>docs/USER_GUIDE.md</code>', 'The short guide this manual expands'],
    ['<code>docs/HOTKEYS.md</code>', 'Every shortcut, generated from the app. The quick reference card and the shortcut chapter are built from it.'],
    ['<code>docs/AGENT_API.md</code>', 'Every tool an AI agent can call'],
    ['<code>docs/DEVICES.md</code>', 'Every device, its parameters and its equations'],
    ['<code>docs/MODELS.md</code>', 'How the model catalogue is built and checked'],
    ['<code>docs/VERIFICATION.md</code>', 'How accuracy is measured, and the results'],
    ['<code>tools/manual/capture.mjs</code>', 'Takes every picture in this manual from the running app'],
    ['<code>tools/manual/build.mjs</code>', 'Builds this PDF from <code>tools/manual/content</code>'],
  ],
  backNote: 'Every picture was taken from the app by script, not mocked up. Rebuild the manual after a change with node tools/manual/capture.mjs and node tools/manual/build.mjs.',
  backFoot: `BetterSPICE &nbsp;&middot;&nbsp; User manual &nbsp;&middot;&nbsp; Version ${VERSION} &nbsp;&middot;&nbsp; ${DATE}`,
  kinds: { tutorial: 'Tutorial', howto: 'How-to', explanation: 'Explanation', reference: 'Reference', lookup: 'Look-up' },
};


const require = createRequire(path.join(root, 'ui', 'package.json'));
const puppeteer = require('puppeteer-core');
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const tmp = os.tmpdir();
// the cover's wordmark: the GitHub banner's lockup in Barlow outlines (docs/readme/brand/make_brand.py)
const WORDMARK_SVG = readFileSync(path.join(root, 'docs', 'readme', 'brand', 'betterspice-wordmark-on-dark.svg'), 'utf8').replace('<svg ', '<svg style="width:170mm;height:auto;display:block" ');

const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const cssStr = s => '"' + strip(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
// headings that mean nothing on their own in an index: listed under their chapter instead
const GENERIC = new Set(['about', 'layout', 'tools', 'properties', 'audit', 'examples', 'conventions', 'commands', 'every tool', 'every command', 'every shortcut', 'mouse', 'in plots', 'output formats', 'the bars', 'the tools', 'saving', 'pin list', 'the checks', 'the layout', 'buses', 'graphics', 'selecting', 'editing', 'the scope', 'cursors', 'console', 'activity', 'tabs', 'views', 'searching', 'source filters', 'model rows', 'sliders', 'measurements', 'for debugging', 'browser storage', 'step 1: part type', 'what you did', 'where next', 'before you start', 'the numbers']);

/** Chapter key -> the <h3> titles in order. Used to map an English cross-reference target to
 *  the Chinese section at the same position, so translators can leave ref() targets English. */
function collectHeads(parts, front) {
  const out = new Map();
  const add = (key, body) => {
    const html = typeof body === 'function' ? body() : String(body ?? '');
    out.set(key, [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map(m => strip(m[1])));
  };
  for (const f of front ?? []) add(f.key, f.body);
  for (const part of parts) for (const ch of part.chapters) add(ch.key, ch.body);
  return out;
}

const REF_ALIAS = (() => {
  if (!EN_CONTENT) return null;
  const en = collectHeads(EN_CONTENT.PARTS, EN_CONTENT.FRONT);
  const zh = collectHeads(PARTS, FRONT);
  const map = new Map();
  for (const [key, heads] of en) {
    const zhHeads = zh.get(key) ?? [];
    heads.forEach((h, i) => { if (zhHeads[i]) map.set(`${key}#${h.toLowerCase()}`, zhHeads[i]); });
  }
  return map;
})();


// ------------------------------------------------------------------ assemble
function assemble(pages, guide = false) {
  // guide: the in-app guide (ui/src/guide) is built from the same sources: no page numbers, no print-sized images
  const PG = id => guide ? '' : pages ? (pages[id] ?? '') : '000';
  const pg = id => guide ? '' : `<span class="pg">${PG(id)}</span>`;
  const units = [];
  const chapters = [];
  let n = 0;
  for (const part of PARTS) for (const ch of part.chapters) { n++; chapters.push({ ...ch, part, num: String(n).padStart(2, '0') }); }
  const byKey = Object.fromEntries([...chapters.map(c => [c.key, c]), ...FRONT.map(f => [f.key, { ...f, front: true, num: '', subs: [] }])]);
  const index = [];
  const ids = new Set(['toc', 'index', 'cover']);
  let termN = 0, keyN = 0, fxN = 0;
  const FU = [];
  // front matter and chapters: numbered, linkable subsections; index marks
  const process = (c, body) => {
    c.subs = [];
    body = body.replace(/<h3>([\s\S]*?)<\/h3>/g, (_, t) => {
      const id = `s${c.num || c.key}-${c.subs.length + 1}`;
      const label = c.num ? `${c.num}.${c.subs.length + 1}` : '';
      c.subs.push({ id, title: t, n: label });
      ids.add(id);
      const h = strip(t).replace(/\s*\(\d+\)$/, '');
      if (c.indexHeadings !== false && !c.front) {
        if (c.indexHeadings === 'sub' || GENERIC.has(h.toLowerCase())) index.push({ main: c.short ?? c.title, sub: h, id });
        else index.push({ main: h, id, ctx: c.short ?? c.title });
      }
      return `<h3 id="${id}">${label ? `<span class="hn">${label}</span>` : ''}${t}</h3>`;
    });
    body = body.replace(/\{\{term:([^|}]+)\|([^}]*)\}\}/g, (_, t, shown) => {
      const id = `t${++termN}`; ids.add(id);
      const [main, sub] = t.split('>');
      index.push({ main: main.trim(), sub: sub?.trim(), id });
      return `<span id="${id}">${shown}</span>`;
    });
    // parameter keys, under the device (the h3 they sit in)
    let cur = c.title;
    body = body.replace(/<h3 id="[^"]+">(?:<span class="hn">[^<]*<\/span>)?([\s\S]*?)<\/h3>|<code class="pk">([^<]+)<\/code>/g, (all, h, key) => {
      if (h !== undefined) { cur = strip(h); return all; }
      const id = `k${++keyN}`; ids.add(id);
      for (const kk of key.split(/,\s*/)) if (/^[\w.]+$/.test(kk)) index.push({ main: `<code>${kk}</code>`, sort: kk, sub: cur, id, kind: 'key' });
      return `<code class="pk" id="${id}">${key}</code>`;
    });
    // file types and environment variables: the first mention in each chapter
    const seen = new Set();
    body = body.replace(/<code>(\.(?:bsc|bspart|bssym|cir|lib|sub|subckt|kicad_sch|kicad_pro|epro|epro2|eprj|asc|verify\.json)|BSPICE_[A-Z_]+|BETTERSPICE_CATALOG|SPICE_LIB_DIR)<\/code>/g, (all, t) => {
      if (seen.has(t) || c.front) return all;
      seen.add(t);
      const id = `x${++fxN}`; ids.add(id);
      index.push({ main: `<code>${t}</code>`, sort: t.replace(/^\./, ''), sub: t.startsWith('.') ? 'file type' : 'environment variable', id, kind: 'auto', ctx: c.short ?? c.title });
      return `<code id="${id}">${t}</code>`;
    });
    // diagnostic codes: the first of each in a code table is its anchor
    body = body.replace(/<code class="dcode">([EW]_[A-Z_]+)([^<]*)<\/code>/g, (all, code, rest) => {
      const id = `code-${code}`;
      if (ids.has(id)) return `<code class="dcode">${code}${rest}</code>`;
      ids.add(id); index.push({ main: `<code>${code}</code>`, sort: code, id });
      return `<code class="dcode" id="${id}">${code}${rest}</code>`;
    });
    return body;
  };
  for (const f of FRONT) { const c = byKey[f.key]; resetFigures(''); c.html = process(c, f.body()); FU.push(c); }
  // first use of each glossary term in each Reference part is an index entry
  const TERMS = INDEX_DEFINED.map(g => g.term).filter(t => t.length > 3 && !/[<>()]/.test(t)).sort((a, b) => b.length - a.length);
  let fuPart = null, fuSeen = new Set(), fuN = 0;
  const firstUse = (c, html) => {
    if (!c.part.reference) return html;
    if (c.part !== fuPart) { fuPart = c.part; fuSeen = new Set(); }
    let skip = 0;
    return html.split(/(<[^>]+>|\{\{[^}]*\}\})/).map(chunk => {
      if (chunk.startsWith('{{')) return chunk;
      if (chunk.startsWith('<')) { const m = chunk.match(/^<(\/?)(code|a|h[1-6]|pre|th|caption|figcaption|kbd|nav|b|i)\b/); if (m && !/\/>$/.test(chunk)) skip += m[1] ? -1 : 1; return chunk; }
      if (skip > 0) return chunk;
      for (const t of TERMS) {
        if (fuSeen.has(t)) continue;
        const mm = chunk.match(new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'));
        if (!mm) continue;
        fuSeen.add(t);
        const id = `fu${++fuN}`; ids.add(id); index.push({ main: t, id });
        return chunk.slice(0, mm.index) + `<span id="${id}">${mm[0]}</span>` + chunk.slice(mm.index + mm[0].length);
      }
      return chunk;
    }).join('');
  };
  for (const c of chapters) { resetFigures(c.num); c.html = firstUse(c, process(c, typeof c.body === 'function' ? c.body() : c.body)); byKey[c.key] = c; }
  for (const c of chapters) ids.add('s' + c.num);
  for (const p of PARTS) ids.add(p.id);
  // synonyms and see-entries
  for (const s of INDEX_SEE) index.push({ main: s.from, see: s.to, ref: s.ref });
  for (const g of INDEX_DEFINED) index.push({ main: g.term, defRef: g.ref });

  const resolveRefs = s => s.replace(/\{\{ref:([^|}]+)(?:\|([^}]*))?\}\}/g, (_, key, label) => {
    const [ck, sub] = key.split('#');
    const c = byKey[ck];
    if (!c) throw new Error(`unknown cross-reference ${key}`);
    let id = c.front ? c.key : `s${c.num}`, text = label || c.title;
    if (sub) {
      let s = c.subs.find(x => strip(x.title).toLowerCase() === sub.toLowerCase());
      // A translated section keeps its English cross-reference target: map it by position.
      if (!s && REF_ALIAS) {
        const zhTitle = REF_ALIAS.get(`${ck}#${strip(sub).toLowerCase()}`);
        if (zhTitle) s = c.subs.find(x => strip(x.title) === strip(zhTitle));
      }
      if (!s) throw new Error(`unknown subsection ${key}`);
      id = s.id; text = label || strip(s.title);
    }
    if (label === '@page') return guide ? `<a class="xref" href="#${id}">${text}</a>` : `<a class="pgref" href="#${id}">${PG(id)}</a>`;
    return `<a class="xref" href="#${id}">${text}</a>${guide ? '' : `<span class="xp">, p.&nbsp;${PG(id)}</span>`}`;
  });
  const refId = key => {
    const [ck, sub] = key.split('#');
    const c = byKey[ck];
    if (!c) throw new Error(`unknown index target ${key}`);
    if (!sub) return c.front ? c.key : 's' + c.num;
    let s = c.subs.find(x => strip(x.title).toLowerCase() === sub.toLowerCase());
    if (!s && REF_ALIAS) {
      const zhTitle = REF_ALIAS.get(`${ck}#${strip(sub).toLowerCase()}`);
      if (zhTitle) s = c.subs.find(x => strip(x.title) === strip(zhTitle));
    }
    return s?.id;
  };

  // named pages: one per chapter, so the running head can name the part and chapter
  let pageCss = '';
  const head = (name, text, part) => { pageCss += `@page ${name} { @top-right { content:${cssStr(text)}; font:600 7.4pt/1 Barlow, "Noto Sans CJK SC", sans-serif; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); vertical-align:bottom; padding-bottom:2.2mm; border-bottom:.5pt solid var(--rule); } }\n`; };

  const sections = [];
  // cover
  sections.push(`<div class="cover" id="cover">
  <div class="covmark">${WORDMARK_SVG}</div>
  <div class="covtext"><div class="covtag">${L.coverTag}</div>
    ${has('live-run') ? `<div class="covshot"><img src="img/live-run.jpg" alt="An active high-pass filter running in BetterSPICE, with coloured wires and the scope"></div>` : ''}</div>
  <div class="covfoot">${L.coverFoot.map(x => `<div>${x}</div>`).join('')}</div>
</div>`);
  // front matter: Start here, Quick start, then the contents
  for (const f of FRONT) {
    const c = byKey[f.key];
    head(`fr-${f.key}`, f.title);
    sections.push(`<section class="brk front" id="${f.key}" style="page:fr-${f.key}">${c.html}</section>`);
    units.push({ key: f.key, front: true, title: f.title, subs: c.subs, html: `<section class="front" id="${f.key}">${c.html}</section>` });
  }
  head('fr-toc', L.tocTitle);
  let refShown = false;
  const tocRows = PARTS.map(part => {
    const pc = chapters.filter(c => c.part === part);
    const div = part.reference && !refShown ? (refShown = true, `<div class="tpart ref"><a href="#refdiv" style="display:contents"><span class="tn"></span><span>${L.reference}</span>${pg('refdiv')}</a></div>`) : '';
    return div + `<div class="tpart"><span class="tn">${part.roman}</span><a href="#${part.id}">${part.title}</a>${pg(part.id)}</div>`
      + pc.map(c => `<a class="t2" href="#s${c.num}"><span class="tn">${c.num}</span><span>${c.title}${c.kind ? `<span class="kind">${L.kinds[c.kind] ?? ''}</span>` : ''}</span>${pg('s' + c.num)}</a>`).join('');
  }).join('');
  sections.push(`<section class="brk front" id="toc" style="page:fr-toc"><h1 class="h2">${L.contents}</h1>
<p class="small dim" style="margin:3mm 0 2mm">${L.tocNote}</p>
<div class="toc">${tocRows}<div class="tpart"><span class="tn"></span><a href="#index">${L.indexTitle}</a>${pg('index')}</div></div></section>`);
  ids.add('refdiv');
  for (const part of PARTS) {
    const pc = chapters.filter(c => c.part === part);
    if (part.reference && !sections.some(s => s.includes('id="refdiv"'))) {
      const rparts = PARTS.filter(p => p.reference);
      sections.push(`<div class="partpage refdiv" id="refdiv"><div class="pnum">${L.reference}</div><h1 class="part">${L.referenceTitle}</h1><div class="rule"></div>
<p>${L.referenceBlurb}</p>
<div class="plist">${rparts.map(p => `<a href="#${p.id}"><span class="tn">${p.roman}</span><span>${p.title}</span>${pg(p.id)}</a>`).join('')}</div></div>`);
    }
    const partHtml = `<div class="partpage" id="${part.id}"><div class="pnum"><span>${L.partLabel}</span>${part.roman}</div><h1 class="part">${part.title}</h1><div class="rule"></div><p>${part.blurb}</p>`
      + `<div class="plist${pc.length > 14 ? ' two' : ''}"${pc.length > 14 ? ` style="grid-template-rows:repeat(${Math.ceil(pc.length / 2)},auto)"` : ''}>${pc.map(c => `<a href="#s${c.num}"><span class="tn">${c.num}</span><span>${c.title}</span>${pg('s' + c.num)}</a>`).join('')}</div></div>`;
    sections.push(partHtml);
    units.push({ key: part.id, partPage: true, title: part.title, roman: part.roman, html: partHtml });
    for (const c of pc) {
      head(`ch${c.num}`, `${part.roman}  ${part.title}  ›  ${c.num}  ${c.short ?? c.title}`, part);
      const mini = c.subs.length > 1 && c.minitoc !== false ? `<nav class="minitoc">${c.subs.map(s => `<a href="#${s.id}"><span class="hn">${s.n}</span><span>${s.title}</span>${pg(s.id)}</a>`).join('')}</nav>` : '';
      const chHtml = `<section class="brk${c.kind === 'tutorial' ? ' tut' : ''}" id="s${c.num}" style="page:ch${c.num}"><header class="opener"><div class="eyebrow"><span><b>${L.partLabel} ${part.roman}</b> &nbsp;${part.title}</span>${c.kind ? `<span class="kind">${L.kinds[c.kind]}</span>` : ''}<a class="back" href="#toc">${L.contents}</a><a href="#index">${L.indexTitle}</a></div><div class="num">${c.num}</div><h2>${c.title}</h2>${mini}</header>${c.html}</section>`;
      sections.push(chHtml);
      units.push({ key: c.key, num: c.num, title: c.title, short: c.short ?? c.title, part: part.id, kind: c.kind ?? (part.reference ? 'reference' : ''), subs: c.subs, html: chHtml });
    }
  }

  // the index: grouped by term, sub-entries, every page number a link
  const norm = s => strip(s).replace(/^[.(\-_]+/, '').toLowerCase();
  const groups = new Map();
  for (const e of index) {
    const key = norm(e.sort ?? e.main);
    if (!key) continue;
    if (!groups.has(key)) groups.set(key, { main: e.main, key, locs: [], subs: new Map(), see: [] });
    const g = groups.get(key);
    if (e.see) { g.see.push(e); continue; }
    if (e.defRef) { const id = refId(e.defRef); if (id) g.locs.push({ id }); continue; }
    if (e.sub) { if (!g.subs.has(e.sub)) g.subs.set(e.sub, []); g.subs.get(e.sub).push(e.id); }
    else g.locs.push(e);
  }
  // the same heading in several chapters: one sub-entry per chapter
  for (const g of groups.values()) if (g.locs.length > 1 && new Set(g.locs.map(l => l.ctx)).size > 1 && g.locs.every(l => l.ctx)) {
    for (const l of g.locs) { if (!g.subs.has(l.ctx)) g.subs.set(l.ctx, []); g.subs.get(l.ctx).push(l.id); }
    g.locs = [];
  }
  const locs = list => { const seenP = new Set(); return list.filter(id => { const p = pages ? PG(id) : id; if (seenP.has(p)) return false; seenP.add(p); return true; }).map(id => `<a href="#${id}">${PG(id)}</a>`).join(', '); };
  const sorted = [...groups.values()].sort((a, b) => LANG === 'zh'
    ? a.key.localeCompare(b.key, 'zh-CN', { sensitivity: 'base' })
    : a.key.localeCompare(b.key, 'en', { sensitivity: 'base', numeric: true }));
  let letter = '';
  const idxHtml = sorted.map(g => {
    const L0 = g.key[0]?.toUpperCase() ?? ''; const initial = /[A-Z]/.test(L0) ? L0 : '#';
    const headL = LANG !== 'zh' && initial !== letter ? `<div class="il">${(letter = initial) === '#' ? L.indexSymbols : initial}</div>` : '';
    const main = g.main.includes('<') ? g.main : esc(g.main);
    const see = g.see.map(s => `<span class="seex">${L.see}</span> ${esc(s.see)}${s.ref ? ` <a href="#${refId(s.ref)}">${PG(refId(s.ref))}</a>` : ''}`).join('. ');
    const own = locs(g.locs.map(l => l.id));
    const subs = [...g.subs.entries()].sort((a, b) => LANG === 'zh'
      ? strip(a[0]).localeCompare(strip(b[0]), 'zh-CN', { sensitivity: 'base' })
      : strip(a[0]).localeCompare(strip(b[0]), 'en', { sensitivity: 'base' }));
    if (!own && !see && subs.length === 1) return `${headL}<div class="e">${main}, ${esc(subs[0][0])} <span class="pgs">${locs(subs[0][1])}</span></div>`;
    return `${headL}<div class="e">${main}${own ? ` <span class="pgs">${own}</span>` : ''}${see ? (own ? '. ' : ' ') + see : ''}</div>`
      + subs.map(([s, l]) => `<div class="e sub">${esc(s)} <span class="pgs">${locs(l)}</span></div>`).join('');
  }).join('');
  head('ix', L.indexTitle);
  const idxSec = `<section class="brk" id="index" style="page:ix"><header class="opener"><div class="eyebrow"><span><b>${L.indexTitle}</b></span><a class="back" href="#toc">${L.contents}</a></div><div class="num">${L.indexNum}</div><h2>${L.indexTitle}</h2></header>
<p class="small dim">${L.indexNote}</p><div class="idx">${idxHtml}</div></section>`;
  head('bk', L.backTitle);
  const BACK = `<section class="back" id="back" style="page:bk"><h3>${L.backTitle}</h3>
  <p>${L.backText}</p>
  <table class="src">
    ${L.backRows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}
  </table>
  <p class="small dim">${L.backNote}</p>
  <div class="backfoot">${L.backFoot}</div></section>`;

  const finish = src => {
    let body = resolveRefs(src);
    // every diagnostic code in the text links to its entry
    body = body.replace(/(<a\b[^>]*>[\s\S]*?<\/a>)|<code>([EW]_[A-Z][A-Z_]*)<\/code>/g, (all, a, code) => {
      if (a) return all;
      return ids.has(`code-${code}`) ? `<a class="code" href="#code-${code}"><code>${code}</code></a>` : all;
    });
    // every table gets an accessible name: a caption (hidden on paper) from the heading above it
    {
      let lastHead = '';
      body = body.replace(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>|<table class="([^"]*)">(?!<caption)/g, (all, h, cls) => {
        if (h !== undefined) { lastHead = strip(h).replace(/^\d+\.\d+\s*/, ''); return all; }
        return `<table class="${cls}"><caption class="sr">${esc(lastHead || (LANG === 'zh' ? '表格' : 'Table'))}</caption>`;
      });
    }
    if (guide) return body;
    // print-sized images: every picture is resampled to about 220 pixels per inch at the width it is printed
    return body.replace(/<figure class="([^"]*)"(?: style="max-width:(\d+)mm")?>([\s\S]*?)<\/figure>|<figure(?: style="max-width:(\d+)mm")?>([\s\S]*?)<\/figure>|(<div class="covshot">)([\s\S]*?<\/div>)/g, (all, cls, mw, inner, mw2, inner2, cov, covInner) => {
      const html = inner ?? inner2 ?? covInner;
      const c = cls ?? '';
      let mm = Number(mw ?? mw2) || (cov ? 170 : /half/.test(c) ? 84 : /narrow/.test(c) ? 108 : /menu/.test(c) ? 80 : 174);
      if (/half/.test(c) && mw) mm = Math.min(Number(mw), 84);
      const px = Math.round(mm / 25.4 * 220);
      const out = html.replace(/src="img\/([^"]+?)\.jpg"/g, (m0, f) => `src="img/print/${printImage(f, px)}"`);
      return all.replace(html, out);
    });
  };
  const body = guide ? '' : finish(sections.join('\n') + idxSec + BACK);
  if (guide) return { units: units.map(u => ({ ...u, html: finish(u.html) })), chapters, ids: [...ids] };
  const css = CSS.replace('${VERSION}', VERSION).replace('${DATE}', DATE) + pageCss;
  const html = `<!doctype html><html lang="${L.lang}"><head><meta charset="utf-8"><title>${L.title}</title><meta name="description" content="${L.description}"><style>${css}</style></head><body>${body}</body></html>`;
  const kinds = chapters.map(c => ({ num: c.num, title: c.title, kind: c.kind ?? (c.part.reference ? 'reference' : '?'), part: c.part.roman }));
  return { html, ids: [...ids], chapters, kinds, indexGroups: groups.size };
}

// ------------------------------------------------------------------ voice rules: no em dash, no exclamation mark, no semicolon in prose
function voice(html) {
  const prose = html.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<i>"[\s\S]*?"<\/i>/g, '').replace(/<pre[\s\S]*?<\/pre>/g, '').replace(/<code[^>]*>[\s\S]*?<\/code>/g, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, '');
  const bad = [['em dash', /\u2014/g], ['exclamation mark', /![^=]/g], ['semicolon', /;/g], ['click on', /click on\b/gi], ['e.g.', /\be\.g\./g], ['i.e.', /\bi\.e\./g], ['accurate engine', /accurate engine/gi]]
    .map(([nm, re]) => [nm, prose.match(re)?.length ?? 0, (prose.match(new RegExp('.{0,40}' + re.source + '.{0,20}', re.flags.replace('g', ''))) ?? [''])[0]]).filter(x => x[1]);
  for (const [nm, c, ctx] of bad) console.warn(`VOICE: ${c} x ${nm}, e.g. "${ctx.trim()}"`);
}

// ------------------------------------------------------------------ print-sized images
const PRINT = new Map();
function printImage(f, px) {
  const name = `${f.replace(/\//g, '_')}__${px}.jpg`;
  PRINT.set(name, { src: path.join(imgDir, f + '.jpg'), px });
  return name;
}
function makePrintImages() {
  const dir = path.join(imgDir, 'print');
  mkdirSync(dir, { recursive: true });
  // made again when the picture was retaken since (the name only carries the size)
  const todo = [...PRINT.entries()].filter(([n, j]) => { const p = path.join(dir, n); return !existsSync(p) || statSync(j.src).mtimeMs > statSync(p).mtimeMs; });
  if (!todo.length) return;
  execFileSync('python', ['-c', `
import json, sys
from PIL import Image
for j in json.loads(sys.stdin.read()):
    im = Image.open(j['src']).convert('RGB')
    if im.width > j['px']:
        im = im.resize((j['px'], round(im.height * j['px'] / im.width)), Image.LANCZOS)
    im.save(j['out'], quality=76, optimize=True, progressive=True, subsampling=0)
`], { input: JSON.stringify(todo.map(([n, j]) => ({ out: path.join(dir, n), src: j.src, px: j.px }))), encoding: 'utf8', cwd: root });
  console.log(`resampled ${todo.length} images for print`);
}

// ------------------------------------------------------------------ crops
function makeCrops() {
  // a crop is cut again when its picture was retaken after it (0.8.2: the About and Share crops kept the 0.8.0 pictures)
  const stale = (f, c) => !existsSync(path.join(imgDir, f)) || statSync(path.join(imgDir, c.src)).mtimeMs > statSync(path.join(imgDir, f)).mtimeMs;
  const todo = [...CROPS.entries()].filter(([f, c]) => stale(f, c));
  if (!todo.length) return;
  mkdirSync(path.join(imgDir, 'crop'), { recursive: true });
  const job = JSON.stringify(todo.map(([f, c]) => ({ out: path.join(imgDir, f), src: path.join(imgDir, c.src), box: c.box, frame: c.frame })));
  execFileSync('python', ['-c', `
import json, sys
from PIL import Image
for j in json.loads(sys.stdin.read()):
    im = Image.open(j['src']); s = im.width / j['frame'][0]
    x, y, w, h = j['box']
    im.crop((round(x*s), round(y*s), round((x+w)*s), round((y+h)*s))).convert('RGB').save(j['out'], quality=86, optimize=True)
`], { input: job, encoding: 'utf8' });
  console.log(`cut ${todo.length} crops`);
}

// ------------------------------------------------------------------ render
const py = (script, ...args) => execFileSync('python', ['-c', script, ...args], { encoding: 'utf8', cwd: root });
const PAGES_PY = `
import pypdf, sys, json, warnings
warnings.filterwarnings("ignore")
r = pypdf.PdfReader(sys.argv[1])
out = {}
for name, d in r.named_destinations.items():
    try: out[name.lstrip('/')] = r.get_destination_page_number(d) + 1
    except Exception: pass
print(json.dumps({"pages": len(r.pages), "dests": out}))
`;

async function render(browser, html, file) {
  const htmlPath = path.join(outDir, LANG === 'zh' ? 'manual-zh.html' : 'manual.html');
  writeSure(htmlPath, html);
  const page = await browser.newPage();
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load', timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: file, printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false, outline: true, tagged: true, timeout: 600000 });
  await page.close();
  return JSON.parse(py(PAGES_PY, file));
}

// the owner's voice rules (V5): no manual and no guide is built from sources with a lint hit (tools/voice/check.mjs lists
// them, and what is allowed and why). BS_GUIDE_CHECK only compares, so it does not need this.
if (!process.env.BS_GUIDE_CHECK && LANG !== 'zh') {
  const { manualHits } = await import('../voice/check.mjs');
  const hits = manualHits();
  if (hits.length) {
    console.error(`manual: ${hits.length} voice lint hit(s) in tools/manual/content, fix them first (node tools/voice/check.mjs manual):\n  ` + hits.join('\n  '));
    process.exit(1);
  }
  console.log('manual: voice lint clean');
}
// the in-app guide (ui/public/guide) comes from the same sources; BS_GUIDE_ONLY=1 writes only that (no Chrome, no PDF)
function writeGuide() { const g = assemble(null, true); makeCrops(); return emitGuide(g, { PARTS, VERSION, DATE }); }
if (process.env.BS_GUIDE_ONLY) { if (LANG === 'zh') { console.error('the Chinese build has no in-app guide'); process.exit(1); } writeGuide(); process.exit(0); }
if (process.env.BS_GUIDE_CHECK) { const r = emitGuide(assemble(null, true), { PARTS, VERSION, DATE }, { check: true }); console.log(r.fresh ? `guide: up to date (${r.units} units)` : 'guide: ui/public/guide/guide.json is OUT OF DATE: run BS_GUIDE_ONLY=1 node tools/manual/build.mjs'); process.exit(r.fresh ? 0 : 1); }

const pass1 = path.join(tmp, 'bs_manual1.pdf'), pass2 = path.join(tmp, 'bs_manual2.pdf');
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 900000 });
let info, b;
try {
  const a = assemble(null);
  makeCrops();
  makePrintImages();
  if (LANG !== 'zh') voice(a.html);
  const r1 = await render(browser, a.html, pass1);
  const missing = a.ids.filter(id => !(id in r1.dests));
  if (missing.length) console.warn(`no destination for ${missing.length} ids, e.g. ${missing.slice(0, 8).join(', ')}`);
  b = assemble(r1.dests);
  info = await render(browser, b.html, pass2);
  if (info.pages !== r1.pages) console.warn(`page count moved between passes: ${r1.pages} -> ${info.pages}`);
  // a third pass if numbers moved the layout
  const moved = Object.keys(info.dests).filter(k => info.dests[k] !== r1.dests[k]);
  if (moved.length) { console.log(`${moved.length} destinations moved, third pass`); b = assemble(info.dests); info = await render(browser, b.html, pass2); }
  console.log(`${b.chapters.length} chapters, ${b.chapters.reduce((s, c) => s + c.subs.length, 0)} sections, ${b.indexGroups} index entries`);
} finally { await browser.close(); }

if (LANG !== 'zh') writeGuide();

// page balance by kind of chapter
{
  const starts = b.chapters.map(c => info.dests['s' + c.num]);
  const end = info.dests.index ?? info.pages;
  const tally = {};
  b.kinds.forEach((k, i) => { const p = (starts[i + 1] ?? end) - starts[i]; const kk = k.kind; tally[kk] = (tally[kk] ?? 0) + p; });
  console.log('pages by kind:', JSON.stringify(tally));
  // edge tabs: each part's chapter pages (not its dark opener), stamped after the render
  const tabs = PARTS.map((part, k) => { const cs = b.chapters.filter(c => c.part === part); const i0 = b.chapters.indexOf(cs[0]), i1 = b.chapters.indexOf(cs[cs.length - 1]);
    // the tab stops before the next dark page (the next part's opener or the Reference divider), not at the next chapter
    const next = [starts[i1 + 1], info.dests[PARTS[k + 1]?.id], info.dests.refdiv].filter(p => p != null && p > starts[i0]);
    return { k, n: PARTS.length, label: `${part.roman}  ${LANG === 'zh' ? (part.tab ?? part.title) : (part.tab ?? part.title).toUpperCase()}`, from: starts[i0], to: (next.length ? Math.min(...next) : end) - 1 }; });
  writeFileSync(path.join(tmp, 'bs_manual_tabs.json'), JSON.stringify(tabs));
  writeFileSync(path.join(tmp, 'bs_manual_kinds.json'), JSON.stringify({ chapters: b.kinds.map((k, i) => ({ ...k, start: starts[i], pages: (starts[i + 1] ?? end) - starts[i] })), tally, pages: info.pages, index: info.dests.index }, null, 1));
}

// metadata, page labels and object streams (a full save that keeps the tag tree); check links and accessibility structure
// BS_MANUAL_PDF writes elsewhere (the usual file may be open, and locked, in a PDF viewer)
const out = process.env.BS_MANUAL_PDF || path.join(outDir, LANG === 'zh' ? 'BetterSPICE-User-Manual-zh.pdf' : 'BetterSPICE-User-Manual.pdf');
if (process.env.BS_MANUAL_SKIP_PY) {
  copyFileSync(pass2, out);
  console.log('wrote', path.relative(root, out), '(metadata step skipped: BS_MANUAL_SKIP_PY)');
} else {
console.log(py(`
import sys, shutil, pymupdf, pypdf, warnings
warnings.filterwarnings("ignore")
d = pymupdf.open(sys.argv[1])
m = d.metadata
m.update({"title": ${JSON.stringify(L.title)}, "author": "BetterSPICE", "subject": ${JSON.stringify(LANG === 'zh' ? `BetterSPICE 用户手册，版本 ${VERSION}` : `User manual, version ${VERSION}`)}, "keywords": ${JSON.stringify(LANG === 'zh' ? 'BetterSPICE, 电路仿真, SPICE, 用户手册' : 'BetterSPICE, circuit simulator, SPICE, user manual')}})
d.set_metadata(m)
if ${LANG === 'zh' ? 'True' : 'False'}:
    d.xref_set_key(d.pdf_catalog(), "Lang", "(zh-CN)")
d.set_page_labels([{"startpage": 0, "prefix": "", "style": "D", "firstpagenum": 1}])
d.set_pagemode("UseOutlines")
# edge tabs (thumb index): an orange tab on the outer edge of every chapter page, one position per part
import json, os
font = "${FONTDIR}/Barlow-Bold.ttf"
tabs = json.load(open(sys.argv[3]))
MM = 72 / 25.4
for t in tabs:
    if not t["from"]: continue
    top = (22 + t["k"] * 31) * MM; h = 28 * MM; w = 6.5 * MM
    for pno in range(t["from"] - 1, t["to"]):
        if pno >= d.page_count: break
        pg = d[pno]; W = pg.rect.width
        r = pymupdf.Rect(W - w, top, W, top + h)
        pg.draw_rect(r, color=None, fill=(1, 0.42, 0), overlay=True)
        if ${LANG === 'zh' ? 'True' : 'False'}:
            tw = pymupdf.get_text_length(t["label"], fontname="china-s", fontsize=6.2)
            pg.insert_text(pymupdf.Point(W - w / 2 - 2.1, top + h / 2 - tw / 2), t["label"], fontname="china-s", fontsize=6.2, rotate=270, color=(0.05, 0.05, 0.05))
        elif os.path.exists(font):
            pg.insert_font(fontname="barlowb", fontfile=font)
            tw = pymupdf.get_text_length(t["label"], fontname="helv", fontsize=6.2)
            pg.insert_text(pymupdf.Point(W - w / 2 - 2.1, top + h / 2 - tw / 2), t["label"], fontname="barlowb", fontsize=6.2, rotate=270, color=(0.05, 0.05, 0.05))
# object streams pack the tag tree (about 60 000 structure elements) without dropping it
d.save(sys.argv[2], garbage=1, deflate=True, use_objstms=1)
d.close()
r = pypdf.PdfReader(sys.argv[2])
cat = r.trailer["/Root"]
problems = [k for k in ("/StructTreeRoot", "/MarkInfo", "/Lang") if k not in cat]
names = set(k.lstrip('/') for k in r.named_destinations)
links = bad = 0
for p in r.pages:
    for a in p.get("/Annots") or []:
        a = a.get_object()
        if a.get("/Subtype") != "/Link": continue
        dd = a.get("/Dest")
        if dd is None and a.get("/A") is not None and a["/A"].get("/S") == "/GoTo": dd = a["/A"].get("/D")
        if dd is None: continue
        links += 1
        if isinstance(dd, (str, pypdf.generic.TextStringObject, pypdf.generic.NameObject)) and str(dd).lstrip('/') not in names: bad += 1
print(len(r.pages), "pages,", links, "internal links,", bad, "broken,", len(r.outline), "top-level bookmarks, lang", cat.get("/Lang"), ", missing:", problems or "nothing")
if bad or problems: sys.exit(1)
`, pass2, out, path.join(tmp, 'bs_manual_tabs.json')).trim());
}
console.log('wrote', path.relative(root, out));
