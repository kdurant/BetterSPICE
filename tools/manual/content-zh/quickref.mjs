// 第四部分，快速参考：一页速查卡、按任务分组的键盘快捷键，以及术语表。
// 按键来自 docs/HOTKEYS.md（由应用生成），因此卡片不会与应用脱节：卡片中收录但
// HOTKEYS.md 中已不存在的按键会由构建过程报告，并从卡片上略去。
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { root, fig, tbl, k, act, m, ref, pref, idx, esc } from '../lib.mjs';
import { DIAG } from './fix.mjs';

function hotkeys() {
  const f = path.join(root, 'docs', 'HOTKEYS.md');
  if (!existsSync(f)) return [];
  return readFileSync(f, 'utf8').split(/\r?\n/).filter(l => /^\| `/.test(l)).map(l => l.split('|').slice(1, -1).map(c => c.trim()))
    .map(([key, action, scope, menu]) => ({ key: key.replace(/`/g, ''), action, scope, menu }));
}
// 只在开发版中存在的命令（AI 演示）不收入手册。
const HK = hotkeys().filter(h => !/\(demo\)/i.test(h.action));
const GESTURE = /click|drag|wheel|pinch|scroll|middle|arrow keys/i;
const keyCell = key => GESTURE.test(key) || /\s/.test(key.replace(/^Arrow keys$/, '')) ? act(key) : k(key);
export const missingKeys = [];
const look = (key, label) => {
  const h = HK.find(x => x.key === key && !/placing|selection/.test(x.scope));
  if (!h) { missingKeys.push(key); return ''; }
  return `<span>${k(key)}</span><span>${label ?? esc(h.action.replace(/…$/, ''))}</span>`;
};
const CARD_KEYS = [
  ['放置', [['R'], ['C'], ['L'], ['D'], ['Q'], ['M'], ['U', '运放'], ['V'], ['A', '正弦源'], ['G'], ['W'], ['N'], ['P', '探头'], ['Shift+P', '测量探头（显示其数值）'], ['Esc', '停止放置（按一次），再清除选择']]],
  ['编辑', [['Ctrl+Z'], ['Ctrl+Y'], ['Space', "旋转，放置或拖动元件时也可用，也可配合元件自身的按键。按住 Shift 反向旋转"], ['Ctrl+E', '镜像'], ['Del'], ['Ctrl+D'], ['Ctrl+C'], ['Ctrl+V'], ['Ctrl+M', '指定模型'], ['Ctrl+Shift+D', '旁路元件（或恢复）'], ['Ctrl+G', '把所选内容做成一个图页']]],
  ['运行实时仿真', [['Ctrl+R', '运行 / 暂停'], ['.', '步进一个时间步'], ['Ctrl+Shift+Backspace', '复位到 t = 0'], ['1', '每秒 1 ms'], ['2', '每秒 10 ms'], ['3', '每秒 100 ms'], ['4', '实时']]],
  ['Simulate 与分析', [['F5', 'Simulate（瞬态）'], ['F6', '仿真设置'], ['F7', 'AC 扫描'], ['Shift+F7', '参数扫描'], ['F8', 'DC 扫描'], ['F9', '工作点'], ['Shift+F8', 'FFT'], ['Ctrl+F5', '再次运行上一次分析']]],
  ['视图与查找', [['Ctrl+1', '原理图'], ['Ctrl+2', '分析视图'], ['Ctrl+3', '分屏'], ['F', '缩放到适合窗口'], ['/', '搜索元件库'], ['Ctrl+K', '命令面板'], ['E', '示例'], ['Alt+1', '示波器标签页'], ['Alt+6', '诊断标签页'], ['Ctrl+B', '隐藏元件库'], ['Ctrl+J', '隐藏停靠区'], ['Ctrl+F6', '下一个窗格'], ['?', '所有快捷键']]],
  ['文件与标签页', [['Ctrl+N', '新建电路'], ['Ctrl+O', '打开'], ['Ctrl+S', '保存'], ['Ctrl+W', '关闭标签页'], ['Ctrl+Tab', '下一个标签页'], ['Ctrl+I', '导入 KiCad 或 EasyEDA Pro'], ['Ctrl+Shift+G', '报告']]],
];
const CARD_CODES = ['E_NO_GROUND', 'E_FLOATING_NET', 'E_VSRC_LOOP', 'E_NEWTON', 'E_TIMESTEP', 'E_PARAM', 'W_NO_MODEL', 'E_NGSPICE_MISSING'];
const FIX1 = Object.fromEntries(DIAG.flatMap(([, rows]) => rows).map(([c, , f]) => [c, f]));
const card = () => {
  const keysBlock = ([g, list]) => `<h4>${g}</h4><div class="keys">${list.map(([key, label]) => look(key, label)).join('')}</div>`;
  return `
<p class="small dim">把这一页和下一页打印在一张纸上。每一行都在后面的章节里有详细说明，按键则读取自应用自己的列表。</p>
<div class="card"><div class="grid">
  <div>${CARD_KEYS.slice(0, 2).map(keysBlock).join('')}</div>
  <div>${CARD_KEYS.slice(2, 4).map(keysBlock).join('')}</div>
  <div>${CARD_KEYS.slice(4).map(keysBlock).join('')}
    <h4>鼠标</h4><div class="keys"><span>${act('从引脚拖出')}</span><span>画一根导线</span><span>${act('双击元件')}</span><span>指定模型</span><span>${act('双击数值')}</span><span>就地编辑它</span><span>${act('右键单击')}</span><span>元件或网络菜单</span><span>${act('滚轮')}</span><span>以指针为中心缩放</span><span>${act('中键拖动')}</span><span>平移</span><span>${act('在空白画布上右键单击')}</span><span>粘贴到这里、放置、适合窗口</span><span>${act('拖动元件库图块')}</span><span>在落点处放置</span></div>
  </div>
</div></div>
<div class="card" style="break-before:page"><div class="grid">
  <div><h4>输入数值</h4>${tbl(['输入', '含义'], [['<code>4k7</code>, <code>4.7k</code>', '4 700'], ['<code>100n</code>', '100 × 10⁻⁹'], ['<code>2u2</code>, <code>2.2µ</code>', '2.2 × 10⁻⁶'], ['<code>10m</code>', '0.01（milli，毫）'], ['<code>1Meg</code>, <code>1M</code>', '字段中的 1 000 000'], ['<code>1R5</code>', '1.5'], ['<code>10 kΩ</code>, <code>5V</code>', '单位会被忽略'], [k('Up') + ' / ' + k('Down'), '下一个数值（Shift：更精细，Ctrl：跨一个十倍频程）'], [k('PageUp') + ' / ' + k('PageDown'), '下一个标准值（E12、E6、电源轨）']])}
  <p>在命令行和网表中 <code>1M</code> 表示 milli。请一律写成 <code>1Meg</code>。</p>
  <h4>文件</h4>${tbl(['文件', '内容'], [['<code>.bsc</code>', '一个电路，含探头和设置'], ['<code>.bspart</code>', '由数据手册生成的元件'], ['<code>.bssym</code>', '一个原理图符号'], ['<code>.cir</code>', '导出的 ngspice 网表']])}</div>
  <div><h4>屏幕上的标志</h4>${tbl(['看到', '含义'], [['<b>running</b> / <b>paused</b>（状态栏）', '实时仿真正在运行或已暂停。' + k('Ctrl+R') + '。'], ['<b>idle</b>', '空图页：没有可运行的内容'], ['红色 <b>Halted</b>', '因错误而停止。点击它。'], ['<b>Live MNA · WASM</b>', '快速的实时引擎'], ['<b>Live MNA · JS</b>', '较慢的回退引擎，结果相同'], ['<b>ngspice 47 ready</b>', '可以运行厂商模型'], ['红色徽标', '发生错误：' + k('Alt+6')], ['琥珀色徽标', '只有警告'], ['标签页上的 <b>example</b>', '不是你的文件：用“另存为”']])}
  <h4>电压配色</h4><p>新外观（全新安装时的默认）：一条从 1 mV 到 1 kV 的电压色标，淡黄色到绿色对应 48 V，超过 50 V 为蓝色，负电压从红到紫，电流点随电流增大。经典外观：正为绿、负为红、零为灰，电流点为黄色，按 ${k('Ctrl+Shift+K')} 切换为橙色和蓝色。用 ${m('视图', '实时外观')} 选择外观。</p>
  <h4>MCU 代码</h4><p><code>pin LED out</code>、<code>pin BTN in pullup</code>、<code>bus I i2c SDA SCL</code>。<code>loop</code>、<code>every 1ms</code>、<code>when BTN falls</code>、<code>wait 10ms</code>。<code>pin LO complement HI dead 200ns</code>。I²C 需要上拉。${ref('mcu')}。</p>
  <h4>该信哪个结果</h4><p>实时视图只做展示。Simulate（${k('F5')}）做测量，有厂商模型时在 ngspice 或 PSpice for TI 中运行。</p></div>
  <div><h4>最常见的诊断码</h4>${tbl(['诊断码', '修复'], CARD_CODES.map(c => [`<code>${c}</code>`, FIX1[c] ?? '']))}
  <h4>卡住时</h4><p>${ref('trouble')}。${ref('diagnostics')}。${ref('tasks', '任务索引')}。</p></div>
</div></div>`;
};

// ------------------------------------------------------------------ 按任务分组的快捷键
const TASK_GROUPS = [
  ['放置元件与绘制', h => h.menu === 'Place' || /^Place /.test(h.action)],
  ['选择与编辑', h => h.menu === 'Edit' || /Nudge/.test(h.action)],
  ['运行实时仿真', h => h.menu === 'Simulate' && !/^F[56]$/.test(h.key)],
  ['Simulate 与分析', h => h.menu === 'Analysis' || /^F[56]$/.test(h.key)],
  ['视图、窗格与窗口', h => h.menu === 'View'],
  ['文件', h => h.menu === 'File'],
  ['工具、示例与帮助', h => ['Tools', 'Examples', 'Help'].includes(h.menu)],
  ['对话框与编辑器', h => true],
];
const shortcuts = () => {
  const keys = HK.filter(h => !GESTURE.test(h.key) || /^Arrow keys$/.test(h.key));
  const gestures = HK.filter(h => GESTURE.test(h.key) && !/^Arrow keys$/.test(h.key));
  const used = new Set();
  const groups = TASK_GROUPS.map(([g, test]) => [g, keys.filter(h => !used.has(h) && test(h) && used.add(h))]);
  return `
<p class="lead">应用知道的每一个按键，按你正在做的事分组。列表读取自应用生成的 <code>docs/HOTKEYS.md</code>。在应用内按 ${k('?')} 会显示同一份列表，而且在那里每个按键都能改：在某一行上按 <b>编辑</b>，再按下新的按键组合。${k('Esc')} 取消，${k('Backspace')} 清空该按键，改动过的行上的 <b>重置</b> 按钮（以及底部的 <b>全部恢复默认</b>）可恢复默认值。如果某个按键已被其他命令占用，会显示该命令的名字，由你选择 <b>替换</b> 还是 <b>取消</b>。${k('Esc')}、${k('F1')} 和 ${k('Ctrl+Shift+R')} 不能被占用。菜单、命令面板、工具栏提示和状态栏中的提示都会显示你的按键。下面的表格列出的是默认值。</p>
${fig('keys-edit', '快捷键列表，其中一行正在等待按下新按键。')}
<p>编辑器按键作用于原理图画布。外壳按键在文本输入框之外处处有效。在输入框中打字时，只有 Ctrl 组合键、F 键和 ${k('Esc')} 会送达应用。对话框或菜单打开时，只有 ${k('Esc')} 和 ${k('Ctrl+K')} 有效。按键按字母匹配，因此在任何键盘布局下都能用。在 Mac 上的浏览器版本中，本手册写 ${k('Ctrl')} 的地方都可用 ${k('Cmd')}。</p>
${groups.filter(([, l]) => l.length).map(([g, list]) => `<h3>${g}</h3>${tbl(['按键', '操作', '生效位置'], list.map(h => [keyCell(h.key), esc(h.action), `<span class="small dim">${esc(h.scope)}</span>`]), 'keys')}`).join('')}
<h3>画布上的鼠标操作</h3>
${tbl(['手势', '结果'], [
  ...gestures.map(h => [act(h.key), esc(h.action)]),
  [act('单击'), '选择。按住 ' + k('Shift') + ' 或 ' + k('Ctrl') + ' 可在选择中切换。'],
  [act('在空白画布上拖动'), '框选。从左往右：完全在框内。从右往左：碰到即选中。'],
  [act('拖动元件'), '移动所选内容。'],
  [act('按住 Space 拖动'), '平移。单独按 Space 是旋转。'],
  [act('单击开关'), '运行时切换其状态。'],
], 'keys')}
<h3>图表中的鼠标操作</h3>
${tbl(['手势', '结果'], [[act('把指针停在图表上'), '读取每条曲线。'], [act('拖动'), '框选缩放。'], [act('滚轮'), '沿时间轴缩放。'], [act('Ctrl 拖动、Shift 拖动、右键拖动或中键拖动'), '平移。'], [act('双击'), '重置缩放。'], [act('拖动游标线'), '移动游标 A 或 B。']], 'keys')}
<h3>逻辑分析仪中的鼠标操作</h3>
${tbl(['手势', '结果'], [[act('单击'), '游标 A。'], [act('Shift 单击'), '游标 B。'], [act('滚轮'), '缩放。'], [act('拖动'), '平移。'], [act('双击'), '重新跟随实时。']], 'keys')}
`;
};

// ------------------------------------------------------------------ 术语表
const G = [
  ['AC 扫描', '一种小信号分析，在 DC 工作点附近绘制增益和相位随频率的变化。按键 ' + k('F7') + '。', 'analyses#AC sweep'],
  ['活动（Activity）', '停靠区中记录每一次编辑和运行的标签页，无论操作者是你还是 AI 智能体。' + k('Alt+7') + '。', 'scope#Activity'],
  ['高级视图', '计算器的完整设计视图：角点、容差和温度，带裕量的各项检查，需要订购的元件，随范围变化的图表，元件库选择器，以及在仿真中验证。旁边是简单视图。', 'calculators#Simple and Advanced'],
  ['AI 智能体', '诸如 Claude Code 之类的程序，通过 bspice MCP 服务器编辑并仿真当前打开的电路。', 'agents'],
  ['分析视图', '显示当前打开的分析标签页结果（每个标签页各自保留最后一次结果）的区域：图表、游标、工作点表。' + k('Ctrl+2') + '。', 'analysis-view'],
  ['近似', '行为级器件模型这一类别，以厂商模型或参考电路为基准来度量。', 'concepts#Exact and approximate'],
  ['徽标', '状态栏“诊断”项上的小计数：有错误时为红色，只有警告时为琥珀色。', 'tour#Signs of state'],
  ['BetterSPICE 引擎', '内置求解器，Simulate 在没有厂商模型文件时用它计算电路。在浏览器中它作为 WebAssembly 运行。', 'accurate#Which engine runs'],
  ['Bode 图', '在对数轴上绘制以 dB 表示的增益和以度表示的相位随频率的变化：AC 扫描的结果。', 'analyses#AC sweep'],
  ['总线', '一条粗线，代表一组信号。实际连接由其中的成员导线承载。', 'sheets#Buses'],
  ['计算器', '17 个设计计算器之一（滤波器、LED 电阻、过孔、走线阻抗、dB 等），能把校验过的电路放置到原理图中。' + k('Ctrl+Shift+C') + '。', 'calculators'],
  ['模型目录', '元件库中可搜索的厂商模型集合，每个模型在收录前都在测试电路中运行过。', 'catalogue'],
  ['类别', '精确或近似：某种器件类型与 ngspice 的吻合程度，在每个器件表中都会标明。', 'concepts#Exact and approximate'],
  ['命令面板', '覆盖所有命令、元件和模型的搜索框。' + k('Ctrl+K') + '。', 'menus#Command palette'],
  ['互补 PWM', '两路 PWM 输出，永不同时为高，二者之间有死区时间：在 MCU 语言中写作 <code>pin LO complement HI dead 200ns</code>。', 'mcu#PWM'],
  ['控制台（Console）', '停靠区中显示程序输出以及 USB-UART 桥收到内容的标签页，并有一个输入栏，可通过桥发送文本。' + k('Alt+5') + '。', 'scope#Console'],
  ['收敛', '求解器在某一时刻找到一组自洽的电压。找不到时就会得到 E_NEWTON 或 E_TIMESTEP。', 'trouble#Red Halted, a red badge, or a diagnostic code'],
  ['CCVS、CCCS', '电流控制电压源（H）和电流控制电流源（F）。它们检测的电流流经各自的 <b>s+ / s-</b> 端口，该端口与支路串联。', 'dev-sources#Current-controlled voltage source (H)'],
  ['收敛医生', '运行不收敛时引擎自行进行的重试。它保留第一个有效的设置，并报告为 W_CONVERGENCE_AIDS。', 'accurate#Convergence doctor'],
  ['电流点', '导线上移动的小点，其速度表示电流大小。仅用于显示。', 'live#Current dots'],
  ['游标', '图表上两条竖线 A 和 B 之一，用于读取数值以及二者之间的时间。', 'scope#Cursors'],
  ['解码器', '逻辑标签页中的一条通道，把某个通道按 UART、I2C、SPI、CAN、1-Wire、PWM 或 Manchester 解码并列出各帧。保存在电路中。', 'scope#Decoders'],
  ['DC 工作点', '电路的稳态 DC 状态：每个网络的电压和每个元件的电流。按键 ' + k('F9') + '。', 'analyses#Operating point'],
  ['DC 扫描', '让一个源缓慢步进并绘制稳态结果的分析。按键 ' + k('F8') + '。', 'analyses#DC sweep'],
  ['诊断', '带代码的问题报告：严重程度、代码、指出元件和网络的消息，以及修复方法。', 'diagnostics'],
  ['取点工具（Digitizer）', '元件向导中的工具，从数据手册图表图片的每条轴上单击两个刻度，据此读出各点数值。', 'wizard#Step 6: Curves'],
  ['文档标签页', '画布上方每个已打开电路对应的标签页。未命名电路会编号，示例会显示 example，标签条右端的列表会列出全部。', 'window#Tabs'],
  ['死区时间', '一路 PWM 输出关断与其互补输出开通之间的间隔，使半桥永不直通。<code>dead 200ns</code>。', 'mcu#PWM'],
  ['停靠区', '画布下方带标签页的区域：示波器、Bode、FFT、逻辑、控制台、诊断、活动。', 'tour'],
  ['能量视图', '画布模式，在导线上绘制功率条带，并给出输入、输出和损耗的账目。' + k('Alt+E') + '。', 'live#Energy view'],
  ['纵向适配（Fit Y）', '示波器上的按钮，在运行已暂停且处于缩放状态时，让纵轴适应当前视图中的曲线。', 'scope#The scope'],
  ['全屏（计算器）', '让计算器窗口铺满整个应用窗口，一次性显示高级视图的所有分区。' + k('F11') + '。', 'calculators#Full screen'],
  ['通用（无厂商模型）', '检查器对没有模型的元件所显示的状态：它用内置的典型值进行仿真。', 'concepts#Parts, models and where a value comes from'],
  ['E_ 诊断码', '错误诊断。在你修复之前，运行会停止。', 'diagnostics'],
  ['加密模型', '由 Cadence 加密的厂商模型，只有 PSpice 能读取。多为德州仪器的元件。', 'accurate#PSpice for encrypted models'],
  ['精确', '使用与 ngspice 相同方程的器件类别，并逐一信号与 ngspice 对比。', 'concepts#Exact and approximate'],
  ['FFT', '由波形计算出的频谱。FFT 分析使用瞬态结果。FFT 标签页显示实时曲线。', 'analyses#FFT'],
  ['拟合模型', '参数通过运行厂商模型测量得到的行为模型。实时仿真对厂商芯片使用它。', 'models#How models run'],
  ['浮空网络', '没有到地的 DC 通路的网络，例如两个电容之间的网络。E_FLOATING_NET。', 'trouble#Red Halted, a red badge, or a diagnostic code'],
  ['跟随 AI', '让你的视图跟随 AI 智能体所操作内容的开关。' + k('Ctrl+Shift+F') + '。', 'agents#What you see while an agent works'],
  ['Gear', 'Gear-2，一种二阶积分方法，用于抑制刚性电路中的振铃。在“瞬态”标签页中选择。', 'analyses#Transient'],
  ['全局标签', '在每个图页上都把同名网络连接起来的网络名。' + k('Shift+N') + '。', 'drawing#Labels, flags and ground'],
  ['gmin', 'DC 工作点难以求得时，求解器添加到地的微小电导。', 'analyses#Operating point'],
  ['地', '网络 0，所有电压都以它为参考的 0 V。每个电路都需要一个地。' + k('G') + '。', 'concepts#Nets and ground'],
  ['已停止（Halted）', '实时仿真在遇到无法越过的错误之后所处的状态。点击红色的 Halted 按钮。', 'live#Halted'],
  ['层次图页', '带端口、位于方框内的电路块，双击即可打开。', 'sheets'],
  ['ic', '元件参数，用于设定 t = 0 时电容的初始电压或电感的初始电流。检查器称之为“初始电压”或“初始电流”。', 'dev-passive'],
  ['检查器', '右侧的窗格，用于显示和编辑选中的元件。', 'inspector'],
  ['地域', '所有同名的地，例如 ISO1：一个拥有自己隔离参数的网络。主地是没有名字的那个域。', 'howto-draw#Start a new ground domain'],
  ['隔离地', '带自己名字的地（ISO1）：为变压器次级或光耦输出提供独立的 0 V，只通过 1 GΩ 和 10 pF 与主地相连，这两个元件属于它的域。', 'concepts#Nets and ground'],
  ['关键参数', '对厂商模型重要的那些数值（增益带宽、压摆率、压降等），每个都标注为 bench、measured、fit、card 或 sheet。', 'models#Key figures of a vendor model'],
  ['元件库', '左侧窗格：所有可放置的元件类型和所有模型，按系列分组。', 'library'],
  ['元件库选择器', '计算器中为设计从模型库挑选真实元件的部分：降压和升压级用电感和稳压器，运放增益级用运放。', 'calculators#Parts from the library'],
  ['实时引擎', '实时仿真背后的求解器：Live MNA · WASM，回退时为 · JS。', 'live'],
  ['实时仿真', '在你绘图时一直运行的仿真，为导线着色并移动小点。', 'live'],
  ['环路增益', '小信号沿反馈环路走一圈所获得的增益。“环路增益”标签页在断点处断开环路，并报告穿越频率、相位裕度和增益裕度。', 'analyses#Loop gain'],
  ['裕量条', 'AC 结果上方的一条线，显示 −3 dB 点、穿越频率以及相位和增益裕度。', 'analyses#AC sweep'],
  ['max step', '一次 Simulate 运行允许的最大时间步。“瞬态”标签页称之为“最大时间步”。留空表示“自动”，即由电路决定步长。', 'accurate#Auto maximum step'],
  ['MCP', 'Model Context Protocol：AI 智能体通过 bspice mcp 连接 BetterSPICE 的方式。', 'agents'],
  ['MCU 程序', '微控制器的代码，用一种由引脚、总线和块组成的小语言编写（<code>loop</code>、<code>every</code>、<code>when</code>）。在“代码”标签页中编辑。', 'mcu'],
  ['测量', '一次运行的具名结果，例如上升时间或 −3 dB 频率，可选带限值，从而给出 PASS 或 FAIL。', 'analysis-view#Measurements'],
  ['测量探头', '在原理图上把自己的实时数值显示在标签中的探头。' + k('Shift+P') + '。', 'scope#Probe tags and meter probes'],
  ['MNA', '改进节点分析：两个引擎都用来写电路方程的方法。', 'live'],
  ['模型', '描述元件行为、供引擎仿真的说明。', 'models'],
  ['模型卡', '二极管、晶体管或 JFET 的一行式 SPICE 模型（.model）。', 'models#How models run'],
  ['蒙特卡洛', '一种容差分析，在容差范围内随机抽取每个元件的值并重复运行。', 'analyses#Tolerance'],
  ['我的元件', '你自己的元件和符号，位于元件库顶部。', 'symbols#My parts'],
  ['噪声分析', '在频率扫描范围内分析输出端的噪声：噪声密度、各元件的占比以及总量。“噪声”标签页。', 'analyses#Noise'],
  ['网络', '一组由导线、标签或标志连接起来的引脚，处于同一电压。', 'concepts#Nets and ground'],
  ['网络标签', '导线上的名字。同一图页上同名的标签属于同一个网络。' + k('N') + '。', 'drawing#Labels, flags and ground'],
  ['牛顿迭代', '引擎在每个时刻反复求解，直到电压趋于一致。', 'live'],
  ['ngspice', '开源 SPICE 仿真器，Simulate 用它运行厂商模型文件。桌面版随附。', 'accurate#ngspice and vendor models'],
  ['不可比较', 'ngspice 无法仿真的元件（MCU、ctrl 脚本、行为块）。verify 改为用闭式解或数据手册范围来检查它，并且从不把它计为失败。', 'verify#The verification set'],
  ['过应力警告', 'W_OVER_POWER、W_OVER_VOLTAGE、W_OVER_CURRENT 或 W_DIODE_ACROSS_SOURCE：元件运行超出其额定值。', 'accurate#Ratings and stress warnings'],
  ['零极点分析', '求工作点上传递函数极点和零点的分析。“零极点”标签页。', 'analyses#Pole-zero'],
  ['参数扫描', '对一个参数的每个取值各运行一次分析，曲线叠加显示。' + k('Shift+F7') + '。', 'analyses#Parameter step'],
  ['元件', '你放置在图页上的东西，例如 R1 或 U2。', 'concepts#Parts, models and where a value comes from'],
  ['元件文件', '.bspart 文件：带有数据手册数值、引脚和可选模型的真实元件。', 'files#Part files (.bspart)'],
  ['元件向导', '根据数据手册生成元件文件的八步对话框。' + k('Ctrl+Shift+N') + '。', 'wizard'],
  ['状态标签', '画布左下角的状态标签。它只显示 Halted。运行和暂停显示在状态栏中。', 'tour#Signs of state'],
  ['电源标志', '带名字的电源符号，例如 VCC，会连接所有同名的标志。' + k('Shift+G') + '。', 'drawing#Labels, flags and ground'],
  ['探头', '你放置并保存的测量点：网络电压、引脚电压或元件电流。' + k('P') + '。', 'scope#Adding probes'],
  ['PSpice for TI', '德州仪器提供的免费 PSpice，Simulate 对加密模型在后台静默运行它。', 'accurate#PSpice for encrypted models'],
  ['上拉', '从一条线接到电源的电阻，使该线平时保持高电平。I²C 线和开漏输出都需要它。MCU 输入可以用 <code>pullup</code> 启用自带上拉。', 'mcu#I²C'],
  ['快速模型', '根据少量数据手册数值拟合出的模型。' + k('Ctrl+Shift+M') + '。', 'models#Quick model tab'],
  ['读数位数', '分析视图和示波器读数显示的有效数字位数，3 到 9 或 Auto：曲线数值旁的“位数”（Digits）控件。', 'analysis-view#Axis labels and readout digits'],
  ['参考（保留的运行）', '用“保留为参考”保存的结果，在同类型后续运行的后方以虚线绘制。', 'analysis-view#Keep as reference'],
  ['示波器', '停靠区中探头的实时图表，类似示波器。', 'scope#The scope'],
  ['检测端口', 'CCVS 或 CCCS 的 s+ 和 s- 引脚：一个 0 V 支路（理想电流表），其电流控制该源。', 'dev-sources#Current-controlled voltage source (H)'],
  ['分享链接', '一个网页地址，把整个电路放在 # 之后，打开它的人可以在查看器中看到电路运行。', 'export#Share link and interactive HTML'],
  ['图页端口', '层次图页内部的连接，指向其符号在父级中的某个引脚。' + k('Alt+P') + '。', 'sheets#Ports and global labels'],
  ['图页标签', '你打开的图页在对应电路标签页之后的 <b>↳</b> 标签页。它是同一个文档，不是另一个文件。', 'sheets#Editing a subcircuit'],
  ['SI 前缀', '给数值定倍率的字母：f、p、n、u（µ）、m、k、Meg、G、T。', 'inspector#Typing numbers'],
  ['简单视图', '计算器的快捷视图：主要数值、一组结果和一张图。旁边是高级视图。', 'calculators#Simple and Advanced'],
  ['Simulate', '运行可测量瞬态的命令（' + k('F5') + '），有厂商模型时使用厂商模型。也指各项分析。', 'accurate'],
  ['分屏视图', '上方是原理图，下方是分析视图。普通单击为编辑，Alt+单击为添加曲线。' + k('Ctrl+3') + '。', 'window#Views'],
  ['标准值', '来自优先数系的值，例如电阻的 E12。在数值字段中按 PageUp 和 PageDown 逐个切换。', 'inspector#Typing numbers'],
  ['从静止启动', '实时仿真以 0 V 启动，所有电容为空，如同刚上电。新电路这样启动。示例从工作点启动。Simulate > 从静止启动（上电）。', 'live#Start at rest or from the operating point'],
  ['状态栏', '最下面的一行：实时引擎及其运行或暂停状态、时间步、诊断徽标和一条提示。', 'window#The status bar in detail'],
  ['子电路', '由其他元件构成的 SPICE 模型（.subckt），厂商为运放和稳压器提供的就是这种。也可以手工搭建一个空的“子电路 / IC”：双击它，它就会变成一个图页。', 'sheets#Editing a subcircuit'],
  ['符号', '元件在原理图上的图形及其引脚。保存在 .bssym 文件中。', 'symbols'],
  ['时基', '实时仿真每真实一秒覆盖多少电路时间。不是每格时间。', 'live#Timebase and speed'],
  ['时间步', '求解器一步的长度。实时引擎使用固定步长，Simulate 使用自适应步长，上限为 max step。', 'live#Timebase and speed'],
  ['容差分析', '在容差范围内改变元件值进行多次运行，如蒙特卡洛或最坏情况。它给出分布、良率以及哪些元件最重要。', 'analyses#Tolerance'],
  ['瞬态', '从 t = 0 到停止时间、随时间推进的分析。Simulate（' + k('F5') + '）运行的就是它。', 'analyses#Transient'],
  ['uic', '使用初始条件：从 ic 值而不是 DC 工作点开始瞬态。', 'accurate#Settings saved in the circuit'],
  ['USB-UART 桥', '变体为 <code>usb_uart</code> 的 <code>chip</code>（CH340C）。其 UART 一侧收发 8N1 字节，其 USB 一侧就是控制台。', 'dev-iface#Chips and displays'],
  ['厂商模型', '来自元件制造商（如 TI 或 ADI）的模型文件，在 ngspice 或 PSpice 中运行。', 'catalogue'],
  ['在仿真中验证', '每个计算器高级视图的最后一个标签页：它放置该设计的电路并运行，以计算器的数值作为测量限值。', 'calculators#Placing the circuit and checking it'],
  ['查看器', '无需桌面应用即可运行电路的浏览器版本。它打开分享链接和交互式 HTML 文件。', 'viewer'],
  ['W_ 诊断码', '警告诊断。运行继续。', 'diagnostics'],
  ['最坏情况', '一种容差分析，把每个元件都设到其低端或高端并运行各角点。', 'analyses#Tolerance'],
  ['良率', '测量值落在允许限值内的容差运行所占的比例。', 'analyses#Tolerance'],
];
export const GLOSSARY_COUNT = G.length;
/** 术语表条目及其讲解位置，供索引使用。 */
export const GLOSSARY = G.map(([t, , r]) => ({ term: t, ref: r }));
const glossary = () => `
<p class="lead">本手册中含义固定的用语。每条末尾给出它在哪里讲解。</p>
<dl class="gloss">${G.map(([t, d, r]) => `<div><dt>${idx(t + '>术语表')}${esc(t)}</dt><dd>${d} <span class="gref">p.&nbsp;${pref(r)}</span></dd></div>`).join('')}</dl>
`;

// ------------------------------------------------------------------ 索引同义词（读者用语 → 手册用语）
export const SYNONYMS = [
  ['频率响应', 'AC 扫描', 'analyses#AC sweep'], ['本底噪声', '噪声分析', 'analyses#Noise'], ['极点和零点', '零极点分析', 'analyses#Pole-zero'], ['CAN 总线', '解码器', 'scope#Decoders'], ['I2C、SPI、UART 解码器', '解码器', 'scope#Decoders'], ['Bode', 'AC 扫描', 'analyses#AC sweep'], ['偏置点', 'DC 工作点', 'analyses#Operating point'],
  ['静态工作点', 'DC 工作点', 'analyses#Operating point'], ['稳定性', '相位裕度、环路增益', 'howto-sim#Find the frequency response and the phase margin'],
  ['相位裕度', 'AC 扫描、裕量条', 'analyses#AC sweep'], ['增益裕度', 'AC 扫描、裕量条', 'analyses#AC sweep'],
  ['示波器（oscilloscope）', '示波器', 'scope#The scope'], ['组件', '元件', 'concepts#Parts, models and where a value comes from'], ['节点', '网络', 'concepts#Nets and ground'],
  ['大地', '地', 'concepts#Nets and ground'], ['0 V', '地', 'concepts#Nets and ground'], ['subckt', '子电路', 'models#How models run'],
  ['.model', '模型卡', 'models#How models run'], ['不收敛', 'E_NEWTON', 'trouble#Red Halted, a red badge, or a diagnostic code'],
  ['收敛失败', 'E_NEWTON、E_TIMESTEP', 'trouble#Red Halted, a red badge, or a diagnostic code'], ['时间步太小', 'E_TIMESTEP', 'trouble#Models and the library'],
  ['奇异矩阵', 'E_SINGULAR', 'diagnostics'], ['错误码', '诊断', 'diagnostics'], ['速度', '时基', 'live#Timebase and speed'],
  ['每格时间', '时基', 'live#Timebase and speed'], ['波形查看器', '分析视图（显示结果）', 'analysis-view'], ['结果窗口', '分析视图', 'analysis-view'],
  ['底部面板', '停靠区', 'tour'], ['热键', '键盘快捷键', 'shortcuts'], ['键盘', '键盘快捷键', 'shortcuts'], ['设置', '没有设置对话框；见“窗口”', 'window#Themes and colours'],
  ['首选项', '没有设置对话框；见“窗口”', 'window#Themes and colours'], ['纹波', '检查电源', 'howto-sim#Check a power supply: start-up, load step and ripple'],
  ['过冲', '检查电源', 'howto-sim#Check a power supply: start-up, load step and ripple'], ['建立时间', 'Simulate', 'concepts#When to trust which result'],
  ['THD', 'FFT', 'howto-sim#See the spectrum and distortion of a signal'], ['谐波失真', 'FFT', 'howto-sim#See the spectrum and distortion of a signal'],
  ['最坏情况', '容差分析', 'howto-sim#Check a circuit across component tolerances'], ['蒙特卡洛', '容差分析', 'howto-sim#Check a circuit across component tolerances'], ['直方图', '容差分析', 'analyses#Tolerance'], ['通过失败', '测量', 'analysis-view#Measurements'], ['额定值警告', '过应力警告', 'accurate#Ratings and stress warnings'], ['无法收敛', '收敛医生', 'accurate#Convergence doctor'], ['功率都去哪了', '能量视图', 'live#Energy view'], ['从图片读取曲线', '取点工具', 'wizard#Step 6: Curves'], ['把电路发给别人', '分享链接', 'export#Share link and interactive HTML'],
  ['LTspice', '厂商模型；导入', 'catalogue#Dialects and conversion'], ['HSPICE', '厂商模型', 'catalogue#Dialects and conversion'], ['OrCAD', 'PSpice for TI', 'accurate#PSpice for encrypted models'],
  ['Cadence', 'PSpice for TI', 'accurate#PSpice for encrypted models'], ['KiCad', '导入', 'import'], ['EasyEDA', '导入', 'import'], ['Claude', 'AI 智能体', 'agents'],
  ['脚本', '命令行；控制块', 'cli'], ['层次结构', '层次图页', 'sheets'], ['原理图符号', '符号', 'symbols'],
  ['数据手册', '元件向导；快速模型', 'wizard'], ['崩溃', '自动保存与恢复', 'window#Autosave and recovery'], ['深色模式', '主题', 'window#Themes and colours'],
  ['浅色模式', '主题', 'window#Themes and colours'], ['打印', '导出图片；报告', 'export'], ['Halted', '故障排查', 'trouble#Red Halted, a red badge, or a diagnostic code'],
  ['H 源', 'CCVS', 'dev-sources#Current-controlled voltage source (H)'], ['F 源', 'CCCS', 'dev-sources#Current-controlled current source (F)'], ['电流控制源', 'CCVS、CCCS', 'dev-sources#Current-controlled voltage source (H)'],
  ['串口终端', 'USB-UART 桥、控制台', 'scope#Console'], ['向 MCU 发送文本', 'USB-UART 桥、控制台', 'scope#Console'], ['CH340', 'USB-UART 桥', 'dev-iface#Chips and displays'],
  ['半桥', '互补 PWM、死区时间', 'mcu#PWM'], ['直通', '互补 PWM、死区时间', 'mcu#PWM'], ['td, r= (PWL)', 'PWL 源：时间偏移、重复', 'dev-sources#Piecewise-linear source'],
];

export const QUICKREF = { id: 'p4', roman: 'IV', title: '快速参考', tab: '快速参考', blurb: '一页速查卡、按任务分组的全部键盘快捷键，以及本手册用语的术语表。', chapters: [
  { key: 'card', title: '快速参考卡', short: '速查卡', kind: 'lookup', body: card, indexHeadings: false, minitoc: false },
  { key: 'shortcuts', title: '按任务的键盘快捷键', short: '键盘快捷键', kind: 'lookup', body: shortcuts, indexHeadings: 'sub' },
  { key: 'glossary', title: '术语表', kind: 'lookup', body: glossary, indexHeadings: false, minitoc: false },
] };
