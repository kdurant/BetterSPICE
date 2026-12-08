// BetterSPICE Chinese UI layer.
//
// The upstream source stays English and untouched. This module watches the DOM and replaces
// visible English strings with entries from `zh/ui.json`; anything without a translation stays
// English. That keeps `git merge upstream/...` cheap: a new upstream label simply shows in
// English until a line is added here, and no component has to import `t()`.
//
// Switch it from View > Language, or start with `?lang=zh` / `VITE_BSPICE_LANG=zh`. The choice
// made in the menu is remembered in localStorage (`bs.lang`). Automated runs start in English so
// the existing UI tests keep asserting English text.
import { effect, signal } from '@preact/signals';
import uiZh from './zh/ui.json';
import { ZH_PATTERNS } from './patterns';

export type Lang = 'en' | 'zh';

const STORAGE_KEY = 'bs.lang';

/** puppeteer / e2e runs keep the English DOM they assert against, unless the URL asks otherwise */
const automated = typeof navigator !== 'undefined'
  && (navigator.webdriver || (typeof location !== 'undefined' && /[?&]e2e\b/.test(location.search)));

function queryLang(): Lang | null {
  if (typeof location === 'undefined') return null;
  try {
    const q = new URLSearchParams(location.search).get('lang');
    return q === 'zh' || q === 'en' ? q : null;
  } catch { return null; }
}

function initialLang(): Lang {
  const q = queryLang();
  if (q) return q;
  const env = import.meta.env?.VITE_BSPICE_LANG;
  if (env === 'zh' || env === 'en') return env;
  if (automated) return 'en';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch { /* storage blocked: English this time */ }
  return 'en';
}

/** The UI language. Read it in a component (or computed) to redraw when it changes. */
export const lang = signal<Lang>(initialLang());

/** true when Chinese is selected */
export const isChinese = () => lang.value === 'zh';

/** Pick the language; the menu command and the console both use this. */
export function setLang(next: Lang) {
  if (next !== 'zh' && next !== 'en') return;
  lang.value = next;
  try { localStorage.setItem(STORAGE_KEY, next); } catch { /* storage blocked: this session only */ }
}

export function toggleLang() { setLang(lang.value === 'zh' ? 'en' : 'zh'); }

// ---------------------------------------------------------------------------
// strings
// ---------------------------------------------------------------------------

const ZH: Record<string, string> = uiZh as Record<string, string>;
/** Upper-case section headings ("RESISTORS") and labels CSS capitalises still find their entry. */
const ZH_LOWER: Record<string, string> = {};
for (const [k, v] of Object.entries(ZH)) ZH_LOWER[k.toLowerCase()] = v;

const HAS_LETTER = /[A-Za-z]/;

/** Translate one English string. Leading and trailing whitespace is kept. */
export function translate(text: string): string {
  if (lang.value !== 'zh' || !text || !HAS_LETTER.test(text)) return text;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
  if (!m) return text;
  const [, lead, body, tail] = m;
  if (!body) return text;
  const exact = ZH[body] ?? ZH_LOWER[body.toLowerCase()];
  if (exact !== undefined) return lead + exact + tail;
  for (const [re, out] of ZH_PATTERNS) {
    if (!re.test(body)) continue;
    return lead + body.replace(re, out) + tail;
  }
  return text;
}

/** Translate a data string, ignoring the language switch guard: a caller that only wants the
 *  Chinese value (example index, notes) can use this. Returns the input when it has no entry. */
export function translateZh(text: string): string {
  const exact = ZH[text] ?? ZH_LOWER[text.toLowerCase()];
  if (exact !== undefined) return exact;
  for (const [re, out] of ZH_PATTERNS) if (re.test(text)) return text.replace(re, out);
  return text;
}

// ---------------------------------------------------------------------------
// DOM translation
// ---------------------------------------------------------------------------

const ATTRS = ['title', 'placeholder', 'aria-label', 'aria-description', 'alt'];
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA']);
const SKIP_SELECTOR = 'script, style, code, pre, textarea, [translate="no"], .notranslate';
const skipElement = (el: Element): boolean =>
  SKIP_TAGS.has(el.tagName) || !!el.closest?.(SKIP_SELECTOR);

interface AttrState { source: string; applied: string }

const textSource = new WeakMap<Text, string>();
const textApplied = new WeakMap<Text, string>();
const attrState = new WeakMap<Element, Map<string, AttrState>>();

function translateTextNode(node: Text) {
  if (!node.data || !node.data.trim()) return;
  const current = node.data;
  const applied = textApplied.get(node);
  if (applied !== undefined && current === applied) return; // still our own translation
  const parent = node.parentElement;
  if (parent && skipElement(parent)) return;
  const out = translate(current);
  if (out === current) {
    textSource.delete(node);
    textApplied.delete(node);
    return;
  }
  textSource.set(node, current);
  textApplied.set(node, out);
  node.data = out;
}

function restoreTextNode(node: Text) {
  const applied = textApplied.get(node);
  if (applied === undefined || node.data !== applied) {
    textSource.delete(node);
    textApplied.delete(node);
    return;
  }
  const source = textSource.get(node);
  if (source !== undefined) {
    node.data = source;
    textApplied.delete(node);
    textSource.delete(node);
  } else {
    textApplied.delete(node);
  }
}

function translateAttr(el: Element, name: string) {
  const value = el.getAttribute(name);
  if (!value || !value.trim()) return;
  let map = attrState.get(el);
  const st = map?.get(name);
  if (st !== undefined && value === st.applied) return;
  const out = translate(value);
  if (out === value) { map?.delete(name); return; }
  if (!map) { map = new Map(); attrState.set(el, map); }
  map.set(name, { source: value, applied: out });
  el.setAttribute(name, out);
}

function restoreAttr(el: Element, name: string) {
  const st = attrState.get(el)?.get(name);
  if (!st) return;
  if (el.getAttribute(name) === st.applied) el.setAttribute(name, st.source);
  attrState.get(el)?.delete(name);
}

const elementOk = (el: Element): boolean => !skipElement(el);

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) { translateTextNode(root as Text); return; }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
  if (root.nodeType === Node.ELEMENT_NODE && skipElement(root as Element)) return;
  const el = root as Element;
  if (el.nodeType === Node.ELEMENT_NODE) for (const a of ATTRS) translateAttr(el, a);
  // FILTER_REJECT prunes the subtree of code / style / textarea nodes, so a code sample is never touched
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    { acceptNode: n => n.nodeType === Node.ELEMENT_NODE && !elementOk(n as Element) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  let n: Node | null;
  while ((n = tw.nextNode())) {
    if (n.nodeType === Node.TEXT_NODE) translateTextNode(n as Text);
    else for (const a of ATTRS) translateAttr(n as Element, a);
  }
}

function restore(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) { restoreTextNode(root as Text); return; }
  if (root.nodeType === Node.ELEMENT_NODE) for (const a of ATTRS) restoreAttr(root as Element, a);
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    { acceptNode: n => n.nodeType === Node.ELEMENT_NODE && !elementOk(n as Element) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  let n: Node | null;
  while ((n = tw.nextNode())) {
    if (n.nodeType === Node.TEXT_NODE) restoreTextNode(n as Text);
    else for (const a of ATTRS) restoreAttr(n as Element, a);
  }
}

function applyDocument() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : 'en';
  if (lang.value === 'zh') walk(document.documentElement);
  else restore(document.documentElement);
}

let observer: MutationObserver | null = null;

/** Chinese glyph fallback and the tracking tweak for compact labels, injected so this module is
 *  plain TypeScript (node tests can import it without a CSS loader). */
const STYLE = `
html[lang="zh-CN"] {
  --font-sans: Barlow, "Noto Sans SC", "Noto Sans CJK SC", "Source Han Sans SC", "Microsoft YaHei",
    "PingFang SC", "Hiragino Sans GB", "WenQuanYi Micro Hei", sans-serif;
}
html[lang="zh-CN"] .tool small,
html[lang="zh-CN"] .read small,
html[lang="zh-CN"] .simlab,
html[lang="zh-CN"] .eyebrow { letter-spacing: 0; }
`;

function installStyle() {
  if (document.getElementById('bs-i18n-style')) return;
  const st = document.createElement('style');
  st.id = 'bs-i18n-style';
  st.textContent = STYLE;
  document.head.appendChild(st);
}

function installObserver() {
  if (observer || typeof document === 'undefined' || !document.documentElement) return;
  observer = new MutationObserver(records => {
    if (lang.value !== 'zh') return;
    for (const r of records) {
      if (r.type === 'childList') {
        for (const n of r.addedNodes) walk(n);
      } else if (r.type === 'characterData') {
        translateTextNode(r.target as Text);
      } else if (r.type === 'attributes' && r.attributeName && ATTRS.includes(r.attributeName)) {
        translateAttr(r.target as Element, r.attributeName);
      }
    }
  });
  observer.observe(document.documentElement, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ATTRS,
  });
}

/** Install the observer and the language effect. Safe to call more than once. */
export function installI18n() {
  if (typeof document === 'undefined') return;
  installStyle();
  installObserver();
  effect(() => {
    lang.value;
    applyDocument();
  });
}

// Importing the module is enough: main.tsx imports it before the first render, so the observer
// sees the first frame. In node tests there is no document and this is a no-op.
installI18n();
