// 第四部分：器件参考。每一个可放置器件及其全部参数：单位、默认值、范围、值的来源。
// 事实来自引擎源码（crates/bs-engine/src/devices, params.rs）和编辑器目录（ui/src/editor/symbols）。
import { fig, pair, tbl, k, note, steps, bullets, example, params, fields, ref, code, esc } from '../lib.mjs';
import { digitalExt } from './devices-ext.mjs';
export { other, tline, sensorsCh, power, boardCh, ifaceCh } from './devices-ext.mjs';
export { catalogue } from './catalogue.mjs';

/** 一个器件：标题、速览表（类型、键、引脚、变体、类别）、说明、参数表和备注。 */
const dev = ({ name, type, key, pins, variants, cls, prefix }, intro, rows, after = '') => `
<h3>${name}</h3>
${tbl(['类型', '键', '引脚', '变体', '类别'], [[`<code>${esc(type)}</code>${prefix ? ` <span class="dim">(${prefix})</span>` : ''}`, key ? k(key) : '<span class="dim">元件库</span>', pins, variants ?? '<span class="dim">无</span>', cls ?? '精确']], 'facts')}
${intro}
${rows?.length ? params(rows) : ''}
${after}`;

const SRC = {
  insp: '默认值、检查器', imp: '默认值、检查器、板级导入', file: '仅文件或全部参数', card: '厂商模型卡、全部参数标签页',
  q: '默认值、检查器、快速模型', all: '默认值、检查器、快速模型、板级导入',
};

// ------------------------------------------------------------------ 通用说明
const howToRead = () => `
<p>下面每个器件都有一行速览信息和一张参数表。</p>
${tbl(['列', '含义'], [
  ['类型', '电路文件和 AI 工具中的器件类型，以及位号前缀。'],
  ['键', '放置该器件的按键。"元件库"表示它从元件库或"放置"菜单放置。'],
  ['引脚', '按顺序列出的引脚。顺序影响厂商模型的引脚映射。'],
  ['变体', '符号样式和物理变体。多数变体只改变符号。变体改变行为时，其说明中会写明改变之处。'],
  ['类别', '<b>精确</b>：与 ngspice 相同的方程，逐点比较。<b>近似</b>：行为模型，与参考基准比对（' + ref('concepts#Exact and approximate') + '）。'],
  ['封装与额定值', '电阻、电位器与分流器、电容、电感、二极管、LED 和稳压二极管在检查器中都有 <b>封装</b> 列表和一个额定值字段（功率，单位 W；工作电压；额定电流；或最大正向电流与反向电压）。选择封装会填入其典型额定值。额定值只是元件的备注：仿真引擎和 SPICE 导出都看不到它们。当元件读数超过其额定值（实时、暂停或拖动时间轴时），元件在画布上闪红，检查器显示警告，其测量行会被标记。没有额定值的元件不会报警。'],
  ['参数、键、单位', '检查器中的标签，文件中使用的键，参数扫描（<code>R1.r</code>）和 AI 代理使用的键，以及单位。'],
  ['默认值', '元件没有设置某项时引擎使用的值。从元件库放置的元件可以带有自己的初始值，正文中会给出。'],
  ['范围', '超出范围的值会被拒绝并报 <code>E_PARAM</code>，例如 <i>"R1 parameter r = 0 is out of range, allowed > 0."</i>'],
  ['取值来源', '值可以在哪里设置：默认值、检查器（键入或滑块）、快速模型拟合、厂商模型卡、元件文件或板级导入。每个参数也可以在"全部参数"标签页中设置，或由 AI 代理设置。'],
])}
<p>电路文件中的数字是纯 SI 值。带后缀的文本（<code>"4.7k"</code>）也可以接受。缺失的键取默认值。器件不认识的键会保留在文件中并被忽略。</p>
<h3>检查器中的典型值</h3>
<p>对于没有模型的元件，若元件没有设置某个键，检查器会显示其变体的典型值，例如肖特基二极管的饱和电流。这些值只显示、不存储：在你键入数值、指定模型或应用快速模型之前，元件按引擎默认值仿真。表格给出的是引擎默认值。</p>
<p>稳压二极管、肖特基、TVS 和变容二极管变体以名称所承诺的值起始，例如击穿电压 5.1 V 的稳压二极管（5 mA 时 bv 为 5.075 V）。可用检查器、模型或快速模型设定自己的值。</p>
`;

// ------------------------------------------------------------------ 无源器件
export const passive = () => howToRead() + `
${dev({ name: '电阻', type: 'res', key: 'R', pins: '1, 2', prefix: 'R' }, '<p>理想电阻：电流 = (V1 - V2) / r。</p>',
  [['电阻值', 'r', 'Ω', '1 kΩ', '> 0。滑块 0.1 Ω 至 10 MΩ。', SRC.all, '小于 1 nΩ 的值会提升到 1 nΩ。'],
   ['温度系数', 'tc1, tc2', '1/°C, 1/°C²', '0', '任意', SRC.insp, '数值乘以 1 + tc1·ΔT + tc2·ΔT²，ΔT = temp - tnom。工作点、每种分析和 ngspice 导出都会使用。'],
   ['温度、参考温度', 'temp, tnom', '°C', '27, 27', '任意', SRC.insp, ''],
   ['电压系数', 'vc1, vc2', '1/V, 1/V²', '0', '任意', SRC.insp, 'R(v) = r (1 + vc1·v + vc2·v²)，v 为电阻两端的电压。系数下限保持为 0.001。'],
   ['串联电感、并联电容', 'esl, cp', 'H, F', '0', '≥ 0', SRC.insp, '整个元件的寄生参数。']],
  note('没有 0 Ω 电阻。', 'r = 0 会被拒绝。要连接请使用导线、网络标签或极小电阻，例如 1 µΩ。'))}
${dev({ name: '电容', type: 'cap', key: 'C', pins: '1, 2', prefix: 'C', variants: '理想、陶瓷、极性（电解）、钽、聚合物、薄膜、微调、安规 X、安规 Y。超级电容是单独的模型（' + ref('dev-board#Batteries and supercapacitors') + '）。' },
  '<p>理想电容，i = C dV/dt，可选串联电阻。在 DC 工作点中为开路。从元件库放置的元件起始为 10 µF。</p>',
  [['电容值', 'c', 'F', '1 µF', '> 0。滑块 1 pF 至 1 F。', SRC.all, ''],
   ['ESR', 'esr', 'Ω', '0', '≥ 0', SRC.q, '等效串联电阻。大于 0 时它会增加一个内部节点。'],
   ['串联电感', 'esl', 'H', '0', '≥ 0', SRC.insp, '等效串联电感。它使电容产生自谐振。'],
   ['漏电阻', 'rleak', 'Ω', '无', '> 0', SRC.insp, '电容自身的绝缘电阻，位于 ESR 之后。'],
   ['直流偏压下的电容', 'cbias', '曲线', '无', '点列表', SRC.insp, '曲线编辑器。小信号电容 = 偏压处的 c × 比率。电荷跟随曲线，因此大信号看到相同的电容。超出两端后保持平坦。'],
   ['直流偏压损失、额定电压', 'dc_bias, vrated', '-, V', '0, 50', 'dc_bias 0 至 0.95', SRC.insp, '没有曲线的陶瓷电容：在 vrated 以内 C(V) = c (1 - dc_bias (V / vrated)²)，超过后保持 c (1 - dc_bias)。<b>cbias</b> 曲线优先。'],
   ['微调范围与位置', 'cmin, cmax, pos', 'F, F, -', '0, 无, 0.5', 'pos 0 至 1', SRC.insp, '微调电容：设置 cmax 时 C = cmin + pos (cmax - cmin)，否则为 c。'],
   ['温度系数', 'tc1, tc2', '1/°C, 1/°C²', '0', '任意', SRC.insp, '数值乘以 1 + tc1·ΔT + tc2·ΔT²，ΔT = temp - tnom。工作点、每种分析和 ngspice 导出都会使用。'],
   ['温度、参考温度', 'temp, tnom', '°C', '27, 27', '任意', SRC.insp, ''],
   ['初始电压', 'ic', 'V', '无', '任意', SRC.file, 't = 0 时的电压。当任一电容或电感设置了 ic 时，瞬态分析跳过工作点并从此值开始，类似 ngspice 的 <code>uic</code>。实时仿真也是如此。在"全部 N 个参数"下显示为 Initial voltage，未设置时读数为 0。']],
  '<p>快速模型也接受 ESL，引擎现在会仿真它。直流偏压曲线和温度系数在检查器中，偏压曲线配有曲线编辑器。</p>')}
${dev({ name: '电感', type: 'ind', key: 'L', pins: '1, 2', prefix: 'L', variants: '理想、功率、射频、可调' },
  '<p>带绕组电阻的电感：V = dcr · i + L di/dt。在 DC 下相当于短路。从元件库放置的元件起始为 10 mH。</p>',
  [['电感值', 'l', 'H', '1 mH', '> 0。滑块 1 nH 至 10 H。', SRC.all, ''],
   ['绕组电阻', 'dcr', 'Ω', '0', '≥ 0', SRC.q, '同一支路中的串联电阻。'],
   ['绕组电容、并联电阻', 'cp, rp', 'F, Ω', '0, 无', '≥ 0', SRC.insp, ''],
   ['自谐振频率', 'srf', 'Hz', '无', '> 0', SRC.insp, '未给出 cp 时置 cp = 1 / (L (2π·srf)²)。'],
   ['电流下的电感', 'lisat', '曲线', '无', '点列表', SRC.insp, '曲线编辑器。小信号电感 = 电流处的 l × 比率。磁通跟随曲线。'],
   ['饱和电流', 'isat', 'A', '无', '> 0', SRC.insp, 'L(i) = l / (1 + (i / isat)²)，磁通为其积分。<b>lisat</b> 曲线优先。'],
   ['温度系数', 'tc1, tc2', '1/°C, 1/°C²', '0', '任意', SRC.insp, '数值乘以 1 + tc1·ΔT + tc2·ΔT²，ΔT = temp - tnom。工作点、每种分析和 ngspice 导出都会使用。'],
   ['温度、参考温度', 'temp, tnom', '°C', '27, 27', '任意', SRC.insp, ''],
   ['初始电流', 'ic', 'A', '无', '任意', SRC.file, 't = 0 时的电流，用法与电容相同。']],
  '<p>饱和电流 <b>isat</b>（来自快速模型或键入）使电感按 L / (1 + (i / isat)²) 下降，而饱和曲线（<b>lisat</b>）优先于它。两者都没有时电感保持线性。dcr = 0 的电感与电压源并联会形成回路（<code>E_VSRC_LOOP</code>）：给它一个小的 dcr。</p>')}
${dev({ name: '电位器', type: 'pot', pins: '1 (A), 2 (B), 滑动端', prefix: 'RV', variants: '线性、对数（音频 A）、反向对数（C 型）、微调、滑动、变阻器' },
  '<p>两个电阻，A 到滑动端和滑动端到 B，由滑动端位置决定。<b>log</b> 和 <b>rlog</b> 变体改变渐变规律：log 给出 f = (10<sup>2·pos</sup> - 1) / 99。其他变体为线性。检查器实时显示 <b>A 到滑动端</b> 和 <b>滑动端到 B</b>。</p>',
  [['总阻值', 'r', 'Ω', '10 kΩ', '> 0。滑块 10 Ω 至 10 MΩ。', SRC.insp, '轨道电阻。'],
   ['滑动端位置', 'pos', '', '0.5', '0 至 1', SRC.insp, '0 表示滑动端在 A，1 表示在 B。电路运行时可以拖动滑块。'],
   ['端电阻', 'r_end', 'Ω', 'r 的 0.5 %', '≥ 0', SRC.file, '加到两侧，因此任一段都不会降到零。']],
  fig('insp-pot', '检查器中的电位器：两段电阻随滑动端移动而更新。', 'narrow'))}
${dev({ name: '变压器', type: 'xfmr', key: 'Alt+T', pins: 'p1, p2, s1, s2', prefix: 'T', variants: '标准、中心抽头、耦合电感（符号）' },
  '<p>两个耦合电感：L1 = lp，L2 = lp · ratio²，互感 M = k · lp · ratio。同名端在 p1 和 s1。每个绕组有固定的 1 µΩ 电阻，因此 DC 是良定义的。没有铁芯损耗或绕组电阻参数。多绕组变压器是单独的模型（' + ref('dev-board#Analog building blocks') + '）。</p>',
  [['初级电感', 'lp', 'H', '1 mH', '> 0', SRC.insp, 'L1。从初级看进去的励磁电感。'],
   ['匝数比', 'ratio', '', '1', '> 0。滑块 0.01 至 100。', SRC.insp, 'Ns / Np。开路电压比 ≈ k · ratio。'],
   ['耦合系数', 'k', '', '0.999', '0 至 1（使用到 0.999999）', SRC.insp, '耦合系数。1 - k 决定漏感。']])}
<p>开关电源还有第二种变压器，<b>带绕组和抽头的变压器</b>（类型 <code>xfmr_wdg</code>，来自元件库）。它的引脚和符号来自一个绕组列表（初级、次级、辅助、复位），每个绕组可有任意多个抽头、每段的匝数和同名端。检查器中有绕组编辑器；励磁侧可用 Lp、AL 给出，或由磁芯及其气隙给出，可选漏感、绕组电阻、电容、铁芯损耗和可饱和磁芯。改变绕组会保留名称不变的每个引脚及其导线。新增的抽头起始时未连接，删除的抽头会留下带自由端的导线。它在实时仿真和 Simulate 中都能运行，且两者一致。公式见 <code>docs/TRANSFORMER.md</code>。</p>
${dev({ name: '导线（长度、线径）', type: 'wireseg', pins: '1, 2', prefix: 'W', cls: '近似' },
  '<p>真实导线：由其长度、线径、材料和温度得到 DC 电阻与自感。R = ρ(T) · length / area，20 °C 时铜为 1.724 x 10<sup>-8</sup> Ω·m，铝为 2.82 x 10<sup>-8</sup> Ω·m。L = 2 x 10<sup>-7</sup> · length · (ln(2 · length / r) - 0.75)。没有集肤效应，也没有回流路径：带回流导体的电缆请使用传输线。</p>',
  [['长度', 'len', 'm', '1', '> 0', SRC.insp, ''],
   ['截面积', 'mm2', 'mm²', '0.5', '> 0', SRC.insp, '优先于 AWG 和直径。公制选择器提供 0.14 至 120 mm²。'],
   ['AWG', 'awg', 'gauge', '', '-3 (0000) 至 60', '检查器选择器（换算为 mm²）', '直径 = 0.127 mm · 92<sup>(36 - n)/39</sup>。'],
   ['直径', 'd', 'm', '0.8 mm', '> 0', SRC.file, 'mm2 和 awg 都未设置时使用。'],
   ['材料', 'material', '', 'cu', 'cu, al', SRC.insp, '铜或铝。'],
   ['温度', 'temp', '°C', '20', '任意', SRC.insp, '铜的电阻每 °C 上升 0.393 %。']],
  fig('insp-wire', '一根 2 m、1.5 mm² 的铜导线通过 3 A：直径、AWG、电阻和压降实时计算。', 'narrow'))}
`;

// ------------------------------------------------------------------ 电源
export const sources = () => `
<p>每个电压源都有 <b>+</b> 和 <b>-</b> 两个引脚，并强制 V(+) - V(-)。每个电流源把电流从 <b>+</b> 引脚送出、流入电路，再从 <b>-</b> 引脚流回。向电路供电的电源会在其 + 引脚显示负电流，因为引脚电流是按流入元件方向测量的。</p>
<h3>改变电源类型</h3>
<p>检查器的 <b>电源类型</b> 列表可就地把一个电源换成另一种，同时保留其引脚和导线：DC 电压、正弦（AC）、方波、函数发生器、脉冲、PWL、电池、DC 电流、正弦电流、函数发生器电流。电平和频率会在新波形允许的范围内沿用。每个电源都会实时预览其波形。电池保留其化学体系，绝不会被固定到一个编造的电压上。</p>
${pair('insp-sine', '一个正弦源：幅值、频率、偏移和相位，以及预览。', 'insp-funcgen', '一个设为 30 % 方波的函数发生器。')}
<h3>电源在各类分析中的行为</h3>
${tbl(['分析', '行为'], [
  ['工作点', 't = 0 时的值：正弦 = offset + amp · sin(phase)，脉冲 = 低电平，PWL = 第一个点。'],
  ['瞬态', '完整波形。脉冲、方波、函数发生器和 PWL 的拐点是精确断点，因此边沿绝不会被跳过。正弦把时间步限制为其周期的二十分之一。'],
  ['AC 扫描', '被选为输入的电源得到 0° 的 1 V（或 1 A），无论其自身参数如何。其他电源处于其 DC 值。'],
  ['DC 扫描', '被扫描的电源变为一个 DC 值。对正弦而言扫描的是 offset。电池不能被扫描。'],
])}
${dev({ name: '直流电压源', type: 'vdc', key: 'V', pins: '+, -', prefix: 'V' }, '',
  [['电压', 'v', 'V', '5', '任意。滑块 -50 至 50 V。', SRC.imp, 'V(+) - V(-)。'],
   ['串联电阻', 'rs', 'Ω', '0', '≥ 0', SRC.insp, '真实电源：+ 引线中的电阻。电池保留自己的 r。'],
   ['AC 幅值、相位', 'ac_mag, ac_phase', 'V, °', '1, 0', '任意', SRC.insp, '当该电源是 AC 分析所扫描的输入时的驱动。噪声、环路增益和零极点分析会忽略它们，与 ngspice 一致。']],
  '<p>两个电压源并联，或一个电压源被短路，会在运行前被拒绝（<code>E_VSRC_LOOP</code>、<code>E_VSRC_SHORT</code>）。</p>')}
${dev({ name: '正弦源', type: 'vsin', key: 'A', pins: '+, -', prefix: 'V' }, '<p>v(t) = offset + amp · sin(2π · freq · t + phase)。</p>',
  [['幅值（峰值）', 'amp', 'V', '5', '任意。滑块 0 至 400 V。', SRC.insp, '峰值，不是峰峰值或有效值。230 V RMS 市电为 325 V 峰值。'],
   ['频率', 'freq', 'Hz', '50', '0 至 10<sup>15</sup>。滑块 0.1 Hz 至 10 MHz。', SRC.insp, ''],
   ['阻尼', 'theta', '1/s', '0', '任意', SRC.insp, '幅值 × exp(-theta (t - delay))，与 SPICE 的 SIN 源相同。'],
   ['DC 偏移', 'offset', 'V', '0', '任意', SRC.insp, ''],
   ['相位', 'phase', '°', '0', '任意', SRC.insp, ''],
   ['起始延迟', 'delay', 's', '0', '≥ 0', SRC.insp, '在此之前电源保持其起始值（offset + amp · sin(phase)），没有跳变。类似 SPICE 的 SIN TD。']])}
${dev({ name: '脉冲源', type: 'vpulse', key: 'Alt+A', pins: '+, -', prefix: 'V' }, '<p>SPICE 脉冲：低电平、线性上升、在宽度内保持高电平、线性下降、低电平直到周期结束。</p>',
  [['低电平（初始）', 'v1', 'V', '0', '任意', SRC.insp, '延迟之前和脉冲之间的电平。'],
   ['高电平（脉冲）', 'v2', 'V', '5', '任意', SRC.insp, ''],
   ['起始延迟', 'delay', 's', '0', '≥ 0', SRC.insp, '第一个上升沿之前的时间。'],
   ['上升时间', 'rise', 's', '1 ns', '≥ 0（按 ≥ 1 ps 使用）', SRC.insp, ''],
   ['下降时间', 'fall', 's', '1 ns', '≥ 0（按 ≥ 1 ps 使用）', SRC.insp, ''],
   ['脉冲宽度', 'width', 's', '5 µs', '≥ 0', SRC.insp, '上升结束到下降开始之间处于高电平的时间。'],
   ['周期', 'period', 's', '10 µs', '≥ 1 fs', SRC.insp, '如果 rise + width + fall 更长，脉冲会在周期处被截断，运行会警告 <code>W_PARAM</code>。'],
   ['占空比', '(由 width 得出)', '%', '50 %', '0 至边沿允许的范围', SRC.insp, '不存储：50 % 电平处的高电平时间除以周期，(width + (rise + fall) / 2) / period。键入占空比会设置宽度，周期和边沿保持不变。']],
  '<p>检查器在 <b>脉冲宽度</b> 下方显示 <b>占空比</b> 及其滑块（自 1.0.0 起），因此占空比为 D 的 PWM 信号无需计算：键入 D，宽度即变为 D · period - (rise + fall) / 2。边沿留不出空间的占空比会被拒绝并给出限值。标签显示为 <code>0 V–5 V · 1 kHz · 27 %</code> 这样的形式。</p>' + fig('insp-pulse-duty', '一个 1 kHz、宽度 260 µs 的脉冲：占空比在脉冲宽度下方显示为 26.1 %，并带有滑块。', 'narrow') +
  '<p>放不进周期的脉冲会在下一个周期开始时被截断，因此它永远不会回落到低电平。运行会给出 <code>W_PARAM</code> 警告，点名相关数字和修正方法：<i>"V2: rise 1 µs + width 9 µs + fall 1 µs = 11 µs is longer than the period 10 µs; each pulse is cut off when the next period starts …"</i>，然后 <i>"Make V2 width at most 8 µs (period − rise − fall), or the period at least 11 µs."</i> 当仅两个边沿就长于周期时，修正建议会说缩短它们。负的 delay、rise、fall 或 width 仍是 <code>E_PARAM</code> 错误，会点名该键和 <code>&gt;= 0</code>。</p>')}
${dev({ name: '方波源', type: 'vsquare', pins: '+, -', prefix: 'V', cls: '近似' }, '<p>方波，边沿固定为 1 ns 或周期的千分之一，取较短者，可选起始延迟。需要相位或缓慢边沿时请使用函数发生器。</p>',
  [['低电平', 'vlo', 'V', '0', '任意', SRC.insp, ''], ['高电平', 'vhi', 'V', '5', '任意', SRC.insp, ''],
   ['频率', 'freq', 'Hz', '1 kHz', '> 0', SRC.insp, ''], ['占空比', 'duty', '%（存储 0 至 1）', '50 %', '0 至 1', SRC.insp, '50 % 电平处的高电平时间。'],
   ['起始延迟', 'delay', 's', '0', '≥ 0', SRC.insp, '在此之前输出保持低电平。']])}
${dev({ name: '函数发生器', type: 'vfunc', pins: '+, -', prefix: 'V', cls: '近似', variants: '方波、正弦、三角、锯齿（波形）' },
  '<p>台式函数发生器。变体即波形，用方波、正弦、三角和锯齿按钮选择。电流版本 <code>ifunc</code> 与之相同，只是 <b>ipp</b> 以安培为单位（默认 2 mA，居中）。</p>',
  [['频率', 'freq', 'Hz', '1 kHz', '> 0', SRC.insp, ''],
   ['幅值（峰峰值）', 'vpp', 'V', '5', '任意（按幅值使用）', SRC.insp, ''],
   ['电平', 'levels', '', '从 0 起', '从 0 起、以 0 为中心、自定义偏移', SRC.insp, '偏移的预设。从 0 起：0 至 vpp。居中：± vpp/2。自定义：围绕你键入的 DC 偏移。'],
   ['DC 偏移（中间电平）', 'offset', 'V', '0', '任意', SRC.insp, '始终显示，并显示波形当前的中间电平（5 Vpp 从 0 起时为 2.5 V）。键入数值会把电平设为自定义偏移：1 V 会把波形偏移 1 V。'],
   ['占空比 / 对称性', 'duty', '%（存储 0 至 1）', '50 %', '0 至 1', SRC.insp, '方波：高电平时间。三角：上升段比例。正弦和锯齿不使用。'],
   ['上升时间', 'rise', 's', '1 ns', '≥ 0（至周期的 45 %）', SRC.insp, '方波边沿。'],
   ['下降时间', 'fall', 's', '1 ns（锯齿：period / 1000）', '≥ 0', SRC.insp, '方波下降沿，或锯齿的回扫。'],
   ['相位', 'phase', '°', '0', '任意', SRC.insp, '正相位使波形提前。'],
   ['起始延迟', 'delay', 's', '0', '≥ 0', SRC.insp, '每种波形（包括正弦）在此之前保持其起始电平，然后开始第一个周期。']])}
${dev({ name: '分段线性源', type: 'vpwl', pins: '+, -', prefix: 'V' },
  '<p>时间与数值点之间的直线段。第一个点之前保持第一个值，最后一个点之后保持最后一个值。同一时间的两个点构成一个阶跃。点按时间排序。检查器以表格显示它们，上方是波形预览。</p>' +
  tbl(['在表格中', '作用'], [
    ['一个单元格', '键入时间或数值，可带单位，如 <code>1ms</code> 或 <code>5V</code>。按 Enter 或 Tab 应用，按 Esc 恢复存储的值。'],
    ['<b>+</b>', '在最后一个点之后添加一个点。'],
    ['行上的 <b>×</b>', '删除该点。至少保留一个点。'],
    ['<b>以文本编辑</b>', '把同样的点作为文本，每行一个（<code>1ms 5V</code>）或以逗号分隔（<code>0 0, 1m 5, 2m 5, 3m 0</code>）。按 Ctrl+Enter 或点击别处应用。'],
    ['右键单击电源，<b>编辑点…</b>', '打开检查器并选中表格的第一个单元格。'],
  ], 'fields') +
  '<p>撤销以及 AI 代理的编辑会立即显示在表格中。</p>' +
  '<p>表格下方，<b>时间偏移</b> 让整个列表延后开始（在此之前保持第一个值），<b>重复这些点</b> 让列表反复播放，类似 SPICE PWL 源中的 <code>td=</code> 和 <code>r=</code>。勾选该框会把 <b>从…重复</b> 设为第一个时间，于是整个列表重复。把它调高则只重复后面的部分：<b>从…重复</b> 设为 1 ms 时，一个结束于 3 ms 的列表会从头播放一次，此后 1 ms 至 3 ms 的部分每 2 ms 重复一次。字段下方的说明会写明重复的内容和频率，例如 <i>"After the last point the points from 0 s on repeat, every 2 ms."</i> 每一遍都会跳回重复时刻的值，每一遍的拐点都是精确断点。重复时间不在最后一个点之前是错误：点只播放一次，运行会警告 <code>W_PARAM</code>。</p>',
  [['点', 'points', 's, V', '[[0, 0]]（放置时：0 V，然后 1 ms 时 5 V）', '时间从 0 起递增', SRC.insp, '文件中 [time, value] 对的列表。'],
   ['时间偏移', 'td', 's', '0', '任意', SRC.insp, '把整个列表延后。在此之前保持第一个值。其滑块覆盖列表的长度。'],
   ['从…重复', 'r', 's', '无（只播放一次）', '≥ 0，且早于最后一个点', SRC.insp, '列表中的一个时间。最后一个点之后，从 r 到最后一个点的部分永远重复。0 表示重复整个列表。取消勾选 <b>重复这些点</b> 会移除它。导出为 <code>r=</code> 和 <code>td=</code>。']],
  fig('insp-pwl', '一个设为重复的 PWL 源：预览显示各遍波形，点表下方是时间偏移、重复这些点和从…重复。', 'narrow'))}
${dev({ name: '直流电流源', type: 'idc', key: 'I', pins: '+, -', prefix: 'I' }, '',
  [['电流', 'i', 'A', '1 mA', '任意。滑块 -10 至 10 A。', SRC.insp, '从 + 引脚流入电路。'],
   ['并联电阻', 'rp', 'Ω', '无', '> 0', SRC.insp, '真实电源：跨接在其输出端的电阻。']],
  '<p>电流无处可去的电流源会被拒绝（<code>E_ISRC_OPEN</code>）。</p>')}
${dev({ name: '正弦电流源', type: 'isin', pins: '+, -', prefix: 'I' }, '',
  [['幅值', 'amp', 'A', '1 mA', '任意', SRC.insp, '峰值。'], ['频率', 'freq', 'Hz', '50', '0 至 10<sup>15</sup>', SRC.insp, ''], ['偏移', 'offset', 'A', '0', '任意', SRC.insp, ''], ['相位', 'phase', '°', '0', '任意', SRC.insp, ''], ['起始延迟', 'delay', 's', '0', '≥ 0', SRC.insp, '与正弦电压源相同。']])}
${dev({ name: '电压控制电压源（E）', type: 'vcvs', pins: '+, -, c+, c-', prefix: 'E' }, '<p>V(+) - V(-) = gain · (V(c+) - V(c-))。控制引脚不吸取电流。</p>',
  [['增益', 'gain', 'V/V', '1', '任意。滑块 -1000 至 1000。', SRC.insp, '',
   ['POLY 系数', 'poly', '列表', '无', 'p0 p1 p2 ...', SRC.insp, 'SPICE POLY 源：输出是控制量的多项式。一个控制量使用这四个引脚。两到四个控制量使用变体 poly2 至 poly4，各项按 ngspice 的顺序。']]])}
${dev({ name: '电压控制电流源（G）', type: 'vccs', pins: '+, -, c+, c-', prefix: 'G' }, '<p>电流 gm · (V(c+) - V(c-)) 从 + 流经元件到 -。控制引脚不吸取电流。</p>',
  [['跨导', 'gm', 'S', '1 mS', '任意', SRC.insp, '',
   ['POLY 系数', 'poly', '列表', '无', 'p0 p1 p2 ...', SRC.insp, 'SPICE POLY 源：输出是控制量的多项式。一个控制量使用这四个引脚。两到四个控制量使用变体 poly2 至 poly4，各项按 ngspice 的顺序。']]],
  '<p>需要由电流控制的源时，请使用下面的 CCVS 或 CCCS。</p>')}
${dev({ name: '电流控制电压源（H）', type: 'ccvs', pins: '+, -, s+, s-', prefix: 'H' }, '<p>V(+) - V(-) = rt · I(sense)，其中 I(sense) 是流入 <b>s+</b>、流出 <b>s-</b> 的电流。检测端口是一个 0 V 支路，即理想电流表：把它<b>与被测电流的支路串联</b>，就像把表串进线路一样。正电流流入 s+。交换两个引脚即可反号。原理图中该端口无需额外的 0 V 源。</p>',
  [['跨阻', 'rt', 'Ω', '1 kΩ', '任意。滑块 -1 MΩ 至 1 MΩ。', SRC.insp, '每安培检测电流对应的输出电压。检测到 5 mA、rt = 200 Ω 时给出 1.000 V。',
   ['POLY 系数', 'poly', '列表', '无', 'p0 p1 p2 ...', SRC.insp, 'SPICE POLY 源：输出是控制量的多项式。一个控制量使用这四个引脚。两到四个控制量使用变体 poly2 至 poly4，各项按 ngspice 的顺序。']]],
  '<p>实时值：<b>检测电流</b>（<code>i_sense</code>），每个引脚也显示其电流。导出的 SPICE 网表包含一个 H 元件，检测端口带一个 0 V 源。</p>')}
${dev({ name: '电流控制电流源（F）', type: 'cccs', pins: '+, -, s+, s-', prefix: 'F' }, '<p>电流 gain · I(sense) 经该源流入 + 并从 - 流出，与 VCCS 相同。I(sense) 是流入 s+、流出 s- 的电流，经过与 CCVS 相同的 0 V 检测端口。一个源可以检测它自己馈送的支路：对其自身负载电流取 0.5 的增益是允许的，并会稳定在方程给出的电流上。</p>',
  [['电流增益', 'gain', 'A/A', '1', '任意。滑块 -1000 至 1000。', SRC.insp, '每安培检测电流对应的输出电流。检测到 5 mA、增益为 3 时给出 15 mA。',
   ['POLY 系数', 'poly', '列表', '无', 'p0 p1 p2 ...', SRC.insp, 'SPICE POLY 源：输出是控制量的多项式。一个控制量使用这四个引脚。两到四个控制量使用变体 poly2 至 poly4，各项按 ngspice 的顺序。']]],
  '<p>实时值：<b>检测电流</b>（<code>i_sense</code>）。两者都是线性且精确的，与 VCVS 和 VCCS 一样，字段的修改在电路运行时生效。</p>')}
<p>起始延迟滑块（正弦、方波、脉冲和函数发生器源的 <b>delay</b>，以及 PWL 的 <b>时间偏移</b>）跨度为该电源的一个周期（0 至 1 / 频率），因此 100 kHz 电源上的滑块止于 10 µs 而不是 1 s。延迟已经长于一个周期的电源，其滑块会跨两个或更多周期。自己键入的范围优先。</p>
<h3>电池</h3>
<p>电池的检查器显示其 <b>化学体系</b>（Li-ion、LiFePO4、NiMH、碱性、纽扣、铅酸、LiPo 电池组）、开路电压曲线图以及下面的字段。开路电压是化学体系曲线在你设置的荷电状态下给出的值，因此检查器、预览、画布标签和仿真一致：一节 NiMH 电池读数为 1.30 V，而不是 3.7 V。完整模型见 ${ref('dev-board#Batteries and supercapacitors')}。</p>
${fig('insp-battery', '一块 Li-ion 电池：化学体系、曲线、起始荷电状态、串联节数和容量。', 'narrow')}
${params([['化学体系', 'variant', '', 'liion', 'liion, lifepo4, nimh, alkaline, coin, leadacid, lipo_pack', SRC.insp, '选择电压曲线、电阻和极化。'], ['起始荷电状态', 'soc', '0 至 1', '0.8', '', SRC.insp, '以百分比显示。电池输出电荷时会下降。'], ['串联节数', 'cells', '', '1（LiPo 电池组 3）', '整数，1 或更多', SRC.insp, ''], ['容量', 'capacity_ah', 'Ah', '2（纽扣电池 0.22）', '> 0', SRC.insp, ''], ['内阻', 'r', 'Ω', '由化学体系决定（纽扣 15）', '≥ 0', SRC.insp, ''], ['固定电压', 'v', 'V', '无', '任意', SRC.insp, '若设置，电池就是一个带串联电阻的理想源，不会放电。检查器会显示 <b>固定电压</b> 和一个 <b>改用…曲线</b> 按钮。']])}
<p>没有化学体系的电池（来自文件或电源类型更改）只显示 <b>电压</b>（3.7 V）和 <b>内阻</b>（0.05 Ω）。浏览器备用引擎在起始荷电状态下使用曲线，且不会放电。</p>
<h3>地与电源标志</h3>
<p>地（${k('G')}，类型 <code>gnd</code>）连接到网络 0，即主地。名称不是 GND 或 0 的地，例如 ISO1，是隔离地：该名称的每个地属于同一个地域，仅通过其隔离屏障连到网络 0（${ref('howto-draw#Keep sides isolated with their own grounds')}）。</p>
${params([['地名称', 'net', '', '空', '不含空格的名称', SRC.insp, '空、GND 或 0：主地。其他名称：该域的隔离地。放置地时按 Tab 可依次切换各个域。'], ['隔离电阻', 'r_iso', 'Ω', '1 GΩ', '> 0', SRC.insp, '仅隔离地。属于该域：在任一符号上设置即设置该域的所有符号。旧文件中符号的设置冲突时，第一个设置它的符号生效。'], ['隔离电容', 'c_iso', 'F', '10 pF', '≥ 0', SRC.insp, '仅隔离地，规则同上。为 0 时只保留电阻。']])}
<p>电源标志（${k('Shift+G')}）是名称而非元件：名称相同的每个标志和标签属于同一个网络。电源标志不提供电压。要驱动该网络请放置一个电源。</p>
`;

// ------------------------------------------------------------------ 半导体
export const semis = () => `
<p>二极管、BJT、MOSFET（level 1、2、3 以及 VDMOS）和 JFET 使用与 ngspice 相同的方程，移植自其源码：默认值、温度缩放、结电压限制和收敛测试。因此一张厂商 <code>.model</code> 卡会给出与 ngspice 相同的结果。其参数以小写的 ngspice 名称存放在元件上。</p>
<h3>半导体参数的来源</h3>
${tbl(['来源', '设置的内容'], [
  ['检查器', '主要参数：二极管的 is、n、rs、bv 和 cj0，BJT 的 bf、is、vaf、cje 和 cjc，MOSFET 的 vto、kp、lambda、cgs 和 cgd。'],
  ['厂商模型卡', '从元件库指定模型会把其卡上的每个参数合并进元件。Simulate 使用的是厂商卡本身。'],
  ['快速模型', '在标称测试点精确拟合的数据手册值（' + ref('models#Quick model tab') + '）。'],
  ['元件文件', '来自 .bspart 的值。'],
  ['全部参数标签页或文件', '按 ngspice 名称给出的任何其他 ngspice 参数。'],
])}
<p>共享的实例参数：<code>temp</code>（°C，默认 27，即 ngspice 的默认值）、<code>dtemp</code>（相对电路温度的偏移）、<code>tnom</code>（模型测量时的温度，默认 27）、<code>mult</code>（并联器件数），以及二极管、BJT 和 JFET 的 <code>area</code>。整流器或达林顿等变体只改变符号，除非正文另有说明。</p>
${dev({ name: '二极管', type: 'diode', key: 'D', pins: '阳极、阴极', prefix: 'D', variants: '整流、信号、肖特基、稳压、TVS、变容、开关、快恢复（符号）。双向 TVS 是单独的模型。' },
  '<p>ngspice 结二极管：正向电流 IS (e<sup>V/(N·Vt)</sup> - 1)，在 BV 处反向击穿并与 IBV 匹配，串联电阻，耗尽电荷和扩散电荷。从元件库放置的元件起始为 is = 1 nA、n = 1.8。</p>',
  [['饱和电流', 'is', 'A', '10 fA', '> 0', SRC.all + '、模型卡', '别名 js。'],
   ['发射系数', 'n', '', '1', '> 0', SRC.q + '、模型卡', ''],
   ['串联电阻', 'rs', 'Ω', '0', '≥ 0', SRC.q + '、模型卡', ''],
   ['击穿电压', 'bv', 'V', '无（不击穿）', '> 0', SRC.q + '、模型卡', '正数。别名 vb、vrb。'],
   ['击穿电流', 'ibv', 'A', '1 mA', '> 0', '检查器（稳压二极管：<b>击穿时的电流</b>）、快速模型（稳压二极管）、模型卡', 'bv 处的电流。'],
   ['击穿发射系数', 'nbv', '', '= n', '> 0', SRC.card, ''],
   ['结电容', 'cj0', 'F', '0', '≥ 0', SRC.q + '、模型卡', '零偏压电容。别名 cjo、cj。'],
   ['结电势', 'vj', 'V', '1', '> 0', SRC.card, '别名 pb。'],
   ['梯度系数', 'm', '', '0.5', '0 至 0.999', SRC.card, '别名 mj。'],
   ['正向偏置系数', 'fc', '', '0.5', '0 至 0.999', SRC.card, ''],
   ['渡越时间', 'tt', 's', '0', '≥ 0', '快速模型（t_rr / 1.5）、模型卡', '扩散电荷，决定反向恢复。'],
   ['拐点电流', 'ikf, ikr', 'A', '无', '> 0', SRC.card, '大注入时的滚降。'],
   ['复合', 'isr, nr', 'A, -', '无, 2', '≥ 0, > 0', SRC.card, ''],
   ['侧壁', 'jsw, ns, cjp, php, mjsw, fcs, ikp', '', '无, = n, 0, 1, 0.33, 0.5, 无', '', SRC.card, '侧壁电流和电容。'],
   ['隧穿', 'jtun, jtunsw, ntun, xtitun, keg', '', '无, 无, 30, 3, 1', '', SRC.card, ''],
   ['面积、周长', 'area, pj', '-, m', '1, 0', '> 0, ≥ 0', SRC.card, ''],
   ['温度模型', 'eg, xti, tlev, tlevc, cta, ctp, tpb, tphp, trs, trs2, tm1, tm2, ttt1, ttt2, tcv, gap1, gap2', '', 'eg 1.11 eV，xti 3，其余 0', '', SRC.card, 'IS、BV、电容和电阻的温度依赖。']],
  `<p>未实现，因此使用它们的模型只能近似运行：LEVEL 3 几何、RSW、软恢复（VP）和自热。检查器按变体显示的典型值：整流为 7 nA、n 1.98、rs 42 mΩ、bv 1000 V、cj0 26 pF。信号：is 2.52 nA、n 1.752、bv 100 V、cj0 4 pF、tt 20 ns。肖特基：is 30 µA、n 1.05、bv 40 V、cj0 110 pF。稳压：bv 5.075 V、ibv 5 mA、rs 5 Ω。TVS：bv 6.7 V、cj0 1 nF。变容：bv 30 V、cj0 30 pF。</p>
${example('一个 3.3 V 稳压二极管稳压器', ['放置一个 12 V 直流源、一个 470 Ω 电阻和一个二极管，阴极朝向电阻，阳极接地。', '选中二极管，按 ' + k('Ctrl+Shift+M') + '，键入 V_Z <code>3.3</code>、I_Z <code>20m</code>、Z_Z <code>10</code>。按"应用"。', '将鼠标悬停在阴极导线上。'], '阴极约为 3.3 V。用滑块改变电源：流过稳压二极管的电流变化时，其电压几乎不动。')}`)}
${dev({ name: 'LED', type: 'led', key: 'Shift+D', pins: '阳极、阴极', prefix: 'LED', variants: '标准、激光（符号）' },
  '<p>带颜色相关默认值的二极管模型。它在画布上按电流大小发光，20 mA 时达到最亮。</p>' +
  '<p>LED 的正向电压随温度升高而下降，视颜色不同为 1.3 至 3 mV/K。自 0.8.1 起模型会自行遵循数据手册的数值：除非你给出带隙 <b>eg</b>，否则它会根据 LED 自身的 is、n 和 rs 来设定，使测试电流 <b>if_test</b> 处的正向电压每开尔文变化 <b>vf_tc</b>。0.8.1 之前硅带隙（1.11 eV）会使正向电压随温度上升，方向是错的。键入的 <b>eg</b> 优先于 vf_tc。JavaScript 备用引擎没有二极管温度律。</p>',
  [['颜色', 'color', '', 'red', 'red, orange, yellow, green, blue, white, uv, ir', SRC.insp, '未给出 is、n 和 rs 时设定它们（is / n / rs）：红 10<sup>-18</sup> A / 1.9 / 2 Ω，橙和黄 10<sup>-19</sup> / 1.9 / 2，绿 10<sup>-20</sup> / 2.0 / 2，蓝、白和紫外 10<sup>-22</sup> / 2.6 / 2，红外 10<sup>-16</sup> / 1.6 / 1。检查器和"全部参数"显示所选颜色的值，颜色下方的说明给出正向电压。'],
   ['饱和电流', 'is', 'A', '按颜色', '> 0', SRC.q, ''], ['发射系数', 'n', '', '按颜色', '> 0', SRC.q, ''], ['串联电阻', 'rs', 'Ω', '2', '≥ 0', SRC.q, ''],
   ['正向电压温度系数', 'vf_tc', 'V/K', '按颜色：红、橙、黄和琥珀 −2.5 mV/K，绿、蓝、白和紫外 −3.0 mV/K，红外 −1.3 mV/K', '任意', SRC.file, '数据手册值：OSRAM LO M67F 和 LY T676（红、黄），Kingbright InGaN 绿（−2.9 mV/K），InGaN 白，OSRAM SFH 4248（红外）。按你所用 LED 的数据手册设定（ΔVF / ΔT）。仅在未给出 eg 时使用。'],
   ['测试电流', 'if_test', 'A', '20 mA', '> 0', SRC.file, 'vf_tc 所对应的电流。'],
   ['带隙', 'eg', 'eV', '由 vf_tc 推得（在颜色默认值下：红 2.52，橙和黄 2.63，绿 3.00，蓝、白和紫外 3.97，红外 1.68）', '> 0', SRC.file, 'EG = Vj − XTI·Vt − T·vf_tc，其中 Vj 是 if_test 处的结电压，由元件自身的 is、n 和 rs 在 27 °C 下算出。键入 eg 会关闭这一推算。"全部参数"标签页列出的是 eg 的二极管默认值 1.11 eV，而不是算出的值。']],
  example('85 °C 下的白色 LED', ['把一个 20 mA 的直流电流源接到白色 LED，阳极接电源输出，阴极接地。', '打开该 LED 的"全部参数"，把 <b>temp</b>（器件温度）设为 85。', '在分析视图中打开 <b>工作点</b> 标签页并运行。'], 'LED 处于 3.008 V，比 27 °C 时的 3.184 V 低 175 mV：−3.0 mV/K，即 InGaN 数据手册值（用 bspice 0.8.1 测得）。'))}
${dev({ name: '双极型晶体管（NPN、PNP）', type: 'npn, pnp', key: 'Q / Shift+Q', pins: 'c、b、e', prefix: 'Q', variants: '默认、达林顿（符号）、预偏置（带基极电阻的数字晶体管）' },
  '<p>ngspice 的 Gummel-Poon 模型，设置 rco 时包含准饱和（Kull）。<b>prebias</b> 变体在基极串联 R1，并在基极到发射极之间加 R2。衬底电容接地。从元件库放置的元件起始为 bf = 100。</p>',
  [['正向 beta', 'bf', '', '100', '> 0。滑块 10 至 1000。', SRC.all + '、模型卡', '理想的最大正向电流增益。'],
   ['饱和电流', 'is', 'A', '10 fA', '> 0', SRC.q + '、模型卡', ''],
   ['厄利电压', 'vaf', 'V', '无（无厄利效应）', '≥ 0', SRC.q + '、模型卡', '别名 va。0 也表示没有。'],
   ['B-E 电容', 'cje', 'F', '0', '≥ 0', SRC.q + '、模型卡', '配 vje（0.75 V）和 mje（0.33）。'],
   ['B-C 电容', 'cjc', 'F', '0', '≥ 0', SRC.q + '、模型卡', '配 vjc（0.75 V）、mjc（0.33）和 xcjc（1）。'],
   ['正向发射系数', 'nf', '', '1', '> 0', SRC.card, ''],
   ['拐点电流', 'ikf, nkf', 'A, -', '无', '≥ 0', SRC.card, '大电流下的 beta 滚降。'],
   ['B-E 漏电', 'ise, ne', 'A, -', '0, 1.5', '≥ 0, > 0', SRC.card, '小电流 beta。'],
   ['反向', 'br, nr, var, ikr, isc, nc', '', '1, 1, 无, 无, 0, 2', '', SRC.card, '反向有源工作。'],
   ['电阻', 'rb, irb, rbm, re, rc', 'Ω, A', '0, 0, = rb, 0, 0', '≥ 0', SRC.card, '基极电阻随电流从 rb 降到 rbm。'],
   ['渡越时间', 'tf, xtf, vtf, itf, tr', 's, -, V, A, s', '0, 0, 无, 0, 0', '≥ 0', SRC.card, '扩散电荷，决定 f_T 和存储时间。'],
   ['衬底', 'cjs, vjs, mjs, iss, ns, subs', '', '0, 0.75, 0, 无, 1, ±1', '', SRC.card, ''],
   ['准饱和', 'rco, vo, gamma, qco, quasimod, vg, cn, d', '', '未设置 rco 时关闭', '', SRC.card, '带额外集电极节点的 Kull 模型。'],
   ['预偏置电阻', 'r1, r2', 'Ω', '10 kΩ, 10 kΩ', '> 0, ≥ 0', SRC.insp, '仅预偏置变体。r2 = 0 会去掉 R2。'],
   ['温度模型', 'eg, xti, xtb, tlev, tlevc 以及 t… 各系数', '', 'eg 1.11 eV，xti 3，其余 0', '', SRC.card, '']],
  '<p>未实现：过量相位（ptf）和自热。新 NPN 显示的典型值：is 6.7 fA、bf 200、vaf 74 V、cje 4.5 pF、cjc 3.6 pF。PNP：is 1.4 fA、bf 180、vaf 18.7 V。</p>')}
${dev({ name: 'MOSFET（N、P）', type: 'nmos, pmos', key: 'M / Shift+M', pins: 'd、g、s，可选 b', prefix: 'M', variants: 'enh、dep、4pin、power、gan、sic' },
  `<p>ngspice 的 MOSFET level 1、2、3，以及用于功率器件的 VDMOS 模型。三个引脚时衬底接到源极。会改变行为的变体：</p>
${bullets(['<b>dep</b>：耗尽型，阈值符号翻转。', '<b>power</b>、<b>gan</b>、<b>sic</b>：从源极到漏极的体二极管。这些变体的新元件用其类别中真实元件的值运行 VDMOS 模型（见下），而在此之前保存的元件为 level 1 且 bodyDiode 打开。', '<b>4pin</b>：带衬底引脚的符号。', '<b>vdmos</b>（来自厂商卡或文件）：使用 VDMOS 模型而不是 level 1 至 3。'])}
<p><b>引擎有意与 ngspice 不同之处。</b> 一张 level 2 卡带 <code>vmax</code>（速度饱和）且没有 <code>nfs</code>：在平带电压 <code>vbin</code> 与阈值电压之间，ngspice 为饱和电压解一个四次方程，其根会变成负值，于是沟道在没有反型电荷的情况下仍导通一个下降的电流。一张 vto 0.72 V、gamma 0.94 V<sup>½</sup> 的卡（此时 vbin 略低于 0）在 ngspice 中于 Vgs = 0 时导通 47 µA。BetterSPICE 在该区域把饱和电压保持为零，因此器件在阈值以下关断，正如方程和物理所要求（n 沟道关断的 CMOS 输出能达到电源轨：5.000 V，而 ngspice 显示 4.964 V）。阈值以上两者给出的电流到五位有效数字相同。在 ngspice 自身中运行的 level 2 元件（厂商模型的 Simulate，<code>bspice ngspice</code>）仍会显示 ngspice 自己的亚阈值电流。该检查是 <code>verification/circuits/semi/mos_cmos_l2_tran</code> 的已知差异条目（验证列表中为 <code>PASS!</code>，${ref('verify')}）。</p>
<p>没有模型卡的普通 MOSFET 使用 level 1，vto = ±2 V、kp = 0.1 A/V²、lambda = 0.01 /V。如果设置了 <code>rds_on</code> 而未设置 kp，则 kp = 1 / (rds_on · (10 - |vto|))，因此 rds_on 是 10 V 栅极驱动下的导通电阻。</p>
<p><b>默认电容。</b> 没有栅极电容时，栅极会瞬间切换：没有米勒平台，没有需要驱动的栅极电荷。因此新的通用 MOSFET 会以同类真实元件的电容值放置，取自其数据手册，并用栅极电荷测试核对（恒定栅极电流、钳位漏极电流，与数据手册的测量方式一致）。这些值写入元件，因此早先保存的电路保持其结果。</p>
${bullets([
  '<b>enh</b>、<b>dep</b>、<b>4pin</b> N 沟道（2N7000 类，60 V 0.2 A）：cgs 20 pF、cgd 6 pF。P 沟道（BSS84 类，50 V 0.13 A）：cgs 50 pF、cgd 10 pF（数据手册值 Qgs 0.2 nC、Qgd 0.3 nC）。固定的 cgd 是漏极摆幅内的平均 C_rss，因此栅极电荷正确，尽管 C_rss 本身在低电压时更大。',
  '<b>power</b> N 沟道（IRLZ44N 类，55 V 47 A，逻辑电平）：VDMOS，vto 1.5 V、kp 20、rd 7 mΩ、rs 3 mΩ、rg 1.5 Ω、cgs 1.55 nF、cgdmin 40 pF、cgdmax 2.9 nF、a 0.4、cjo 1.4 nF、tt 8 ns。25 V 时 C_iss 1.70 nF、C_rss 151 pF、C_oss 397 pF。44 V、25 A、5 V 下的栅极电荷：Qg 31.5、Qgs 4.8、Qgd 18 nC（数据手册最大值 48、8.6、25）。',
  '<b>power</b> P 沟道（IRF5305 类，-55 V -31 A）：VDMOS，vto -3 V、kp 8、cgs 0.95 nF、cgdmax 2 nF、cjo 1.5 nF。-10 V 时 Qg 42.7、Qgd 23.8 nC（最大值 63、29）。P 沟道元件的 gan 和 sic 符号得到相同的值（这类器件并不生产）。',
  '<b>gan</b>（EPC2045 类，100 V 16 A）：VDMOS，vto 1.4 V、rg 0.6 Ω、cgs 0.76 nF、cgdmax 0.2 nF、cjo 0.8 nF，没有体二极管（它通过沟道反向导通，约 1.6 V，与数据手册的 1.7 V 相符）。5 V 时 Qg 5.3、Qgs 1.8、Qgd 0.8 nC（数据手册 6、1.9、0.8）。',
  '<b>sic</b>（C3M0060065D 类，650 V 37 A）：VDMOS，vto 2.3 V、rg 3 Ω、cgs 1.01 nF、cgdmin 6 pF、cgdmax 1.2 nF、cjo 0.6 nF，体二极管约 5 V。600 V 时 C_rss 9 pF、C_oss 81 pF。400 V 下 0 至 15 V 的 Qg 43.8 nC（数据手册 -4 至 15 V 为 46 nC）。'])}
<p>检查器在通用 MOSFET 或 IGBT 的模型下显示一行低调的说明：其电容值所对应的类别。更大的元件有更大的栅极和输出电容，封装电感（LG、LS、LD，各几 nH）不在元件中：把它画成电感，或指定厂商模型，后者包含全部。没有任何栅极电容的元件（早先保存的）则显示 <i>No gate capacitance set, so the gate switches at once</i>。带厂商模型的元件不显示这行说明。没有设置击穿电压，因此通用元件在其类别以上使用不会钳位：要雪崩请设置 bv。在功率符号上用自己的 level 1 值（cgd、bodyDiode、rds_on 或 level）添加的元件保持 level 1，厂商模型的拟合也是如此。</p>
${fig('mosfet-hint', '通用 MOSFET 的检查器：模型下方低调的说明，结尾是"按额定值设置"。', 'narrow', { crop: false })}
<p>在 N 沟道 MOSFET 上，这行说明以 <b>按额定值设置</b> 结尾，这是一个包含五个类别的菜单，每项都有一款真实元件按其数据手册拟合的值：30 V 5 A（AO3400A）、60 V 30 A（FQP30N06L）、100 V 50 A（IRF3710）、650 V SiC 30 A（C3M0060065D）和 100 V GaN 30 A（EPC2204）。选择后会把整个模型填入，作为一个撤销步骤，并按需要把符号切换为功率、SiC 或 GaN，然后说明会写出该元件名。每一项的栅极电荷都在数据手册的典型值或最大值之内（docs/DEVICES.md 列出它们）。</p>`,
  [['阈值', 'vto', 'V', '2（pmos -2）', '任意。滑块 -10 至 10 V。', SRC.all + '、模型卡', '别名 vt0。'],
   ['跨导', 'kp', 'A/V²', '0.1', '> 0', SRC.q + '、模型卡', ''],
   ['沟道长度调制', 'lambda', '1/V', '0.01', '≥ 0', SRC.q + '、模型卡', '饱和区的输出电导。'],
   ['栅源电容', 'cgs', 'F', '0（放置时 20 pF，P 沟道 50 pF）', '≥ 0', SRC.q, '固定电容（BetterSPICE 特有，非 ngspice）。快速模型：C_iss - C_rss。'],
   ['栅漏电容', 'cgd', 'F', '0（放置时 6 pF，P 沟道 10 pF）', '≥ 0', SRC.q, '固定电容。快速模型：C_rss。'],
   ['导通电阻', 'rds_on', 'Ω', '', '> 0', SRC.insp, '按上文所述设置 kp。'],
   ['体二极管', 'bodyDiode', '0 / 1', 'power、gan、sic 为 1', '', SRC.insp, 'IS 1 pA，N 1。'],
   ['级别', 'level', '', '1', '1 至 3', SRC.card, ''],
   ['体效应', 'gamma, phi', '√V, V', '0, 0.6', '≥ 0, > 0', SRC.card, ''],
   ['电阻', 'rd, rs, rsh, nrd, nrs', 'Ω', '0', '≥ 0', SRC.card, ''],
   ['结', 'is, js, pb, cbd, cbs, cj, mj, cjsw, mjsw, fc', '', 'is 10 fA，pb 0.8 V，其余 0 或 0.5', '', SRC.card, ''],
   ['覆盖电容', 'cgso, cgdo, cgbo', 'F/m', '0', '≥ 0', SRC.card, ''],
   ['工艺', 'tox, uo, nsub, tpg, nss, ld, xj', '', 'tox 无，uo 600 cm²/Vs', '', SRC.card, '给出时推导 vto、gamma、phi 和 kp。'],
   ['Level 2 和 3', 'delta, uexp, ucrit, vmax, neff, nfs, theta, eta, kappa, xl, wd, xw, delvto', '', 'ngspice 默认值', '', SRC.card, ''],
   ['几何', 'l, w, ad, as, pd, ps', 'm, m²', 'l = w = 100 µm', '> 0', SRC.card, '']],
  '<p>VDMOS 卡额外有 vto（默认 ±3 V）、kp（20 或 10 A/V²）、rd、rs、rg 和 rds。还有准饱和（rq、vq）、非线性栅漏电容（cgdmin、cgdmax、a）、cgs 以及内置体二极管（is、n、rb、cjo、vj、m、tt、bv）。未实现：自热和软恢复。新 N 沟道元件空白字段中显示的典型值：vto 1.3 V、kp 0.2 A/V²、cgs 20 pF、cgd 6 pF。</p>')}
${dev({ name: 'JFET（N、P）', type: 'njf, pjf', key: 'J', pins: 'd、g、s', prefix: 'J' },
  '<p>ngspice 的 JFET，含悉尼大学掺杂拖尾参数 b。对于 P 沟道 JFET，vto 按 P 沟道的值输入，耗尽型为正。</p>',
  [['夹断电压', 'vto', 'V', '-2（pjf +2）', '任意', SRC.all + '、模型卡', '快速模型：-|V_GS(off)|。'],
   ['跨导', 'beta', 'A/V²', '1 mA/V²', '> 0', SRC.q + '、模型卡', '快速模型：I_DSS / vto²。'],
   ['沟道长度调制', 'lambda', '1/V', '0', '≥ 0', SRC.insp + '、模型卡', ''],
   ['掺杂拖尾', 'b', '', '1', '', SRC.card, ''],
   ['电阻', 'rd, rs', 'Ω', '0', '≥ 0', SRC.card, ''],
   ['电容', 'cgs, cgd, pb, fc', 'F, V', '0, 0, 1, 0.5', '', SRC.card, ''],
   ['栅结', 'is, n', 'A, -', '10 fA, 1', '', SRC.card, ''],
   ['温度', 'tcv, vtotc, bex, betatce, xti, eg', '', '0, eg 1.11', '', SRC.card, '']])}
${dev({ name: 'IGBT', type: 'igbt', pins: 'c、g、e', prefix: 'Q', cls: '近似' },
  '<p>行为级 IGBT：一个 N 沟道 MOSFET 后面接一个集电极二极管，形成饱和拐点。它没有反向导通能力：需要共封装时请加一个反并联二极管。</p>',
  [['阈值', 'vth', 'V', '5', '任意。滑块 1 至 10 V。', SRC.insp, ''], ['跨导', 'kp', 'A/V²', '1', '> 0', SRC.insp, ''], ['V_CE(sat)', 'vce_sat', 'V', '1.5', '≥ 0', SRC.insp, '约 1 A 时的通态电压尺度。'], ['栅极电容', 'cgs, cgd', 'F', '0（放置时 0.9 nF、0.2 nF）', '≥ 0', SRC.file, '新 IGBT 得到一款 600 V、20 A 元件的值（IKW20N60T：C_ies 1.1 nF、480 V 时 Q_G 120 nC）。cgd 是集电极摆幅内的平均 C_res，因此栅极电荷正确（112 nC）。封装电感画成电感。']])}
`;

// ------------------------------------------------------------------ 模拟 IC 与功能块
export const ics = () => `
<p>这些元件是行为模型：快到足以用于实时仿真，也足够好用于设计，已对照厂商模型和参考电路测量（${ref('concepts#Exact and approximate')}）。指定厂商模型后，Simulate 会改为运行厂商模型。若一次 Simulate 运行因另一个元件的厂商模型而转到 ngspice，没有自己厂商模型的行为元件会被排除并给出警告，因此需要 ngspice 结果时请给每个 IC 都指定厂商模型。</p>
${dev({ name: '运算放大器', type: 'opamp', key: 'U', pins: 'in+、in-、out（3 引脚）、v+、v-（5 引脚）、null1、null2（8 引脚）、en（关断）', prefix: 'U', cls: '近似', variants: '3pin（理想，内部 ±15 V 电源轨）、5pin（电源）、8pin（失调调零引脚，不加载）、sd（带关断）' },
  `<p>一个包含增益、带宽、压摆率、失调、输出摆幅和电源电流的宏模型。受压摆限制的跨导驱动一个主极点，主极点设定为使 DC 增益为 <b>gain</b>、单位增益频率为 <b>gbw</b>。输出跟随其后，限幅在电源减去 <b>rail</b> 之内，并位于 <b>rout</b> 之后。3 引脚变体有内部 ±15 V 电源轨。关断变体在 <b>en</b> 低于 v- + 0.8 V 时关闭输出。</p>`,
  [['增益带宽积', 'gbw', 'Hz', '1 MHz', '> 0。滑块 1 kHz 至 1 GHz。', SRC.q + '、厂商拟合', '单位增益频率。'],
   ['压摆率', 'slew', 'V/s', '1 V/µs', '> 0', SRC.q + '、厂商拟合', '把 0.5 V/µs 键入为 <code>500k</code>。'],
   ['电源轨余量', 'rail', 'V', '0（轨到轨）', '≥ 0', SRC.q + '、厂商拟合', '输出能达到每个电源减去该值。'],
   ['失调', 'vos', 'V', '0', '任意', SRC.q + '、厂商拟合', '输入失调电压。'],
   ['开环增益', 'gain', 'V/V', '10<sup>5</sup>', '> 0', SRC.q + ' (avol_db)', '不是 dB。'],
   ['电源电流', 'iq', 'A', '1 mA', '≥ 0', SRC.q, '5 引脚和关断变体。'],
   ['输出电阻', 'rout', 'Ω', '50', '> 0', SRC.q, '']],
  '<p>理想运放显示的典型值：gain 10<sup>6</sup>、gbw 10 MHz、slew 10 V/µs、rout 1 Ω。通用型：gbw 1 MHz、slew 0.5 V/µs、vos 2 mV、rail 1.5 V。轨到轨：gbw 5 MHz、slew 3 V/µs、rail 20 mV。从元件库放置的厂商运放使用通过运行其模型拟合得到的参数，而 Simulate 运行的是模型本身。</p>')}
${dev({ name: '比较器', type: 'comparator', pins: 'in+、in-、out、v+、v-', prefix: 'U', cls: '近似' },
  '<p>当 V(in+) - V(in-) 上升穿过 +hyst/2 或下降穿过 -hyst/2 时输出翻转，并在 <b>tpd</b> 内于电源之间变化，输出阻抗 10 Ω。<b>opendrain</b> 时它只拉低。</p>',
  [['迟滞', 'hyst', 'V', '0', '≥ 0。滑块 0 至 1 V。', SRC.q, '总迟滞宽度。'], ['传播延迟', 'tpd', 's', '100 ns', '≥ 0', SRC.q, '输出转换时间。'], ['开漏', 'opendrain', '否 / 是', '否', '', SRC.q, '']])}
${dev({ name: '电压基准', type: 'vref', pins: 'out、gnd（串联型）、cathode、anode、ref（并联型）', prefix: 'U', cls: '近似', variants: '默认（串联基准）、shunt（TL431 型）' },
  '<p>串联基准是一个位于 rout 之后的理想电压。并联变体通过从阴极向阳极灌电流把 V(ref) - V(anode) 调整到 v，类似 TL431，需要约 1 V 的余量。</p>',
  [['电压', 'v', 'V', '2.5', '任意。滑块 0.5 至 10 V。', SRC.insp + '、厂商拟合', 'TL431：2.495 V。'], ['输出电阻', 'rout', 'Ω', '0.1', '> 0', SRC.insp, '仅串联基准。']])}
${dev({ name: '555 定时器', type: 'timer555', pins: 'gnd、trig、out、reset、ctrl、thr、dis、vcc', prefix: 'U', cls: '近似' },
  '<p>默认是经典双极型 555。从 vcc 到 gnd 的三个 5 kΩ 电阻把 ctrl 设在电源的 2/3。触发比较器工作在 ctrl/2，阈值比较器工作在 ctrl。一个 SR 锁存器、低于 0.7 V 的复位和放电晶体管构成其余部分：复位优先于触发，触发优先于阈值。输出为高时比 vcc 低约 1.7 V，电源电流为 3 mA。驱动 ctrl 引脚会同时移动两个阈值。556（<code>timer556</code>）是两个这样的定时器共用电源，参数相同。</p>' +
  '<p>检查器没有为它提供字段：右键单击并选择 <b>属性</b>，或按 <b>全部 N 个参数</b>，打开 <b>全部参数</b> 标签页，其中按阈值、输入、输出和电源分组列出下面的键。<b>family</b> 和 <b>tdelay</b>（0.8.1）尚未在那里列出：请在电路文件中、通过 AI 代理设置，或从 555 计算器放置电路，它会为你选的芯片设置它们。设置后会显示在该标签页的 <b>其他</b> 下。</p>',
  [['系列', 'family', '', 'bipolar', 'bipolar (NE555)、cmos (TLC555, LMC555, ICM7555)', SRC.file, '<b>cmos</b> 会把默认值改为 CMOS 555：rdiv 100 kΩ、voh_drop 0 V 和 vol 0 V（轨到轨）、rout 200 Ω（由 TLC555 在 5 V、−1 mA 时的 4.8 V 高电平推得）、iq 180 µA、ithr 和 itrig 10 pA。自己设置的键优先于系列。'],
   ['分压电阻（3 个中的每个）', 'rdiv', 'Ω', '5 kΩ（cmos 100 kΩ）', '≥ 1 Ω', SRC.file, '设定 2/3 和 1/3 电源电平的三个等值电阻。它们也会加载控制引脚。'],
   ['阈值电平', 'kthr', '', '1', '', SRC.file, '相对于控制电压（控制引脚悬空时为电源的 2/3）。高于它时输出变低。'],
   ['触发电平', 'ktrig', '', '0.5', '', SRC.file, '相对于控制电压（电源的 1/3）。低于它时输出变高。'],
   ['复位阈值', 'vreset', 'V', '0.7', '', SRC.file, '低于它时输出保持低电平且放电开启。'],
   ['阈值引脚电流', 'ithr', 'A', '0（cmos 10 pA）', '', SRC.file, '流入阈值引脚的电流（NE555 典型 0.1 µA）。在兆欧级定时电阻时才有影响。'],
   ['触发引脚电流', 'itrig', 'A', '0（cmos 10 pA）', '', SRC.file, '流入触发引脚的电流（NE555 典型 0.5 µA）。'],
   ['高电平低于电源的压降', 'voh_drop', 'V', '1.7（cmos 0）', '', SRC.file, ''],
   ['低电平', 'vol', 'V', '0.1（cmos 0）', '', SRC.file, ''],
   ['输出电阻', 'rout', 'Ω', '10（cmos 200）', '> 0', SRC.file, ''],
   ['放电导通电阻', 'rdis', 'Ω', '10', '> 0', SRC.file, '放电晶体管导通时。'],
   ['输出边沿时间', 'tpd', 's', '100 ns', '> 0', SRC.file, '输出和放电边沿需要的时间。'],
   ['传播延迟', 'tdelay', 's', '0', '≥ 0', SRC.file, '从比较器触发到输出和放电边沿开始。这段时间内电容继续充电或放电，因此每个半周期都会变长：在高频时有影响。由 BetterSPICE 自己的引擎使用，不导出到 ngspice。'],
   ['电源电流', 'iq', 'A', '3 mA（cmos 180 µA）', '', SRC.file, ''],
   ['阈值和触发电平容差', 'kthr_tol, ktrig_tol', '%', '0', '≥ 0', SRC.file, '容差或蒙特卡洛运行对两个电平抽取的器件间离散。556 的两半一起移动。']],
  example('1 kHz 的无稳态多谐振荡器', ['打开 <b>定时</b> 和 555 无稳态示例，或用 RA = 1 kΩ、RB = 6.8 kΩ、C = 100 nF 搭建。', '探测输出和电容。'], '电容在电源的 1/3 与 2/3 之间摆动，输出以 f = 1.44 / ((RA + 2 RB) C) ≈ 990 Hz 翻转。'))}
${dev({ name: '电源功能块', type: 'reg', key: 'B', pins: 'in、out、gnd（iso：in、out、gnd1、gnd2，两侧仅通过 r_iso 和 c_iso 相连）', prefix: 'U', cls: '近似', variants: 'ldo、buck、boost、buckboost、chargepump、iso、ref（种类）' },
  `<p>用于系统级设计的快速平均稳压器：输出以一阶滞后跟随目标，并带电流限制、效率、静态电流和纹波。目标：LDO = min(vset, vin - vdo)。Buck = min(vset, 0.95 vin)。Boost = max(vset, vin - 0.4 V)。Buck-boost 和隔离型 = vset。电荷泵 = mult · vin（-1 反相，2 倍压）。基准 = vset。该功能块低于其 UVLO 时关闭。开关型只有在时间步足够短、能显示纹波时才在 fsw 上叠加三角纹波。LDO 让输入纹波按其 PSRR 衰减后通过。</p>
<p>需要带使能、反馈和开关节点的真实 IC 引脚时，请使用 LDO、buck 和 boost IC（${ref('dev-power#Power ICs')}）。</p>`,
  [['种类', 'kind', '', 'ldo', 'ldo, buck, boost, buckboost, chargepump, iso, ref', SRC.insp, '放置时由变体设定。'],
   ['输出电压', 'vset', 'V', '5', '任意。滑块 0.5 至 48 V。', SRC.insp, ''],
   ['压差', 'vdo', 'V', '0.3', '≥ 0', SRC.insp, 'LDO。'],
   ['电流限制', 'ilim', 'A', '1', '> 0', SRC.insp, ''],
   ['输出电阻', 'rout', 'Ω', '0.05', '> 0', SRC.insp, '负载调整率。'],
   ['静态电流', 'iq', 'A', '1 mA', '≥ 0', SRC.insp, ''],
   ['PSRR', 'psrr_db', 'dB', '60', '≥ 0', SRC.insp, 'LDO 纹波抑制。'],
   ['效率', 'eff', '', '0.9', '0.01 至 1', SRC.insp, '开关型。输入功率 = 输出功率 / eff。'],
   ['开关频率', 'fsw', 'Hz', '500 kHz', '> 0', SRC.insp, '纹波频率。'],
   ['纹波', 'ripple', '', '0.02', '≥ 0', SRC.insp, '峰峰值，占输出的比例。'],
   ['响应时间', 'tau', 's', '20 µs', '> 0', SRC.insp, '输出滞后。'],
   ['电荷泵增益', 'mult', '', '-1（倍压为 2）', '', SRC.file, ''],
   ['UVLO', 'uvlo', 'V', '1', '', SRC.file, '完全工作所需的输入电压。']],
  '<p>各类显示的典型值：LDO vset 3.3 V、vdo 250 mV、iq 55 µA、ilim 750 mA、PSRR 65 dB。Buck 和 buck-boost 5 V、boost 12 V、eff 0.9、fsw 500 kHz、ilim 2 A。</p>')}
<h3>混合信号功能块</h3>
<p>下面的功能块把每个电压都相对于其自身的 <b>gnd</b> 引脚测量。其数字输入在 <b>vth</b>（默认 vhi 的一半）处切换，迟滞为 <b>hyst</b>（默认 vhi 的 2 %），并用 1 GΩ 加载其网络。其输出为 <b>vhi</b>（默认 5 V），位于 <b>rout</b> 之后，边沿平滑，时间为 <b>tr</b>（默认 10 ns）。采样时刻和边沿都是精确断点。它们都会显示在逻辑分析仪中。</p>
${params([['输出高电平', 'vhi', 'V', '5', '任意', SRC.insp, ''], ['输入阈值', 'vth', 'V', 'vhi / 2', '任意', SRC.insp, ''], ['输入迟滞', 'hyst', 'V', 'vhi 的 2 %', '≥ 0', SRC.insp, ''], ['输出电阻', 'rout', 'Ω', '50（DAC、S/H、PID、滤波器、LUT 为 1）', '> 0', SRC.insp, ''], ['边沿时间', 'tr', 's', '10 ns', '> 0', SRC.insp, '']])}
${tbl(['功能块', '类型', '引脚', '作用', '自身参数（默认值）'], [
  ['PWM 发生器', '<code>pwmgen</code>', 'ctrl, out, gnd', '频率为 freq 的锯齿波与控制电压比较。占空比 = (V(ctrl) - vramp_lo) / (vramp_hi - vramp_lo)。', 'freq (100 kHz)、vramp_lo (0 V)、vramp_hi (1 V)、vhi (5 V)、rout (10 Ω)、tr (10 ns)'],
  ['ADC', '<code>adc</code>', 'ain, clk, d0 … d(bits-1), gnd', '以 fs 采样；fs = 0 时在每个 clk 上升沿采样。码值 = round(V / LSB)，LSB = vref / 2<sup>bits</sup>，经过 tconv 后就绪。arch = sigma_delta 时构成带 sinc 抽取的一阶调制器。', 'bits (8)、fs (100 kHz，放置时 1 MHz)、vref (= vhi，放置时 3.3 V)、tconv (半个采样)、osr (64)、arch (sar)'],
  ['DAC', '<code>dac</code>', 'd0 … d(bits-1), out, gnd', '输出 = 码值 · vref / 2<sup>bits</sup>，在 tsettle 内建立。', 'bits (8)、vref (= vhi，放置时 3.3 V)、tsettle (1 µs)、rout (1 Ω)'],
  ['采样保持', '<code>sh</code>', 'in, ctrl, out, gnd', 'ctrl 为高时跟踪，为低时保持在内部 1 nF 电容上。', 'tacq (1 µs)、droop (0 V/s)'],
  ['VCO', '<code>vco</code>', 'ctrl, out, gnd', 'f = f0 + kvco · V(ctrl)，钳位在 fmin 与 fmax 之间，输出为方波。', 'f0 (1 kHz，放置时 100 kHz)、kvco (1 kHz/V，放置时 10 kHz/V)、fmin、fmax、duty (0.5)'],
  ['鉴频鉴相器', '<code>pfd</code>', 'ref, fb, up, dn, gnd', 'ref 边沿置位 up，fb 边沿置位 dn，两者都置位时一起复位。', '无'],
  ['分频器', '<code>divider</code>', 'in, out, gnd', '把输入边沿计数除以 n。', 'n (2)'],
  ['PID 控制器', '<code>pid</code>', 'in, sp, out, gnd', '以 fs 对 e = V(sp) - V(in) 进行离散 PID 运算，带抗积分饱和钳位。', 'kp (1)、ki (0)、kd (0)、fs (10 kHz，放置时 100 kHz)、out_min (0)、out_max (5 V，放置时 1 V)'],
  ['数字滤波器', '<code>filter</code>', 'in, out, gnd', '以 fs 采样，运行 FIR、IIR 或双二阶级联。coeffs：抽头列表、<code>{"b": […], "a": [1, …]}</code>，或每节 <code>[b0, b1, b2, a1, a2]</code>。', 'kind (fir，放置时 iir)、coeffs (无 = 直通)、fs (10 kHz，放置时 100 kHz)'],
  ['查找表', '<code>lut</code>', 'in, out, gnd', 'out = table(V(in))，连续。x 必须递增。两端保持。', 'table ([[0, 0], [1, 1]])、interp (linear, cubic, step)'],
  ['死区发生器', '<code>deadtime</code>', 'in, outA, outB, gnd', 'outA 跟随输入，outB 为其反相，每个上升沿延迟 td。', 'td (100 ns)'],
  ['软启动', '<code>softstart</code>', 'en, out, gnd', 'en 变高时在 tss 内升至 vset，变低时在 tdis 内下降。', 'vset (1 V)、tss (1 ms)、tdis (10 µs)'],
  ['UVLO', '<code>uvlo</code>', 'in, out, gnd', '高于 von 时输出为高，低于 voff 时为低，经过 tpd。', 'von (4.5 V)、voff (von - 0.5 V)、tpd (100 ns)'],
  ['过流保护', '<code>ocp</code>', 'cs, out, gnd', 'V(cs) ≥ vth 持续 tdelay 时故障。锁存，或在 tretry 后重试。', 'vth (0.1 V)、tdelay (1 µs)、latch (1)、tretry (1 ms)、invert (0)'],
  ['状态机', '<code>fsm</code>', 'in0 …, out0 …, gnd', '状态带输出位，转移带基于输入的条件和可选的驻留时间。', 'inputs (2)、outputs (2)、states、transitions、initial、clk (0 = 事件驱动)'],
], 'blocks')}

<h3>编辑滤波器、查找表和状态机</h3>
<p>滤波器系数、查找表和状态机在检查器中以表格编辑，位于功能块自身字段下方，外观与 PWL 点表相同。你不需要写 JSON。以 JSON 文本存储它们的旧电路也会在表格中打开。</p>
${tbl(['功能块', '检查器显示的内容'], [
  ['数字滤波器', '表格随 <b>种类</b> 变化。<b>FIR</b>：每个抽头 <b>h</b> 一行，下方是抽头之和（DC 增益）。<b>IIR</b>：一张分子 <b>b</b> 表、一张分母 <b>a</b> 表，下方是差分方程。<b>a[0]</b> 不能为 0。<b>双二阶</b>：各节的表格，列为 <b>b0 b1 b2 a1 a2</b>（a0 = 1），级联运行。'],
  ['查找表', '两列，<b>输入 (V)</b> 和 <b>输出 (V)</b>，至少两行。行会按输入自动排序，表格之外保持端点值。'],
  ['状态机', '<b>状态</b>：每个状态的名称和输出位（out0 在前，位数与 <b>输出</b> 相同），以及初始状态的 <b>起始于</b> 列表。<b>转移</b>：每条两行。第一行有 <b>从</b>（某个状态，或 <b>*</b> 表示任意）和 <b>到</b>。第二行有 <b>经过</b>（驻留时间，如 <code>5m</code>）和 <b>当</b>（基于 in0、in1 … 的条件，空表示总是）。'],
], 'fields')}
${bullets([
  '每个单元格接受带 SI 前缀的数字（<code>1k</code>、<code>5m</code>）。按 Enter 或 Tab 应用，按 Esc 恢复存储的值。行上的 <b>+</b> 在其后插入该行的副本，<b>×</b> 删除它，<b>+ 添加行</b>（<b>+ 添加状态</b>、<b>+ 添加转移</b>）追加一个。一次修改是一个撤销步骤。',
  '重命名状态会同时重命名转移中和 <b>起始于</b> 中的它。删除状态会删除使用它的转移。',
  '错误的条目不会被保存。一行红字会说明原因：状态名必须是字母、数字和下划线，且唯一。输出位的 0 和 1 个数必须与"输出"所说的一致。时间必须为 0 或更大。条件只能使用 in0 …、<code>!</code>、<code>&amp;&amp;</code>、<code>||</code>、括号、<code>true</code> 和 <code>false</code>。',
])}
${pair('insp-filter', '一个 IIR 数字滤波器：分子 b 和分母 a 以表格显示。', 'insp-fsm', '一个状态机：带输出位的状态、起始状态，以及每条两行的转移。')}
<h4>状态机示例</h4>
${code(`"states": [ { "name": "idle", "out": "00" }, { "name": "run", "out": "10" }, { "name": "done", "out": "01" } ],
"transitions": [
  { "from": "idle", "to": "run",  "when": "in0 && !in1" },
  { "from": "run",  "to": "done", "after": 0.002 },
  { "from": "*",    "to": "idle", "when": "in1" } ]`)}
<p>同一个状态机在文件中的写法。条件使用 <code>in0</code>、<code>in1</code> …、<code>true</code>、<code>false</code>、<code>!</code>、<code>&&</code>、<code>||</code> 和括号。<code>after</code> 是转移可能触发前在该状态中停留的时间。第一条匹配的转移生效。<code>"*"</code> 匹配所有状态。</p>
<h3>通用 IC 框（子电路）</h3>
${tbl(['类型', '键', '引脚', '变体', '类别'], [['<code>subckt</code> (X)', k('X'), '由其引脚定义，例如 <code>1:l 2:l 3:r 4:r</code>', '无', '近似']], 'facts')}
<p>一个带任意数量引脚、用于厂商子电路的框。它是元件库中唯一的 <b>通用 IC</b> 图块。<code>pinout</code> 按 name:side（l、r、t、b）列出引脚，<code>title</code> 绘制在框内。在检查器中它们对应 <b>引脚</b> 字段（每个引脚一项，显示数量、名称和所在边）和 <b>符号上的标题</b>。可以在其中键入空格，离开字段时文本会被整理。<b>指定模型</b> 接受厂商子电路，<b>移动引脚</b> 打开符号编辑器以把引脚拖到新位置。没有模型时其引脚为开路，并警告 <code>W_NO_MODEL</code>。双击它，或右键单击并选择 <b>编辑子电路</b>，可以自己构建其内部：它变成一个每个引脚一个端口的图纸（${ref('sheets#Editing a subcircuit')}）。带厂商模型且没有行为等效物时，它只在 Simulate 中运行，实时仿真会让其引脚开路并给出消息。带 <code>equiv</code>（一个行为元件和引脚列表）时，实时仿真运行该等效物。从元件库放置厂商模型通常会把其作为拟合后的器件类型放置，因此 IC 框主要用于有自己引脚的模型。</p>
`;

// ------------------------------------------------------------------ 数字器件（核心门；系列见 devices-ext）
export const digital = () => `
<p>BetterSPICE 有两类数字元件。下面的简单门没有电源引脚，在其电源参数的一半处切换。逻辑系列（74HC、74LS、CD4000 等）有真实的电源引脚、真实阈值和输出驱动（${ref('digital#Logic families')}）。两者都与电路其余部分在同一模拟仿真中运行，因此边沿有真实的上升时间和真实负载。</p>
${dev({ name: '简单门、触发器和计数器', type: 'not, and, or, nand, nor, xor, dff, counter4', pins: 'not：in、out。门：in1、in2、out。dff：d、clk、q、qn。counter4：clk、q0 … q3', prefix: 'U', cls: '近似' },
  '<p>电源是参数 <b>vdd</b>。输出以地为参考，位于 rout 之后。输入高于 vdd/2 时为高，没有迟滞，也没有输入电流。每个输出边沿在输入穿越后半个传播延迟开始，持续一个 tpd。D 触发器在时钟上升沿采样 d。计数器对时钟上升沿计数，并从 15 回绕到 0。q0 是最低位。</p>',
  [['电源', 'vdd', 'V', '5', '> 0。滑块 1 至 15 V。', SRC.insp, '高电平和阈值的基准。'], ['传播延迟', 'tpd', 's', '10 ns', '≥ 0', SRC.insp, ''], ['输出电阻', 'rout', 'Ω', '50', '> 0', SRC.file, '']],
  note('输入需要驱动。', '门输入不吸取电流，因此只连有门输入的网络没有 DC 通路，会被报告为悬空。请驱动每个输入，或把它接到电源。'))}
${dev({ name: '触发器与锁存器（JK、T、D 锁存、SR 锁存）', type: 'jkff, tff, dlatch, srlatch', pins: 'jkff：j、clk、k、set、rst、q、qn。tff：t、clk、set、rst、q、qn。dlatch：d、en、q、qn。srlatch：s、r、q、qn', prefix: 'U', cls: '近似' },
  '<p>与 D 触发器相同的电气模型：电源 <b>vdd</b>，输入高于 vdd/2 为高，输出位于 rout 之后，每个输出边沿在输入后半个传播延迟开始并持续一个 tpd。四者上电时 q 都为低。</p>' +
  '<p><b>JK 触发器</b>在时钟上升沿动作：J 和 K 都为低时保持，J 为高时置位，K 为高时复位，两者都为高时翻转。<b>T 触发器</b>在 t 为高时的上升沿翻转，t 为低时保持。两者都有异步 <b>set</b>（S）和 <b>reset</b>（R），高有效。悬空的 set 或 reset 引脚读为低，因此可以保持不连接。set 和 reset 同时有效会使 q 和 qn 都为高，与 74xx 器件一样，释放后存储的位会恢复。</p>' +
  '<p><b>D 锁存器</b>在 en 为高时透明：q 跟随 d。en 为低时保持。<b>SR 锁存器</b>是一对交叉耦合的 NOR 门：s 置位，r 复位，两者都为低时保持。s 和 r 都为高是禁止输入：q 和 qn 都为低。最后释放的输入生效。同一瞬间释放时，锁存器稳定为复位。真实的门对此时会进入亚稳态，可能稳定到任一方向。</p>',
  [['电源', 'vdd', 'V', '5', '> 0。滑块 1 至 15 V。', SRC.insp, '高电平和阈值的基准。'], ['传播延迟', 'tpd', 's', '10 ns', '≥ 0', SRC.insp, ''], ['输出电阻', 'rout', 'Ω', '50', '> 0', SRC.file, '']],
  note('已对照 ngspice 检查。', '这四个元件在随机输入序列上与 ngspice 的 XSPICE 触发器以及一对 XSPICE NOR 门比较。与 D 触发器一样，它们在 ngspice 导出中写为注释。'))}
${digitalExt()}
`;

// ------------------------------------------------------------------ 可编程控制功能块
export const ctrl = () => `
<p><b>控制器（代码）</b> 功能块（<code>ctrl</code>）以固定速率运行一段短程序：它采样模拟输入，运行你的代码，并用 PWM、数字电平或模拟电平驱动输出。数字电源环路、电机控制器或电池充电器可以与其功率级一起仿真。代码用 Rhai 编写，这是一种读起来像 Rust 或 JavaScript 的小型脚本语言。</p>
<p>要驱动具名引脚并支持 GPIO、UART、I²C、SPI 和 CAN 的程序，请改用微控制器及其自己的小语言（${ref('mcu')}）。控制功能块仍是固定速率控制环路、带死区的互补 PWM 和 ADC 触发的选择。</p>
${fig('console-code', '一个数字 PI buck 变换器：检查器中的代码标签页，以及控制台中的 log() 输出。')}
<h3>引脚与参数</h3>
${tbl(['类型', '键', '引脚', '变体', '类别'], [['<code>ctrl</code> (U)', '<span class="dim">元件库</span>', 'ain0 … ain(inputs-1)、out0 … out(outputs-1)、gnd', '无', '近似']], 'facts')}
${params([
  ['模拟输入', 'inputs', '', '2', '0 至 64（检查器中 16）', SRC.insp, 'ain 引脚的数量。'],
  ['输出', 'outputs', '', '2', '0 至 64（检查器中 16）', SRC.insp, 'out 引脚的数量。'],
  ['更新速率', 'fs', 'Hz', '100 kHz', '> 0。滑块 10 Hz 至 10 MHz。', SRC.insp, 'step() 每 1/fs 运行一次，第一次在 t = 0。'],
  ['ADC 位数', 'bits', '', '12', '1 至 32（检查器中 24）', SRC.insp, '输入分辨率。'],
  ['ADC 基准', 'vref', 'V', '3.3', '> 0', SRC.insp, '输入满量程。'],
  ['输出高电平', 'vhi', 'V', '3.3', '≥ 0', SRC.insp, 'PWM 和 dout 的高电平。dac() 钳位在 0 … vhi。'],
  ['输出电阻', 'rout', 'Ω', '50', '> 0', SRC.insp, ''],
  ['边沿时间', 'tr', 's', '10 ns', '> 0', SRC.insp, ''],
  ['代码', 'code', '文本', '一个 PI 调节器', '', '代码标签页', 'Rhai 脚本。'],
])}
<p>每个输入都是高阻（到 gnd 引脚 1 MΩ），并相对于 gnd 读取。采样会被量化：码值 = round(clamp(V, 0, vref) / vref · (2<sup>bits</sup> - 1))，<code>ain[k]</code> 是该码值换算回电压。输出是以 gnd 引脚为参考的电压源。</p>
<h3>代码标签页</h3>
<p>检查器显示 <b>参数</b> 和 <b>代码</b> 两个标签页。代码编辑器有行号和语法着色，用红色标记错误行，按 Tab 插入四个空格。离开编辑器或按 ${k('Ctrl+S')} 时应用修改。编辑器下方的行会显示 <b>No script errors</b>、<b>Edited · applies when you leave the editor or press Ctrl+S</b>，或错误信息。编辑代码会保留脚本状态，因此 <code>init</code> 不会再次运行。</p>
<h3>你编写的函数</h3>
${tbl(['函数', '运行时机'], [
  ['<code>fn init(s)</code>', '可选。一次，在第一步之前。<code>s</code> 是一个在调用之间保留内容的映射：通过赋值创建字段，<code>s.integ = 0.0;</code>。'],
  ['<code>fn step(s, t, ain)</code>', '必需。每 1/fs 一次。<code>t</code> 是时间（秒），<code>ain</code> 是输入电压数组。'],
  ['<code>fn on_adc(s, ch, v)</code>', '当用 adc_config 设置的输入完成一次转换时。'],
  ['<code>fn on_comp(s, ch, high)</code>', '当用 comp_config 设置的比较器穿越时，在精确时刻。'],
  ['<code>fn on_edge(s, pin, rising)</code>', '在任何输入的每个边沿。它的存在会使每个输入同时成为数字输入（阈值 vref/2）。'],
  ['<code>fn <i>name</i>(s, t)</code>', '用 timer_every 注册的定时器回调。'],
])}
<p>只有函数参数和 <code>s</code> 存在。未知变量是错误。没有全局常量：请使用 <code>pi()</code>。</p>
<h3>你调用的函数</h3>
${tbl(['调用', '作用'], [
  ['<code>pwm(ch, freq, duty)</code>', '输出 ch 上的边沿对齐 PWM。duty 为 0 至 1。正在运行的通道会在下一个周期采用新值。'],
  ['<code>timer_pwm(ch, freq, duty, opts)</code>', '一个完整定时器。opts：<code>complementary</code>（一个带反相信号的第二通道）、<code>deadtime</code>（秒，延迟两者的每个上升沿）、<code>center_aligned</code>（true 或 false）、<code>phase</code>（周期的 0 至 1）。'],
  ['<code>pwm_off(ch)</code>', '逐周期限制：输出立即变低，并保持到下一个周期。'],
  ['<code>dout(ch, b)</code>', '一个数字电平：true 为 vhi，false 为 0。停止该通道的 PWM。'],
  ['<code>dac(ch, volts)</code>', '一个模拟电平，钳位在 0 … vhi。停止该通道的 PWM。'],
  ['<code>timer_every(period, "name")</code>', '每隔 period 秒在精确时刻调用 <code>fn name(s, t)</code>。最多 16 个定时器。'],
  ['<code>adc_config(ch, opts)</code>', '输入 ch 自行转换：opts 为 <code>bits</code>、<code>fs</code>，或 <code>trigger</code> = <code>"pwm0_start"</code>、<code>"pwm0_mid"</code>、<code>"pwm0_end"</code>，以便与某个 PWM 通道同步采样。会调用 on_adc。'],
  ['<code>comp_config(ch, opts)</code>', '某个输入上的比较器 ch（0 至 15）：opts 为 <code>ain</code>、<code>threshold</code>（V，默认 1）、<code>hyst</code>（V，默认 0）。会调用 on_comp。'],
  ['<code>log(msg)</code>、<code>print(msg)</code>', '控制台标签页中的一行。'],
  ['<code>clamp(x, lo, hi)</code>、<code>sat(x, lo, hi)</code>、<code>min</code>、<code>max</code>', '限幅。'],
  ['<code>pi()</code>、<code>sqrt</code>、<code>exp</code>、<code>ln</code>、<code>sin</code>、<code>cos</code>，以及 Rhai 的浮点方法（<code>abs</code>、<code>floor</code>、<code>round</code>、<code>tan</code>、<code>atan</code>、<code>log10</code>、<code>to_int</code>、<code>to_float</code>）', '数学函数。'],
  ['<code>q15(x)</code>、<code>q15_to_f(q)</code>、<code>q15_mul</code>、<code>q15_add</code>、<code>q15_sub</code>', '带饱和的 Q15 定点运算，与 DSP 固件相同。'],
])}
<h3>限制与错误</h3>
<p>每次调用最多运行 100 000 次操作。脚本错误会成为带行列号的 <code>E_SCRIPT</code> 诊断，例如 <i>"U3 line 4 col 18: Variable not found: erro"</i>，并停止该功能块，直到代码修复。缺少 step 函数、输出通道不存在和未知触发都会以同样方式报告。控制台保留最后 5000 行。</p>
<h3>默认程序</h3>
${code(`fn init(s) {
    s.integ = 0.0;
}

fn step(s, t, ain) {
    let err = 5.0 - ain[0] * 6.0;            // output divided by 6 on ain0
    s.integ = clamp(s.integ + 0.002 * err, 0.0, 0.95);
    let duty = clamp(s.integ + 0.05 * err, 0.0, 0.95);
    pwm(0, 200e3, duty);                     // 200 kHz PWM on out0
    dout(1, err > 0.5);                      // out1 high while regulating up
}`)}
${example('每毫秒打印一次占空比', ['打开 <b>数字控制</b>，即数字 PI buck。', '选中控制器，打开代码标签页，在 init 中加入 <code>timer_every(1e-3, "report");</code>，并加入函数 <code>fn report(s, t) { log("integ=" + s.integ); }</code>。', '按 ' + k('Ctrl+S') + ' 并打开控制台标签页。'], '每毫秒一行，显示积分器在输出达到 5 V 时逐渐稳定。')}
<p>浏览器备用引擎运行 Rhai 的一个子集，没有 adc_config、comp_config 和 timer_every。通常使用的 WebAssembly 引擎会运行全部功能。</p>
`;
