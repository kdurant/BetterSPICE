// Chapter: Programming the MCU. The MCU language (engine: mcu_lang.rs, mcu_run.rs), its peripherals, the templates and examples.
// Source of truth: docs/MCU_PERIPHERALS.md, ui/src/panels/inspector/mculang.ts.
import { fig, tbl, k, m, act, note, tip, caution, steps, bullets, see, ifsee, example, ref, code, params, recover } from '../lib.mjs';

const P = '默认、代码标签页、元件文件';

export const mcuCh = () => `
<p class="lead">微控制器元件运行一段简短程序，程序在它的 <b>代码</b> 标签页中用一种为引脚设计的小语言编写。在代码中命名一个引脚，它就会出现在芯片上。引脚的行为与真实引脚一样：输入可以悬空，输出有驱动限制，I²C 需要上拉电阻。</p>
${fig('mcu-symbol', '一个 MCU，其代码声明了 <code>bus OLED i2c SDA SCL 400kHz</code>：芯片只有 VDD、GND、SDA 和 SCL，没有别的引脚。R1 是两个上拉电阻之一。', 'narrow', { crop: false, width: 110 })}
<h3>MCU 元件是什么</h3>
<p>该元件的类型名为 <code>mcu</code>（位号 U），从元件库放置：在搜索框中输入 <b>microcontroller</b>，选择 <b>MCU · Generic</b> 磁贴（系列 <i>“Microcontrollers and processors”</i>）。它顶部有 VDD，底部有 GND。代码中声明的每个引脚都会按书写顺序添加：输入在左侧，其余在右侧。</p>
${tbl(['你想要', '这样做'], [
  ['自己的引脚和程序', '使用 <b>Generic</b> 变体（默认）。在代码标签页编写程序。引脚来自代码。'],
  ['真实的封装，例如 ATmega328P、ATtiny85 或 STM32F103C8', '选择该变体。引脚就是封装引脚，声明的名称必须是芯片的引脚名，例如 <code>pin PB5 out</code>。'],
  ['旧的脚本 API（<code>fn step()</code>、<code>pinmap</code>）', '包含 <code>fn name(</code> 的程序仍像以前一样运行，与控制块相同（' + ref('ctrl') + '）。以下全部是新语言。'],
])}
<p>程序在实时仿真和 Simulate 中运行，使用相同的引脚和仿真时间。一个电路中的多个 MCU 各自运行自己的程序。电源上电时程序从头开始运行，VDD 低于欠压电平时停止。</p>
<h3>你的第一个程序：Blink</h3>
<p>这个程序让 LED 每秒闪烁一次，构建大约需要五分钟。芯片的 LED 引脚每 500 ms 翻转一次，LED 随之亮灭。</p>
${steps([
  '按 ' + k('Ctrl+N') + ' 新建电路。按 ' + k('V') + '，单击一次，然后按 ' + k('G') + ' 并在其下方单击。将源设为 <code>3.3</code> V 并连接它的两个引脚。' + see('一个带地的 3.3 V 源。这就是电源。'),
  '单击元件库搜索框，输入 <code>microcontroller</code>，单击 <b>MCU · Generic</b> 磁贴。单击图纸放置它，然后按 ' + k('Esc') + '。' + see('一个名为 U1 的方框，只有 <b>VDD</b> 和 <b>GND</b>。将 VDD 连接到源的正极，GND 接地。'),
  '选中 U1。在检查器中单击 <b>代码</b> 标签页。打开 <b>模板…</b> 列表并选择 <b>Blink</b>。' + see('代码框中包含 <code>pin LED out</code> 和一个 <code>loop</code>。芯片现在右侧多了第三个引脚 <b>LED</b>。'),
  '放置一个电阻（' + k('R') + '，<code>330</code> Ω）和一个 LED（在元件库搜索中输入 <code>LED</code> 并单击红色 LED），将 LED 引脚连到 R1，R1 连到 LED 阳极，LED 阴极接地。按 ' + k('P') + ' 并单击 LED 引脚处的导线。' + see('导线上有一个探头标签 <b>V LED pin</b>。'),
  '如果仿真已暂停，按 ' + k('Ctrl+R') + '。' + see('引脚在示波器上每 500 ms 在 0 V 和 3.3 V 之间跳变，LED 亮起又熄灭，通过它的电流约为 4 mA。'),
])}
${fig('mcu-blink-run', '完成的 Blink 电路正在运行：示波器上的 LED 引脚，以及下方通过 LED 的电流。Digital control 中的示例 <b>MCU blink</b> 就是同一个电路。')}
${ifsee('芯片上没有 LED 引脚，', '说明代码没有声明它。检查第一行是否为 <code>pin LED out</code>，并确认代码标签页显示 <i>No script errors</i>。')}
${ifsee('引脚翻转但 LED 不亮，', '说明 LED 接反了，或它的电流路径断开。探测 R1 和 LED 之间的导线。')}
<p>代码标签页就是整个编辑器：</p>
${fig('mcu-code', 'MCU 的代码标签页：快捷字段、模板列表、带颜色和行号的程序。芯片有 POT 和 FAN 引脚，因为代码声明了它们。', 'narrow', { crop: false, width: 80 })}
${tbl(['标签页的一部分', '作用'], [
  ['<b>DAC 满量程</b>、<b>循环节拍</b>、<b>引脚电阻</b>', '用于 <code>vdd</code>、<code>tick</code> 和 <code>rout</code> 的快捷字段（' + ref('mcu#Parameters') + '）。'],
  ['<b>模板…</b>', '用现成程序替换代码（' + ref('mcu#Templates and examples') + '）。一步撤销。'],
  ['代码框', '关键字、引脚类型和数字着色。Tab 插入两个空格。有错误的行在行号槽中标红。'],
  ['状态行', '<b>No script errors</b>，或 <b>第 N 行：</b> 以及应改写的内容。电路警告（<code>W_MCU_PIN</code>、<code>W_MCU_BUS</code>）也会连同修复方法显示在这里。'],
  ['<b>语法</b>', '一个可展开的列表，列出每条语句及其一行含义。'],
])}
<p>离开编辑器或在其中按 ${k('Ctrl+S')} 时应用代码。编辑代码会重绘芯片。保持名称不变的引脚上的导线会保留。</p>
${fig('mcu-code-syntax', '代码下方的语法列表。', 'narrow', { crop: false, width: 80 })}
<h3>声明：pin 和 bus</h3>
<p>声明放在最前面。每条声明都会向芯片添加引脚，名称按书写形式。名称区分大小写，且每个名称只能使用一次。</p>
${tbl(['行', '添加', '选项'], [
  ['<code>pin NAME out</code>', '数字输出', '<code>opendrain</code>：仅拉低。<code>high</code>：起始为高。'],
  ['<code>pin NAME in</code>', '数字输入', '<code>pullup</code> 或 <code>pulldown</code>：内部 40 kΩ。'],
  ['<code>pin NAME analog</code>', 'ADC 输入，读取电压', '<code>bits N</code>（默认 12）。'],
  ['<code>pin NAME dac</code>', '模拟输出，电压', '<code>bits N</code>。'],
  ['<code>pin NAME pwm FREQ</code>', 'PWM 输出，值为占空比 0 到 1', 'FREQ，例如 <code>25kHz</code>。'],
  ['<code>pin NAME complement PWMPIN [dead TIME]</code>', '在其上方声明的 pwm 引脚的互补 PWM 输出', '<code>dead 200ns</code>：每个输出开通前的死区时间。在 PWMPIN 上设置占空比，而不是 NAME。'],
  ['<code>bus NAME uart TX RX [baud]</code>', '两个引脚，TX 和 RX', '波特率，默认 9600。'],
  ['<code>bus NAME i2c SDA SCL [rate]</code>', '两个开漏引脚，主模式', '速率，例如 <code>400kHz</code>（默认 100 kHz）。'],
  ['<code>bus NAME spi SCK MOSI MISO CS [rate]</code>', '四个引脚，主模式，模式 0', '速率，例如 <code>1MHz</code>（默认 1 MHz）。'],
  ['<code>bus NAME can TX RX [rate]</code>', '两个引脚，标准帧', '速率，例如 <code>500k</code>（默认 500 kbit/s）。'],
])}
<p>芯片左侧的引脚是输入（<code>in</code>、<code>analog</code>、UART RX、SPI MISO、CAN RX）。总线后面的名称（<code>TX</code>、<code>SDA</code>）是引脚名。第一个词（<code>U</code>、<code>OLED</code>）在程序中命名总线：<code>send OLED …</code>。引脚不能同时是电源引脚：<code>VDD</code> 和 <code>GND</code> 是保留名称。</p>
<h3>块：loop、every 和 when</h3>
<p>块外的行在开始时按顺序运行一次。块用 <code>end</code> 结束。多个块并行运行，各自有自己的执行位置，因此一个块中的 <code>wait</code> 绝不会停止另一个块。</p>
${tbl(['块', '运行方式', '示例'], [
  ['<code>loop</code> … <code>end</code>', '反复运行。一次不等待任何时间的循环持续一个 <b>tick</b>（1 ms），因此没有 <code>wait</code> 的循环绝不会挂起仿真。', '<code>loop</code> / <code>LED toggle</code> / <code>wait 1s</code> / <code>end</code>'],
  ['<code>every TIME</code> … <code>end</code>', '从开始起周期性运行，无漂移。<code>every 1kHz</code> 也可以。', '<code>every 100ms</code>'],
  ['<code>when PIN rises</code> … <code>end</code>', '当引脚变高时（<code>falls</code>：变低，<code>changes</code>：任一变化）。边沿在其精确时刻被捕获。', '<code>when BTN falls</code>'],
  ['<code>when BUS gets</code> … <code>end</code>', '当 UART 字节或 CAN 帧到达时。用 <code>BUS.byte</code>、<code>BUS.id</code> 读取。', '<code>when U gets</code>'],
])}
${bullets([
  '同一时刻，<code>every</code> 和 <code>when</code> 块在 <code>loop</code> 之前运行，类似中断。',
  '<code>every</code> 或 <code>when</code> 块在再次到期时仍在运行，则会被跳过。',
  '<code>wait TIME</code> 只暂停它自己的块。时间从块被唤醒时算起，因此 <code>wait 10ms</code> 的循环不会漂移。',
  '<code>send</code> 或 <code>read</code> 会占用它自己的块，直到传输完成。当一个块使用总线时，另一个块在该总线上的传输会排队。',
])}
<h3>语句</h3>
${tbl(['语句', '作用', '示例'], [
  ['<code>NAME on</code> / <code>off</code> / <code>toggle</code>', '设置数字输出（<code>high</code> 和 <code>low</code> 也可以）。', '<code>LED toggle</code>'],
  ['<code>NAME = EXPR</code>', '写引脚（电平、0 到 1 的 PWM 占空比，或 DAC 上的电压），或设置变量。', '<code>FAN = POT / 3.3V</code>'],
  ['<code>wait TIME</code>', '暂停此块。必须带单位。', '<code>wait 10ms</code>'],
  ['<code>if C</code> / <code>else if C</code> / <code>else</code> / <code>end</code>', '条件。', '<code>if BTN is low</code>'],
  ['<code>while C</code> … <code>end</code>', '条件成立时重复。', '<code>while BTN is high</code>'],
  ['<code>repeat N</code> … <code>end</code>', '重复 N 次。', '<code>repeat 8</code>'],
  ['<code>print ITEMS</code>', '在控制台输出一行：文本和值，用空格分隔。', '<code>print "v =" POT</code>'],
  ['<code>send BUS ITEMS [into VAR]</code>', 'UART：文本和字节。I²C：7 位地址，然后是字节。SPI：字节（<code>into</code> 接收读到的字节）。CAN：一个 id，然后最多 8 个字节。', '<code>send OLED 0x3C 0x00 0xAF</code>'],
  ['<code>read BUS … into VAR</code>', 'UART：下一个字节（会等待它）。I²C：<code>ADDR COUNT</code>。SPI：<code>COUNT</code>。', '<code>read T 0x48 2 into raw</code>'],
  ['<code>font "TEXT"</code>', '在 <code>send</code> 内：文本的 5 × 7 字体列字节，用于显示器。', '<code>send OLED 0x3C 0x40 font "HI"</code>'],
])}
<p>变量是全局的。每个变量都必须在程序中某处赋值，否则代码会被拒绝，并提示 <i>y has no value: set it first</i>。在该行运行之前，变量读作 0。在 <code>print</code> 和 <code>send</code> 中用括号写负数：<code>(-1)</code>。</p>
<h3>表达式、单位和函数</h3>
${tbl(['项目', '形式', '说明'], [
  ['带单位的数字', '<code>10ms</code> <code>100us</code> <code>2s</code> <code>25kHz</code> <code>1MHz</code> <code>3.3V</code> <code>4k7</code> <code>50%</code>', '时间必须带单位：<code>wait 10</code> 是错误。<code>50%</code> 为 0.5。'],
  ['十六进制和二进制', '<code>0x3C</code> <code>0b1010</code>', '发送的字节为 <code>round(value) &amp; 0xFF</code>。'],
  ['算术', '<code>+ - * / %</code>', ''],
  ['位运算（整数）', '<code>&amp; | &lt;&lt; &gt;&gt;</code>', ''],
  ['比较', '<code>&lt; &gt; &lt;= &gt;= == !=</code>', '真为 1，假为 0。'],
  ['逻辑', '<code>and or not</code>、<code>X is high</code>、<code>X is low</code>', '<code>true</code>、<code>false</code>、<code>high</code> 和 <code>low</code> 为 1 或 0。'],
  ['时间', '<code>time</code>', '从开始起的秒数。'],
  ['函数', '<code>min(a, b)</code> <code>max(a, b)</code> <code>abs(x)</code> <code>clamp(x, lo, hi)</code> <code>round(x)</code> <code>floor(x)</code> <code>map(x, a, b, c, d)</code>', '<code>map(POT, 0, 3.3, 0, 255)</code> 把电压转换为字节。'],
  ['读取引脚', '引脚名称', '数字输入读作 0 或 1，模拟输入读作电压，输出读作其电平，PWM 引脚读作其占空比，DAC 引脚读作其电压。'],
  ['字段', '<code>.counts</code> <code>.byte</code> <code>.byte(k)</code> <code>.len</code> <code>.id</code> <code>.ack</code>', '<code>POT.counts</code> 是原始 ADC 码。<code>OLED.ack</code> 在上一个 I²C 地址被应答时为 1。<code>CAN.byte(0)</code> 是第一个数据字节。'],
  ['注释', '<code>#</code> 或 <code>//</code>', '到行尾。'],
])}
<h3>代码中的错误</h3>
<p>程序中的错误是 <code>E_SCRIPT</code> 错误。消息会指出行号和列号以及应写的内容。它显示在代码下方和诊断标签页中，该行标记为红色。程序在修复前不会运行。</p>
${fig('mcu-code-error', '<code>wait 500</code> 没有单位：第 6 行被标记，消息说明应写什么。', 'narrow', { crop: false, width: 80 })}
${tbl(['消息', '修复'], [
  ['<i>"FAN is a pwm pin; write FAN = 0.5 for 50 % duty"</i>', '写入 0 到 1 的占空比（或 <code>50%</code>），而不是 <code>on</code>。'],
  ['<i>"wait 10 needs a unit: write wait 10ms or wait 10s"</i>', '加上单位。'],
  ['<i>"y has no value: set it first (e.g. y = 0) or declare it as a pin"</i>', '在第一次读取该变量的行之前给它赋值。'],
  ['<i>"this never runs: the loop on line 2 repeats forever …"</i>', '同一块中 <code>loop</code> 之后的行永远不会运行。把它们放到它上面，或放进 <code>every</code> 或 <code>when</code> 块。'],
  ['<i>… is a supply pin</i>', '不要声明 VDD 或 GND。I/O 引脚请使用其他名称。'],
  ['<i>"… = 2 is above 1; a pwm duty goes from 0 to 1"</i>（警告）', '把占空比缩放到 0 到 1。'],
])}
<h3>GPIO：输出和输入</h3>
${code(`pin LED out
pin BTN in pullup
pin SDA_X out opendrain
pin CS out high`)}
${tbl(['部分', '电气上会发生什么'], [
  ['输出', '由芯片自身的 VDD 和 GND 引脚通过 <b>rout</b>（25 Ω）驱动，边沿为 10 ns。输出不是电源：如果电源未连接，它无法驱动任何东西。'],
  ['开漏输出', '仅拉低。要变高需要上拉。'],
  ['驱动限制', '超过 <b>imax</b>（25 mA）持续 10 µs 会警告 <code>W_MCU_PIN</code>。如果引脚处于相反电平，消息会说明它短路或与另一个输出冲突。'],
  ['输入', '低于 0.3 VDD 为低，高于 0.7 VDD 为高，带迟滞，以实际电源为基准测量。'],
  ['<code>pullup</code>、<code>pulldown</code>', '到 VDD 或 GND 的内部 40 kΩ 电阻。接地按钮不需要其他东西。'],
  ['悬空输入', '没有上拉且未连接任何东西的引脚停在电源电压的一半，读出随机位，并在 1 ms 后警告 <code>W_MCU_PIN</code>。'],
  ['边沿事件', '<code>when BTN falls</code> 在输入越过阈值的精确时刻运行，而不是在下一个 tick。'],
])}
${example('按下按钮，点亮 LED', ['打开 <b>Digital control</b> 和示例 <b>MCU button to LED with the internal pull-up</b>。', '在它运行时单击开关 SW1。', '选中 U1，打开代码标签页并删除 <code>pullup</code> 一词。'], 'LED 会在 10 ms 内跟随开关。删除 <code>pullup</code> 后，引脚 BTN 悬空，约一毫秒后出现警告 <code>W_MCU_PIN</code>。')}
${fig('mcu-warn-float', '没有 <code>pullup</code> 时输入 BTN 悬空。警告指出引脚、它所在的电平以及修复方法。')}
<h3>ADC 和 DAC</h3>
${code(`pin POT analog bits 10
pin OUT dac

every 100ms
  print "pot" POT "V," POT.counts "counts"
end

OUT = 1.2V`)}
${bullets([
  '<b>ADC：</b>引脚电压在读取的瞬间测量，并以实际电源为基准按 <code>bits</code> 位（默认 12）量化。<code>POT</code> 读作电压，<code>POT.counts</code> 读作码值。如果 VDD 下降，读数会变化，与真实芯片一样。',
  '<b>DAC：</b><code>OUT = 1.2V</code> 设置码值 <code>round(v / vdd · (2<sup>bits</sup> − 1))</code>。引脚通过 <b>rdac</b>（100 Ω）驱动实际电源的该比例。用快捷字段中的 <b>vdd</b> 设置满量程。',
])}
<h3>PWM</h3>
${code(`pin FAN pwm 25kHz

loop
  FAN = POT / 3.3V
  wait 5ms
end`)}
<p>边沿是精确的，不在 tick 上采样。新的占空比在下一个周期生效，就像定时器的预装载寄存器。引脚会回读其占空比，实时值显示 <code>FAN_duty</code>。大于 1 的占空比会被钳位并警告。</p>
<h4>带死区时间的互补输出</h4>
<p>半桥需要两个绝不同时开通的输出。把第二个引脚声明为第一个的 <b>complement</b>，并设置死区时间：</p>
${code(`pin HI pwm 20kHz
pin LO complement HI dead 200ns

HI = 0.3`)}
<p><code>LO</code> 跟随 <code>HI</code> 的周期和占空比，包括新占空比在下一个周期生效的规则。<code>HI</code> 在周期开始后经过一个死区时间变高，在 duty · T 时变低。<code>LO</code> 在 <code>HI</code> 下降后经过一个死区时间变高，在周期结束时变低。它们绝不会同时为高，边沿是精确的。在占空比 0 和 1 时，引脚保持稳定电平，没有死区缺口，就像定时器在 CCR = 0 和 CCR = ARR 时那样。一个 pwm 引脚最多有一个 complement，complement 像其他输出一样绘制在芯片右侧。</p>
${bullets([
  '在主引脚上写占空比。<code>LO = 0.5</code> 是错误：<i>"LO is a complementary pwm pin; it follows its pwm pin. Set the duty on that pin"</i>。',
  '主引脚必须是声明在 complement 之上的 pwm 引脚，且 <code>dead</code> 需要时间（<code>dead 200ns</code>）。',
])}
${example('电位器设定风扇转速', ['打开 <b>Digital control</b> 和 <b>MCU pot to PWM fan speed</b>。', '单击电位器 RV1，用滑块改变其滑动端。'], '占空比和风扇电流随电位器变化。M1 开关 12 V 风扇，D1 在 M1 关断时吸收电机电流。')}
<h3>UART</h3>
${code(`bus U uart TX RX 9600

loop
  send U "hi" 10
  wait 1s
end

when U gets
  print "got" U.byte
end`)}
${bullets([
  '每个字节以 8N1 逐位按波特率发送。TX 线空闲时为高。',
  '接收器从它找到的起始边沿开始，在每个位的中间采样。停止位为低是帧错误：<code>W_MCU_BUS</code> 说明波特率很可能不匹配。',
  '将一个芯片的 TX 接到另一个的 RX。悬空的 RX 会警告，因为空闲线必须为高。',
  '<code>send U "text" 10 0x41</code> 发送文本和字节。<code>read U into x</code> 等待下一个字节。',
  '要与 PC 通信，将 TX 和 RX 交叉接到 USB-UART 桥（<code>chip</code>，变体 <code>usb_uart</code>），波特率相同。MCU 发送的内容会按行显示在控制台中，在控制台输入栏中输入的文本会到达 <code>when U gets</code>（' + ref('dev-iface#Chips and displays') + '）。',
])}
${example('把电位器读数发送到另一个 MCU', ['打开 <b>Digital control</b> 和 <b>Two MCUs over UART</b>。', '打开控制台（' + k('Alt+5') + '）并转动电位器。'], '随着字节变化，U2 打印 <i>got 127</i>、<i>got 140</i> 等，其 LED 亮度随之变化。')}
${fig('mcu-uart-run', '两个 MCU 通过 UART 通信：来自 U1 的字节显示在控制台中，并设置 U2 的 LED 亮度。')}
<h3>I²C</h3>
${code(`bus OLED i2c SDA SCL 400kHz

send OLED 0x3C 0x00 0xAF
if OLED.ack == 0
  print "no answer: check the address and the pull-ups"
end
read OLED 0x48 2 into t`)}
${tbl(['部分', '电气上会发生什么'], [
  ['线路', 'SDA 和 SCL 是开漏。它们只能通过上拉电阻变高，因此电路需要为每根线到 VDD 接 <b>2.2 kΩ 到 10 kΩ</b>。'],
  ['时序', '按所选速率（100 kHz 或 400 kHz）以四分之一位为步进。在 START 和每次 SCL 为高时都会检查两条线释放后是否上升。'],
  ['无上拉', '传输失败，<code>OLED.ack</code> 为 0，<code>W_MCU_BUS</code> 显示 <i>"add a pull-up resistor (2.2 kΩ to 10 kΩ)"</i>。'],
  ['线路被拉低', '目标器件保持低电平、短路，或上拉对总线来说太弱。警告会建议使用更强的上拉。'],
  ['地址错误', '没有目标应答（NACK）。传输停止，<code>.ack</code> 为 0，<code>W_MCU_BUS</code> 警告。'],
  ['目标器件', 'SSD1306 和数字电位器（I²C）通过拉低 SDA 应答。EEPROM 和 RTC 芯片也一样（' + ref('mcu#Memory, flash and RTC chips') + '）。'],
])}
${fig('mcu-warn-i2c', '同一个 OLED 示例删除了两个上拉电阻：传输失败，警告说明需要添加什么。')}
${example('写入 OLED', ['打开 <b>Digital control</b> 和 <b>MCU writes text to an I2C OLED</b>。', '选中 U2（显示器），查看其符号。', '删除 R1 和 R2。'], '显示器显示 HELLO。上拉电阻移除后，控制台打印 <i>no answer from the OLED</i>，诊断显示 <code>W_MCU_BUS</code>。')}
<h3>SPI</h3>
${code(`bus DAC spi SCK MOSI MISO CS 1MHz
code = 0

loop
  send DAC 0x00 code
  code = (code + 1) % 129
  wait 1ms
end`)}
${bullets([
  '模式 0，片选低有效。CS 变低，MOSI 在 SCK 为低时变化，MISO 在上升沿读取，最后一个字节后 CS 变高。',
  '<code>send S 0x12 0x34 into r</code> 传输两个字节，并把返回的内容放入 <code>r</code>。<code>read S 2 into r</code> 输出零并读取两个。',
  'MCU 处于复位状态时，未加上拉的 CS 会悬空，目标器件可能在电源上电时被选中。<code>W_MCU_BUS</code> 显示 <i>"add a 10 kΩ pull-up from CS to VDD"</i>。',
  '当一个时钟上需要多个目标时，使用 <code>pin CS out high</code> 而不是总线 CS。',
])}
<h3>CAN</h3>
${code(`bus CAN can TX RX 500k
pin BTN in pullup

loop
  send CAN 0x100 (BTN is low) * 255
  wait 10ms
end

when CAN gets
  if CAN.id == 0x100
    print "button" CAN.byte(0)
  end
end`)}
${bullets([
  '标准 11 位数据帧，逐位发送，带填充和 CRC。接收方去除填充、检查 CRC，并将 ACK 槽拉为显性。',
  '节点在发送或接受帧之前等待 11 个隐性位。',
  '使用 CAN 收发器（<code>can</code> 元件：CANH、CANL），并在总线两端各接 120 Ω 终端。TX 和 RX 也可以直接交叉连接，构成逻辑电平总线。',
  '无人应答的帧会将 <code>CAN.ack</code> 置为 0 并警告 <code>W_MCU_BUS</code>：请以相同比特率连接第二个带 <code>when CAN gets</code> 块的节点。',
])}
${example('CAN 总线上的两个节点', ['打开 <b>Digital control</b> 和 <b>Two MCUs on a CAN bus</b>。', '在它运行时单击 SW1。'], '按住 SW1 时 U2 点亮其 LED，并每 50 帧打印一次。RT1 和 RT2 是终端电阻。')}
<h3>存储器、闪存和 RTC 芯片</h3>
<p><code>chip</code> 元件的五个变体应答 I²C 和 SPI 主机，因此程序可以读写它们（${ref('dev-iface#Chips and displays')}）。</p>
${tbl(['芯片变体', '总线和地址', '作用'], [
  ['<code>eeprom</code>（24C02）', 'I²C，<code>0x50</code> 加 A2 A1 A0', '256 bytes，8 bytes 页写入，5 ms 写周期，在此期间不应答其地址（用 <code>.ack</code> 轮询），顺序读取，WP 为高时忽略写入。'],
  ['<code>spi_flash</code>（W25Q）', 'SPI 模式 0，nCS', 'JEDEC id <code>0x9F</code>（EF 40 15），读取 <code>0x03</code>，写使能 <code>0x06</code>，状态 <code>0x05</code>，页编程 <code>0x02</code>（只能 1 到 0），扇区擦除 <code>0x20</code>（45 ms）。'],
  ['<code>rtc</code>（DS1307）', 'I²C，<code>0x68</code>', 'BCD 的秒、分、时、日、日期、月和年寄存器，按仿真时间计数。写入秒寄存器时时钟开始走。'],
  ['<code>i2c_dev</code>（任意 I²C 传感器）', 'I²C，<b>addr</b>（0x48），ADDR 为高时加 1', '你的寄存器映射（<b>regs</b>、<b>ro</b>）以及一个可拖动的实时读数。<code>send D 0x48 REG BYTES</code> 从 REG 开始写入。<code>send D 0x48 REG</code> 然后用 <code>read D 0x48 N into x</code> 从 REG 读取 N 个寄存器。其他地址不应答。'],
  ['<code>spi_dev</code>（任意 SPI 外设）', 'SPI 模式 0（cpol、cpha），CS', '相同的寄存器映射。<code>send D REG BYTES</code> 从 REG 开始写入，<code>send D 0x80+REG 0 0</code> 读取，数据从 <code>D.byte(1)</code> 开始。'],
])}
${code(`bus RTC i2c SDA SCL 100kHz
send RTC 0x68 0 0x00 0x30 0x12   # register 0, then 00 s, 30 min, 12 h
loop
  send RTC 0x68 0
  read RTC 0x68 3 into t
  s = (RTC.byte(0) >> 4) * 10 + (RTC.byte(0) & 15)
  print "seconds" s
  wait 1s
end`)}
<p>第四个变体 <code>usb_uart</code> 是 USB 转 UART 桥，其 USB 一侧就是控制台。这是从程序与 PC 通信的方式（${ref('dev-iface#Chips and displays')}）。</p>
<h3>复位、欠压和电源电流</h3>
${bullets([
  '电路求解直流工作点时，以及 VDD 低于 <b>vbor</b>（1.8 V）时，引脚被释放，程序停止。电源恢复后程序从头开始运行。',
  '芯片从 VDD 到 GND 抽取 <b>idd</b>（10 mA），再加上每个引脚的驱动电流。实时值显示 <code>idd</code>、<code>vdd</code> 以及程序是否正在运行。',
])}
<h3>可能看到的警告</h3>
<p>语言检查发现程序中的错误。这些警告发现其周围电路中的错误。它们显示在诊断标签页（${k('Alt+6')}）和代码下方。</p>
${tbl(['代码和消息', '原因', '修复'], [
  ['<code>W_MCU_PIN</code> <i>"pin BTN floats: it sits at 1.1 V, between the logic levels … so it reads random values"</i>', '输入或 UART RX 在 1 ms 内没有任何驱动。', '写 <code>pin BTN in pullup</code>（或 <code>pulldown</code>），或添加一个 10 kΩ 电阻到 VDD 或 GND。对于 RX，将它接到另一侧的 TX。'],
  ['<code>W_MCU_PIN</code> <i>"pin LED sources 40 mA (an MCU pin is rated about 25 mA)"</i>', '输出负载超过 <b>imax</b> 持续 10 µs。', '添加串联电阻（LED 约 330 Ω），或通过晶体管驱动负载。'],
  ['<code>W_MCU_PIN</code> <i>"pin X drives high but sits at 0.2 V … shorted to ground or fights another output"</i>', '两个输出连在一起，或输出接到电源轨。', '绝不要连接两个输出。共享线路请使用带开漏输出和上拉。'],
  ['<code>W_MCU_BUS</code> <i>"SDA sits at 0.0 V when released … has no pull-up resistor"</i>', '没有上拉的 I²C 线路。', '在 SDA 和 SCL 到 VDD 之间添加 2.2 kΩ 到 10 kΩ。'],
  ['<code>W_MCU_BUS</code> <i>"no target answered (NACK) on line 7"</i>', '地址错误、目标未供电或未接线。', '检查 7 位地址、目标电源和接线。'],
  ['<code>W_MCU_BUS</code> <i>framing error</i>', '两个 UART 的波特率不同。', '在两条 <code>bus … uart</code> 行中使用相同速率。'],
  ['<code>W_UART</code> <i>"framing error on RXD (the stop bit is low) …"</i>', 'USB-UART 桥以其自身波特率以外的速率接收到字节。', '将桥的 <b>baud</b> 设为 MCU 的速率（' + ref('dev-iface#Chips and displays') + '）。'],
  ['<code>W_MCU_BUS</code> <i>"chip select CS floats while the MCU is in reset"</i>', '电源上电时可能选中 SPI 目标。', '从 CS 到 VDD 添加 10 kΩ 上拉。'],
  ['<code>W_MCU_BUS</code> <i>"nobody acknowledged the CAN frame"</i>', '没有其他节点，或比特率不同。', '添加第二个带 <code>when CAN gets</code> 的节点和 120 Ω 终端。'],
  ['<code>E_SCRIPT</code> <i>U1 line 3 col 3: …</i>', '程序中有错误。', '修复消息指出的行。'],
])}
<h3>Arduino 风格、引脚名和板名</h3>
<p>代码可以看起来像 Arduino 代码。大括号、<code>setup</code> 和 <code>loop</code>、<code>pinMode</code>、<code>digitalWrite(PIN, HIGH)</code>、<code>digitalRead</code>、<code>analogRead</code>、<code>analogWrite</code>、<code>delay</code>、<code>millis</code>、<code>Serial.println</code>、带 <code>return</code> 的 <code>fn</code>、<code>every(50us) { }</code> 和 <code>on(BTN, FALLING, debounce: 20ms) { }</code> 都可以使用。较旧的行式语句（<code>LED on</code>、<code>wait 10ms</code>、<code>loop</code> ... <code>end</code>）仍可在同一程序中使用，旧程序完全按以前的方式运行。Arduino 风格会转换到同一运行时，因此任一风格的程序给出相同的波形，错误仍会指出你书写的行和列。</p>
${code(`pin BTN in pullup
pin FAN pwm 25kHz
let level = 0

on(BTN, FALLING, debounce: 20ms) {
  level = (level + 1) % 4
  duty(FAN, level / 3)
}`)}
<p>代码一旦使用某个名称，它就会成为芯片的引脚，其角色来自用法或 <code>pinMode</code>。两处用法不一致会报错并指出这两行。你也可以自己命名芯片引脚：<code>pin VOUT = PA0 analog 12bit</code> 使芯片引脚 PA0 在代码中成为引脚 VOUT。符号保留芯片的引脚名，并在引线旁用小字绘制你的名称。在 ATmega328P、ATtiny85 和 STM32F103 变体上，板名也可以使用，例如 <code>D13</code>、<code>A0</code> 和 <code>LED_BUILTIN</code>。不是该芯片引脚的名称会报错，并给出 <i>Did you mean</i>。代码标签页上的 <b>语言</b> 框（Auto、MCU language、Rhai）可在 Auto 猜错时固定语言。MCU 语言运行在 WASM 引擎上（默认），从 0.8.0 起也运行在 JavaScript 回退实现上，引脚、时序、总线、消息、调试器和显示器都相同。</p>
<h3>编辑器帮助</h3>
${bullets([
  '<b>补全</b>：输入时会提供元件的引脚、关键字和 Arduino 名称。它了解上下文：<code>analogRead(</code> 提供模拟引脚，<code>pinMode(P, </code> 提供模式，<code>on(P, </code> 提供边沿。' + k('Tab') + ' 或 ' + k('Enter') + ' 接受一项，' + k('Esc') + ' 关闭列表，' + k('Ctrl+Space') + ' 打开它。',
  '<b>悬停</b>：指向引脚名会显示其当前值，例如 <code>VOUT (PA0): analog input, 12bit. 1.20 V, 1495 counts</code>。指向语言的某个单词会显示其形式。指向错误会显示其说明。',
  '<b>错误</b>：从错误列到标记处的波浪下划线，下方有纯文本说明，单击可跳到该行，距离检查会在引脚、变量、关键字和函数之间给出 <i>Did you mean</i>。',
  '<b>参考卡</b>：编辑器下方有一张三列速查表（Arduino、MicroPython、BetterSPICE）。行式语法折叠在其下。',
  ' ' + k('Enter') + ' 保持缩进，并在开括号后增加一级。',
])}
<h3>引脚颜色和引脚图</h3>
<p>仿真运行时，每个引线与符号相接处的小点显示引脚正在做什么。</p>
${tbl(['颜色', '含义'], [
  ['红色', '高。'],
  ['蓝色', '低。'],
  ['灰色', '悬空。'],
  ['橙色', 'PWM，带百分比占空比。'],
  ['绿色', '模拟，带电压。'],
], 'fields')}
${fig('mcu-live', '运行中的 MCU：符号上的引脚小点以及代码下方的引脚图。', '', { crop: false, width: 160 })}
<p>编辑器下方的 <b>引脚图</b> 列出每个引脚及其芯片引脚、角色和当前值。它的 <b>示波器</b> 按钮在引脚上添加探头，<b>逻辑分析仪</b> 按钮以电源的一半为阈值添加逻辑分析仪通道。单击引脚名会跳到代码中的对应行。</p>
<h3>调试：断点、单步和变量</h3>
<p>在代码标签页的行号槽中单击行号可设置断点，显示为橙色圆点。空心圆点标记不包含语句的行，因此永远不会在那里停止。断点属于元件，在上下方增删行时会随其行移动，并且可以撤销。</p>
<p>当程序到达断点，仿真在该时刻停止，MCU 被选中，其代码标签页打开，高亮该行，状态栏显示 <i>Paused at line 8, in when U gets, at 127.2 ms</i>，控制台也会得到同一行。<b>单步</b> 运行此 MCU 的下一条语句。跨越 <code>wait</code> 时，电路会尽可能快地运行直到程序到达那里；如果 4 秒内没有语句，则停止并说明程序正在等待时间、引脚或字节。<b>继续</b> 运行到下一个断点，然后播放实时视图。<b>暂停</b> 在此 MCU 运行的下一条语句处停止。</p>
<p>编辑器下方的 <b>变量</b> 面板列出变量（上次停止后发生变化的值显示为橙色）、引脚及其角色、电平、占空比或 ADC 电压、总线及其最后的数据和状态，以及块（<code>main</code>、<code>every</code>、<code>when</code>）及其当前行。它在暂停时更新，运行时每秒更新四次。</p>
<p>有多个 MCU 时，每个都有自己的断点。当 U2 占用电路时，U1 的状态栏会显示 <i>U2 paused at line 8</i>，并带 <b>Show U2</b> 链接，继续或单步会让被占用的 MCU 先继续。停止不会改变波形：恢复后其余时刻会继续运行，时间不发生偏移。</p>
<h3>导出到 Arduino 或 STM32</h3>
<p>代码标签页中的 <b>导出</b> 框把 Arduino 风格的程序保存为 Arduino sketch（<code>.ino</code>）或 STM32 HAL 文件（<code>main_app.c</code>），引脚名相同。它是起点，不是完整的固件。芯片未给出的板级引脚号、PWM 频率、ADC 和定时器会在芯片需要选择的地方标记 <code>TODO</code>。行式风格的程序会被拒绝：它没有大括号可转换。输出经过人工阅读，尚未编译。</p>
<h3>模板和示例</h3>
<p>代码标签页上的 <b>模板…</b> 列表用现成程序填充代码框。按第一行注释的说明连接引脚。</p>
${tbl(['模板', '作用'], [
  ['Blink', '每 500 ms 翻转一次 LED。'],
  ['Button to LED', 'BTN 上带内部上拉的接地按钮点亮 LED。'],
  ['Pot to PWM fan', '电位器的 ADC 读数设定 25 kHz PWM 占空比。'],
  ['Read a sensor and print it', '每 100 ms 以电压和计数打印模拟传感器读数。'],
  ['I2C OLED text', '在 0x3C 启动 SSD1306 并写入 HELLO。需要上拉电阻。'],
  ['SPI DAC sweep', '扫描接成 DAC 的 SPI 数字电位器。'],
  ['Two MCUs on UART', '发送方。接收方在注释中，可粘贴到第二个 MCU。'],
  ['Two MCUs on CAN', '节点 A 发送按钮状态。节点 B 的代码在注释中。'],
])}
<p>在 <b>示例 > Digital control</b> 中有七个电路用周围的元件运行这些程序：</p>
${tbl(['示例', '展示'], [
  ['MCU blink', '最小的程序。R1 限制 LED 电流。'],
  ['MCU button to LED', '带内部上拉的接地开关。删除 <code>pullup</code> 即可看到悬空警告。'],
  ['MCU pot to PWM fan', 'ADC 转 25 kHz PWM，再驱动逻辑电平 MOSFET 和带续流二极管的 12 V 风扇。'],
  ['Two MCUs over UART', 'U1 以 9600 波特率把其电位器读数作为字节发送。U2 设置 LED 亮度并打印该值。'],
  ['MCU writes text to an I2C OLED', 'SSD1306 的启动过程和文本 HELLO。R1 和 R2 是上拉电阻。'],
  ['Two MCUs on a CAN bus', '两个 MCU 通过 3V3 收发器、终端电阻、一个按钮和一个 LED 连接，帧得到应答。'],
  ['MCU reads an I2C real-time clock', '启动 12:30:00 的 DS1307 风格 RTC，并每秒打印时间。'],
])}
<h3>参数</h3>
<p>元件自身的设置，在检查器的 <b>参数</b> 中设置（前三个也在代码标签页上），或在 <b>所有参数</b> 中设置。</p>
${params([
  ['DAC 满量程（电源）', 'vdd', 'V', '3.3', '> 0', P, '逻辑电平、ADC 和 DAC 所参照的电源。它也是 DAC 满量程。'],
  ['循环节拍', 'tick', 's', '1 ms', '> 0', P, '一次不等待任何时间的循环持续多久。'],
  ['引脚电阻', 'rout', 'Ω', '25', '> 0', P, '推挽输出的输出电阻。'],
  ['边沿时间', 'tr', 's', '10 ns', '≥ 0', '默认、文件', '输出上升和下降时间。'],
  ['上拉电阻', 'r_pull', 'Ω', '40 kΩ', '> 0', '默认、文件', '内部上拉或下拉。'],
  ['DAC 输出电阻', 'rdac', 'Ω', '100', '> 0', '默认、文件', ''],
  ['引脚电流警告', 'imax', 'A', '25 mA', '> 0', '默认、文件', '超过此值 10 µs：<code>W_MCU_PIN</code>。'],
  ['欠压电压', 'vbor', 'V', '1.8', '> 0', '默认、文件', '低于此值时程序停止。'],
  ['电源电流', 'idd', 'A', '10 mA', '≥ 0', '默认、文件', '从 VDD 到 GND 抽取。'],
  ['程序', 'code', 'text', '空', '', '代码标签页', '程序，使用 MCU 语言。'],
])}
<h3>未仿真的内容</h3>
<p>真实微控制器具有这些。本模型没有：</p>
${tbl(['未仿真', '替代方式'], [
  ['看门狗、睡眠模式、DMA', '使用 <code>every</code> 和 <code>wait</code>。'],
  ['MCU 内部的 RTC 日历', '使用 I²C 上的 RTC 芯片。'],
  ['输入捕获、正交编码器模式', '使用 <code>when PIN changes</code> 并在变量中计数。'],
  ['由 PWM 触发的 ADC', '在 <code>every</code> 块中采样。'],
  ['USB、以太网', '不可用。'],
  ['I²C 和 SPI 从模式', 'MCU 始终是主机。'],
  ['同时开始发送者之间的 CAN 仲裁、远程帧和扩展帧', '仅标准数据帧。'],
  ['UART 校验位和 2 个停止位、SPI 模式 1 到 3、I²C 时钟延展', '固定为 8N1 和模式 0。'],
])}
${note('简单的代码，真实的引脚。', '代码故意比真实固件简单。引脚并未简化。缺少上拉、悬空输入或过载引脚在这里造成的麻烦与在实验台上相同，警告会说明需要添加什么。')}
`;
