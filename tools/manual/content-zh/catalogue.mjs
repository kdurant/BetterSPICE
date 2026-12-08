// The model catalogue: where models come from, how they are checked, the statuses, conversion, PSpice, retired models.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { root, fig, tbl, note, bullets, steps, example, code, ref, esc } from '../lib.mjs';

const CAT = JSON.parse(readFileSync(path.join(root, 'ui', 'public', 'catalog', 'categories.json'), 'utf8'));
const fmt = n => n == null ? '–' : Number(n).toLocaleString('en-US');
const S = CAT.status_counts ?? {};
// Datasheet status of the shipped catalog (1.1.0): models with a datasheet-check record, and models rewritten from their datasheet
// (source rawfix, file under audit/ or dsfix/, the same rule as ui/src/panels/library/origin.ts). Read here, never typed.
const DSC = (() => {
  const dir = path.join(root, 'ui', 'public', 'catalog');
  const checked = JSON.parse(readFileSync(path.join(dir, 'datasheet-check.json'), 'utf8')).count;
  let corrected = 0;
  for (const f of readdirSync(dir).filter(f => /^models-.*\.json$/.test(f))) {
    for (const m of JSON.parse(readFileSync(path.join(dir, f), 'utf8'))) if (m.source === 'rawfix' && /^(audit|dsfix)\//.test(m.file ?? '')) corrected++;
  }
  return { checked, corrected, unverified: CAT.total - checked };
})();
export const dscCounts = DSC;
const BROKEN = (() => { const f = path.join(root, 'library', 'broken', 'catalog', '_summary.json'); try { return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; } catch { return null; } })();

export const catalogue = () => `
<p class="lead">目录收录了 ${fmt(CAT.total)} 个厂商模型（1.1.0 的目录）。每一个都在列入之前运行过，任何引擎都无法运行的模型不会出现在应用中。</p>
<h3>模型的数据手册状态</h3>
<p>元件库中的每个模型都会显示它相对于制造商数据手册的状态。在 ${fmt(CAT.total)} 个模型中，${fmt(DSC.checked)} 个已与其数据手册比对，${fmt(DSC.unverified)} 个尚未比对。</p>
${tbl(['标记', '含义', '显示位置'], [
  ['<b>Checked</b>（已核对）标记', '模型的关键参数已与数据手册比对。带旗标的标记会指出有差异的参数以及数据手册中的值。', '元件库行、检查器、Assign model'],
  ['<b>Unverified</b>（未验证，琥珀色）', '尚未与数据手册比对。模型可以运行，但在依赖它之前请核对其参数。', '元件库行、模型对话框、检查器'],
  ['<b>Corrected from datasheet</b>（已按数据手册更正）', '厂商文件与其数据手册不符并已被重写。将鼠标悬停在标签上可查看它替换的厂商文件。厂商原件保持原样；元件库列出更正后的副本。', '元件库行、模型对话框'],
])}
<p>${fmt(DSC.corrected)} 个模型带有 <b>Corrected from datasheet</b>。Datasheet checked 筛选器只显示已核对的模型。</p>
<h3>模型来自哪里</h3>
${tbl(['来源', '内容', '模型数'], [
  ['厂商下载（<code>library/raw</code>）', '来自制造商网站（TI、Analog Devices、Infineon、Vishay、Murata、Würth、Rohm、Nexperia、onsemi 等）的模型文件以及精选的社区集合，每个文件夹都有一个 SOURCE.md 说明来源和时间。', fmt(CAT.sources?.raw?.count)],
  ['厂商修正（<code>library/raw-fix</code>）', '从厂商网站获取的较新或更正的文件，用于替换无法运行的模型，每个文件都有 URL、日期、许可证和校验和。', fmt(CAT.sources?.rawfix?.count)],
  ['KiCad Spice Library', 'KiCad 社区的厂商模型集合。', fmt(CAT.sources?.kicad?.count)],
  ['LTspice 库', '你安装的 LTspice 中的模型，从 <code>%LOCALAPPDATA%\\LTspice\\lib</code> 读取。', fmt(CAT.sources?.ltspice?.count)],
  ['BetterSPICE 元件文件', '用 Part Wizard 制作的元件，位于 <code>parts/library</code> 和 My parts 中。', ''],
])}
<p>在多个位置发现的相同定义只列出一次，并优先保留厂商自己的副本。厂商模型文件本身不包含在安装程序中：元件库列出它们，而 Simulate 需要这些文件，因此请从包含模型库的文件夹运行，或将 <code>BSPICE_MODELS</code> 指向它（${ref('env')}）。模型包含的文件会在其旁边、所在文件夹和集合中、LTspice 的标准库以及 BetterSPICE 自带的通用库中查找。</p>
<h3>每个模型如何检查</h3>
${steps([
  '<b>解析。</b>以常见编码中的任意一种读取文件，每个 <code>.model</code> 或 <code>.subckt</code> 都成为一个条目，包含其元件编号、制造商、格式（PSpice、LTspice、HSPICE 或通用 SPICE）、引脚和种类。',
  '<b>分类。</b>种类（二极管、齐纳、肖特基、LED、NPN、PNP、N 或 P MOSFET、JFET、运算放大器、比较器、稳压器、基准、定时器、逻辑、其他）来自卡类型、元件编号、引脚名称和厂商注释。引脚优先于名称：带有 VDD 和 VOUT 引脚的“MOSFET”是一个 IC。',
  '<b>提取。</b>连同它使用的一切一起切出定义，使其能独立运行。',
  '<b>在其种类的测试电路中运行</b>，在 ngspice 中先完全按厂商所写运行，如果失败则转换为 ngspice 语法再运行。',
  '<b>检查行为。</b>仅仅运行还不够：MOSFET 必须开关，运算放大器必须作为缓冲器跟随，稳压器必须稳压。如果指定的引脚顺序不起作用，BetterSPICE 会以电气方式搜索引脚。',
  '<b>拟合实时模型。</b>测量结果给出实时引擎用于该元件的参数。',
])}
<h3>测试电路</h3>
${tbl(['种类', '测试', '测量内容'], [
  ['二极管', '正向扫描 0 到 5 V，反向扫描越过击穿', '1 mA、10 mA、100 mA 和 1 A 时的 Vf，5 V 时的反向电流，1 mA 时的击穿'],
  ['BJT', 'Vce = 2 V 时的 Gummel 图，Ib = 100 µA 时的输出曲线', '1 mA 时的 Vbe，1 mA 和 10 mA 时的 hFE，Early 电压'],
  ['MOSFET', '5 或 10 V 时的转移和输出曲线，两种极性，功率元件用 10、15 和 20 V 栅极驱动', '阈值、最大电流、Rds(on)'],
  ['JFET', 'Vds = 10 V 时的转移', 'Idss、Vgs(off)'],
  ['运算放大器', '±5、±15、±2.5 V 和单 5 V 时的单位缓冲器，开环，阶跃', '失调、电源电流、摆幅、增益、增益带宽、相位裕度、输出阻抗、压摆率'],
  ['比较器', '阈值扫描和带上拉的阶跃', '阈值、输出电平、延迟'],
  ['稳压器', '线性调整率和负载扫描，使能端接为有效', '输出电压、压降、线性调整率、电源电流、输出电阻'],
  ['基准', '并联或串联扫描', '电压、动态电阻或线性调整率'],
  ['逻辑', '输入以二进制计数驱动，输出上拉', '电平、翻转、延迟、命名门的真值表'],
  ['定时器', '已知频率下的 555 无稳态', '频率在两倍以内'],
  ['其他', '每个引脚通过 1 MΩ 接地，工作点', '能够运行'],
])}
<p>不收敛的运行会用更温和的求解器设置重试。分立模型（<code>.model</code> 卡）也会在 BetterSPICE 自己的引擎中运行，并与 ngspice 逐点比较。</p>
<h3>模型如何归档</h3>
<p>目录按元件种类归档每个模型。齐纳和 TVS 二极管即使其子电路只包含普通二极管，也归为齐纳。在元件库中，TVS 系列（SMAJ、SMBJ、P6KE、1.5KE、SMF、TPSMx、Würth WE-TVS 等）列在 <b>Protection › TVS</b> 下，ESD 二极管（ESDxx、PESD）列在 <b>Protection › ESD</b> 下，其余列在 <b>Diodes › Zener</b> 下。钽、聚合物和氧化铌电容模型（AVX TAJ、TPS、TCJ、NOJ）列在 <b>Passives › Capacitors</b> 下，而不是作为二极管。厂商模型调用内部子电路的功率 MOSFET（Infineon OptiMOS、CoolMOS 和 CoolSiC）列在 <b>Transistors › MOSFET</b> 下。</p>
${fig('library-protection', '元件库的 Protection 家族，包含其 TVS 和 ESD 分组。', 'narrow', { crop: false })}
<h3>状态</h3>
${tbl(['状态', '元件库中的圆点', '含义', '模型数'], [
  ['Works', '绿色', '完全按厂商所写的方式在 ngspice 中运行。', fmt(S.w)],
  ['Converted', '琥珀色', '转换为 ngspice 语法后运行。Simulate 运行转换后的文本。', fmt(S.c)],
  ['Verified in PSpice', '绿色', 'Cadence 加密，在 PSpice for TI 中运行。Simulate 在 PSpice 中运行它。', fmt(S.p)],
  ['Replaced', '红色，带“replaced by”', '无法运行，但同一元件的可用模型替代它。', fmt(S.replaced)],
])}
<p>文件存在问题（例如缺少 include）且被目录检查发现的模型会显示红点并附原因。模型对话框中的拟合类别：<b>exact</b>（实时引擎使用厂商卡和 ngspice 的方程）、<b>approx</b>（根据测量得到的行为拟合，带误差）、<b>accurate-only</b>（仅 Simulate）。</p>
<h3>方言和转换</h3>
<p>厂商模型是为 PSpice、LTspice、HSPICE、TINA 和 Micro-Cap 编写的。每个都先按原样尝试。如果 ngspice 拒绝它，BetterSPICE 会一次一个定义地将其转换为原生 ngspice 语法，并记录使用了哪些规则。部分规则：</p>
${tbl(['构造', '变为'], [
  ['HSPICE <code>\'expr\'</code>、嵌套花括号', 'ngspice <code>{expr}</code>'],
  ['PSpice <code>IF</code>、<code>LIMIT</code>、<code>PWR</code>、<code>PWRS</code>、<code>STP</code>、<code>&</code>、<code>|</code>', '三元运算、min/max、保留符号的 pow、逻辑运算符'],
  ['LTspice <code>uplim</code>、<code>dnlim</code>、<code>buf</code>、<code>inv</code>、<code>uramp</code>、<code>table()</code>', '等价表达式，表格用钳位的 pwl()'],
  ['带 <code>VALUE</code>、<code>TABLE</code>、<code>LAPLACE</code> 的 E 和 G 源', 'B 源、钳位表格、有理 Laplace 函数的精确状态空间网络'],
  ['PSpice 电压和电流开关', '带 PSpice 开关定律的 B 源'],
  ['LTspice Rser、Lser、Rpar、Cpar', '显式元件'],
  ['PSpice U 数字器件、LTspice A 器件', '带接口桥的 XSPICE 数字原语'],
  ['ngspice 拒绝的厂商值（BV = 0、NSUB = 0、除以零参数）', '修复，每项修复都有名称'],
])}
<p>当 Simulate 必须使用转换后的文本时，会有警告指明。没有 ngspice 等价物的构造（例如 PSpice Chebyshev 滤波器或 Laplace 函数中的延迟）会使模型以该原因失败。</p>
<h3>用于加密模型的 PSpice</h3>
<p>许多 Texas Instruments 模型由 Cadence 加密，只有 PSpice 能读取。BetterSPICE 从不解密它们。在安装了 PSpice for TI 的桌面上，目录检查会在 PSpice 中隐藏运行每一个，通过相同的测试电路，并根据结果拟合实时仿真。Simulate 会在 PSpice 中运行包含此类模型的电路（${ref('accurate#PSpice for encrypted models')}）。为其他仿真器加密的模型（LTspice 加密文件、HSPICE <code>.protect</code>）无法在任一引擎中运行。</p>
<h3>替换</h3>
<p>无法运行、但其元件以可运行形式存在于别处的模型会被替换：元件库行显示“replaced by <i>X</i> from <i>Y</i>”，放置它会放置可用的那个。同一元件指相同的元件编号（忽略大小写、空格、连字符和封装后缀）、相同的器件类别和兼容的引脚。厂商下载优先于其他元件库，按原样可运行的模型优先于转换过的。</p>
<h3>已退役模型</h3>
<p>在尝试所有修复后，无法在 ngspice 中运行、无法通过 PSpice 且没有可用替代的模型会被退役：它从应用中移除并记录在 <code>library/broken</code> 中。${BROKEN ? `上次运行退役了 ${fmt(BROKEN.total ?? BROKEN.count)} 个模型。` : ''}</p>
${tbl(['文件', '内容'], [
  ['<code>library/broken/README.md</code>', '每种数量、主要原因和示例。'],
  ['<code>library/broken/index.csv</code>', '每个退役模型一行：id、元件编号、种类、制造商、来源、文件、行、状态、原因以及尝试过的内容。'],
  ['<code>library/broken/catalog/</code>', '完整记录，以便重建时恢复它们。'],
  ['<code>library/broken/files/</code>', '模型文件的副本。原件从不移动或删除。'],
])}
<p>每个模型尝试过的内容都会列出：依赖搜索、转换、用当前所有修复再次运行测试、加密模型的 PSpice、替代搜索和厂商下载。目录的每次重建都会先放回退役模型并重新评判，因此后续修复使其可运行的模型会自动回到元件库。</p>
<h3>目录命令</h3>
${tbl(['命令', '作用'], [
  ['<code>bspice models show &lt;part or id&gt;</code>', '目录条目、其状态和原因，以及其实时视图参数。'],
  ['<code>bspice models stats --md</code>', '每种数量和状态。'],
  ['<code>bspice models convert &lt;file&gt; &lt;name&gt;</code>', '一个模型的 ngspice 原生文本，以及使用的规则。'],
  ['<code>bspice models validate --mpn &lt;part&gt; --force</code>', '再次运行一个模型的测试。'],
  ['<code>bspice models check</code>', '检查整个目录中缺少的文件、定义和 include。'],
  ['<code>python tools/model-index/rebuild.py --retire</code>', '从来源重建目录，测试所有更改过的内容，并退役仍然失败的模型。'],
])}
${example('查明模型为何被替换', ['在元件库中搜索该元件。该行显示“replaced by …”。', '在终端中运行 <code>bspice models show &lt;part number&gt;</code>。'], 'JSON 显示状态、带 ngspice 消息的原因、厂商文件和行，以及它指向的替代模型。')}
`;
