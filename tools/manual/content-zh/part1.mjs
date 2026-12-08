// Part I: getting started (what it is, install, a first circuit, the window, menus and the palette)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { root, meta, fig, pair, tbl, k, act, note, caution, steps, bullets, example, fields, ref, term, callout, esc, m } from '../lib.mjs';

const CATALOG = JSON.parse(readFileSync(path.join(root, 'ui', 'public', 'catalog', 'categories.json'), 'utf8'));
export const EXAMPLES = JSON.parse(readFileSync(path.join(root, 'examples', 'index.json'), 'utf8'));
const exCats = [...new Set(EXAMPLES.map(e => e.category))];
const VERIFY_N = existsSync(path.join(root, 'verification', 'circuits')) ? readdirSync(path.join(root, 'verification', 'circuits'), { recursive: true }).filter(f => String(f).endsWith('.verify.json')).length : 0;
const TEMPLATES = readdirSync(path.join(root, 'parts', 'templates')).filter(f => f.endsWith('.json') && f !== 'index.json').length
  + readdirSync(path.join(root, 'parts', 'templates', 'ext')).filter(f => f.endsWith('.json')).length;
export const N = { catalog: CATALOG.total, examples: EXAMPLES.length, exCats: exCats.length, verify: VERIFY_N, templates: TEMPLATES };
const fmt = n => Number(n).toLocaleString('en-US');

// ------------------------------------------------------------------ 02
const installDetails = () => `
<p>安装步骤见 ${ref('install')}。本章讲的是细节：每个文件装到哪里、BetterSPICE 到哪里去找 ngspice 和 PSpice，以及桌面应用与浏览器版本有什么区别。</p>
<h3>安装程序把什么放到哪里</h3>
${tbl(['位置', '存放的内容'], [
  ['安装文件夹', '<code>betterspice.exe</code>、<code>bspice.exe</code>（命令行）、<code>ngspice.dll</code> 及其代码模型（在 <code>vendor\\ngspice\\bin</code>），还有 <code>examples</code> 文件夹和模型目录（模型清单）。厂商模型文件本身并不安装：Simulate 会在放有模型库的那个文件夹里找到它们（' + ref('catalogue#Where the models come from') + '）。'],
  ['<code>%APPDATA%\\BetterSPICE\\window.json</code>', '窗口大小、位置和最大化状态。下次启动时如果那块显示器还在，就会恢复。'],
  ['<code>%APPDATA%\\BetterSPICE\\recent.json</code>', '你最近打开或保存的 10 个电路。File 菜单显示其中 8 个。'],
  ['<code>%APPDATA%\\BetterSPICE\\parts\\</code>', 'My parts：你制作或添加的 <code>.bspart</code> 和 <code>.bssym</code> 文件。'],
  ['<code>%APPDATA%\\BetterSPICE\\agent-token</code>', 'AI agent 访问正在运行的应用所需的密钥（' + ref('agents') + '）。'],
  ['<code>%APPDATA%\\BetterSPICE\\betterspice.log</code>', '应用无法在别处显示的问题，以及启动耗时。它到 1 MB 就重新开始，并把上一份保留为 <code>.old</code>。' + m('Help', 'About BetterSPICE') + ' 会显示这个文件夹。'],
])}
<h3>用于厂商模型的 ngspice</h3>
<p>对于带厂商子电路模型的电路（运算放大器、稳压器、电流检测放大器、基准源），Simulate 通过 <code>ngspice.dll</code> 用 ngspice-47 运行。安装程序会一并装上。BetterSPICE 按以下顺序查找：</p>
${steps([
  '环境变量 <code>BSPICE_NGSPICE</code> 指定的位置，可以是库文件的完整路径，也可以是它所在的文件夹。空值或相对路径会被忽略。',
  '程序旁边，或它的 <code>vendor\\ngspice\\bin</code>（Windows 安装）。Linux 软件包和 Mac 应用在安装目录内有各自的文件夹。',
  '源码检出目录下的 <code>vendor\\ngspice\\bin</code>。<code>scripts\\fetch-ngspice.ps1</code> 会把它下载到那里。',
  '在 Linux 上，系统的 <code>libngspice.so.0</code>（发行版软件包）。',
])}
<p>这是一份固定的清单。工作文件夹以及程序所在文件夹之上的目录从不搜索，所以从某个文件夹打开的电路不能自带 ngspice。</p>
<p>找到时状态栏显示 <b>ngspice 47 ready</b>，找不到时显示 <b>ngspice not found</b>。从 1.1.0 起，这条消息和状态栏的提示会给出适用于本系统的解决办法。Windows：重新安装，或把 <code>BSPICE_NGSPICE</code> 设置为 <code>ngspice.dll</code> 或它所在的文件夹。macOS：重新安装（该库必须为本机 Mac 构建并具有有效签名），或将其设置为 <code>libngspice.dylib</code>。Linux：重新安装，安装发行版的 <code>libngspice0</code>，或将其设置为 <code>libngspice.so</code>。命令行和 agent 工具给出同样的文字。没有 ngspice 时，Simulate 仍可在 BetterSPICE 引擎中运行只由内置元件和分立厂商模型（二极管、晶体管）构成的电路。需要 ngspice 的电路会停下来，给出横幅和 <code>E_NGSPICE_MISSING</code>，绝不会静默失败。</p>
<h3>PSpice for TI</h3>
<p>有些德州仪器的模型由 Cadence 加密，只有 PSpice 能读取。如果安装了 PSpice for TI（可从 ti.com 免费获取，默认文件夹为 <code>C:\\Cadence\\PSpiceTI</code>），Simulate 会在后台隐藏地启动 PSpice 运行这些模型，并像其他运行一样显示结果。进度行显示 <b>Simulating in PSpice (encrypted vendor models)</b>。环境变量 <code>BSPICE_PSPICE</code> 可指向另一个安装位置，设为 <code>0</code> 则关闭 PSpice。相关限制见 ${ref('accurate#PSpice for encrypted models')}。</p>
<h3>浏览器版本</h3>
<p>浏览器版本在线提供，地址为 <b>https://app.bspicesim.com</b>，免费、无需安装，且始终是最新版本。同样的界面运行在较新的 Chrome 或 Edge 中。文件通过浏览器的文件选择器打开，并作为下载保存。你自己的元件保存在浏览器的存储（IndexedDB）中。Simulate 和各种分析运行的是编译为 WebAssembly 的 BetterSPICE 引擎，运行在一组后台 worker 中。浏览器版本无法运行 ngspice 或 PSpice。</p>
<h3>浏览器中的已安装应用</h3>
<p>从 0.8.2 起，已安装的应用还能在浏览器的一个标签页中运行，拥有窗口的全部功能：ngspice 和 PSpice、厂商元件库、你自己的元件、原生的 Open 和 Save、报告、verify 以及 agent。用 ${m('View', 'Open in browser')} 打开，或启动 <code>betterspice.exe --browser</code>（快捷方式可以带上这个开关）。地址是 <code>http://127.0.0.1:47810/</code>，仅限本机。</p>
${tbl(['问题', '回答'], [
  ['各部分在哪里运行', '由一个没有窗口的第二个 BetterSPICE 进程完成工作。页面与它通信的方式和窗口一样，所以每条命令的结果都相同。窗口可以在它旁边保持打开。'],
  ['再开一个标签页', '再次选择 ' + m('View', 'Open in browser') + '，或再次使用 <code>--browser</code>，会在同一进程中打开新标签页。只要该进程在运行，为该地址添加的书签就可以使用。'],
  ['它如何退出', '最后一个标签页关闭约一分半钟后，它会自行退出。关闭标签页时若有未保存的工作，浏览器会弹出自己的 <b>Leave site?</b> 提示，自动保存的副本会保留。'],
  ['Open 和 Save', '使用应用自己的对话框。它们在桌面上打开，可能出现在浏览器后面：请查看任务栏。'],
  ['设置', '页面保留自己的主题、按键、布局和自动保存副本，与窗口的相互独立。你的元件库和最近文件与窗口使用同一个文件夹。'],
  ['按键', '浏览器自己保留的按键（Ctrl+W、Ctrl+T、Ctrl+N）会关闭或打开浏览器标签页，永远不会传给 BetterSPICE。'],
  ['安全性', '它只在 127.0.0.1 上应答，只应答自己提供的页面，并且只接受 <code>%APPDATA%\\BetterSPICE\\browser-token</code> 中的密钥——打开标签页时由应用交给页面。其他网站无法访问它。'],
  ['更新', '只能从窗口进行。在浏览器中，Help, Check for updates 为灰色不可用。'],
])}
<h3>命令行</h3>
<p><code>bspice.exe</code> 无需窗口即可运行同一个引擎：检查电路、把分析结果输出到 CSV、渲染图片、生成报告、导入开发板，以及用 ngspice 做验证。它安装在应用旁边。${ref('cli')} 列出了每条命令和选项。</p>
<h3>桌面还是浏览器</h3>
${tbl(['功能', '桌面窗口', '浏览器中的已安装应用', '浏览器版本'], [
  ['编辑器、实时仿真、示波器、逻辑分析仪、检查器、元件库、模型对话框、Part Wizard、符号编辑器、示例、导入、导出图片和网表', '是', '是', '是'],
  ['原生 Open 和 Save 对话框，Save as 会记住文件夹', '是', '是（对话框在桌面上打开）', '文件选择器和下载'],
  ['最近文件', '是', '是', '否'],
  ['文件关联，从资源管理器打开的每个文件各占一个窗口', '是', '否，这些文件进入窗口', '否'],
  ['打开的文件在磁盘上变化时重新加载', '是', '是', '否'],
  ['记住窗口大小和位置，关闭时 Save / Don\'t save / Cancel', '是', '浏览器的“Leave site?”提示', '浏览器的“Leave site?”提示'],
  ['用于厂商模型的 ngspice，用于加密模型的 PSpice', '是', '是', '否，仅内置引擎'],
  ['用于大型电路的原生实时引擎', '是', '是', '否，WebAssembly'],
  ['Report', '原生，包含全部分析', '原生，包含全部分析', '在页面内生成：原理图、元件、工作点、波形、诊断'],
  ['AI agents', '内置，端口 47800', '窗口未运行时使用端口 47800', '通过本机上的 <code>bspice serve</code>'],
  ['示波器、停靠区和分析视图的弹出窗口', '是', '是，前提是允许弹出窗口', '是，前提是允许弹出窗口'],
  ['My parts 存储', '<code>%APPDATA%\\BetterSPICE\\parts</code>', '<code>%APPDATA%\\BetterSPICE\\parts</code>', '浏览器存储'],
  ['自动保存和未保存电路的恢复', '是', '是，有独立的副本', '是'],
  ['Check for updates，安装补丁文件', '是', '否，从窗口进行', '否，发布新构建时标签页会提示'],
  ['Help, Report a problem 及 Send', '是', '是', '是'],
  ['Help, Suggest a feature 及 Send', '是', '是', '是'],
  ['Share 对话框中的短链接，Your short links 及 Delete', '否，链接中含有电路本身', '否，链接中含有电路本身', '是'],
  ['手机宽度的屏幕提供查看器', '否', '否', '是'],
])}
<h3>系统要求</h3>
${tbl(['要求', '数值'], [
  ['操作系统', 'Windows 10 或 11，64 位'],
  ['内存', '8 GB。在 ngspice 中运行使用大型厂商模型的瞬态会占用更多。'],
  ['显示', '窗口至少需要 1024 x 640。布局按 1440 x 900 及以上设计，默认以 1600 x 1000 打开。'],
  ['字体', 'Barlow 和 JetBrains Mono 从 Google Fonts 加载。离线时应用回退到系统无衬线字体。'],
  ['浏览器版本', '较新的 Chrome 或 Edge'],
])}
`;

// ------------------------------------------------------------------ 04
const windowCh = () => `
<p>逐项详解窗口的每个部分。带编号的十个区域示意图见 ${ref('tour')}。</p>
<h3>工具栏详解</h3>
${fig('toolbar', '工具栏。实时仿真运行时，Run / Pause 显示为橙色。Simulate 组在右侧。')}
${tbl(['组', '控件'], [
  ['File', 'New、Open、Save、Import'],
  ['Undo', 'Undo、Redo'],
  ['Clipboard', 'Cut、Copy、Paste'],
  ['Transform', 'Rotate、Mirror、Delete'],
  ['Zoom', 'Zoom in、Zoom out、Zoom to fit'],
  ['Draw', 'Select 工具、Wire、Bus、Ground、Power flag、Probe。当前激活的工具会高亮。'],
  ['Nets', 'Net label、Global label、Sheet port、Bus entry'],
  ['Graphics', 'Text、Line、Rectangle、Circle'],
  ['Run', '<b>Run / Pause</b>。实时引擎因错误停下时，它会变成一个红色的 <b>Halted</b> 按钮，点击可打开 Diagnostics。其后是 Step、Reset 和仿真时间。'],
  ['Timebase', '每真实秒对应的仿真时间：一个滑块、一个输入框、一个单位列表（ps、ns、µs、ms、s）以及 “/s”。范围从 1 ps/s 到 10 s/s。详见 ' + ref('live#Timebase and speed') + '。'],
  ['Current', '电流点速度，0.01x 到 100x，以及 <b>Fit</b>。仅影响显示，仿真本身不变。'],
  ['Timestep', '实时引擎的步长，只读。'],
  ['Simulate', '<b>Simulate for</b> 和 <b>max step</b> 就是 Transient 设置中的停止时间和最大时间步。<b>Simulate F5</b> 运行它。<b>max step</b> 为空时显示为 <b>Auto</b> 加步长，例如 <b>Auto 50 µs</b>：由 BetterSPICE 根据电路选取（' + ref('accurate#Auto maximum step') + '）。'],
  ['.ac', '显示 AC 范围，例如 <code>1 Hz–1 MHz</code>。点击打开 AC 设置。'],
  ['.step', '显示被扫描的参数和取值个数，例如 <code>R1.r ×5</code>。点击打开 step 设置。'],
])}
<p>窗口变窄时，最不重要的组先收进 <b>More tools</b> 菜单，一有空间就回来。接着 <b>Simulate for</b> 和 <b>max step</b> 的标签消失（输入框保留各自的提示），然后是文件按钮，以及 bus、ground 和 power 工具折叠起来。Timebase 和 current 滑块在那之后才折叠：先折叠 current 滑块，只有在此之后 timebase 才变成一个紧凑的 <b>Timebase 10 ms/s ▾</b> 按钮（点击可展开完整的滑块、数值和单位，按 Esc 或在外部点击即关闭）。空间恢复后，timebase 滑块是第一个回来的。Select、Wire、Probe 和 Meter probe 永不折叠，Undo 和 Redo 最后折叠。</p>
<p>工具栏中的数字输入框会连同单位一起显示数值，例如 <code>200 ms</code>。点击输入框以选中其数值，输入 <code>200m</code>、<code>0.2</code> 或 <code>1u</code>，然后按 Enter。再点一次可放置光标。Esc 取消。不是数字的文本会让输入框变红，并有一条消息说明保留了什么，例如 <i>“Simulate for：‘abc’ 不是有效数值（可试 4.7k、100n、2.2u），已保留 200 ms。”</i></p>
<h3>状态栏详解</h3>
${fig('statusbar', '状态栏。')}
${tbl(['项目', '显示内容'], [
  ['Engine', '快速引擎显示 <b>Live MNA · WASM</b>；在桌面应用中，100 个元件及以上的电路显示 <b>Live MNA · native</b>（帧相同，在 578 个元件的电路板上约快 1.4 倍）；WebAssembly 引擎无法加载、改跑较慢的 JavaScript 回退实现时显示 <b>Live MNA · JS</b>；随后是 <b>· running</b>、<b>· paused</b> 或 <b>· halted</b>（出错之后）。空白图纸上显示 <b>Live MNA · idle</b>。把指针停在上面可看到引擎在做什么。运行状态在这里显示：画布上不再有 Running 和 Paused 标记。'],
  ['Accurate', '桌面：先是 <b>checking…</b>，然后是 <b>ngspice 47 ready</b> 或 <b>ngspice not found</b>。浏览器：<b>built-in engine</b>。'],
  ['Step', '实时引擎的步长。'],
  ['Cost', '每个仿真步消耗的计算机时间，单位为微秒。'],
  ['Nodes', '电路中的网络数。'],
  ['Render', '运行时的每秒帧数，暂停时为短横线。'],
  ['Threads', '可以并行运行的东西，始终显示：<b>Steps and tolerance 16 threads</b> 表示参数扫描、蒙特卡洛运行和分析池最多可用多少线程。运行结束后还会说明该次运行实际用了多少，例如 <b>Last run 1 thread (a transient goes step by step)</b>，或参数扫描时的 <b>Last run 5 threads</b>。把指针停在上面可看到 Threads 设置，以及单个瞬态只用一核的原因：每个时间步都依赖前一步（' + ref('accurate#Threads') + '）。'],
  ['Diagnostics', '带错误数的红色徽标、带警告数的琥珀色徽标，或 <b>none</b>。只有存在错误时徽标才是红色，仅警告时为琥珀色。你停止编辑 1.5 s 后开始统计开路的引脚。点击可打开 Diagnostics（' + k('Alt+6') + '）。'],
  ['Hint', '当前工具的作用，例如 <i>“Wire: click to start, click to bend or end · double-click ends · Esc stops”</i>。没有激活工具时：<i>“Ctrl+R run · . step · R C L D place · Ctrl+K everything · E examples”</i>。'],
])}
<h3>画布叠加层</h3>
<p>画布只显示需要你注意的东西。唯一的状态标记是左下角红色的 <b>Halted · <i>code</i></b>，点击可打开 Diagnostics。运行中和已暂停不会画在画布上：它们在状态栏以及工具栏的 <b>Run</b> / <b>Pause</b> 按钮上显示。引擎的说明（MNA、牛顿迭代、伴随模型，详见 ${ref('live#How the live engine works')}）是状态栏 Engine 项的提示。AI agent 工作时会出现在线条（${ref('agents')}）。在层次化图页内部，左上角显示面包屑导航（${ref('sheets')}）。右下角的 <b>Overview</b> 按钮打开缩略图（${ref('drawing#Moving around')}）。</p>
<h3>标签页</h3>
<p>每个打开的电路在画布上方都有一个标签页。标签页显示文件名，有未保存修改时带一个圆点，完整路径是其提示。窗口标题跟随当前标签页：<i>name</i> • - BetterSPICE，其中圆点表示未保存的修改。标签页显示什么取决于电路的来源：</p>
${tbl(['标签页显示', '表示'], [
  ['<b>rc-lowpass.bsc</b>', '已保存到文件的电路。'],
  ['<b>untitled · not saved</b>、<b>untitled 2 · not saved</b>、…', '从未保存过的新电路。每个新的都取下一个编号，所以标签页从不重名。' + m('File', 'New') + ' 会复用一个未改动过的空白 untitled 标签页，而不是再开一个。'],
  ['<b>RC low-pass, 1.6 kHz · example</b>', '一个示例，以它的标题命名。它不是你的文件：' + m('File', 'Save as') + ' 会保留一份副本，第一次 Save 时会要求命名。在保存之前，菜单栏显示 <i>example (Save as to keep a copy)</i>。'],
])}
${fig('tabs-list', '五个打开的电路：三个示例和两个未命名电路，并展开了右端箭头打开的列表。', '', { crop: [350, 0, 650, 191], width: 136 })}
<p>双击未保存电路或示例的标签页，可原地重命名该电路（算一步撤销）。标签页很多时，标签条两端会出现 ‹ 和 › 箭头，当前标签页总会滚动到可见位置。标签条右端的下箭头按钮（▾）会列出每个打开的电路及其状态和未保存圆点：选一个即可切换过去。</p>
<p>切换标签页会保留每个电路的实时仿真状态：波形、示波器历史、逻辑记录、timebase，以及它是在运行还是暂停。新打开的电路总是处于运行状态。BetterSPICE 以这种方式最多保留四个后台标签页。超过的标签页在你返回时会从 t = 0 重新开始。切换时工具会回到 Select。</p>
${tbl(['要做的', '操作'], [
  ['切换标签页', act('Click') + ' 它，或按 ' + k('Ctrl+Tab') + ' 和 ' + k('Ctrl+Shift+Tab') + '。'],
  ['关闭标签页', act('Click') + ' 它的 <b>×</b>，' + act('middle-click') + ' 它，或按 ' + k('Ctrl+W') + '。有未保存修改的标签页会就地询问 <b>Save</b>、<b>Don\'t save</b> 或 <b>Cancel</b>。'],
  ['打开新标签页', 'New（当前标签页是未改动过的空白电路时除外）、Open、Import、在工作未保存时打开示例、崩溃恢复、从资源管理器打开的文件，以及拖到窗口上的文件，都会打开新标签页。'],
  ['查看所有标签页', '点击标签条右端的下箭头按钮，或使用 ‹ 和 › 箭头。'],
  ['重命名未保存的电路', act('Double-click') + ' 它的标签页，输入名称并按 ' + k('Enter') + '。'],
])}
<h3>视图</h3>
${tbl(['视图', '按键', '显示内容'], [
  ['Schematic', k('Ctrl+1'), '画布和停靠区。'],
  ['Analysis', k('Ctrl+2'), '只有分析视图：上一次分析的结果。'],
  ['Split', k('Ctrl+3'), '上方是原理图，下方是分析视图。在 Split 中，普通点击的选择、拖动和连线与 Schematic 视图相同。' + act('Alt+click') + ' 一个网络或两引脚元件会添加它的波形。'],
])}
<p>无论用哪种方式启动运行，结果的显示方式都一样：${k('F5')}、${k('Ctrl+F5')}、${k('F9')}、各分析快捷键，以及设置中的 <b>Run</b>。在 Schematic 视图中窗口会分屏，原理图保持可见。在 Split 和 Analysis 中视图保持不变。</p>
<h3>调整窗格大小</h3>
<p>${m('View', 'Hide library')}（${k('Ctrl+B')}）、${m('View', 'Hide inspector and measurements')}（${k('Ctrl+Shift+B')}）和 ${m('View', 'Hide dock')}（${k('Ctrl+J')}）给画布腾出更多空间。这些设置会被记住，需要隐藏窗格的命令（停靠区标签页快捷键、元件库搜索、My parts）会把它重新显示出来。</p>
<p>每个窗格边界都可以拖动：元件库宽度、检查器宽度（260 px 到窗口的 45 %）、Measurements 高度、停靠区高度和分屏高度。双击边界可把那一项恢复原样。${k('Ctrl+F6')} 把键盘焦点移到下一个窗格（元件库搜索、画布、检查器或停靠区，跳过隐藏的窗格），${k('Ctrl+Shift+F6')} 移到上一个。窗格名称会播报给屏幕阅读器。边界获得焦点后，方向键每次移动 16 px，按住 Shift 为 64 px。尺寸会被记住，在更大显示器上保存的尺寸会适配到当前窗口。${m('View', 'Reset pane sizes')} 把每个窗格都恢复原样。</p>
<h3>主题与颜色</h3>
<p>${m('View', 'Theme')} 有五种主题。每种都会改变窗口、画布、示波器和曲线的所有颜色，布局保持不变。${k('Ctrl+Shift+L')} 切换到下一个。</p>
${pair('window', 'Dark，默认主题：接近黑色的底色。', 'window-graphite', 'Graphite：深灰色，比 Dark 更柔和（0.8.2）。')}
${pair('window-slate', 'Slate：介于 Graphite 和 Gray 之间的冷蓝灰色（0.8.3）。', 'window-gray', 'Gray：不含白色的浅灰色，比 Light 更柔和（0.8.2）。')}
${fig('window-light', 'Light：白色面板，适合打印和明亮的房间。', 'narrow', { crop: false })}
${tbl(['主题', '底色与面板', '适用场景'], [
  ['<b>Dark</b>', '#0D0D0D 和 #1A1A1A，白色文字', '默认主题。'],
  ['<b>Graphite</b>', '#1E1E1E 和 #282828，偏白文字', '长时间使用：比 Dark 少些眩光，橙色和电压配色相同。'],
  ['<b>Slate</b>', '#202730 和 #29313C，偏白文字', '介于 Graphite 和 Gray 之间的冷蓝灰色，带品牌藏青色。橙色不变，作为文字仍有 4.6:1 的对比度。'],
  ['<b>Gray</b>', '#E0E0E0 和 #EBEBEB，接近黑色的文字', '不含白色的浅色主题。橙色仍是按钮、轮廓和选中项的颜色，橙色文字改用更深的 #A04400，对比度为 4.8:1。画布的电压配色已针对其灰色画布调整。'],
  ['<b>Light</b>', '#F5F5F5 和白色', '打印和明亮的房间。'],
])}
<p>五种主题的每种文字颜色与其背景的对比度都至少为 4.5:1（WCAG AA）。在 ${m('File', 'Export image')} 中，<b>Light (print)</b> 和 <b>Dark</b> 使用纯粹的 Light 或 Dark 配色，<b>As on screen</b> 使用当前主题，包括 Graphite、Slate 或 Gray。报告采用主题的基础色，深色或浅色。</p>
${tbl(['设置', '按键', '变化内容'], [
  ['Theme', m('View', 'Theme') + '，' + k('Ctrl+Shift+L') + ' 切换到下一个', 'Dark、Graphite、Slate、Gray 或 Light，见上。'],
  ['Live look', 'View, Live look', '<b>New</b>（默认）或 <b>Classic</b>，即 0.3 及更早版本的外观。所选外观会被保留（' + ref('live#Live look') + '）。'],
  ['Voltage colours', k('Ctrl+Shift+K'), '仅限 Classic 外观。默认：正电压导线绿色、负电压红色、零电压灰色、电流点为黄色。设计配色：正电压橙色、负电压蓝色、零电压灰色、点为白色。颜色在电路的电压范围处饱和，默认 10 V。在 New 外观下该条目为灰色，因为该外观对所有电路使用同一标尺。'],
])}
<p>主题、实时外观、电压颜色、窗格大小、隐藏的窗格、电流点速度、视图模式、停靠区标签页、元件库筛选标签、展开的元件库系列及其滚动位置都会保留到下次启动。没有单独的设置对话框。Open、Save 和 Export 对话框从当前文件所在文件夹开始，或从你上次使用的文件夹开始。</p>
<h3>消息</h3>
<p>短消息（toast）出现在画布右上角，一次最多三条。左侧的彩色竖线标示类型：红色表示失败。有些带一个按钮，例如 Clear activity log 之后的 <b>Undo</b>，或元件保存到 My parts 之后的 <b>Place now</b>。点击消息即可关闭。指针停在上面时它会保持。每条消息也会作为 <b>notice</b> 记入 Activity，方便你之后再看。</p>
${fig('t1-duplicate-toast', '画布右上角的一条消息：对同一个网络探测两次不会添加任何内容。', '', { width: 120, crop: false })}
<h3>What's new</h3>
<p>一个简短面板列出某个版本带来的新内容。应用版本变化后的首次启动时，它会自动打开一次。在一台计算机上第一次启动时，先是欢迎卡片（见引导教程），它关闭后 What's new 才打开。其他已打开的对话框也会等待关闭。用 <b>Close</b> 或 ${k('Esc')} 关闭。${m('Help', 'What\'s new')} 可随时打开它。没有说明的补丁版本不会显示任何内容。</p>
${fig('whatsnew', '1.1.0 版本的 What\'s new 面板。', 'narrow', { crop: false })}
<h3>弹出窗口</h3>
<p>整个停靠区、任意一个示波器、所有示波器一起，以及分析视图，都可以移到各自的窗口里，放到第二台显示器上。它们显示同样的实时数据，不复制。关闭该窗口或按 <b>Dock back</b> 即可放回。在弹出窗口中按下的按键（例如 Ctrl+R）会传给主窗口。应用关闭时弹出窗口也随之关闭。</p>
<h3>从上次离开的地方开始</h3>
<p>下次启动时会恢复你之前打开的标签页，顺序不变，并且当前标签页在最前。已保存的文件会从磁盘重新读取，已经不存在的文件会被跳过并给出提示。示例和未保存的电路会从保留的文本中恢复，仍标记为未保存，并有提示：<i>“Reopened N unsaved circuit(s) from &lt;time&gt;. Save to keep it.”</i> 没有可恢复的内容时，应用以空白图纸启动。${m('File', 'Reopen the last session on start')} 可关闭此行为，每次都以空白开始。</p>
<h3>自动保存与恢复</h3>
<p>每个有未保存修改的电路会在每次改动 1.5 秒后复制到应用的存储中。如果应用或计算机关闭，下次启动时会在各自的标签页中重新打开这些电路，标记为未保存，并显示消息 <i>“Recovered N unsaved circuit(s) from &lt;date&gt;. Save to keep it.”</i></p>
<p>在桌面应用中，有未保存标签页时关闭窗口会询问 <b>Save before closing BetterSPICE?</b>，选项为 <b>Save</b>、<b>Don't save</b> 和 <b>Cancel</b>。Save 会保存每个未保存的标签页，没有名字的会要求命名。</p>
<p><b>崩溃之后。</b>当 BetterSPICE 未正常关闭就结束时（崩溃、被强制结束、计算机断电，或浏览器标签页崩溃），下次启动会先询问。<b>Reopen</b> 恢复当时打开的电路及其未保存的修改。<b>Start fresh</b> 打开空白图纸，并把未保存的副本保留 7 天：在此期间可用 ${m('File', 'Recover unsaved circuits')} 重新打开。正常关闭后不会询问。</p>
<p><b>两个浏览器标签页。</b>Web 应用的每个标签页都保留自己的自动保存副本，所以第二个标签页绝不会接管第一个标签页的未保存工作。已关闭标签页留下的未保存电路会在下次启动时恢复，与存储的会话并列。</p>
<p><b>打开的文件被删除或移动。</b>当其他程序删除、重命名或移动打开的文件时，桌面应用会提示 <i>“&lt;name&gt; was deleted or moved on disk. The circuit is still open here and is now unsaved”</i>，并把该电路标记为未保存：Save 写回同一路径，Save as 存到别处。以删除后重写文件的方式保存的程序不会触发此提示。超过 1.5 MB 的文件会带忙碌提示和转圈动画打开。</p>
${caution("Don't save 无法撤销。", "<b>Don't save</b> 会丢弃你的未保存修改，同时删除自动保存副本，因此 BetterSPICE 下次启动时无法恢复该电路。请选择 <b>Cancel</b> 返回你的工作，或选择 <b>Save</b> 保留它。")}
<h3>Report a problem</h3>
<p>${m('Help', 'Report a problem')} 会把问题报告发送给开发者，桌面应用和 Web 应用都可用。在框中写下发生了什么。下方会列出 <b>Send</b> 将要发送的全部内容：你的文字、版本、构建（桌面应用或 Web 应用）、系统以及诊断文本。</p>
${tbl(['勾选框（默认都不勾）', '额外内容'], [
  ['Attach the open circuit file', '电路文件本身，包含其图页。<b>Show the circuit file that will be sent</b> 可打开它。'],
  ['Attach a picture of the schematic', '屏幕上原理图的图片，会在对话框中显示。'],
  ['Add the open circuit’s part list', '名称、种类和数值，不含连线。'],
  ['Add the last lines of the log', '应用日志文件的末尾（桌面应用）。'],
  ['Add an address so the developer can answer', '电子邮件地址或 GitHub 用户名。'],
])}
<p>在你按下 Send 之前，什么都不会离开这台计算机。之后结果行会说明报告已发送及其编号，或说明未发送的原因。<b>Copy the report</b> 复制文本，<b>Open the issue page</b> 会打开一个已填好文本的 GitHub issue：两者都不会发送任何东西。报告发往 report.bspicesim.com，只有开发者会阅读，并在到达开发者电脑后从该服务中删除。</p>
<h3>Suggest a feature</h3>
<p>${m('Help', 'Suggest a feature')}（位于 Report a problem 之下）把建议发送给开发者，桌面应用和 Web 应用都可用。在第一行写下你希望有的功能，下面写它能帮你做什么。<b>This is what will be sent</b> 框会显示 <b>Send</b> 将要发送的每个字段和每张图片：你的文字、版本、构建和系统。建议中不包含诊断信息和日志。</p>
${fig('suggest-dialog', '添加了一张图片的 Suggest a feature 对话框：两个文本框、三个勾选框、带 Remove 按钮的图片，以及将要发送的文本。', '', { width: 105 })}
${tbl(['控件', '作用'], [
  ['What would you like?', '一行，最多 200 个字符，例如 <i>a Smith chart for the S-parameter plot</i>。在有文字之前 Send 保持不可用。'],
  ['What would it help you do?', '你想搭建或测量什么，以及目前哪里困难。'],
  ['Attach the open circuit file', '电路文件本身，好让开发者看到你说的电路。默认不勾。'],
  ['Attach a picture of the schematic', '屏幕上原理图的图片，会在对话框中显示。默认不勾。'],
  ['Add an address so the developer can answer', '电子邮件地址或 GitHub 用户名。默认不勾。'],
  ['Add pictures (up to 3)', 'PNG、JPEG 或 WebP 文件，每个最大 2 MB。发送前每个都会压缩到 1 MB 以下。每个都显示缩略图和 <b>Remove</b> 按钮。第四张图片、过大的文件或其他类型会被拒绝，原因显示在按钮旁。'],
  ['Copy the text', '复制同样的文本。不会发送任何内容。'],
])}
<p>在你按下 <b>Send</b> 之前，什么都不会离开这台计算机。之后结果行会给出建议编号，或说明未发送的原因。建议发往 report.bspicesim.com，只有开发者会阅读，并在到达开发者电脑后从该服务中删除。</p>
`;

// ------------------------------------------------------------------ 05
// The menu tables are generated from the app's command registry (meta.commands, written by capture.mjs from
// window.__bs.commands()), so a renamed or new command shows up here by itself. DESC adds what each one does.
const fixText = s => String(s ?? '').replace(/â€¦/g, '…').replace(/Â·/g, '·').replace(/Ã—/g, '×').replace(/â€“/g, '–').replace(/â†’/g, '→');
const DESC = {
  'file.new': '在新标签页中打开一个空电路；若当前标签页是从未改动过的空白未命名电路，则复用它。新电路从静止状态开始。', 'file.open': '在新标签页中打开一个 <code>.bsc</code>（或 <code>.json</code>）电路。已经打开的文件会被置于最前。',
  'file.save': '保存到电路自己的文件。没有自己文件的电路（新建、示例、导入）会先要求命名。', 'file.saveAs': '以新名称或存到另一个文件夹。浏览器会询问名称，然后下载。',
  'file.close': '关闭标签页。有未保存修改时先询问 <b>Save</b>、<b>Don\'t save</b> 或 <b>Cancel</b>。',
  'file.report': '生成一个 HTML 文件，包含原理图、元件、结果和诊断（' + ref('export#Generate report') + '）。',
  'file.import': '从其他工具读入原理图并放到新标签页（' + ref('import') + '）。', 'file.importReport': '重新打开某个已导入标签页的 Import report。其他标签页为灰色。',
  'file.exportNetlist': '把电路写成 ngspice 网表（<code>.cir</code>）。', 'file.exportPng': '保存或复制原理图的图片。',
  'edit.undo': '撤销上一次编辑。每个标签页最多 2,000 步，大型电路板为 300 步。', 'edit.redo': '重做已撤销的编辑。', 'edit.cut': '复制选中内容并删除。',
  'edit.copy': '复制选中内容，同时也以文本形式放入系统剪贴板。', 'edit.paste': '在指针处粘贴，并使用新的位号。', 'edit.delete': '删除选中内容。',
  'edit.duplicate': '复制并粘贴选中内容，偏移两个网格。', 'edit.selectAll': '选中图纸上的所有内容。', 'edit.rotate': '把选中内容顺时针旋转 90°。按住 Shift 则逆时针。正在放置的元件也会旋转。',
  'edit.mirror': '把选中内容左右镜像。正在放置的元件也会镜像。', 'edit.subcircuit': '把选中内容变成一个模块，即框中的层次化图页（' + ref('sheets') + '）。',
  'part.assignModel': '为选中的元件打开模型对话框。', 'part.quickModel': '根据数据手册数值拟合模型。',
  'tab.next': '下一个标签页。', 'tab.prev': '上一个标签页。', 'view.schematic': '画布和停靠区。', 'view.analysis': '只有分析视图。', 'view.split': '上方原理图，下方分析视图。',
  'view.zoomIn': '以中心放大。', 'view.zoomOut': '以中心缩小。', 'view.fit': '让整个电路适应窗口，最多放大 1.3×，以免小电路被放得过大。',
  'view.currentFaster': '点速度 ×1.5。', 'view.currentSlower': '点速度 ÷1.5。', 'view.currentFit': '根据选中元件的电流设置点速度。', 'view.currentReset': '回到 1×。',
  'view.hideLibrary': '隐藏或显示元件库窗格。会被记住。', 'view.hideInspector': '隐藏或显示检查器和 Measurements。会被记住。', 'view.hideDock': '隐藏或显示停靠区。会被记住。',
  'view.resetLayout': '每个窗格恢复到默认大小。', 'view.scope': '打开该停靠区标签页。', 'view.bode': '打开该停靠区标签页。', 'view.fft': '打开该停靠区标签页。', 'view.logic': '打开逻辑分析仪。',
  'view.console': '打开 Console 标签页。', 'view.diagnostics': '打开 Diagnostics 标签页。', 'view.activity': '打开 Activity 日志。', 'view.followAI': 'AI agent 工作时，你的视图跟随它。',
  'view.vlegend': '显示或隐藏原理图角落的颜色标尺（New 外观）。会被记住（' + ref('live#Voltage legend') + '）。', 'view.opOnSchematic': '把最近一次工作点写进原理图：各网络电压和元件电流（' + ref('analyses#Operating point') + '）。',
  'analysis.noise': '打开 Noise 标签页：输出端的噪声密度、各元件的占比和总和（' + ref('analyses#Noise') + '）。', 'analysis.pz': '打开 Pole-zero 标签页：传递函数的极点和零点（' + ref('analyses#Pole-zero') + '）。', 'analysis.loop': '打开 Loop gain 标签页：反馈环路的穿越频率、相位裕度和增益裕度（' + ref('analyses#Loop gain') + '）。',
  'view.theme': '下一个主题，顺序为 Dark、Graphite、Slate、Gray、Light。', 'view.openBrowser': '在浏览器标签页中打开 BetterSPICE，拥有窗口的全部功能（' + ref('install-details#The installed app in your browser') + '）。', 'view.theme.dark': '接近黑色，默认主题。', 'view.theme.graphite': '深灰色，比 Dark 更柔和。', 'view.theme.gray': '不含白色的浅灰色，比 Light 更柔和。', 'view.theme.light': '白色面板，适合打印和明亮的房间。', 'view.vcolor': '橙蓝色导线，或绿红色标尺。它属于 Classic 实时外观，在 New 外观下为灰色。', 'view.look.classic': '0.3 及更早版本的实时外观：导线颜色拉伸到整个电路，黄色点只有一种大小。', 'view.look.new': '从 1 mV 到 1 kV 的一把绝对电压标尺，电流点的大小和亮度反映电流（' + ref('live#Live look') + '）。', 'view.vlegend': '显示或隐藏原理图角落中 New 外观的颜色标尺（' + ref('live#Voltage legend') + '）。', 'view.opOnSchematic': '把最近一次工作点（F9）写进原理图：各网络电压和两引脚元件电流。电路改变时它们会消失（' + ref('analyses#Operating point') + '）。', 'view.suggestProbes': '勾选时，没有探头的电路在空示波器中会建议几个值得探测的关键网络（' + ref('scope#Probe suggestions') + '）。', 'analysis.kickRun': '在带增益的元件的一个输入端加 5 µV 脉冲运行一次瞬态，使恰好处于平衡状态的振荡器起振（' + ref('accurate#Start-up kick for oscillators') + '）。', 'analysis.kickAlways': '勾选时，处于平衡状态的振荡器总是会得到起动脉冲。保存在本机上。', 'help.whatsnew': '列出本版本带来的内容。更新后的首次启动时它也会自动打开一次。', palette: '搜索并运行任意命令。', 'view.menuBar': '用键盘打开 File 菜单。',
  'scope.addSelection': '探测选中的元件。', 'scope.new': '添加一个示波器窗格。', 'scope.cursors': '在各示波器上显示游标线 A 和 B。', 'scope.link': '所有示波器一起缩放和平移。', 'scope.fit': '每个示波器都回到完整窗口。',
  'tool.select': '回到选择和移动。', 'tool.wire': '绘制导线。', 'tool.bus': '绘制总线。', 'tool.busEntry': '把导线接入总线。', 'tool.label': '为网络命名。', 'tool.global': '在每个图页上为网络命名。', 'tool.port': '层次化图页对外的连接点。',
  'tool.power': '带名称的电源符号。', 'tool.gnd': '0 V 参考点。', 'tool.probe': '探测电压或电流。', 'tool.meter': '与探头相同，并且探头会在原理图的标签中显示实时数值。', 'tool.text': '没有电气含义的注释。', 'tool.line': '仅用于绘图。', 'tool.rect': '仅用于绘图。', 'tool.circle': '仅用于绘图。',
  'place.subckt': '用于厂商模型的通用 IC 框，或由你绘制内部结构的框（' + ref('sheets#Editing a subcircuit') + '）。', 'place.reg': 'LDO、降压、升压等。也会打开元件库中的 Power 系列。',
  'sim.toggle': '运行或暂停实时仿真。', 'sim.step': '让暂停的仿真前进一个时间步。', 'sim.reset': '在 t = 0 重新开始实时仿真。', 'sim.startRest': '勾选时，实时仿真从静止状态开始（每个节点 0 V、电容无电荷，如同刚上电）。不勾选时，从直流工作点开始。都会在 t = 0 重新开始。保存在电路中。新电路默认勾选，示例和较旧的文件不勾选。',
  'view.nextPane': '把键盘焦点移到下一个窗格：元件库搜索、画布、检查器、停靠区。', 'view.prevPane': '把焦点移到上一个窗格。',
  'sim.speed1000': '设置 timebase。会有消息确认。', 'sim.speed100': '设置 timebase。', 'sim.speed10': '设置 timebase。', 'sim.speed1': '设置 timebase。',
  'sim.simulate': '用 Simulate 运行一次瞬态。在 Schematic 视图中窗口会分屏显示结果。', 'sim.setup': '打开设置，每种分析各有一个标签页。',
  'analysis.tran': '用电路中保存的设置运行瞬态。还没有设置时，打开 Transient 标签页。在那里点 Run 会保存它。', 'analysis.ac': '用保存的设置运行 AC 扫描，第一次时打开 AC 标签页。', 'analysis.dc': '用保存的设置运行 DC 扫描，第一次时打开 DC 标签页。', 'analysis.op': '立即运行并显示表格。', 'analysis.step': '用保存的设置运行参数扫描，第一次时打开 Step 标签页。', 'analysis.fft': '用保存的设置运行 FFT，第一次时打开 FFT 标签页。',
  'analysis.view': '切换到分析视图（以前称为波形查看器）。', 'analysis.rerun': '用其设置重复上一次分析。',
  'tools.wizard': '根据数据手册生成元件文件（' + ref('wizard') + '）。', 'tools.symbolEditor': '绘制原理图符号（' + ref('symbols') + '）。', 'tools.myParts': '在元件库顶部打开 My parts。', 'tools.calc': '打开计算器选择器：输入一个词并按 Enter（' + ref('calculators') + '）。', 'tools.calcWindow': '打开计算器窗口，列表中有全部计算器。',
  'tools.search': '跳到元件库搜索框。', 'tools.clearActivity': '清空 Activity 标签页。消息中提供 Undo。', 'tools.clearConsole': '清空 Console 标签页，它保存本会话中打开的每个电路的每一行 <code>log()</code> 和 <code>print</code>。为空时为灰色。消息中提供 Undo。',
  'part.bypass': '让选中的元件不参与仿真，如同未装配（开路）；若它们已全部如此，则恢复回去。它们仍留在图中（' + ref('drawing#Bypassing a part') + '）。',
  'part.bypassShort': '在仿真中用一根导线连接选中两引脚元件的两个引脚，以替代该元件。', 'part.unbypass': '把选中的已旁路元件恢复到电路中。',
  'file.restoreSession': '勾选（默认）：下次启动时重新打开上次会话的标签页（' + ref('window#Start where you left off') + '）。不勾选：每次都从空白图纸开始。',
  'view.tolBand': '用元件处于容差两端时的取值，为每条示波器波形覆盖一段范围，由实时视图旁额外的实时引擎计算。默认关闭（' + ref('live#Tolerance band') + '）。',
  'view.tolBandEvery': '在所有空闲引擎上计算带容差元件的每个角点所对应的容差带。关闭时最多使用 8 个引擎。',
  'view.plotDrawing.auto': '分析曲线在可行时由显卡绘制，否则由处理器绘制。默认（' + ref('analysis-view#Plot drawing') + '）。',
  'view.plotDrawing.gpu': '分析曲线始终由显卡绘制（WebGL2）。', 'view.plotDrawing.cpu': '分析曲线由处理器绘制：兼容性好，波形多时较慢。',
  'sim.predictor': '让 Simulate 瞬态的每个时间步从前两步外推出的点开始。默认关闭：在某些平滑的模拟电路上更快，但不精确（' + ref('analysis-view#Newton predictor') + '）。',
  'file.recoverKept': '重新打开崩溃后 Start fresh 搁置一旁的未保存电路，保留 7 天（' + ref('window#Autosave and recovery') + '）。',
  'help.suggest': '向开发者发送建议：一行说明、它能帮你做什么、最多 3 张图片，以及你勾选的电路、原理图图片和地址。按下 Send 之前不会发送任何内容（' + ref('window#Suggest a feature') + '）。',
  'help.report': '向开发者发送问题报告：你的文字、版本、系统与诊断，以及你勾选的电路、图片和地址。按下 Send 之前不会发送任何内容（' + ref('window#Report a problem') + '）。',
  'help.autoUpdates': '勾选（默认）：BetterSPICE 每天最多检查一次新版本。不勾选：只有 Check for updates 会检查。桌面应用。',
  'help.claude': '在你允许之后，让 Claude 在 Web 应用的此标签页中工作。Web 应用。', 'help.notices': 'Web 应用使用的第三方组件及其许可证。Web 应用。',
  'examples.open': '打开示例浏览器。', 'help.updates': '向发布服务器询问是否有新版本。桌面应用。', 'help.patch': '安装补丁文件，无需服务器。桌面应用。', 'help.logFolder': '打开存放应用日志文件的文件夹，用于问题报告。桌面应用。', 'file.quit': '关闭 BetterSPICE。有未保存修改的标签页会先询问 Save、Don\'t save 或 Cancel，与关闭窗口相同。桌面应用。', 'help.manual': '在你的 PDF 查看器中打开本手册（PDF）。', 'help.guide': '打开用户指南，即应用内的本手册（' + ref('menus#The user guide') + '）。指针停在某个东西上时，会打开解释它的那一节。', 'help.shortcuts': '所有快捷键，带筛选框。', 'help.about': '版本、引擎、ngspice、WebView2、设置文件夹和网站。', 'help.website': '在浏览器中打开 BetterSPICE 网站 <b>bspicesim.com</b>：在线演示、在线手册和计算器（' + ref('menus#The BetterSPICE website') + '）。',
};
const ORDER = ['File', 'Edit', 'View', 'Place', 'Simulate', 'Analysis', 'Tools', 'Examples', 'Help'];
const MENU_ZH = { File: '文件', Edit: '编辑', View: '视图', Place: '放置', Simulate: '仿真', Analysis: '分析', Tools: '工具', Examples: '示例', Help: '帮助' };
// Commands that exist only in development builds are left out.
const DEV_ONLY = /demo/i;
function menuRows() {
  const cmds = (meta.commands ?? []).filter(c => c.menu && !DEV_ONLY.test(c.id + ' ' + c.label));
  const out = {};
  for (const mn of ORDER) {
    let rows = cmds.filter(c => c.menu === mn).map(c => [fixText(c.label), c.hotkey ?? '', DESC[c.id] ?? '']);
    // the place menu: the transmission line submenu as one row, the part keys without a description grouped
    if (mn === 'Place') {
      const tl = rows.filter(r => /^(Transmission line|Differential pair):/.test(r[0]));
      rows = rows.filter(r => !/^(Transmission line|Differential pair):/.test(r[0]));
      if (tl.length) rows.push(['传输线 ›', '', '子菜单：' + tl.map(r => r[0].replace(/^(Transmission line|Differential pair): /, (_, a) => a === 'Differential pair' ? 'differential ' : '')).join(', ') + '.']);
    }
    if (mn === 'File') rows.push(['最近打开：<i>文件</i>', '', '仅桌面版。最近 8 个电路。'], ['清除最近文件', '', '仅桌面版。清空列表。消息中提供 Undo。']);
    // Help > User manual is offered only where the PDF can be found (desktop, or a server that serves it), so the app's command list may not carry it
    if (mn === 'Help' && !rows.some(r => /manual/i.test(r[0]))) rows.unshift(['用户手册（PDF）', '', DESC['help.manual'] + ' 桌面版，以及其服务器提供手册的浏览器。']);
    if (mn === 'Help' && !rows.some(r => /user guide/i.test(r[0]))) rows.unshift(['用户指南', 'F1', DESC['help.guide']]);
    if (mn === 'Tools' && !rows.some(r => /^Calculators/.test(r[0]))) rows.push(['计算器…', 'Ctrl+Shift+C', DESC['tools.calc']], ['计算器窗口', '', DESC['tools.calcWindow']]);
    if (mn === 'Examples') rows.push(['<i>分类</i>（N）', '', '每个分类一条。在浏览器中打开该分类。']);
    if (rows.length) out[mn] = rows;
  }
  return out;
}
const menus = () => {
  const MENUS = menuRows();
  return `
<p>每条命令都在某个菜单里。同样的命令也出现在命令面板中，而且大多有快捷键。下表按应用显示的样子逐条列出，内容取自应用自己的命令列表。</p>
<h3>使用菜单</h3>
${bullets(['点击菜单标题打开它。菜单打开时，把指针移到另一个标题上就会切换过去。点击外部即可关闭。',
  '键盘：' + k('F10') + ' 打开 File。' + k('Up') + ' 和 ' + k('Down') + ' 在条目间移动，' + k('Left') + ' 和 ' + k('Right') + ' 切换菜单，' + k('Enter') + ' 执行，' + k('Esc') + ' 关闭。',
  '设置开启时，每一行前面会显示勾选标记，然后是标签和第一个快捷键。灰色的行当前无法执行。若仍从命令面板或快捷键执行，会给出原因，例如 <i>“Select a part first, then assign its model (or double-click the part).”</i>',
  '较长的菜单使用两列或三列。会超出窗口右边缘的菜单会向左移动以适配。' + m('Place', 'Transmission line') + ' 和 ' + m('View', 'Scope tools') + ' 等子菜单在侧边打开。用键盘时，' + k('F10') + ' 和方向键在菜单间行走，在有 ▸ 的行上按 ' + k('Right') + ' 或 ' + k('Enter') + ' 打开其子菜单，按 ' + k('Left') + ' 返回。'])}
${Object.entries(MENUS).map(([mn, rows]) => `<h3>${MENU_ZH[mn] ?? mn}</h3>${has0('menu-' + mn.toLowerCase()) ? `<div class="menurow"><div class="mshot">${fig('menu-' + mn.toLowerCase(), `${MENU_ZH[mn] ?? mn} 菜单。`, 'menu')}</div><div class="mtable">${menuTbl(rows)}</div></div>` : menuTbl(rows)}`).join('')}
<h3>命令面板</h3>
<p>${k('Ctrl+K')} 在所有命令以及元件库中的每个元件和模型上打开一个搜索框。输入名称的一部分，例如 <code>exp png</code> 或 <code>tlv9062</code>。搜索按字母顺序匹配，所以几个字母就够了，整词匹配排在前面。${k('Up')} 和 ${k('Down')} 选择，${k('Enter')} 执行，${k('Esc')} 关闭。没有输入时，列出你最近从中运行过的五条命令，位于 <b>Recent</b> 下。各行按菜单顺序排列（File、Edit、View……）。当前无法执行的命令以暗色列在可执行的之后，所以第一行永远不是不能用的。在某条上按 ${k('Enter')} 会说明原因，例如 <i>“Select a part first.”</i> 或 <i>“Nothing to undo.”</i> 每一行都显示该命令所在的菜单和快捷键，因此命令面板也是学快捷键最快的途径。</p>
${pair('palette', '命令面板（Ctrl+K）。', 'shortcuts', 'Help › Keyboard shortcuts（?），带筛选框。')}
<h3>键盘规则</h3>
${bullets(['按键按字母匹配，所以在任何键盘布局上都能用。使用非拉丁布局时，标点键按其键位匹配。',
  '在文本或数字输入框中输入时，带 Ctrl 或 F 键的所有外壳快捷键仍然有效，输入框会先提交其文本：先输入停止时间，再按 ' + k('F5') + '。画布快捷键如 ' + k('Ctrl+Z') + ' 和 ' + k('Ctrl+C') + ' 作用于输入框中的文本。',
  '获得焦点的滑块只保留方向键、Home、End 和 Page 键，勾选框或按钮只保留 Space 和 Enter。其他快捷键都有效。',
  '对话框或菜单打开时，只有 ' + k('Esc') + ' 和 ' + k('Ctrl+K') + ' 能到达应用。只有在没有其他对话框打开时，' + k('E') + ' 才会打开示例。',
  '符号编辑器打开时会关闭其他所有按键，' + k('Esc') + ' 除外。',
  k('Esc') + ' 先做最有用的事：在对话框的输入框中，放弃该输入框的编辑；然后关闭对话框、关闭菜单、从 AI agent 手中接管、退出放置或绘制工具；最后清除选中内容。因此向输入框输入 <code>999</code> 后按 ' + k('Esc') + '，会保留旧值并让对话框继续打开。再按一次 ' + k('Esc') + ' 才会关闭它。'])}
<h3>关于</h3>
${fig('about', 'Help › About BetterSPICE。', 'narrow')}
<p>About 列出以下内容：版本、实时引擎、ngspice 版本、WebView2、Tauri、Windows 以及设置文件夹（<code>%APPDATA%\\BetterSPICE</code>）。浏览器版本只显示版本和引擎。表格上方的 <b>bspicesim.com</b> 链接会打开网站。</p>
<h3>BetterSPICE 网站</h3>
<p>${m('Help', 'BetterSPICE website')} 在浏览器中打开 <b>https://bspicesim.com</b>。桌面应用把这一个地址交给系统的默认浏览器，而浏览器标签页中的应用会在新标签页中打开它。网站上提供：</p>
${bullets(['<b>Try it</b>（<b>bspicesim.com/try.html</b>）：浏览器中的简化实时演示，带有可运行和编辑的示例电路，无需安装。它就是 ' + ref('viewer') + '。', '<b>在线手册</b>（<b>bspicesim.com/manual/</b>）：以网页形式呈现的本手册，以及可下载的 PDF。', '<b>计算器</b>（<b>bspicesim.com/calculators.html</b>）：浏览器中的 ' + m('Tools', 'Calculators') + ' 设计计算器。', '分享链接在那里打开：' + m('File', 'Share link…') + ' 给出一个 <b>bspicesim.com/view/</b> 链接（' + ref('export#Share link and interactive HTML') + '）。'])}
<h3>用户指南</h3>
<p>用户指南就是应用内的本手册：同样的文字、表格和图片，与 PDF 来自同一批源文件，因此两者不会不一致。它是应用的一部分，所以可离线使用，并适配每种主题。同一份手册也发布在 <b>bspicesim.com/manual/</b>。用 ${m('Help', 'User guide')}、状态栏右端的 <b>F1 help</b> 提示，或 ${k('F1')} 打开它。</p>
<h4>F1 打开指针所指对象的说明</h4>
${bullets([
  '把指针指向某个东西并按 ' + k('F1') + '。菜单或菜单项、工具栏按钮、元件库分组或图块、检查器及其字段、停靠区标签页、曲线、状态栏，或对话框及其标签页和步骤：指南会打开解释它的那一节。指向 <b>Run</b> 会打开 ' + ref('live#Run, pause, step and reset') + '，指向 <b>Bode</b> 标签页会打开 ' + ref('scope#Bode tab') + '。',
  '在原理图上，指向元件会打开其类型对应的条目，例如 ' + ref('dev-passive') + ' 和 ' + ref('dev-semis') + ' 中的 <b>Resistor</b> 或 <b>MOSFET (N, P)</b>。指向导线会打开 ' + ref('drawing#Wires') + '，指向网络标签、电源标志或地会打开 ' + ref('drawing#Labels, flags and ground') + '，指向模块框会打开 ' + ref('sheets') + '。指向诊断标记会打开 ' + ref('diagnostics#Every code, A to Z') + ' 表格中它的代码。',
  '当指针没有特别指向某个东西时，' + k('F1') + ' 会打开你上次离开时的指南位置，第一次则为目录。',
  '用键盘时，用 ' + k('Tab') + ' 移到某个控件再按 ' + k('F1') + '：如果你此后没有移动指针，指南会跟随键盘焦点。',
  '对话框或菜单打开时它也能用，且不会关闭它们：指南出现在前面。在文本或数字输入框中，' + k('F1') + ' 不会改动文本和光标，输入框保留你输入的内容。',
  '在弹出窗口（示波器、停靠区、分析视图）中，' + k('F1') + ' 会在该窗口中打开指南。',
])}
<h4>使用指南</h4>
${bullets([
  '<b>Contents</b> 按钮，以及面板较宽时文本旁的树形目录，列出了每一章。正文中的链接会跳到它所指的那一节，<b>Back</b> 和 <b>Forward</b>（' + k('Alt+Left') + '、' + k('Alt+Right') + '，或鼠标侧键）沿你的浏览路径后退和前进。',
  '搜索框会找出包含你所输入全部单词的每一节，最相关的在前。' + k('Enter') + ' 打开第一个。打开的那一节中会标出这些词。',
  '<b>Find</b>（' + k('Ctrl+F') + '）在你当前阅读的节内搜索，用 ' + k('Enter') + ' 和 ' + k('Shift+Enter') + ' 在匹配项间移动。点击图片可放大，再点一次可缩小。',
  '三个按钮选择指南的显示位置：窗口右侧的<b>浮动面板</b>（默认，宽度足以在电路旁阅读，拖动其左边缘可调整大小）、停靠区中的 <b>Guide 标签页</b>，或独立的<b>弹出窗口</b>。面板和标签页的选择会被记住。' + k('Esc') + ' 关闭面板。',
  '指南栏中的 <b>PDF</b>，以及 ' + m('Help', 'User manual (PDF)') + '，会在安装了 PDF 的位置打开可打印的手册。',
])}
`;
};
const has0 = n => existsSync(path.join(root, 'docs', 'manual', 'img', n + '.jpg'));
const menuTbl = rows => tbl(['命令', '快捷键', '作用'], rows.map(([l, h, w]) => [`<b>${l}</b>`, h ? k(h) : '<span class="dim">none</span>', w]), 'cmds');

export { installDetails, windowCh, menus };
