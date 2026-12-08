// 第五、六部分的参考章节：文件格式、AI 代理、命令行、诊断、环境变量。
import { tbl, k, note, bullets, steps, example, fields, code, ref, esc, fig, m } from '../lib.mjs';

// ------------------------------------------------------------------ 文件与格式
export const files = () => `
<p>BetterSPICE 把所有内容都保存在纯 JSON 文本文件里，你可以阅读、做 diff，也可以纳入版本控制。三种格式都是 UTF-8。记事本保存的带字节顺序标记的文件可以正常打开。UTF-16、二进制文件以及超过 64 MB 的文件会被拒绝，并给出一条说明原因的消息。保存文件时，BetterSPICE 不认识的键会保留下来，这样其他工具可以存放自己的数据。</p>
${tbl(['扩展名', '是什么', '用什么打开'], [
  ['<code>.bsc</code>', '一个电路', '双击、' + m('File', 'Open') + '、命令行、AI 代理'],
  ['<code>.bspart</code>', '一个元件：标识、数据手册数值、引脚、可选的符号和 SPICE 模型', '双击（加入我的元件）、元件向导、<code>bspice parts</code>'],
  ['<code>.bssym</code>', '一个原理图符号', '双击（加入我的元件）、符号编辑器'],
  ['<code>.cir</code>', '一个 ngspice 网表，由 Export SPICE netlist 写出', '<code>bspice ngspice</code>、ngspice'],
  ['<code>.verify.json</code>', '一个验证电路的设置', '<code>bspice verify</code>'],
])}
<h3>保存</h3>
${bullets([
  '保存时先写入一个临时文件，再替换旧文件，所以崩溃不会留下写了一半的电路。',
  '桌面应用会监视打开的文件：如果其他程序（AI 代理、文本编辑器或 git）改动了它，电路会就地重新加载，作为一步撤销，改动的元件会闪烁。它自己的保存不会触发重新加载。',
  '层次化图页保存在电路文件内部，或作为旁边的独立文件保存。',
  '电路用到的自定义符号和元件文件会被复制进电路，所以换一台电脑也能打开。',
])}
<h3>电路文件（.bsc）</h3>
${tbl(['键', '类型', '含义'], [
  ['<code>bsc</code>', '1', '格式版本。必需。'],
  ['<code>name</code>, <code>description</code>, <code>category</code>', 'text', '标题、一句说明该关注什么的话，以及示例分类。'],
  ['<code>sim</code>', 'object', '仿真设置，见下文。'],
  ['<code>parts</code>', 'list', '各个元件。'],
  ['<code>wires</code>', 'list of [x1, y1, x2, y2]', '以网格单位表示的导线线段。只有端点相连。'],
  ['<code>labels</code>', 'list of {name, at}', '网络标签。同一图页上同名即同一网络。'],
  ['<code>power</code>', 'list of {net, at, style}', '电源标志，按名称全局有效。style：bar、arrow、gnd、chassis。'],
  ['<code>globals</code>, <code>ports</code>', 'list of {name, at}', '全局标签，以及子图页内部的图页端口。'],
  ['<code>probes</code>', 'list', '示波器探头：{label, kind (v, vd 或 i), at, ref, part, pin, scope, color, value, tag}。<code>value: true</code> 会在探头的标签里显示实时值。<code>tag: [dx, dy]</code> 是标签的位置，以网格单位表示，从被探测点算起（缺省：探头旁边）。<code>color</code> 是曲线颜色。'],
  ['<code>graphics</code>', 'list', '文本、线、矩形、圆、圆弧、折线。没有电气含义。'],
  ['<code>sheets</code>', 'list', '层次化图页：{id, name, file 或 doc, at, size, pins}。'],
  ['<code>buses</code>, <code>busEntries</code>', 'list', '绘图辅助。它们从不连接。'],
  ['<code>symbols</code>, <code>partDefs</code>', 'object', '嵌入电路中的自定义符号和元件文件。'],
])}
${tbl(['sim 键', '含义'], [
  ['<code>dt</code>', '实时引擎的最大时间步长，单位为秒。'],
  ['<code>speed</code>', '起始时基：每真实秒对应的仿真秒数。'],
  ['<code>start</code>', '<code>"rest"</code>：实时仿真从 0 V 开始，电容为空（上电状态）。缺省或 <code>"op"</code>：从 DC 工作点开始。新建电路写入 <code>"rest"</code>。Simulate > Start at rest (power-on) 可切换它。仅对实时仿真有效：Simulate 不使用它。'],
  ['<code>vRange</code>', '导线颜色达到满色时的电压。'],
  ['<code>simulate</code>', '{stop, maxStep, method, uic, options}：瞬态设置，<code>bspice tran</code> 也使用它。<code>method</code> 为 trap、gear 或 be。<code>uic: true</code> 始终从 0 V 开始。<code>options</code> 是由 ngspice <i>name=value</i> 选项组成的字符串（' + ref('accurate#Settings saved in the circuit') + '）。'],
  ['<code>ac</code>', '{source, fStart, fStop, ppd, out}：AC 设置。'],
])}
<p>元件是 <code>{id, type, variant, pins, p}</code>：位号、器件类型、符号变体、按器件列举顺序排列的引脚点，以及以 SI 单位表示的参数。元件还可以有 <code>sliders</code>（检查器中的滑块范围）；自定义符号则有 <code>symbol</code> 和 <code>symPins</code>。模型引用放在 <code>p</code> 中：<code>model</code>、<code>lib</code>、<code>libSource</code>、<code>modelId</code>、<code>modelLine</code>、<code>pinmap</code>。</p>
<p>微控制器（<code>mcu</code>）把程序保存在 <code>p.code</code> 中，即 MCU 语言的文本（${ref('mcu')}）。它的引脚来自该文本中的 <code>pin</code> 和 <code>bus</code> 行，代码改变时元件的 <code>pins</code> 会重新排布。存储器、闪存和 RTC 芯片以及 USB-UART 桥接器都是 <code>chip</code> 元件，变体为 <code>eeprom</code>、<code>spi_flash</code>、<code>rtc</code> 和 <code>usb_uart</code>。桥接器把设置保存在 <code>p.baud</code>、<code>p.send</code>、<code>p.send_at</code>、<code>p.eol</code>、<code>p.dtr</code>、<code>p.rts</code> 和 <code>p.flow</code> 中。电池把化学体系保存在 <code>variant</code> 中，把起始电量保存在 <code>soc</code> 中。</p>
${tbl(['元件（类型）', '引脚', '<code>p</code> 中的键'], [
  ['PWL 源（<code>vpwl</code>）', '+, -', '<code>points</code> [[t, v], …]，单位为 s 和 V。<code>td</code>，时间偏移，单位 s（默认 0）。<code>r</code>，重复时间，单位 s，是最后一个点之前的一个时刻（缺省：各点只播放一次；0：整个列表重复）。SPICE <code>PWL(…) r=… td=…</code>。'],
  ['电压控制源（<code>vcvs</code>、<code>vccs</code>）', '+, -, c+, c-', '<code>gain</code>（V/V）、<code>gm</code>（S）。'],
  ['电流控制电压源（<code>ccvs</code>）', '+, -, s+, s-', '<code>rt</code>，单位 Ω（默认 1000）。检测流入 s+ 并从 s- 流出的电流。SPICE <code>H</code> 搭配一个 0 V 源。'],
  ['电流控制电流源（<code>cccs</code>）', '+, -, s+, s-', '<code>gain</code>，单位 A/A（默认 1）。SPICE <code>F</code> 搭配一个 0 V 源。'],
  ['脉冲源（<code>vpulse</code>）', '+, -', '<code>v1</code>、<code>v2</code>、<code>delay</code>、<code>rise</code>、<code>fall</code>、<code>width</code>、<code>period</code>。时间必须为 0 或更大。边沿或宽度超过周期会警告 <code>W_PARAM</code>。'],
  ['数字滤波器、查找表、状态机（<code>filter</code>、<code>lut</code>、<code>fsm</code>）', 'in, out, gnd; in0 …, out0 …, gnd', '<code>coeffs</code>、<code>table</code> [[in, out], …]、<code>states</code> [{name, out}]、<code>transitions</code> [{from, to, after, when}]、<code>initial</code>。检查器以表格形式编辑它们。'],
  ['MCU（<code>mcu</code>）', '来自代码', '<code>code</code>。互补输出在其中声明：<code>pin LO complement HI dead 200ns</code>。'],
], 'fields')}
<p> 正弦源可以带 <code>delay</code>。用 <b>Edit subcircuit</b> 创建的图页是 <code>sheets</code> 中的普通条目，内部内容放在 <code>doc</code> 中。</p>
${code(`{
  "bsc": 1,
  "name": "RC step",
  "sim": { "simulate": { "stop": 0.005, "maxStep": 1e-5 } },
  "parts": [
    { "id": "V1", "type": "vdc", "pins": [[0, 0], [0, 6]], "p": { "v": 1 } },
    { "id": "R1", "type": "res", "pins": [[0, 0], [6, 0]], "p": { "r": 1000 } },
    { "id": "C1", "type": "cap", "pins": [[6, 0], [6, 6]], "p": { "c": 1e-6 } },
    { "id": "GND", "type": "gnd", "pins": [[3, 6]] }
  ],
  "wires": [[0, 6, 3, 6], [3, 6, 6, 6]],
  "labels": [{ "name": "OUT", "at": [6, 0] }]
}`)}
<h4>网络是如何形成的</h4>
${bullets([
  '同一网格点上的引脚、导线端点、标签、标志和端口属于同一个网络。导线中间的点不连接。编辑器会在 T 形处把导线断开。',
  '同名的标签、标志和端口互相连接。全局标签和电源标志跨图页连接，标签和端口只在本图页内连接。',
  '地包括每个 gnd 元件、style 为 gnd 或网络名为 GND 的标志，以及名为 GND 或 0 的标签。',
  '网络名来自标签和标志。未命名的网络以它的第一个点命名，例如 <code>N@12,4</code>。在图页内部，名称会加上图页前缀 <code>S1/</code>。',
  '引脚电流以流入元件为正。',
])}
<h3>元件文件（.bspart）</h3>
<p>元件文件依据数据手册描述一个真实元件。数据手册给出时，每个数值都有最小值、典型值和最大值，以及单位、测试条件和来源页码。</p>
${tbl(['部分', '内容'], [
  ['<code>bspart</code>', '"1.0"。必须是第一个键。'],
  ['<code>kind</code>', '模板，例如 <code>regulator.ldo</code>。它决定器件类型和字段（' + ref('templates') + '）。'],
  ['<code>identity</code>', 'mpn（必需）、manufacturer、family、description、aliases、lifecycle、tags。'],
  ['<code>package</code>', 'name、mounting（smd、tht、chassis、module）、pins（number、name、function）、fields。'],
  ['<code>electrical</code>、<code>noise</code>、<code>thermal</code>', '各个数值。每项包含：min、typ、max、unit、conditions、source {page, table, row, figure}、unverified、note。'],
  ['<code>curves</code>', '从数据手册图表读取的点，按 x 排序。'],
  ['<code>model</code>', 'live（device、variant、覆盖派生值的 parameters、pin map）和 spice（file、sha256、name、type、dialect、pins、encrypted）。'],
  ['<code>provenance</code>', 'datasheet（file、sha256、url、revision、date）、author、created、tool、verified_by、notes。'],
  ['<code>symbol</code>', '可选的自定义符号，与 .bssym 中相同。'],
])}
${code(`"vdo": { "typ": 0.25, "max": 0.4, "unit": "V",
         "conditions": { "iout": 0.6, "ta": 25 },
         "source": { "page": 4, "table": "Electrical Characteristics", "row": "Dropout Voltage" } }`)}
<p>规则：单位是 SI 基本单位（存 0.25 V，绝不存 250 mV），min ≤ typ ≤ max，每个数值都落在其字段的合理范围内，引脚编号唯一，每个仿真引脚都对应一个封装引脚。只写一个数字是典型值的简写。实时模型使用典型值，或 min 与 max 的中点。<code>bspice parts validate</code> 检查文件并逐一指出问题，例如 <i>"electrical.vout: min 3.4 V is greater than typ 3.3 V, expected min ≤ typ ≤ max"</i>。模板中的 TODO 占位符在填写之前会产生 <code>E_PART_TODO</code>。</p>
<h3>符号文件（.bssym）</h3>
<p>符号是 20 px 网格上的轮廓，原点靠近本体中心，y 轴向下。引脚连接点是整数网格单位，绘图可以使用十分之一单位。</p>
${tbl(['键', '含义'], [
  ['<code>bssym</code>', '1，在独立文件中。'], ['<code>id</code>', '小写字母、数字、点、短划线和下划线。元件通过 id 引用它。'],
  ['<code>name</code>, <code>description</code>, <code>title</code>, <code>titleAt</code>', '元件库文本，以及本体中的粗体标题。'], ['<code>body</code>', '[x0, y0, x1, y1]：本体框。'],
  ['<code>pinNames</code>, <code>pinNumbers</code>', 'inside 或 hidden、outside 或 hidden。'],
  ['<code>pins</code>', '{name, number, at, side (l, r, t, b), role, length, shape, hideName}。'],
  ['<code>graphics</code>', 'line、polyline、rect、circle、arc、text，带 width 和 dash。无填充。'],
  ['<code>variants</code>', '元件用 symVariant 选择的备选图形。'],
])}
${code(`{ "bssym": 1, "id": "ap2112", "name": "AP2112 LDO", "body": [-3, -2, 3, 2], "title": "AP2112",
  "pins": [
    { "name": "VIN",  "number": "1", "at": [-5, -1], "side": "l", "role": "power_in" },
    { "name": "EN",   "number": "3", "at": [-5,  1], "side": "l", "role": "in" },
    { "name": "GND",  "number": "2", "at": [ 0,  4], "side": "b", "role": "power_in" },
    { "name": "NC",   "number": "4", "at": [ 5,  1], "side": "r", "role": "nc" },
    { "name": "VOUT", "number": "5", "at": [ 5, -1], "side": "r", "role": "power_out" } ] }`)}
`;

// ------------------------------------------------------------------ AI 代理
const TOOLS = [
  ['open_circuit', 'path 或 json', '打开一个电路，相当于 File > Open。'], ['get_circuit', '', '电路、文件、选区和视图。'],
  ['save_circuit', 'path', '保存它。'], ['apply', 'ops', '把一组编辑作为一步撤销来应用。'],
  ['add_part', 'type, id, at, rot, mirror, variant, pins, p', '放置一个元件。带 p.modelId 时采用目录模型的实时数值。'],
  ['add_wire', 'a, b, via', '画一条导线。斜线会变成两段。'], ['set_param', 'id, key, value', '设置参数、变体或位号。'],
  ['delete', 'ids', '删除元素。'], ['move', 'ids, dx, dy', '移动元素，导线跟随。'],
  ['select', 'ids', '在你的视图中选中（仅应用）。'], ['view_focus', 'ids 或 points', '把你的视图平移到那里，除非你关闭了 Follow AI（仅应用）。'],
  ['view_set', 'zoom, center', '设置你的视图（仅应用）。'], ['open_panel', 'name', 'inspector、diagnostics、activity、scope、bode、fft、examples、palette、wizard、simsetup、about、shortcuts（仅应用）。'],
  ['set_mode', 'mode', 'schematic、analysis 或 split（仅应用）。'], ['show_trace', 'probe', '显示某个探头的曲线（仅应用）。'],
  ['annotate', 'at, text', '在原理图上钉一条注释（仅应用）。'], ['run_live', 'speed', '运行实时仿真（仅应用）。'], ['pause', '', '暂停它（仅应用）。'],
  ['simulate', 'analysis, stop, maxStep, source, out, at, fStart, fStop, ptsPerDec, start, step', '运行 op、tran、ac、dc、noise、pz 或 loopgain；厂商模型用 ngspice 或 PSpice，并返回信号和测量值。noise 和 pz 需要 out，即输出网络。loopgain 需要 at，即断点。像 10m 这样的工程文本数值会被接受。'],
  ['run_analysis', '同 simulate，另有 out, all, start', '在你所看到的分析视图中运行该分析。'],
  ['get_measurements', 'names', '实时探头值，以及上一次运行的 min、max、mean、RMS、峰峰值和最终值。'],
  ['get_waveform', 'name, maxPoints, from, to', '某个信号的数据，抽稀到 maxPoints（500）。'], ['get_diags', '', '诊断信息。'],
  ['screenshot', '', '你的画布图片；没有窗口时则是一张渲染图。'],
  ['list_parts', 'query', '元件库中的元件文件。'], ['parts_list', 'query, kind, source', '我的元件和元件库。'], ['parts_get', 'id', '一个元件或符号及其数据。'],
  ['create_part', 'bspart, replace', '校验一个元件文件，并保存到我的元件和电路中。'], ['create_symbol', 'symbol, replace', '保存一个符号。'],
  ['place_part', 'partRef, at, rot, mirror, id, p', '从我的元件或元件库放置一个元件（仅应用）。'], ['symbols_list', 'builtin', '符号，可选包括内置符号。'],
  ['list_examples', 'query, category, offset, limit', '示例电路。'], ['open_example', 'path 或 name, newTab', '把示例作为未保存的副本打开；除非当前标签为空，否则在新标签中打开。'],
  ['import_file', 'path 或 name 与 base64, flat, addSupplies, open', '导入 KiCad 或 EasyEDA Pro 文件。'],
  ['get_report', 'out, fftProbe, maxChars', '写出 HTML 报告并返回其文本。'], ['verify_circuit', '', '在这个电路上把引擎与 ngspice 对比。'],
  ['get_events', '', '自上次调用以来的事件：编辑、选区、视图、仿真状态、诊断、活动。'],
];
export const agents = () => `
<p>像 Claude Code 这样的 AI 代理在你看到的同一个电路里工作，使用与你点击时相同的操作，而你可以看着它发生。它通过 MCP（Model Context Protocol）连接，服务器为 <code>bspice mcp</code>。桌面应用没有运行时，同一组工具改为在磁盘上编辑电路文件。</p>
<h3>BetterSPICE 技能</h3>
<p>从 1.0.0 起，<code>bspice mcp</code> 还通过 MCP Skills 扩展提供一个技能 <code>betterspice</code>：你窗口的规则（新开标签页，绝不覆盖你的工作）、无窗口运行、带单位的数值以及得出它们的分析、<code>.bsc</code> 模型，还有一套从空电路到结果的经过验证的做法。Claude Code 2.1.331 或更高版本会把它列为 <code>bspice:betterspice</code>，并在任务适合时加载它。<code>BSPICE_MCP_SKILLS=0</code> 可关闭它。</p>
<p><b>为你画出来。</b> 代理为你的窗口或你的文件搭建的电路，会用真实的符号和导线绘制。如果某个电路的元件只靠网络标签相连，无论远近（<code>LABEL_TIE</code>、<code>LABEL_ROUTED</code>），都会被拒绝并给出修正方法。在没人看的草稿电路里，或者你主动要求时，用标签勾画的草图是可以的。在空原理图上，运行类工具会回答没有可运行的内容，而不是报告缺少地。</p>
<h3>配置 Claude Code</h3>
${code(`claude mcp add bspice -- "C:\\Program Files\\BetterSPICE\\bspice.exe" mcp`)}
<p>或者在 MCP 配置文件中：</p>
${code(`{ "mcpServers": { "bspice": { "command": "C:\\\\Program Files\\\\BetterSPICE\\\\bspice.exe", "args": ["mcp"],
                     "env": { "BSPICE_AGENT_NAME": "claude" } } } }`)}
${bullets([
  '应用监听 <code>ws://127.0.0.1:47800</code>，仅限本机。<code>BSPICE_PORT</code> 会同时改变应用和代理的端口。',
  '代理需要 <code>%APPDATA%\\BetterSPICE\\agent-token</code> 中的密钥，MCP 服务器会自己读取它。请把它当作机密。',
  '代理的名称显示为 <b>AI · <i>name</i></b>，取自 <code>BSPICE_AGENT_NAME</code>；否则是代理自己报告的名称；再否则是 <i>agent</i>。',
  '如果应用没有运行，工具会直接在文件上工作（“无窗口”）。如果应用在运行但连接失败，每个结果都会附带这条说明：<i>"Note: this ran headless on files, NOT in the BetterSPICE window: …"</i>',
])}
<h3>代理工作时你会看到什么</h3>
${fig('ai-presence', '代理正在工作：顶部横条说明它在做什么，它的光标标出元件，Activity 记录每一次编辑。')}
${tbl(['你会看到', '含义'], [
  ['<b>Following AI: <i>name</i> · <i>action</i></b>', '画布顶部的横条显示代理名称和它正在做的事。它的光标会移动到它接触的每个元件。最后一次操作四秒后横条淡出。'],
  ['<b>Follow AI</b>', '一旦有代理在此会话中与窗口交互过，就会出现这个胶囊按钮；View 菜单项则始终存在。默认开启：你的视图会平移和缩放到代理接触的内容。关闭它（' + k('Ctrl+Shift+F') + '）可让视图保持不动，而它的编辑仍会出现。'],
  ['<b>Take over</b> 或 ' + k('Esc'), '停止代理：它的编辑会在 10 秒内被拒绝，Follow AI 也会关闭。读取类工具仍然可用。'],
  ['<b>AI 徽标</b>', '在检查器中，标在代理最后改动的元件上。'],
  ['<b>Activity</b>', '每一次编辑和运行，代理的名称以紫色显示。'],
  ['钉住的注释', '代理钉在原理图上的紫色注释。点击即可关闭。'],
])}
<p>代理的编辑是普通的撤销步骤：${k('Ctrl+Z')} 可以撤回。代理创建的元件和符号会进入我的元件。</p>
<h3>每个工具</h3>
${tbl(['工具', '参数', '作用'], TOOLS.map(([t, a, w]) => [`<code>${t}</code>`, a ? `<span class="small">${esc(a)}</span>` : '', w]), 'cli')}
<h3>编辑（ops）</h3>
<p>每一次改动都是一个 op。通过 <code>apply</code> 发送的一组 op 是一步撤销，如果其中一个 op 失败，则一个都不会应用。</p>
${tbl(['Op', '字段', '效果'], [
  ['<code>add</code>', 'part {type, id, variant, p, pins 或 at, rot, mirror, symbol, symPins}', '添加一个元件。缺失或已被占用的 id 会得到下一个可用编号。'],
  ['<code>wire</code>', 'a, b, via (hv 或 vh)', '添加一条导线。'], ['<code>move</code>', 'ids, dx, dy', '移动元素。'], ['<code>rotate</code>', 'ids, dir', '旋转 90°。'], ['<code>mirror</code>', 'ids', '镜像。'],
  ['<code>set</code>', 'id, key, value', '设置参数（null 表示移除）、变体、id、引脚、滑块范围或源类型。'],
  ['<code>del</code>', 'ids', '删除元素。'], ['<code>label</code>', 'name, at', '一个网络标签。'], ['<code>probe</code>', 'probe {label, kind, at 或 part, scope}', '一个探头。'],
  ['<code>doc</code>', 'key, value', 'name、description、category，或某个 sim 键。'],
  ['<code>power</code>, <code>global</code>, <code>port</code>, <code>graphic</code>, <code>sheet</code>, <code>bus</code>, <code>busEntry</code>, <code>subcircuit</code>', '', '标志、标签、端口、绘图、图页、总线（仅应用）。'],
])}
<p>坐标是整数网格单位。元素 id：元件用位号，导线为 <code>w:x1,y1,x2,y2</code>，标签为 <code>l:name@x,y</code>，探头为 <code>p:label</code>。在没有应用的情况下处理文件时，带 <code>at</code> 的 <code>add</code> 会自行放置两脚元件和地。其他元件需要显式给出引脚。</p>
${example('让代理设计一个滤波器', ['打开应用，并用配置好 bspice 服务器的 Claude Code 启动。', '提出：<i>"Build a 1 kHz second-order Sallen-Key low-pass with a TL072 and show me its Bode plot."</i>'], '在场的横条会显示每一步：代理放置元件、把它们连好、探测输出，并在你面前的分析视图中运行 AC 扫描。随时按 Esc 接管。')}
<h3>代理可能遇到的错误</h3>
${tbl(['代码', '含义'], [
  ['-32700, -32600', '消息不是 JSON，或不是有效请求。'], ['-32601', '未知的工具或方法。'], ['-32602', '缺少参数或参数错误。消息会指出是哪一个。'],
  ['-32001', '未通过认证，或者你已接管（N 秒后重试）。'], ['-32002', '没有连接 BetterSPICE 窗口。'],
  ['-32003', '窗口在 30 s 内没有响应（仿真为 600 s）。'], ['-32010', '工具执行了但失败了。诊断信息会一并附上。'], ['-32603', '窗口中发生了意外故障。'],
])}
<h3>供你自己的脚本使用的控制 API</h3>
<p>任何程序都可以通过 WebSocket JSON-RPC 2.0 驱动应用：连接到 <code>ws://127.0.0.1:47800/?token=&lt;token&gt;&amp;agent=&lt;name&gt;</code>，调用 <code>hello</code>，然后 <code>subscribe</code> 事件（<code>circuit.changed</code>、<code>selection.changed</code>、<code>view.changed</code>、<code>sim.state</code>、<code>sim.diags</code>、<code>sim.frame</code> 每秒最多十次、<code>file.changed</code>、<code>activity</code>），并调用与上面工具相同的方法。<code>bspice serve</code> 在没有窗口的情况下运行同一个服务器，供浏览器版本使用。</p>
`;

// ------------------------------------------------------------------ 命令行
export const cli = () => `
<p><code>bspice.exe</code> 在没有窗口的情况下运行 BetterSPICE 引擎，使用相同的电路文件。它安装在应用旁边。</p>
<h3>约定</h3>
${tbl(['主题', '规则'], [
  ['调用', '<code>bspice &lt;command&gt; [file] [options]</code>。不带命令会打印用法。'],
  ['退出码', '0 成功，1 有错误诊断或检查失败，2 用法错误。'],
  ['输出', '结果（JSON、CSV、网表、表格）到标准输出。诊断每行一个 JSON 对象。进度和摘要到标准错误。'],
  ['选项', '<code>--name value</code>、<code>--name=value</code> 或 <code>-o value</code>。负数可用：<code>--start -5</code>。命令不认识的选项会报错，并列出它认识的选项，绝不会被忽略。'],
  ['数字', 'SI 后缀 f、p、n、u（或 µ）、m、k、meg、g、t 和 mil，不区分大小写（所以 <code>1M</code> 是 milli，<code>1meg</code> 是 mega）。结尾的单位会被忽略：<code>5ms</code>。'],
  ['线程', '任何命令都可加 <code>--threads auto</code>（默认）或 <code>--threads N</code>。validate 和 verify 会在这么多线程上并行处理它们的文件，重叠的 ngspice 运行会交给隐藏的 ngspice 工作进程。Auto 是除一个核心外的所有核心。<code>BSPICE_THREADS=N</code> 设置相同的值，<code>--threads 1</code> 让运行串行。任何线程数下结果都相同（' + ref('accurate#Threads') + '）。'],
  ['引擎', 'op、tran、ac、dc、noise、pz 和 loopgain 使用内置引擎。ngspice 中的厂商模型运行需要 export-spice 和 ngspice，或者应用。'],
])}
<h3>每个命令</h3>
${tbl(['命令', '选项', '作用'], [
  ['<code>validate &lt;file|folder&gt;…</code>', '', '不进行仿真地检查电路：地、悬浮网络、源环、引脚、参数。对文件夹会搜索其中的 .bsc 文件。任何错误都退出 1。'],
  ['<code>op &lt;file&gt;</code>', '--out', 'DC 工作点：网络名、节点电压、引脚电流和每个元件的功率。'],
  ['<code>tran &lt;file&gt;</code>', '--stop, --max-step, --probes, --out', '瞬态。默认值来自文件的 sim.simulate，最大步长为 stop/1000。<code>--probes</code> 接受按括号外逗号拆分的信号名（<code>"V(OUT),@M1[rpm]"</code>），并在每一步只保留这些信号，厂商模型（ngspice）运行中也一样（从 1.1.0 起）。'],
  ['<code>ac &lt;file&gt;</code>', '--source, --fstart (1), --fstop (1 MHz), --ppd (20), --out', 'AC 扫描：每个信号的幅度（dB）和相位，相对于源上 1 V 的激励。'],
  ['<code>dc &lt;file&gt;</code>', '--source, --start, --stop, --step, --out', '对某个源做 DC 扫描。'],
  ['<code>render &lt;file&gt;</code>', '--png（必需）, --scale (20)', '原理图的 PNG 图片。'],
  ['<code>export-spice &lt;file&gt;</code>', '-o', '一个 ngspice 网表，写出每个模型参数。'],
  ['<code>ngspice &lt;netlist&gt;</code>', '--analysis, --out', '在内置的 ngspice 中运行网表。'],
  ['<code>verify &lt;folder|file&gt;</code>', '--html, --json, --failures, --all, --grid union|ngspice', '在 BetterSPICE 和 ngspice 中运行电路并比较每个信号。任何失败都退出 1。'],
  ['<code>verify-vendor</code>', '--models, --html', '对照直接的 ngspice 运行，检查厂商模型转换和引脚映射。'],
  ['<code>verify-approx</code>', '--models, --json', '对照参考电路测量行为模型。'],
  ['<code>verify-status</code>', '', '每种器件类型的验证状态，以 JSON 输出。'],
  ['<code>report &lt;file&gt;</code>', '--html, --fft, --svg', '自包含的 HTML 报告。'],
  ['<code>import &lt;file&gt;</code>', '--out, --report, --no-supplies, --flat, --schematic, --quiet', '把 KiCad 或 EasyEDA Pro 转为 .bsc。'],
  ['<code>parts list [folder]</code>', '--query', '列出元件文件。'],
  ['<code>parts show &lt;file|MPN&gt;</code>', '', '打印一个元件文件及其问题。'],
  ['<code>parts validate &lt;file|folder&gt;…</code>', '', '检查元件文件。'],
  ['<code>parts new --template &lt;kind&gt;</code>', '-o', '一个带 TODO 标记和数据手册提示的新元件文件。'],
  ['<code>parts quick &lt;kind&gt; key=value…</code>', '', '把模型参数拟合到数据手册数值。'],
  ['<code>parts quick defaults &lt;type&gt; [variant]</code>', '', '某个器件类型的典型值。'],
  ['<code>tline-calc &lt;variant&gt; key=value…</code>', '--diff，或 &lt;file&gt; --part', '传输线计算器。'],
  ['<code>models …</code>', '', '模型目录工具（' + ref('catalogue#Commands for the catalogue') + '）。'],
  ['<code>mcp</code>', '', '给 AI 代理用的 MCP 服务器。'],
  ['<code>serve</code>', '--port (47800)', '没有窗口的控制 API，供浏览器版本使用。'],
  ['<code>help</code>, <code>version</code>', '', '用法和版本。'],
], 'cli')}
<h3>示例</h3>
${code(`bspice validate examples
bspice op examples\\basics\\voltage-divider.bsc
bspice tran examples\\basics\\rc-charge.bsc --stop 10m --max-step 10u --out run.csv
bspice ac filter.bsc --source V1 --fstart 10 --fstop 100k --ppd 50 --out bode.csv
bspice dc divider.bsc --source V1 --start 0 --stop 5 --step 0.1
bspice render board.bsc --png board.png --scale 30
bspice export-spice rc.bsc -o rc.cir
bspice ngspice rc.cir --analysis ".tran 1u 5m" --out ng.csv
bspice report psu.bsc --html psu-report.html
bspice import board.kicad_sch --out board.bsc --report import.json
bspice parts new --template ldo -o ap2112.bspart
bspice parts validate parts\\library
bspice parts quick diode vf=0.7 if=10m
bspice tline-calc microstrip w=3m h=1.6m er=4.5 len=0.1
bspice verify verification\\circuits --html verification\\report.html`)}
<h3>输出格式</h3>
<p><b>--out</b> 省略或为 <code>json</code> 时打印 JSON，<code>csv</code> 打印 CSV，其他任何值都当作文件名（以 .csv 结尾时按 CSV 处理）。瞬态的 CSV 有一列时间，每个信号一列，<code>V(net)</code> 和 <code>I(part)</code>。AC 的 CSV 有频率，以及每个信号的一列 dB 和一列度数。工作点不能输出为 CSV。</p>
${code(`> bspice parts quick diode vf=0.7 if=10m
{"type":"diode","variant":"rectifier","p":{"is":2.93e-9,"n":1.8,"rs":0.0},
 "notes":["n = 1.8 assumed; give vf2 at if2 to fit it."]}

> bspice tline-calc microstrip w=3m h=1.6m er=4.5
{"ok":true,"z0":49.66,"epsEff":3.368,"vf":0.545,"td":6.12e-10, ...}`)}
${example('发布前检查每个示例', ['运行 <code>bspice validate examples</code>。', '运行 <code>bspice verify verification\\circuits --failures</code>。'], '第一条会打印摘要，例如 "validated 523 file(s): 0 with errors"。第二条只列出失败的比较，全部通过时退出 0。')}
`;

// ------------------------------------------------------------------ 环境变量与文件
export const env = () => `
<p>环境变量改变 BetterSPICE 查找资源的位置。桌面应用在启动时从你的用户环境读取它们。</p>
<h3>供用户和集成者使用</h3>
${tbl(['变量', '含义', '默认值'], [
  ['<code>BSPICE_NGSPICE</code>', 'ngspice.dll，或包含它的文件夹。', '应用旁边，或 vendor\\ngspice\\bin。'],
  ['<code>BSPICE_PSPICE</code>', 'pspice.exe 或其文件夹。<code>0</code> 或 <code>off</code> 关闭 PSpice。', '从注册表、C:\\Cadence\\PSpiceTI，以及 C:\\Cadence、C:\\Program Files\\Cadence、C:\\OrCAD 中查找。'],
  ['<code>BSPICE_PSPICE_TRACES</code>', '每次 PSpice 运行最多保存的曲线数。', 'PSpice for TI 为 4，其他情况不限。'],
  ['<code>BSPICE_PORT</code>', 'AI 代理控制端口，供应用和代理使用。', '47800'],
  ['<code>BSPICE_AGENT_NAME</code>', '应用中显示的代理名称。', '代理自己报告的名称。'],
  ['<code>BSPICE_EXAMPLES</code>', '示例电路的文件夹。', '应用旁边的 examples。'],
  ['<code>BSPICE_PARTS</code>', '命令行使用的元件文件文件夹。', 'parts，向上搜索。'],
  ['<code>BSPICE_MODELS</code>', '文件夹，以分号分隔，优先在其中搜索厂商模型库。', '仓库、%APPDATA%\\BetterSPICE\\models、工作文件夹。'],
  ['<code>BETTERSPICE_CATALOG</code>', '模型目录文件夹。', 'ui\\public\\catalog，向上搜索。'],
  ['<code>BSPICE_THREADS</code>', 'bspice 和应用原生引擎使用的线程数：<code>auto</code> 或一个数字。1 为串行。<code>--threads</code> 和应用的 Threads 菜单会覆盖它。', 'auto：除一个核心外的所有核心。'],
  ['<code>BSPICE_LOAD_THREADS</code>', '一次运行的器件负载使用的线程数：一个数字。不设置时，如果器件负载每步超过约 9 µs，运行最多使用 4 个线程，否则使用一个。任何数量下结果都相同。', '自动'],
  ['<code>BSPICE_NO_FMA</code>', '<code>1</code> 让数学库在支持 AVX2 和 FMA 的处理器上也走普通路径。结果的位相同，只是更慢。用于检查。', '关闭'],
  ['<code>SPICE_LIB_DIR</code>', 'ngspice 查找其代码模型的位置。', '从 ngspice 文件夹设置。'],
])}
<h3>用于调试</h3>
${tbl(['变量', '含义'], [
  ['<code>BSPICE_NGSPICE_ECHO</code>', '把每一行 ngspice 输出打印到标准错误。'],
  ['<code>BSPICE_PSPICE_KEEP</code>', '保留 PSpice 的运行文件夹。'], ['<code>BSPICE_PSPICE_DEBUG</code>', '在 PSpice 卡住时打印它的对话框。'],
  ['<code>BSPICE_PSPICE_TIMEOUT</code>', '在 PSpice 中检查目录时每个电路的秒数（60）。'],
  ['<code>BSPICE_MODELS_DEBUG</code>, <code>BSPICE_MODELS_DUMP</code>', '保留目录检查中失败或全部测试 deck 的文件夹。'],
  ['<code>BSPICE_SEARCH_DEBUG</code>', '引脚搜索日志的文件。'], ['<code>BSPICE_RESOLVE_TRACE</code>', '跟踪模型依赖是如何找到的。'],
  ['<code>BSPICE_VENDOR_DUMP</code>', 'verify-vendor deck 的文件夹。'],
])}
<h3>桌面应用保留的文件</h3>
${tbl(['在 %APPDATA%\\BetterSPICE 中', '用途'], [
  ['<code>agent-token</code>', 'AI 代理密钥，首次启动时生成。'], ['<code>betterspice.log</code>', '日志，达到 1 MB 时重新开始，前一份保留为 .old。'],
  ['<code>recent.json</code>', '最近文件。损坏的文件会保留为 recent.json.bad。'], ['<code>window.json</code>', '窗口大小和位置。'],
  ['<code>autosave-discarded</code>', '由 Don\'t save 写入，使自动保存副本不会被恢复。'], ['<code>parts\\</code>', '我的元件。'], ['<code>models\\</code>', '可选的厂商模型库位置。'],
])}
<h3>浏览器存储</h3>
${tbl(['键', '用途'], [
  ['<code>bs.layout</code>', '窗格大小。'], ['<code>bs.currentSpeed</code>', '当前的点速度。'], ['<code>bspice.autosave.v1</code>', '未保存电路的自动保存副本。'],
  ['<code>bs.partWizard.v1</code>', '元件向导进度。'], ['<code>bspice.agentRelay</code>, <code>bspice.agentPort</code>', '浏览器版本的代理中继：默认关闭，以及它的端口。'],
])}
`;
