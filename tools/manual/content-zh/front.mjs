// Front matter: Start here (one page, five doors) and Quick start (two pages, no choices).
import { meta, callout, fig, k, m, note, ref, see, ifsee, steps, tip } from '../lib.mjs';

// ------------------------------------------------------------------ Start here
const startHere = () => `
<h1 class="h2">从这里开始</h1>
<p class="lead">挑一句最像你的情况。每一项都是一个链接。</p>
${note('关于截图和界面文字', '本手册的截图和界面控件名保留英文，便于与截图对照；正文说明已译为简体中文。BetterSPICE 的界面可在 ' + m('视图', '语言') + ' 中切换为中文。')}
<div class="doors">
  <div class="door"><div class="q"><span>刚接触 BetterSPICE</span>我想看看它怎么工作</div>
    <div class="go"><div>${ref('quick', '快速开始：五分钟让一个电路跑起来')}</div><div>${ref('t1', '教程 1：画一个 RC 滤波器，看着它运行')}</div><div>${ref('install', '安装并启动')}</div></div></div>
  <div class="door"><div class="q"><span>知道自己要什么</span>我想把一件事做完</div>
    <div class="go"><div>${ref('tasks', '任务索引：用你自己的话写出每一条“怎么做”')}</div><div>${ref('howto-sim#Find the frequency response and the phase margin', '求一个环路的相位裕度')}</div><div>${ref('howto-parts#Make a part from a datasheet', '按数据手册做一个元件')}</div><div>${ref('howto-io#Import a KiCad or EasyEDA Pro design', '导入 KiCad 或 EasyEDA Pro 设计')}</div></div></div>
  <div class="door stuck"><div class="q"><span>哪里出了问题</span>它停了、显示 0 V，或者看起来不对</div>
    <div class="go"><div>${ref('trouble', '按症状排查故障，附上确切的提示信息')}</div><div>${ref('diagnostics', '诊断：每个 E_ 和 W_ 代码及其修复办法')}</div><div>${ref('trouble#Reporting a problem', '报告问题')}</div></div></div>
  <div class="door"><div class="q"><span>想查点东西</span>我要找一个按键、一个数值或一项设置</div>
    <div class="go"><div>${ref('card', '快捷参考卡（一页）')}</div><div>${ref('shortcuts', '按任务分类的键盘快捷键')}</div><div>${ref('analyses', '每种分析及其设置字段')}</div><div>${ref('dev-passive', '每个元件及其参数')}</div><div>${ref('files', '文件格式')}</div></div></div>
  <div class="door"><div class="q"><span>好奇</span>我想弄明白为什么</div>
    <div class="go"><div>${ref('concepts', 'BetterSPICE 的思路：实时仿真与 Simulate')}</div><div>${ref('concepts#When to trust which result', '什么时候该相信哪个结果')}</div><div>${ref('glossary', '术语表')}</div></div></div>
</div>
<div class="howto-find">
  <div><span class="hf">搜索</span>在你的 PDF 阅读器里按 ${k('Ctrl+F')}。${ref('glossary', '术语表')}和${ref('tasks', '任务索引')}也列出了其他仿真器使用的叫法。同一套手册也发布在网上，带搜索框：<b>bspicesim.com/manual/</b>。</div>
  <div><span class="hf">看懂标记</span>屏幕上的标签写成<b>粗体</b>。按键写成 ${k('Ctrl+S')}。菜单路径写成 ${m('文件', '另存为')}。你输入的内容写成 <code>4k7</code>。</div>
  <div><span class="hf">问应用本身</span>${k('?')} 列出所有快捷键。${k('Ctrl+K')} 可以找到任何命令或元件。${k('E')} 打开 1,000 个示例电路，打开即运行。</div>
</div>
`;

// ------------------------------------------------------------------ Quick start
const quickStart = () => `
<div class="kicker">五分钟 · 不用画图</div>
<h1 class="h2">快速开始</h1>
<p class="lead">打开一个已经搭好的滤波器，在它运行时改一个值，再读出它的频率响应。你只需要装好 BetterSPICE（${ref('install')}），别的都不用。</p>
${fig('qs-example', '示例 <b>RC low-pass, 1.6 kHz</b> 正在运行：画布上是电路，下方示波器上是 V in 和 V out。元件库在画布左侧，检查器在右侧。', '', { width: 120, crop: false })}
<h3>打开一个正在运行的电路</h3>
${steps([
  '从开始菜单启动 BetterSPICE。' + see('会打开一个演示电路，名为 <b>Rectifier and LDO · example</b>。导线带有颜色，小圆点沿着导线移动：电路已经在运行了。'),
  '按 ' + k('E') + '。' + see('示例浏览器打开。'),
  '输入 <code>rc low</code>，选择 <b>RC low-pass, 1.6 kHz</b>，然后按 ' + k('Enter') + '。' + see('会打开一个新标签页，名为 <b>RC low-pass, 1.6 kHz · example</b>。下方的示波器显示两条曲线：<b>V in</b> 是一个 200 Hz 的正弦波，上面叠加着快速的 20 kHz 纹波；<b>V out</b> 是同一个慢速正弦波，纹波几乎完全消失。') + ifsee('<b>paused</b> 出现在状态栏，', '按 ' + k('Ctrl+R') + '。'),
])}
<h3>在运行中修改一个值</h3>
${steps([
  '点击电容 <b>C1</b>。' + see('右侧的检查器显示 C1，<b>Capacitance</b>（电容）为 100 nF，下方有一个滑块。'),
  '把 <b>Capacitance</b> 滑块向右拖。' + see('V out 变小、变滞后，最后一点纹波也消失了。电路从不停止：改动立即生效。'),
  '按 ' + k('Ctrl+Z') + '。' + see('电容恢复到 100 nF。整个拖动过程只算一步撤销。'),
])}
<h3>读出频率响应</h3>
${steps([
  '按 ' + k('F7') + '。' + see('这个示例已经带有 AC 设置（V1，1 Hz 到 1 MHz），所以扫描立刻开始。窗口一分为二：上方是原理图，下方是分析视图和 Bode 图，先平坦，然后按每十倍频程 20 dB 下降。图上方的条带显示 <b>−3 dB at 1.59 kHz</b>，也就是 1 / (2π × 1 kΩ × 100 nF)。') + ifsee('出现的是 <b>Simulation setup</b> 对话框，', '说明这个电路还没有 AC 设置。在对话框里点 <b>Run AC sweep</b>：设置会保存下来，之后按 ' + k('F7') + ' 就会运行它。'),
  '按 ' + k('Ctrl+1') + '。' + see('原理图重新占满窗口，仍在运行。'),
])}
${tip('接下来。', `在${ref('t1')}里画一个你自己的电路。到${ref('tasks', '任务索引')}里查一项任务。如果某一步没成功，去看${ref('trouble')}。`)}
`;

export const FRONT = [
  { key: 'start', title: '从这里开始', body: startHere },
  { key: 'quick', title: '快速开始', body: quickStart },
];
