// Shared table shapes for the calculator chapters (Part VII). Every chapter: what it is for, the Simple view (choices,
// fields, results, messages, buttons), the Advanced view (head choices, tabs, inputs, tiles, cards, checks, warnings,
// Verify in simulation), the method and its sources, and worked examples with the numbers the code gives.
import { tbl, ref } from '../lib.mjs';

/** fields: [label, unit, default, what it does] */
export const fieldT = rows => tbl(['字段', '单位', '默认值', '作用'], rows.map(([f, u, d, w]) => [`<b>${f}</b>`, u ?? '', d ?? '', w ?? '']), 'fields');
/** choices: [label, options (first or marked default), what it does] */
export const choiceT = rows => tbl(['选项', '可选值', '作用'], rows.map(([c, o, w]) => [`<b>${c}</b>`, o, w ?? '']));
/** results: [label, what it is] */
export const resT = rows => tbl(['结果', '说明'], rows.map(([r, w]) => [`<b>${r}</b>`, w]));
/** messages: [text, when] */
export const msgT = rows => tbl(['提示信息', '出现时机'], rows.map(([t, w]) => [`<i>"${t}"</i>`, w]));
/** buttons: [label, what it does] */
export const btnT = rows => tbl(['按钮', '作用'], rows.map(([b, w]) => [`<b>${b}</b>`, w]));
/** tabs: [tab, dot rule, what it shows] */
export const tabT = rows => tbl(['标签页', '状态圆点', '卡片'], rows.map(([t, d, c]) => [`<b>${t}</b>`, d, c]));
/** checks: [check, value and limit, passes, marginal, fails] */
export const checkT = rows => tbl(['检查项', '数值与限值', '通过', '临界', '失败'], rows.map(([c, v, p, w, f]) => [`<b>${c}</b>`, v, p, w, f]), 'checks');
/** verify rows: [check, analysis and measurement, limit] */
export const verT = rows => tbl(['检查项', '分析与测量', '限值'], rows.map(([c, a, l]) => [`<b>${c}</b>`, a, l]));
/** Simple and Advanced shared values */
export const linkT = rows => tbl(['简单视图', '高级视图'], rows);
export const back = () => `<p class="small">计算器窗口、简单视图与高级视图、全屏以及放置按钮，都在${ref('calculators')}里。</p>`;
