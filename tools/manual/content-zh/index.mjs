// The manual's structure: front matter, then the Guide (Learn, How do I, Fix, Quick reference), then the Reference
// behind a divider. Each chapter: { key (for cross-references), title, short (running head), kind, body() }.
// kind: tutorial | howto | explanation | reference | lookup. indexHeadings: false (do not index the h3s), 'sub'
// (index them under the chapter), or default (index each h3 as its own entry).
import { FRONT as FRONT_PAGES } from './front.mjs';
import { LEARN } from './learn.mjs';
import { HOWTO, taskSee } from './howto.mjs';
import { FIX } from './fix.mjs';
import { QUICKREF, SYNONYMS, GLOSSARY } from './quickref.mjs';
import { installDetails, windowCh, menus } from './part1.mjs';
import { drawing, sheets, library, inspector } from './part2.mjs';
import { live, scope, accurate, analyses, analysisView } from './part3.mjs';
import { models, wizard, symbols, templates } from './parts-models.mjs';
import { importCh, exportCh, examples, verify, viewerCh } from './part5.mjs';
import { mcuCh } from './mcu.mjs';
import { calculators } from './calculators.mjs';
import { calcDivider } from './calc-divider.mjs';
import { calcFilter, calcAtten } from './calc-filter.mjs';
import { calcTau, calcLc } from './calc-tau.mjs';
import { calcCrystal, calcReactance } from './calc-crystal.mjs';
import { calcLed, calcThermal } from './calc-led.mjs';
import { calcOpamp } from './calc-opamp.mjs';
import { calc555 } from './calc-555.mjs';
import { calcBuck } from './calc-buck.mjs';
import { calcTrace } from './calc-pcb.mjs';
import { calcVia, calcImpedance, calcWire } from './calc-pcb2.mjs';
import { calcDb } from './calc-db.mjs';
import * as D from './devices.mjs';
import * as R from './reference.mjs';

export const VERSION = '1.1.0';
export const DATE = '2026 年 12 月 6 日';
export const FRONT = FRONT_PAGES;

const ref = (key, extra = {}) => ({ kind: 'reference', ...extra, key });
export const PARTS = [
  LEARN,
  HOWTO,
  FIX,
  QUICKREF,
  { id: 'p5', roman: 'V', reference: true, title: '应用详解', tab: '应用', blurb: '按照它们在屏幕上出现的顺序，介绍每个窗口、菜单、窗格、工具和分析字段。', chapters: [
    { ...ref('window'), title: '窗口详解', short: '窗口', body: windowCh },
    { ...ref('menus'), title: '菜单与命令面板', short: '菜单', body: menus, indexHeadings: 'sub' },
    { ...ref('drawing'), title: '绘图与编辑', body: drawing },
    { ...ref('sheets'), title: '层次化图纸与总线', short: '图纸与总线', body: sheets },
    { ...ref('library'), title: '元件库与模型搜索', short: '元件库', body: library },
    { ...ref('inspector'), title: '检查器、数值与滑块', short: '检查器', body: inspector },
    { ...ref('live'), title: '实时仿真', body: live },
    { ...ref('scope'), title: '探头、示波器与停靠区', short: '探头与示波器', body: scope },
    { ...ref('accurate'), title: 'Simulate（F5）及其引擎', short: 'Simulate', body: accurate },
    { ...ref('analyses'), title: '各种分析及其设置字段', short: '分析', body: analyses },
    { ...ref('analysis-view'), title: '分析视图', body: analysisView },
  ] },
  { id: 'p6', roman: 'VI', reference: true, title: '元件与模型', tab: '元件', blurb: '每个器件及其全部参数、单位、默认值、范围，以及取值的来源。还包括数字逻辑、控制模块、传输线、模型目录、模型对话框、元件向导和符号编辑器。', chapters: [
    { ...ref('dev-passive'), title: '器件：无源元件', short: '无源元件', body: D.passive },
    { ...ref('dev-sources'), title: '器件：源', short: '源', body: D.sources },
    { ...ref('dev-semis'), title: '器件：半导体', short: '半导体', body: D.semis },
    { ...ref('dev-ics'), title: '器件：放大器、电源模块与集成电路', short: '放大器与集成电路', body: D.ics },
    { ...ref('dev-other'), title: '器件：继电器、开关、电机与音频', short: '继电器、开关、电机', body: D.other },
    { ...ref('dev-sensors'), title: '器件：传感器、光电器件与显示器件', short: '传感器与光电器件', body: D.sensorsCh },
    { ...ref('dev-power'), title: '器件：电源芯片、驱动器与保护器件', short: '电源芯片', body: D.power },
    { ...ref('dev-board'), title: '器件：电池、板级元件与模拟模块', short: '电池与板级元件', body: D.boardCh },
    { ...ref('dev-iface'), title: '器件：接口芯片、开关与微控制器', short: '接口芯片', body: D.ifaceCh },
    { ...ref('digital'), title: '数字逻辑', body: D.digital },
    { ...ref('ctrl'), title: '可编程控制模块', short: '控制模块', body: D.ctrl },
    { ...ref('mcu'), title: '为 MCU 编程', short: 'MCU 程序', body: mcuCh },
    { ...ref('tline'), title: '传输线、PCB 走线与电缆', short: '传输线', body: D.tline },
    { ...ref('catalogue'), title: '模型目录', body: D.catalogue },
    { ...ref('models'), title: '模型对话框', body: models },
    { ...ref('wizard'), title: '元件向导', body: wizard, indexHeadings: 'sub' },
    { ...ref('symbols'), title: '符号编辑器与我的元件', short: '符号编辑器', body: symbols },
  ] },
  { id: 'pcalc', roman: 'VII', reference: true, title: '设计计算器', tab: '计算器', blurb: '先介绍计算器窗口，然后介绍 17 个计算器中的每一个：它的简单视图与高级视图、每个字段、结果、检查项和警告、元件库选择器、它如何在仿真器中放置并检查自己的电路、它的方法及资料来源，以及算例。', chapters: [
    { ...ref('calculators'), title: '计算器窗口', short: '计算器', body: calculators },
    { ...ref('calc-divider'), title: '分压器', body: calcDivider },
    { ...ref('calc-filter'), title: '低通与高通滤波器', short: '滤波器', body: calcFilter },
    { ...ref('calc-lc'), title: 'LC 谐振与 Q 值', body: calcLc },
    { ...ref('calc-reactance'), title: '电抗', body: calcReactance },
    { ...ref('calc-tau'), title: '时间常数', body: calcTau },
    { ...ref('calc-atten'), title: '衰减器', body: calcAtten },
    { ...ref('calc-led'), title: 'LED 限流电阻与 LED 驱动器', short: 'LED 驱动器', body: calcLed },
    { ...ref('calc-opamp'), title: '运放增益', body: calcOpamp },
    { ...ref('calc-555'), title: '555 定时器', body: calc555 },
    { ...ref('calc-buck'), title: 'Buck 与 Boost 电路', short: 'Buck 与 Boost', body: calcBuck },
    { ...ref('calc-crystal'), title: '晶体负载电容', short: '晶体', body: calcCrystal },
    { ...ref('calc-thermal'), title: '散热器与结温', body: calcThermal },
    { ...ref('calc-trace'), title: '走线电流与宽度', short: '走线电流', body: calcTrace },
    { ...ref('calc-via'), title: '过孔电流与寄生参数', short: '过孔', body: calcVia },
    { ...ref('calc-impedance'), title: '走线阻抗', body: calcImpedance },
    { ...ref('calc-wire'), title: '导线线径与熔断', short: '线径', body: calcWire },
    { ...ref('calc-db'), title: 'dB 与单位换算', short: 'dB 换算', body: calcDb },
  ] },
  { id: 'p7', roman: 'VIII', reference: true, title: '文件与集成', tab: '文件', blurb: '电路、元件和符号的文件格式，导入 KiCad 和 EasyEDA Pro，导出图片、网表和报告，AI 代理，以及 bspice 命令行。', chapters: [
    { ...ref('files'), title: '文件与格式', body: R.files },
    { ...ref('import'), title: '导入 KiCad 和 EasyEDA Pro', short: '导入', body: importCh },
    { ...ref('export'), title: '导出与报告', body: exportCh },
    { ...ref('viewer'), title: '浏览器查看器', short: '浏览器查看器', body: viewerCh },
    { ...ref('agents'), title: '与 AI 代理协同工作', short: 'AI 代理', body: R.agents },
    { ...ref('cli'), title: '命令行（bspice）', short: '命令行', body: R.cli, indexHeadings: 'sub' },
  ] },
  { id: 'p8', roman: 'IX', reference: true, title: '列表与数据', tab: '列表', blurb: '值得先打开的示例电路、元件向导的每个模板字段、环境变量、安装细节，以及引擎是如何验证的。', chapters: [
    { ...ref('examples'), title: '示例电路', body: examples, indexHeadings: 'sub' },
    { ...ref('templates'), title: '元件模板参考', short: '元件模板', body: templates, indexHeadings: 'sub' },
    { ...ref('env'), title: '环境变量与文件', short: '环境变量', body: R.env },
    { ...ref('install-details'), title: '安装细节：文件、引擎、浏览器', short: '安装细节', body: installDetails },
    { ...ref('verify'), title: '验证', body: verify },
  ] },
];

/** Index see-entries: the reader's words, and every task synonym. */
/** Every glossary term is indexed at the section that explains it. */
export const INDEX_DEFINED = GLOSSARY;
export const INDEX_SEE = [...SYNONYMS.map(([from, to, r]) => ({ from, to, ref: r })), ...taskSee()];
