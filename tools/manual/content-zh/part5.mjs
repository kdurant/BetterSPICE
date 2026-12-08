// Part V (UI side): import and export. Part VI: examples, shortcuts, accuracy, troubleshooting.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { root, fig, pair, tbl, k, act, m, note, caution, steps, bullets, example, fields, ref, code, esc, prose } from '../lib.mjs';
import { EXAMPLES, N } from './part1.mjs';

// ------------------------------------------------------------------ import
export const importCh = () => `
<p>${m('文件', '导入 KiCad / EasyEDA / LTspice / Altium / Multisim / SPICE…')} (${k('Ctrl+I')})，或工具栏中的“导入”，从其他工具读取原理图，并在其独立的标签页中作为新电路打开。</p>
${tbl(['工具', '文件'], [
  ['KiCad 6 至 10', '<code>.kicad_sch</code>、<code>.kicad_pro</code>，或项目的 <code>.zip</code> 压缩包'],
  ['EasyEDA Pro', '<code>.epro</code>、<code>.epro2</code>，或本地项目 <code>.eprj</code>、<code>.eprj2</code>'],
  ['LTspice', '<code>.asc</code>'],
  ['Altium Designer', '<code>.SchDoc</code>、项目文件 <code>.PrjPcb</code>，或项目文件夹的 <code>.zip</code> 压缩包'],
  ['Multisim 11 至 14', '<code>.ms11</code>、<code>.ms12</code>、<code>.ms13</code>、<code>.ms14</code>'],
  ['SPICE 网表', '<code>.cir</code>、<code>.net</code>、<code>.sp</code>、<code>.spi</code>、<code>.spice</code>、<code>.ckt</code>'],
])}
<p>LTspice 原理图会连同其元件、连线、符号和 SPICE 模型一起导入。每个元件都会得到 LTspice 自身会使用的模型：原理图上的 <code>.model</code> 行、它包含的文件以及 LTspice 的标准库。符号来自原理图旁边的 <code>.asy</code> 文件，或来自已安装的 LTspice。LTspice 的 104 个标准符号（电阻、电容、电感、源、二极管、晶体管、运算放大器等）即使没有安装 LTspice 也能使用，在 Web 应用中同样可用。厂商符号或自定义符号需要把对应的 <code>.asy</code> 文件放在原理图旁边。像 <code>200</code> 这样的值表示 200 欧姆，与 LTspice 一致。LTspice 的层次化块和数字门会作为方框导入。</p>
<p>Multisim 设计保留 Multisim 的数值、SPICE 模型和图纸位置。BetterSPICE 在其中绘制自己的符号并连线。电位器、可变元件和交互式源按文件中保存的设置导入，开关按默认位置导入。函数发生器变成一个源，示波器的输入和 Multisim 的探头变成探头，导入报告会列出 Multisim 随探头保存的读数，便于两者对比。不读取 Multisim 10 及更早版本和 Multisim Live <code>.msjs</code> 文件：请在 Multisim 11 或更新版本中重新保存设计，或导出 SPICE 网表。</p>
<p>Altium 设计会连同其图纸、图纸符号和连线一起导入，网络按项目的网络标识符作用域（层次化、平坦或全局）跨图纸连接。在桌面应用中选择 <code>.PrjPcb</code>，其图纸从同一文件夹读取。在浏览器中选择项目文件夹的 <code>.zip</code>。每个元件保留其参数以及它所引用的仿真模型。信号线束和重复（多通道）图纸目前尚不支持，导入报告会逐一列出。</p>
<p>SPICE 网表没有图形：每个元素都变成一个元件，源放在左侧，元件逐个连线。会读取 <code>.model</code>、<code>.subckt</code>、<code>.param</code> 和 <code>.include</code>，<code>.tran</code>、<code>.ac</code>、<code>.dc</code> 和 <code>.op</code> 填入分析设置。B 源和其他没有对应元件的元素会作为一个块导入，Simulate 按原样运行。</p>
${fig('ltspice-import', '导入后的 LTspice 无稳态多谐振荡器示例，两个集电极上各有一个探头，运行 Simulate 后的分屏视图。', '', { crop: [280, 84, 1000, 890] })}
${caution('层次化 KiCad 设计。', '请选择项目的 <code>.zip</code>。单独选择 <code>.kicad_sch</code> 或 <code>.kicad_pro</code> 时，无法把其子图纸文件一起带入。LTspice 模型也在元件库中。')}
<h3>导入器做了什么</h3>
${steps([
  '读取每个符号、导线、标签、电源标志、连接点和图纸。',
  '按元件库名称、数值和位号把每个符号匹配到 BetterSPICE 器件，每类元件都有一条规则：电阻、电容、电感、二极管、晶体管、运算放大器、稳压器、连接器等。',
  '把符号的引脚映射到器件的引脚，并检查每个网络是否仍与源中具有相同的引脚。',
  '无法匹配的元件保留为带引脚的空框，使图形保持完整。',
  '为每个名称类似电压（例如 <code>+3V3</code>）且无人驱动的电源轨添加一个直流源，使电路板能够运行。',
  '如果元件在项目中指定了厂商模型，则为 Simulate 保留它，并用同名目录模型拟合实时模型。',
])}
<p>来自 KiCad 或 EasyEDA 的裸电阻值，如 <code>500</code>，表示 500 Ω。三位标记码（<code>104</code> = 100 nF）只在电容上读取。如果 <code>.epro</code> 中包含超过 256 MB 的条目，会在解包任何内容之前立即拒绝，并给出简短提示。</p>
${fig('import-cir', '拖放到窗口上的 SPICE 网表的导入报告。')}
${pair('import-multisim', '一个 Multisim .ms13 文件。', 'import-altium', '一个 Altium .SchDoc：无法匹配的元件被放置为方框，并带有“分配模型”。')}
<h3>导入报告</h3>
${fig('import-report', '一次 KiCad 导入后的导入报告。')}
<p>导入器运行时会显示消息 <i>"Importing &lt;file&gt;…"</i>，第二次导入会等待它完成。导入后报告会打开。报告包含一句摘要、数字卡片和若干分节。命名元件的行是链接：单击会选中该元件、缩放到它（不超过适配视图，1.3×）并关闭报告。未识别的元件有一个 <b>分配模型…</b> 按钮。${m('文件', '导入报告…')} 会重新打开已导入标签页的报告。</p>
${tbl(['项目', '含义'], [
  ['格式、网格（mm）', '源工具及其网格。'],
  ['元件、已识别、未识别、已跳过', '有多少符号、多少变成了仿真器件、多少保留为方框，以及多少没有电气含义（徽标、安装孔）。'],
  ['识别比例', '已识别元件占可识别元件的百分比。'],
  ['源中的网络 / 电路中的网络、已检查引脚', '网络检查：每个网络都必须保持相同的引脚。'],
  ['用 ~ 标签连接、合并的网络', '按名称连接的网络，与源工具的做法一致。'],
  ['未识别（作为方框放置）', '最先显示。每个元件及其符号和原因。'],
  ['错误', '最先显示，红色：阻止部分导入的问题，计入摘要行，例如 <i>"0 warnings, 1 error"</i>。'],
  ['警告', '琥珀色：导入器诊断及其代码和修复方法，以及在实时值来自目录模型时的 <code>I_MODEL_FIT</code>。'],
  ['已识别', '每个元件：位号、符号、器件类型和变体、数值、模型、置信度、引脚映射以及匹配到它的规则。'],
  ['已跳过、已添加电源、图纸', '省略了什么、添加了哪些源，以及图纸结构。'],
])}
${note('没有电源或模型的电路板。', '导入的电路板会完整绘制，但没有模型的 IC 会使其网络处于未定状态，而没有源的电路板在 0 V 下运行。没有源的电路会引发 <code>W_NO_SOURCE</code> 和消息 <i>"No supply in the imported circuit: add a DC source."</i> 为重要的 IC 分配模型并添加一个源。')}
${example('导入 KiCad 项目', ['将 KiCad 项目文件夹打包成 zip。', '按 ' + k('Ctrl+I') + ' 并选择该 zip。', '查看“未识别”分节。为每个重要的 IC 分配模型（' + k('Ctrl+M') + '）。', '如果报告没有添加直流源，请自行添加，然后按 Ctrl+R。'], '电路板即可运行。将鼠标悬停在任意网络上可读取其电压，并用探头检查各电源轨。')}
<p>命令行：<code>bspice import board.kicad_sch --out board.bsc --report report.json</code>，其中 <code>--flat</code> 用于单个平坦图纸，<code>--no-supplies</code> 表示不添加源（${ref('cli')}）。</p>
`;

// ------------------------------------------------------------------ export
export const exportCh = () => `
<h3>导出图像</h3>
${fig('export-image', '导出图像：格式、颜色、背景以及要包含的内容。')}
<p>${m('文件', '导出图像（SVG / PNG）…')} (${k('Ctrl+Shift+P')}) 将整个打开的图纸保存为图片，带少量边距，不含网格或选择内容。更改选项时预览会更新。</p>
${fields([
  ['格式', 'SVG、PNG', 'SVG', 'SVG 在任何尺寸下都清晰，适合文档。PNG 适合聊天和幻灯片。'],
  ['颜色', '浅色（打印）、深色、与屏幕一致', '浅色（打印）', '图片的颜色主题。'],
  ['实时电压着色', '关闭、开启', '关闭', '导线按当前电压着色，或保持中性。'],
  ['背景', '填充、透明', '填充', ''],
  ['诊断标记', '隐藏、显示', '隐藏', '包含红色和琥珀色标记。'],
  ['分辨率', '1x、2x、4x', '2x', '仅 PNG。100 % 缩放时每个屏幕像素对应的像素数。'],
])}
<p>文件以电路命名，例如 <code>rc-filter.svg</code> 或 <code>rc-filter@2x.png</code>。PNG 每边最大 16 384 px，图纸过大而无法以 4x 导出时，会按能容纳的最大比例导出，并给出提示。空图纸会显示 <i>"Nothing to export: the sheet is empty."</i></p>
<h3>导出 SPICE 网表</h3>
${fig('export-netlist', '导出 SPICE 网表会确认文件保存位置。')}
<p>${m('文件', '导出 SPICE 网表…')} (${k('Ctrl+Alt+N')}) 将电路写为 ngspice 网表（<code>.cir</code>），并展平层次化图纸。仅为符号的元件会被省略，消息中会统计数量。它还会列出因内容未加载而被省略的图纸。从 0.7.0 起，它还会写出比较器、555 和 556 定时器、各类稳压器、LDO、超级电容、三端电容、铁氧体磁珠、晶体、谐振器和压敏电阻，并带上它们携带的数据手册字段，每一项都对照 ngspice 校验。从 0.8.0 起，压控开关按引擎自身的平滑规律导出，并逐点比较。继电器、手动开关、电机、自热热元件、存储器和微控制器没有等效网表。从 1.1.0 起，该文件就是 Simulate 运行的网表：运行时会从模型文本中省略的行（例如 <code>.control</code> 块）在文件中也会成为 <code>* left out:</code> 注释。对于带厂商模型的电路，<code>bspice export-spice</code> 会写出 Simulate 运行的网表，厂商库放在各自的命名空间中。如果导出失败，消息会给出首批问题及其修复方法，其余问题以 <code>E_EXPORT</code> 进入诊断。</p>
<p>示例 <code>basics/rc-charge.bsc</code> 导出为：</p>
${code(`* RC charge and discharge
* exported by bs-engine for ngspice
V1 IN 0 DC 0 PULSE(0 5e0 0 1e-6 1e-6 5e-3 1e-2)
R1 IN C1 1e3
C1 C1 0 1e-6`)}
<p>每个模型参数都会写出，因此 ngspice 自身的默认值绝不会改变结果。传输线导出为 T 或 LTRA 元件。行为级元件（电源块、控制器、扩展库的大部分）会写成注释，因为 ngspice 没有对应物。</p>
<h3>生成报告</h3>
<p>${m('文件', '生成报告…')} (${k('Ctrl+Shift+G')}) 会打开一个简短对话框。勾选需要的分节并按下 <b>生成</b>。文件是一个 HTML 页面，字体内嵌，因此离线打开效果相同。屏幕上它跟随应用的主题。打印为 PDF 时始终使用白纸，每个分节前分页，绘图不会被页边裁切。绘图是矢量图形，因此在任何缩放和打印时都保持清晰。</p>
${fig('report-dialog', '生成报告对话框：每个分节一个复选框、哪些分节已有结果，以及“运行缺少的分析”。', '', { width: 105 })}
<p>报告涵盖本次会话中为该电路运行过的所有分析。每项分析都有自己的分节。</p>
${tbl(['分节', '内容'], [
  ['摘要', '电路名称、日期、BetterSPICE 版本和引擎。一张包含所有命名测量及其数值、限值和 PASS 或 FAIL 的表格。四项用通俗语言表述并带数字的判定：所有测量通过、容差良率、无过应力、无需收敛辅助。'],
  ['原理图与元件', '原理图图片。带数值、容差、模型（厂商或通用，及其来源）和已设额定值的元件列表。每个元件的工作点与其额定值对比，并给出百分比余量。余量低于 20% 显示 LOW MARGIN，低于零显示 OVER。'],
  ['瞬态', '每个探头一张图、每个信号的统计量、命名测量，以及保留的参考运行以虚线绘制在同一信号的图后。'],
  ['AC', '带 -3 dB 点标记的 Bode 图。对于环路增益，还包括 0 dB 穿越点、相位裕度和增益裕度。每个十倍频程处以及测量所命名频率处的增益和相位。'],
  ['DC 扫描与工作点', '工作点表格，以及作为图和表的 DC 扫描。'],
  ['参数扫描', '每个信号一张图，叠加每一步的曲线，并用表格列出每一步的测量。'],
  ['容差', '标称曲线背后的运行云、每个测量带限值的直方图、良率、灵敏度条、统计表、带容差的元件、种子和运行次数。相同种子在应用中和命令行中给出相同的运行。'],
  ['频谱', '探头的 FFT 及所用窗函数、谐波表，以及 THD、THD+N、SNR、SINAD、SFDR 和 ENOB。数值来自与实时 FFT 标签页相同的代码。'],
  ['诊断与运行记录', '每条警告和错误及其修复方法、收敛诊断器的记录，以及所用设置（积分方法、容差、步长、种子），以便复现结果。'],
  ['附录', 'SPICE 网表、文件中保存的仿真设置，以及所用器件模型的校验状态。'],
])}
<p>在应用中，分节由本会话已运行的分析生成。已选中但没有结果的分节会带一句简短说明，表示尚未运行。勾选 <b>运行缺少的分析</b> 可为报告运行这些分析，使用电路中保存的设置；没有设置时使用默认值。桌面版会询问 <code>name-report.html</code> 的保存位置，浏览器则直接下载。容差分节需要带容差的元件。没有限值的测量不会失败，因此没有限值的电路不会得到良率。过应力判定只能对具有额定值的元件发出警告。</p>
<p>生成报告期间，窗口底部的面板会显示当前步骤、容差或参数扫描分析中的运行进度、进度条、百分比以及已用时间。在大电路上运行缺少的分析可能需要一分钟或更久。<b>取消</b> 会在当前步骤或运行结束后停止报告，且不保存任何内容。报告就绪后，保存对话框打开期间面板显示 <i>Report ready</i>，保存后消息会给出文件名。运行期间再次生成会被拒绝并给出提示。</p>
${fig('report-progress', '正在生成报告：第 3 步，共 4 步；容差分析第 38 次运行，共 200 次；以及“取消”。', '', { width: 100 })}
${fig('report-summary', '报告顶部：各项判定以及带 PASS 或 FAIL 的命名测量。', '', { crop: false, width: 150 })}
${fig('report-tol', '同一报告的容差分节：运行云、带限值的直方图、统计量和灵敏度条。', '', { crop: false, width: 150 })}
${code(`bspice report circuit.bsc --html out.html
bspice report circuit.bsc --sections summary,tol,spectrum --window blackmanharris --run-missing --theme light
bspice app get-report --sections tol --sections spectrum --out out.html`)}
<p>在命令行和 agent 工具中没有会话，因此报告只包含电路文件已设置的分析，并仅在带 <code>--run-missing</code> 时运行其他分析。<code>--sections</code> 接受 <code>summary, parts, tran, ac, dc, step, tol, spectrum, diagnostics, appendix</code> 中的任意项。<code>--theme</code> 为 <code>auto</code>、<code>dark</code> 或 <code>light</code>。<code>--fft</code> 指定用于频谱的探头，<code>--window</code> 为 <code>hann</code>、<code>hamming</code>、<code>blackman</code>、<code>blackmanharris</code>、<code>flattop</code> 或 <code>rect</code>。</p>
<h3>分享链接和交互式 HTML</h3>
<p>${m('文件', '分享链接…')} 把打开的电路放进一个网址并复制它。电路在 <code>#</code> 之后压缩后随地址一起传输。不会上传任何内容，也不涉及服务器。任何人在浏览器中打开该链接，都会在 ${ref('viewer')} 中看到电路运行。链接在 BetterSPICE 网站上打开，<b>https://bspicesim.com/view/</b>，对话框一打开就会把它复制到剪贴板（链接下方显示 <i>Copied to the clipboard</i>，<b>复制链接</b> 可再次复制）。对话框显示链接、其长度以及它所用的查看器地址。超过 2000 个字符的链接会被标记为 <i>long</i>，因为某些聊天应用和论坛会截断它们。需要超过 60000 个字符的电路则 <i>too big for a link</i>，对话框会提供另外两种方式。<b>查看器地址</b> 字段留空表示默认值，即 bspicesim.com 上的查看器。输入其他地址可生成指向你自己查看器副本的链接（${ref('viewer#Where the viewer lives')}）。</p>
${fig('share-dialog', '分享链接对话框：链接、其长度和查看器地址。', '', {})}
<p><b>Web 应用中的短链接</b>（app.bspicesim.com）。在那里，分享对话框会把电路副本保存在 BetterSPICE 服务器上并给出短链接，在完整应用中打开该电路。每个链接保留一年。<b>你的短链接</b> 列出此浏览器创建的链接，每个都有 <b>删除</b>（会再次确认）：删除后的链接对所有持有者都不再打开。删除需要此浏览器保存的密钥，因此清除站点数据会失去删除它们的途径，并且另一个 Cloudflare 位置可能最多一天内提供缓存副本。无法创建短链接时，对话框会给出包含电路的长链接。</p>
<p>${m('文件', '导出交互式 HTML…')} 保存一个 <code>.html</code> 文件，其中包含查看器、引擎和电路。文件约 3.7 MB，可从磁盘双击打开，无需网络，因此可作为电子邮件附件或放在允许文件附件的论坛上。</p>
<h3>导出数据</h3>
${tbl(['来源', '方式', '文件'], [
  ['示波器', '右键，<b>导出 CSV</b>', '<code>scopeN.csv</code>：时间和每条迹线一列'],
  ['分析视图', '绘图工具栏中的 <b>导出 CSV</b>', '<code>transient.csv</code>、<code>bode.csv</code>、<code>operating-point.csv</code>'],
  ['分析视图', '<b>PNG</b>', '绘图及其图例'],
  ['命令行', '<code>bspice tran … --out f.csv</code>', '任意分析导出为 CSV'],
])}
`;

// ------------------------------------------------------------------ examples (a curated path; the in-app browser has all of them)
const CURATED = [
  ['从这里开始', [
    ['basics/voltage-divider.bsc', '读取网络电压，观察负载如何把分压器拉低。'],
    ['basics/rc-charge.bsc', '示波器上的一个时间常数：τ 之后达到 63 %。'],
    ['filters/rc-low-pass.bsc', '快速入门电路：一个可以手算验证的转折频率。'],
    ['basics/led-current-limit.bsc', '滑块：改变 R，观察 LED 电流随之变化。'],
    ['basics/rlc-series-resonance.bsc', '谐振：电容电压是输入电压的 Q 倍。'],
    ['basics/lc-tank.bsc', '初始条件（ic）以及逐渐衰减的振铃。'],
  ]],
  ['用分析来测量', [
    ['filters/sallen-key-low-pass.bsc', 'AC 扫描：每十倍频程 −40 dB 的二阶斜率。'],
    ['filters/active-high-pass.bsc', '有源滤波器上的 AC 扫描和裕度条。'],
    ['transistor-amplifiers/common-emitter.bsc', '偏置级的工作点，然后看其增益。'],
    ['logic-families/cmos-inverter-transfer.bsc', 'DC 扫描：一条传输曲线。'],
    ['oscillators/wien-bridge.bsc', '振荡器及其谐波的 FFT。'],
    ['basics/rlc-damping-comparison.bsc', '三种阻尼情况并排展示，这就是参数扫描的思路。'],
    ['transistor-amplifiers/common-emitter-noise.bsc', '噪声标签页：哪个元件贡献了放大级的噪声。'],
    ['filters/sallen-key-poles-zeros.bsc', '零极点标签页：二阶滤波器的极点及其 Q。'],
    ['op-amp-circuits/opamp-capacitive-load-loop-gain.bsc', '环路增益标签页：驱动电容的运算放大器的相位裕度。'],
  ]],
  ['电源', [
    ['diode-circuits/bridge-rectifier-transformer.bsc', '储能电容上的纹波，用“显示统计”测量。'],
    ['linear-regulators/opamp-series-regulator.bsc', '教程 3：一个稳压环路，然后换用厂商运算放大器模型。'],
    ['linear-regulators/ldo-load-transient.bsc', '负载阶跃：LDO 的跌落与恢复。'],
    ['switching-converters/buck-12v-to-5v.bsc', '降压转换器：电感纹波和启动过程。'],
    ['switching-converters/sync-buck.bsc', '同步降压中的死区时间。'],
    ['switching-converters/boost-5v-to-12v.bsc', '升压转换器及其输出纹波。'],
    ['power-management/buck-ic-12v-to-3v3-load-step.bsc', '带负载阶跃的降压 IC 模块。'],
    ['protection/tvs-surge-clamp.bsc', 'TVS 钳制浪涌：峰值电压和电流。'],
  ]],
  ['模拟信号', [
    ['op-amp-circuits/inverting-amplifier.bsc', '由两个电阻设定增益。'],
    ['op-amp-circuits/integrator.bsc', '方波输入，三角波输出。'],
    ['op-amp-circuits/difference-amplifier.bsc', '共模抑制。'],
    ['sensors/photodiode-tia.bsc', '跨阻放大器。'],
    ['sensors/low-side-current-sense.bsc', '用分流电阻和放大器进行电流检测。'],
    ['audio/lm386-audio-amp.bsc', '驱动扬声器的音频放大器。'],
  ]],
  ['数字与混合信号', [
    ['digital-and-mixed/binary-counter-leds.bsc', '计数器上的逻辑分析仪。'],
    ['oscillators/555-astable.bsc', '555 闪烁器：用“显示统计”查看占空比。'],
    ['digital-and-mixed/comparator-pwm.bsc', '由比较器和三角波产生 PWM。'],
    ['mixed-signal/fsm-traffic-light.bsc', '可编程状态机块。'],
    ['digital-control/digital-pi-buck.bsc', '闭合降压转换器环路的控制块。'],
    ['digital-control/mcu-blink.bsc', '最小的 MCU 程序：每 500 ms 翻转一次 LED。'],
    ['digital-control/mcu-pot-pwm-fan.bsc', 'ADC 转 PWM：电位器设定风扇转速。'],
    ['digital-control/mcu-i2c-oled.bsc', 'MCU 向 I2C OLED 写文本。删除一个上拉电阻即可看到警告。'],
    ['digital-control/mcu-can-two-nodes.bsc', '两个 MCU 通过收发器连在 CAN 总线上。逻辑标签页打开时已解码 CAN 帧。'],
    ['displays/seven-segment-4-digit-multiplex.bsc', '逐位扫描的四位数码管显示。'],
    ['latches-and-flip-flops/jk-flip-flop.bsc', 'JK 触发器：保持、置位、复位和翻转。'],
    ['mixed-signal/pll-lock.bsc', 'PLL 锁定：观察控制电压稳定下来。'],
  ]],
  ['线路、电机和接口', [
    ['transmission-lines/tline-open-end.bsc', '反射：阶跃在开路端加倍。'],
    ['transmission-lines/tline-series-termination.bsc', '快速驱动器的串联端接。'],
    ['motors/h-bridge-speed-direction-ramp.bsc', '带 PWM 调速和换向的 H 桥。'],
    ['electromechanical/relay-driver-flyback.bsc', '继电器线圈及其续流二极管。'],
    ['interface/i2c-bus-pull-ups-rise-time.bsc', 'I2C 上拉电阻和上升时间。'],
    ['interface/rs485-link.bsc', 'RS-485 链路。'],
  ]],
];
export const examples = () => {
  const byFile = Object.fromEntries(EXAMPLES.map(e => [e.file, e]));
  const cats = [...new Set(EXAMPLES.map(e => e.category))];
  const missing = CURATED.flatMap(([, l]) => l).filter(([f]) => !byFile[f]).map(([f]) => f);
  if (missing.length) console.warn('examples missing from examples/index.json:', missing.join(', '));
  return `
<p class="lead">BetterSPICE 附带 ${N.examples} 个示例电路，分为 ${cats.length} 个类别。每个示例打开即运行，探头放在值得观察的信号上，描述会说明可以尝试什么。本章是其中 ${CURATED.reduce((n, [, l]) => n + l.length, 0)} 个示例的一条路线。应用内浏览器（${k('E')}）包含全部示例，并可搜索所有示例。</p>
${fig('examples', '示例浏览器。')}
<h3>示例浏览器</h3>
${tbl(['按键或手势', '作用'], [
  ['输入', '搜索名称、描述和类别。'],
  [k('Up') + ' / ' + k('Down'), '在列表中移动。'],
  [k('Left') + ' / ' + k('Right'), '未搜索时切换类别。'],
  [k('Enter') + ' 或 ' + act('click'), '在新标签页中打开示例。'],
  [k('Shift+Enter') + ' 或 ' + act('Shift-click'), '同样在新标签页中打开。不会替换任何内容，因此不会丢失未保存的工作。'],
  [k('Esc'), '关闭浏览器。'],
])}
<p>搜索时，浏览器会显示结果数量以及每个类别的匹配数。示例菜单每个类别一个条目，元件库搜索也会列出匹配的示例。桌面版读取应用旁边的 <code>examples</code> 文件夹，或 <code>BSPICE_EXAMPLES</code> 指定的文件夹。</p>
${CURATED.map(([group, list]) => `<h3>${group}</h3>${tbl(['示例', '讲授内容'], list.filter(([f]) => byFile[f]).map(([f, why]) => [`<b>${esc(byFile[f].name)}</b><br><span class="dim small"><code>${esc(f)}</code></span>`, why]), 'ex2')}`).join('')}
<h3>所有类别</h3>
<p>${cats.map(c => `${esc(c)} <span class="dim">(${EXAMPLES.filter(e => e.category === c).length})</span>`).join('、')}。</p>
`;
};

// ------------------------------------------------------------------ verification (the data behind the class labels)
export const viewerCh = () => `
<p class="lead">查看器是同一界面的第二个构建版本，面向只需要查看电路并动手操作的人。它以纯静态文件在任何现代浏览器中运行，无需安装任何东西。</p>
<p>分享链接在 BetterSPICE 网站（<b>bspicesim.com/view/</b>）上打开它，导出交互式 HTML 会把它放进单个文件，网站的 <b>Try it</b> 页面（<b>bspicesim.com/try.html</b>）及其主页会以简化的实时演示形式运行它，并附带示例电路（${ref('menus#The BetterSPICE website')}）。</p>
<h3>查看器用户可以做什么</h3>
${bullets([
  '打开分享链接（<code>…#c=&lt;circuit&gt;</code>），或用 <b>打开文件</b> 打开 <code>.bsc</code> 文件，或将文件拖放到页面上。来自其他站点的文件可用 <code>…#u=&lt;address of the .bsc file&gt;</code> 打开，前提是该站点允许（它必须发送 <code>Access-Control-Allow-Origin</code>，或与查看器位于同一主机）。',
  '查看原理图、实时示波器（示波器、FFT、逻辑、控制台、诊断和模块标签页）、<b>运行 / 暂停</b>、单步、重新开始、<b>时基</b> 和检查器。',
  '用检查器字段及其滑块更改数值，移动元件并更改时基。用“连线”按钮或 ' + k('W') + ' 绘制导线（也可从引脚拖出），用垃圾桶按钮或 ' + k('Del') + ' 删除，用 ' + k('Ctrl+Z') + ' 和 ' + k('Ctrl+Y') + ' 撤销和重做。所有操作都只保留在窗口中。<b>还原编辑</b> 会按电路到达时的状态重新打开，重新加载页面也一样。不会保存或发送到任何地方。',
  '按 ' + k('Ctrl+R') + ' 或 ' + k('Space') + ' 运行或暂停。',
])}
<h3>查看器工具栏</h3>
${fig('viewer', '打开分享链接的查看器：运行、单步和重新开始，然后是选择、连线、删除、撤销和重做，适配和检查器，时基，以及为所选 R1 填满其列的检查器。')}
${tbl(['按钮', '按键', '作用'], [
  ['<b>运行</b> / <b>暂停</b>', k('Space') + '、' + k('Ctrl+R'), '启动或暂停实时仿真。引擎出错后显示 <b>已停止</b>。单击可重新启动，诊断标签页会说明是什么让它停止。'],
  ['<b>单步</b>、<b>重新开始</b>', '', '仿真前进一步，以及回到时间零点。'],
  ['<b>选择</b>', k('Esc'), '选择并移动元件。单击元件可在检查器中查看其数值。'],
  ['<b>连线</b>', k('W'), '绘制导线：单击引脚，单击拐角，单击终点。' + k('Esc') + ' 结束。'],
  ['<b>删除</b>', k('Del'), '删除所选内容。没有选中时显示为灰色。'],
  ['<b>撤销</b>、<b>重做</b>', k('Ctrl+Z') + '、' + k('Ctrl+Y'), '在编辑历史中后退和前进。没有可撤销或重做的内容时显示为灰色。'],
  ['<b>适配</b>', '', '将电路适配到窗口中。'],
  ['<b>检查器</b>', '', '显示或隐藏检查器列。'],
  ['<b>还原编辑</b>', '', '编辑后显示。按电路到达时的状态重新打开。'],
  ['<b>打开文件</b>', '', '从本机打开一个 <code>.bsc</code> 文件。'],
  ['主题', '', '下一个主题：深色、石墨、石板、灰色、浅色。当查看器是网页的一部分时不显示。'],
])}
<p>在宽屏上，检查器填满其列，并可滚动到最后一个字段。在小屏幕上，选中元件时它会覆盖在示波器上方打开，标题和关闭按钮保持在顶部。点击图纸空白处或其关闭按钮即可关闭。</p>
<h3>手机和平板</h3>
${fig('viewer-phone', '竖持手机时网页中的查看器：电路上方一行图标按钮（运行、选择、连线、删除、撤销、重做、适配），示波器在下方。', 'narrow')}
${bullets([
  '在网页中（网站演示，或用 <code>?embed</code> 嵌入查看器的页面），触摸操作就像页面中的地图：单指滚动页面，在电路上滑动会提示 <i>Use two fingers to move or zoom the circuit</i>。双指移动和缩放电路，轻点是单击：选择元件、放置连线工具的各点，以及按下按钮。',
  '在独立标签页中（分享链接、交互式 HTML 文件），单指放在元件、引脚或导线上相当于鼠标：拖动元件可移动，从引脚拖动可连线。开启连线工具后，每根手指都能绘制。单指放在空白图纸上不做任何事，双指移动和缩放。',
  '网页中竖持的手机会得到一行图标按钮（运行、选择、连线、删除、撤销、重做、适配），没有时基、单步、重新开始或状态行。横持的手机会得到并排布局。',
  '小窗口打开时会缩放到电路本身，而不是带注释的整张图纸。',
])}
<p>在宽度小于 640 px 的屏幕上，Web 应用的编辑器会显示 <i>This screen is too narrow for the editor</i>，并提供 <b>打开查看器</b>（实时运行电路，允许更改数值和移动元件）或 <b>继续进入编辑器</b>。该选择按标签页保留。</p>
<p>查看器省略了需要桌面应用的功能：文件系统、元件库、AI agent 连接、更新、精确的（ngspice）Simulate 以及 AC 扫描。</p>
<h3>厂商模型</h3>
<p>查看器不携带厂商模型库。带厂商模型的元件只有在电路中保存了其实时视图等效项时才能在查看器中运行。BetterSPICE 在打开使用该模型的电路时会添加它，并写入保存的文件和分享链接。其他厂商元件作为通用器件运行，或者根本不运行，查看器会在画布顶部说明是哪些元件。分享会做同样的检查并提醒发送者。</p>
<h3>查看器的位置</h3>
<p>链接以查看器地址开头，该地址是一个设置。默认是 BetterSPICE 网站上的查看器 <code>https://bspicesim.com/view/</code>，因此任何人用浏览器都能打开链接。要改用你自己的查看器副本，在分享对话框中输入它（会以 <code>bs.viewerUrl</code> 保存在浏览器中），或用 <code>VITE_VIEWER_URL=https://example.org/view</code> 构建应用。</p>
<p>要构建它，在 <code>ui/</code> 中运行 <code>npm run build:viewer</code>。它会写入 <code>ui/dist-viewer/</code>，即完整的查看器：<code>index.html</code>、<code>assets</code> 文件夹，以及 <code>viewer-single.html</code>——导出交互式 HTML 填充的模板。它使用相对路径，因此可在任何静态主机的任意文件夹中工作，例如 GitHub Pages、Netlify、Cloudflare Pages、S3 存储桶或普通 Web 服务器。不运行任何服务器端代码。请以 <code>application/wasm</code> 提供 <code>.wasm</code> 文件。</p>
<h3>隐私</h3>
<p>链接在 <code>#</code> 之后保存电路。浏览器不会把该部分发送给主机。查看器不加载任何外部字体、脚本或分析工具。</p>
`;

export const verify = () => `
<p>BetterSPICE 将其器件分为两类：精确和近似，并在报告和元件库的等级徽标中说明每个元件属于哪一类（一个分组只有在非精确时才显示徽标）。${ref('concepts#Exact and approximate')} 解释了这些类别的含义。本章说明如何校验它们。</p>
<h3>校验集</h3>
<p><code>verification/circuits</code> 中的 ${N.verify} 个电路每个都带有预期结果。自行运行检查：</p>
${code('bspice verify verification/circuits --html verification/report.html')}
<p>它在两个引擎中运行每个电路，比较每个信号，并写出带叠加图的 HTML 报告：BetterSPICE 为实线，ngspice 为虚线。逻辑元件也属于这些 ngspice 运行，电感的电流比较包含其并联 Rp 和 Cp。任何电路失败时退出码为 1。<code>--failures</code> 只列出失败项，<code>--json</code> 写出机器可读结果。</p>
${tbl(['集合（1.1.0）', '电路', '分析', '信号', '结果'], [
  ['<code>verification/circuits</code>', '455', '858', '5,767', '全部通过：4,647 项对照 ngspice，1,120 项对照闭式解或数据手册窗口。从 1.0.0 起，其中 17 个检查信号源的所有类型和变体。'],
  ['<code>verification/params</code>（数据手册参数）', '74', '117', '417', '全部通过'],
  ['<code>bspice verify examples --all</code>', '1,000 个示例中有 238 个逐点比较（1.1.0 运行）', '565', '4,221', '全部通过。其余包含近似类元件或厂商模型，会被跳过或作为近似测量，并列出这些元件。'],
])}
<p><b>不可比不等于失败。</b> 与 ngspice 的比较只有在 ngspice 具备该元件的功能、模型或元素且结果不一致时才算失败。ngspice 无法仿真的元件（如微控制器、ctrl 脚本以及没有 ngspice 元素的行为块）改为用 BetterSPICE 自身结果对照闭式解或数据手册窗口检查。162 个电路以这种方式检查，运行记录会写 <i>closed-form checks on bs-engine's result (no ngspice reference for these parts)</i>。不做任何比较的运行会显示 SKIP 并给出原因，退出码为 1，绝不会是 <i>0 / 0 pass</i>。带厂商模型的电路与 Simulate 运行的网表比较，开关电路则按其稳态测量（最后四分之一的均值、开关频率和占空比）。</p>
<h3>beta 测试套件</h3>
<p>发布前用一个运行器检查构建：<code>python tools/test/run_tier.py quick</code>、<code>prerelease</code> 或 <code>weekly</code>。其条目涵盖校验和参数电路、实时视图对照 Simulate（约 6,350 项检查）以及原生引擎与 WebAssembly 的逐位比较，在真实应用中约 1,100 项检查，包含 84 个截图基线和 25 个导入夹具，还有命令行、MCP 和文件读取器的边界情况与模糊测试，模拟服务器上的更新路径，WSL 中的 Linux，以及 Rust 和 UI 测试套件。跳过绝不会计为通过，已知缺陷导致的失败检查会指出该缺陷。<code>tools/test/README.md</code> 描述了各层次以及如何运行单个条目。</p>
<h3>模型目录</h3>
<p>元件库中的每个模型在列出之前都已运行过。${ref('catalogue')} 说明了方法：每个模型都被放入其类型对应的测试电路，在 ngspice（加密模型则用 PSpice）中运行，并检查行为是否合理。无法在任何引擎中运行的模型不会出现在应用中。</p>
<h3>与 ngspice 和 LTspice 的比较</h3>
<p><code>docs/ROBUSTNESS.md</code> 统计每个仿真器读取网表并运行到结束的次数。同一批网表——来自 271 个校验电路和 193 个示例电路的 1,061 项分析——在 2026 年 11 月 16 日通过了 BetterSPICE 和 ngspice 47。BetterSPICE 在关闭收敛救援（<code>bspice --rescue off</code>）的情况下运行完 1,060 项，与 ngspice 和 LTspice 的条件相同；开启救援时全部 1,061 项都运行完：救援触发了一次。ngspice 有 8 项未完成。LTspice 26.1.1 未为本版本重新运行。其列中保存的是 2026 年 11 月 8 日对 678 项分析的运行，这些分析的网表与当时逐字节相同，其中 3 项无法读取，因为它们使用了仅 ngspice 支持的参数。</p>
${tbl(['', 'BetterSPICE（关闭救援）', 'BetterSPICE（默认）', 'ngspice', 'LTspice（2026 年 11 月 8 日）'], [
  ['读取网表（1,061 项分析）', '1,061', '1,061', '1,061', '675 / 678'],
  ['运行到结束', '1,060', '1,061', '1,053', '675 / 678'],
  ['在 ngspice 的严格校验容差内', '929 / 1,052', '930 / 1,053', '参考', '420 / 672'],
  ['每次运行的中位时间', '0.06 s', '0.06 s', '0.08 s', '0.51 s'],
])}
<p>一致率那一行使用严格的逐点规则，比 <code>bspice verify</code> 更严格，后者会通过其每一个信号，因此 929 / 1,052 并不矛盾。LTspice 差异更大，因为它的器件模型与 ngspice 不同。方法、失败消息和限制都在该页面中。</p>
<h3>数字</h3>
${tbl(['项目', '数字'], [
  ['目录中的厂商模型（1.1.0，2026 年 12 月 6 日）', `<span class="n">${Number(N.catalog).toLocaleString('en-US').replace(/,/g, ' ')}</span>`],
  ['示例电路（1.1.0）', `<span class="n">${N.examples}</span>，共 ${N.exCats} 个类别`],
  ['元件向导模板', `<span class="n">${N.templates}</span>`],
  ['引擎校验电路', `<span class="n">${N.verify}</span>`],
])}
`;
