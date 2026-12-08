// Device reference, extended library part C: logic families, interface chips, analog switches, batteries and board
// parts, analog building blocks, modules, controller ICs and chips.
import { tbl, k, note, bullets, example, params, esc, ref, code } from '../lib.mjs';
import { facts } from './devices-ext-a.mjs';

const D = '默认、检查器、元件文件';
const F = '文件或全部参数';
const L = '实时滑块';

// ------------------------------------------------------------------ logic families (in the digital chapter)
export const digitalExt = () => `
<h3>逻辑家族</h3>
<p>74xx 与 4000 系列元件以及带电源引脚的单个门电路，其阈值、输出驱动、延迟和电源电流取自一个逻辑家族，由 <b>family</b> 参数选择。它们的输出由自身的 VCC 和 GND 引脚驱动，因此电源偏弱或走线过长会像在电路板上一样表现出来，电源超出该家族范围时警告 <code>W_SUPPLY</code>。</p>
${tbl(['家族', '电源', '输入低 / 高', '输出高 / 低电阻', '边沿', '延迟', '静态电流', '高于 VCC 的输入'], [
  ['<code>hc</code>（默认）', '2 到 6 V', '0.3 / 0.7 VCC', '50 / 40 Ω', '6 ns', '9 ns', '2 µA', '钳位'],
  ['<code>hct</code>', '4.5 到 5.5 V', '0.8 / 2.0 V', '50 / 40 Ω', '6 ns', '12 ns', '2 µA', '钳位'],
  ['<code>ahc</code>', '2 到 5.5 V', '0.3 / 0.7 VCC', '25 / 20 Ω', '3 ns', '5 ns', '2 µA', '钳位'],
  ['<code>lvc</code>', '1.65 到 5.5 V', '低于 2.7 V：0.35 / 0.65 VCC，否则 0.8 / 2.0 V', '15 / 12 Ω', '2 ns', '4 ns', '1 µA', '耐压'],
  ['<code>cd4000</code>', '3 到 18 V', '0.3 / 0.7 VDD', '5 V 时 500 Ω', '50 ns', '100 ns', '1 µA', '钳位'],
  ['<code>ls</code>', '4.75 到 5.25 V', '0.8 / 2.0 V', '100 / 25 Ω', '8 ns', '10 ns', '4 mA', '耐压'],
])}
<p>对于带电源引脚的元件，驱动、边沿和延迟按 5 V 取值。输入有 3.5 pF 电容，并且除非该家族为耐压型，否则有到 VCC 和 GND 的钳位二极管。施密特输入（14 与 1G14，以及 buf_st 和 inv_st 门，或任何 <code>schmitt</code> = 1 的元件）具有 0.15 VCC 的迟滞。输出变化在输入之后 tpd 出现，短于 tpd 的毛刺会被吞掉（惯性延迟）。低于该家族的最低电源电压时，输出释放。</p>
${params([['逻辑家族', 'family', '', 'hc（4017、4040、4060、4511 为 cd4000）', 'hc, hct, ahc, lvc, cd4000, ls', D, ''], ['传播延迟', 'tpd', 's', '取自家族', '≥ 0', D, ''], ['电源（无电源引脚的门）', 'vcc', 'V', '5', '> 0', D, ''], ['开漏', 'od', '0 / 1', '0', '', D, '输出没有高边。'], ['施密特输入', 'schmitt', '0 / 1', '0', '', D, '']])}
<h3>单个门</h3>
${facts('gate', 'U', 'buf、inv、buf_st、inv_st：in、out。tri_buf、tri_inv：in、oe（低有效）、out。2 输入：in1、in2、out。3、4 和 8 输入：in1 …、out。以 _p 结尾的变体增加 VCC、GND。', 'and2 to and8, nand2 to nand8, or2 to or8, nor2 to nor8, xor2, xnor2, buf, inv, buf_st, inv_st, tri_buf, tri_inv, each also with _p', '近似')}
<p>用 ${k('Alt+G')} 放置。没有 _p 时，门由其 <code>vcc</code> 参数供电并相对于地切换，没有钳位，也没有电源电流。</p>
<h3>74xx 与 4000 系列封装</h3>
${facts('logic', 'U', '按顺序排列的封装引脚，包括 VCC 和 GND。', '见表格', '近似')}
<p>用 ${k('Alt+L')} 放置。每种封装都仿真其完整功能，引脚按封装顺序排列。</p>
${tbl(['变体', '功能', '说明'], [
  ['00、08、32、86', '四路 2 输入 NAND、AND、OR、XOR', ''], ['02', '四路 2 输入 NOR', ''], ['04、14', '六路反相器、六路施密特反相器', ''],
  ['u04', '六路无缓冲反相器（74HCU04）', '用于晶体振荡器的连续高增益级（增益 20，rout 300 Ω）。从文件或由 AI 代理设置。'],
  ['125', '四路三态缓冲器', 'nOE 低有效。'], ['74', '带预置和清除的双 D 触发器', '在上升沿时钟。'],
  ['138', '3 到 8 译码器', 'G1 为高、nG2A 和 nG2B 为低时使能。输出低有效。'], ['151', '8 选 1 多路复用器', 'Y 和 nW。'], ['157', '四路 2 选 1 多路复用器', ''],
  ['161', '4 位同步计数器', '异步清除、同步加载、ENP 和 ENT、行波进位。'], ['164', '8 位串入并出移位寄存器', '数据 = A AND B。'],
  ['165', '8 位并入串出移位寄存器', ''], ['244', '八路缓冲器，两个使能', ''], ['245', '八路总线收发器', 'DIR 为高：A 到 B。'],
  ['573', '八路透明锁存器', ''], ['574', '八路 D 触发器', ''], ['595', '带输出锁存的 8 位移位寄存器', 'SRCLK 移位，RCLK 锁存，QH\' 级联。'],
  ['123', '双可重触发单稳态', '脉宽跟随外部 R 和 C，约 0.45 RC。'],
  ['4017', '十进制计数器（Johnson）', '计数 0 到 4 时 CO 为高。'], ['4040', '12 级行波计数器', '在下降沿计数。'],
  ['4060', '带振荡器的 14 级计数器', '围绕 PHI、PHO 和 PHOB 的 RC 或晶体振荡。'], ['4511', 'BCD 到 7 段锁存与译码器', '大于 9 时消隐。'],
  ['1g00、1g08、1g32、1g86', '单个 NAND、AND、OR、XOR（SOT-23-5）', ''], ['1g04、1g14', '单个反相器、施密特反相器', ''], ['1g125', '单个三态缓冲器', ''],
])}
${example('移出一个字节', ['打开 <b>计数器与寄存器</b>，一个 74HC595 示例，或者把 ctrl 模块接到 595 的 SER、SRCLK 和 RCLK，并在 QA 到 QH 上接 LED。', '打开逻辑分析仪，把 QA 到 QH 加进去。'], '每个 SRCLK 边沿移入一位，LED 在 RCLK 边沿同时变化。')}
`;

// ------------------------------------------------------------------ interface, analog switches, chips
export const iface = () => `
<h3>电平转换器</h3>
${facts('lvlshift', 'U', '1t45：VCCA、GND、A、B、DIR、VCCB。2t45：8 个引脚。txs2：VCCA、VCCB、OE、GND、A1、A2、B1、B2。txs8：20 个引脚。', '1t45, 2t45 (direction pin), txs2, txs8 (automatic direction)', '近似')}
<p>1T45 和 2T45 按 DIR 设定的方向缓冲，每一侧由各自的电源供电。TXS 类型两侧都有上拉和一个传输晶体管：任一侧被拉低都会把另一侧拉低，适用于 I²C 和其他开漏总线。</p>
${params([['传播延迟', 'tpd', 's', '5 ns', '≥ 0', D, '1t45、2t45。'], ['上拉电阻', 'r_pu', 'Ω', '10 kΩ', '> 0', D, 'TXS，每一侧。']])}
<h3>RS-485、CAN 和 RS-232 收发器</h3>
${facts('rs485', 'U', 'RO, nRE, DE, DI, GND, A, B, VCC', '无（MAX485 类）', '近似')}
${params([['差分输出', 'vod', 'V', '2.0', '> 0', D, ''], ['驱动器输出电阻', 'rout', 'Ω', '25', '> 0', D, ''], ['接收器迟滞', 'vth', 'V', '0.2', '> 0', D, ''], ['输入电阻', 'rin', 'Ω', '12 kΩ', '> 0', D, ''], ['延迟', 'tpd', 's', '50 ns', '≥ 0', D, ''], ['失效保护', 'failsafe', '0 / 1', '0', '', D, '空闲总线读作 1。']])}
${facts('can', 'U', '5v：TXD、GND、VCC、RXD、VREF、CANL、CANH、S。3v3：D、GND、VCC、R、VREF、CANL、CANH、RS。', '5v (TJA1050), 3v3 (SN65HVD230)', '近似')}
${params([['显性差分电压', 'v_dom', 'V', '2.0', '> 0', D, ''], ['隐性偏置电阻', 'rin', 'Ω', '25 kΩ', '> 0', D, ''], ['接收器阈值', 'vth', 'V', '0.7', '> 0', D, ''], ['延迟', 'tpd', 's', '100 ns', '≥ 0', D, '']])}
${facts('rs232', 'U', 'C1+, V+, C1-, C2+, C2-, V-, T2OUT, R2IN, R2OUT, T2IN, T1IN, R1OUT, R1IN, T1OUT, GND, VCC', 'max232, max3232', '近似')}
<p>V+ 和 V- 来自内部电荷泵，所以仿真中不需要泵电容。驱动器反相，摆幅约为 V+ - 1 V 和 V- + 1 V。</p>
${params([['电荷泵电压', 'v_pump', 'V', '0（2 VCC - 1）', '> 0', D, ''], ['泵输出电阻', 'rout_pump', 'Ω', '200', '> 0', D, ''], ['接收器输入电阻', 'rin', 'Ω', '5 kΩ', '> 0', D, ''], ['接收器阈值', 'vth', 'V', '1.3（± 0.25）', '> 0', D, '']])}
<h3>数字隔离器</h3>
${facts('isolator', 'U', '2ch：VCC1、INA、INB、GND1、GND2、OUTB、OUTA、VCC2。4ch：13 个引脚，带 EN2。i2c：VCC1、SDA1、SCL1、GND1、GND2、SCL2、SDA2、VCC2。', '2ch, 4ch, i2c', '近似')}
<p>侧 2 在 tpd 之后跟随侧 1，每一侧由各自的电源供电，隔离栅两侧没有连接。I²C 变体以开漏方式双向传递两条线。</p>
${params([['延迟', 'tpd', 's', '10 ns', '≥ 0', D, ''], ['每侧电源电流', 'icc', 'A', '1.5 mA', '≥ 0', D, '']])}
<h3>模拟开关和多路复用器</h3>
${facts('amux', 'U', '1x8（4051）：Y0 … Y7、Z、S0 … S2、EN、VDD、VSS、VEE。1x4、1x16（4067）、2x4（4052）、3x2（4053）、spst_quad（4066）、spst、spdt、dual_spdt。', '1x8, 1x4, 1x16, 2x4, 3x2, spst_quad, spst, spdt, dual_spdt', '近似')}
<p>选择引脚选择连接到公共引脚的通道，具有先断后合、随电源和信号变化的导通电阻、电容和电荷注入。除非设置 en_high，EN 低有效。家族设定逻辑阈值：CD405x 和 4066 使用 cd4000。</p>
${params([['导通电阻', 'ron', 'Ω', '100', '> 0', D, '在 ron_vdd 处。'], ['关断电阻', 'roff', 'Ω', '1 GΩ', '> 0', D, ''], ['ron 的电源', 'ron_vdd', 'V', '5', '> 0', D, 'ron 按 (ron_vdd / 电源)<sup>0.8</sup> 缩放。'], ['Ron 平坦度', 'ron_flat', '', '0.3', '≥ 0', D, '信号相关性。'], ['开关时间', 'tsw', 's', '100 ns', '> 0', D, ''], ['先断后合', 't_bbm', 's', '10 ns', '≥ 0', D, ''],
  ['通道 / 公共端电容', 'cs, cd', 'F', '5 pF、25 pF', '≥ 0', D, ''], ['电荷注入', 'qinj', 'C', '2 pC', 'any', D, ''], ['电源电流', 'icc', 'A', '1 µA', '≥ 0', D, ''], ['EN 高有效', 'en_high', '0 / 1', '0', '', D, ''], ['常闭', 'nc', '0 / 1', '0', '', D, 'spst。'], ['逻辑家族', 'family', '', 'hc', '', D, '']])}
<h3>微控制器</h3>
${facts('mcu', 'U', 'generic：代码中声明的引脚，否则为 pinout 中命名的引脚。atmega328p_tqfp32、attiny85_dip8、stm32f103c8_lqfp48：封装引脚。', 'generic, atmega328p_tqfp32, attiny85_dip8, stm32f103c8_lqfp48', '行为级，运行你的程序')}
<p>微控制器运行其 <b>Code</b> 选项卡上的程序，使用一种为引脚设计的小语言：GPIO、ADC、DAC、PWM、UART、I²C、SPI 和 CAN。你声明的每个引脚或总线都会加到芯片上。${ref('mcu')} 描述了这种语言、每种外设以及警告。没有程序时，芯片只消耗其电源电流（默认 10 mA），其引脚是带钳位二极管的输入，generic 变体只有 VDD 和 GND。包含 <code>fn name(</code> 的程序是旧的控制块脚本，会配合 <b>pinmap</b> 运行，如 ${ref('ctrl')} 所述：</p>
${code(`"pinmap": { "PA0": "ain0", "PA1": "ain1", "PB0": "out0", "PB1": "out1" }`)}
<p>参数见 ${ref('mcu#Parameters')}。对于没有程序的芯片，<b>gpio</b> 设置每个引脚的模式：<code>PB0=out1 PB1=pwm:1000:0.25 PA0=in_pu</code>。</p>
<h3>芯片和显示器</h3>
${facts('chip, display', 'U, DS', 'chip：generic（任意引脚，由 pinout 命名）、eeprom、spi_flash、rtc、i2c_dev、spi_dev、usb_uart。display：hd44780、oled_i2c、oled_spi、tft_spi、epaper。', '如上所列', '每种变体都可用：eeprom、spi_flash、rtc、i2c_dev、spi_dev 和 usb_uart 在其总线上通信，generic 是一个可以打开为子电路的 IC 盒，显示器会解码发给它的内容')}
<p>五种芯片会响应微控制器：<code>eeprom</code>（24C02，I²C 地址 0x50）、<code>spi_flash</code>（W25Q，JEDEC id、读取、页编程、扇区擦除）、<code>rtc</code>（DS1307，I²C 地址 0x68，BCD 时间并累计仿真时间），以及可配置的 <code>i2c_dev</code> 和 <code>spi_dev</code>（见下文）。${ref('mcu#Memory, flash and RTC chips')} 列出了它们的命令。显示器会解码写入它的内容：HD44780 在符号上显示其文本，SSD1306 OLED 接受 I²C 或 SPI，ILI9341 TFT 和电子纸接受 SPI。显示器会增加其背光 LED（vf_bl 3.1 V）。</p>
<h4>USB-UART 桥</h4>
<p><code>usb_uart</code> 变体是 CH340C 类 USB 转 UART 桥（SOP-16：GND、TXD、RXD、V3、UD+、UD−、NC1、NC2、CTS、DSR、RI、DCD、DTR、RTS、R232、VCC）。其 UART 侧是真实的。其 USB 侧就是 <b>Console</b>：芯片在 RXD 上收到的内容会以文本显示在那里，你在 Console 中输入的文本会从 TXD 发出。微控制器上运行的程序就是这样与 PC 通信的（${ref('mcu#UART')}）。</p>
${bullets([
  '<b>TXD</b> 空闲为高，以 <b>baud</b> 波特率将每个字节作为 8N1 帧发送，从 VCC 经 50 Ω 推挽，边沿 20 ns。位时间精确。',
  '<b>RXD</b> 有 50 kΩ 上拉，阈值在 VCC 的 0.3 和 0.4 处。起始边沿作为事件找到，每一位在中间采样。收到的每个字节都成为 Console 文本：换行结束一行，回车被丢弃，部分行在 5 个空闲字节时间后或达到 120 个字符时显示，其他控制字节显示为 <code>\\xNN</code>。',
  '<b>发送：</b><b>send</b> 文本在芯片上电后于 <b>send_at</b> 发出，并且当电路运行时你每次更改它都会再次发出（重建不会再发一次）。转义：<code>\\n</code> <code>\\r</code> <code>\\t</code> <code>\\\\</code> <code>\\xNN</code>。',
  '<b>DTR#</b> 和 <b>RTS#</b> 是输出，为高，直到 <b>dtr</b> 或 <b>rts</b> 为 1，这会把引脚拉低，就像终端打开端口时那样。经过 100 nF 电容，DTR 会复位 Arduino。<b>CTS#</b>、<b>DSR#</b>、<b>RI#</b> 和 <b>DCD#</b> 有 50 kΩ 上拉。当 <b>flow</b> 为 1 时，CTS# 为高期间 TXD 等待。',
  '<b>V3</b> 是 VCC 为 5 V 时的内部 3.3 V 稳压器输出（给它接一个到 GND 的去耦电容）。它只能供出电流：接到 3.3 V VCC 时它不承担任何电流。VCC 低于 2.5 V 时芯片不发送也不接收。',
  'RXD 上为低的停止位是帧错误。发送方的波特率与芯片不同，因此芯片会警告一次 <code>W_UART</code>。等待发送的字节超过 4096 个时也会警告 <code>W_UART</code>，其余字节被丢弃。',
])}
${params([['电源电流', 'idd', 'A', '1 mA', '≥ 0', D, ''], ['波特率', 'baud', 'baud', '115200', '300 to 3 000 000', D, '8N1，两侧相同。'], ['TXD 上要发送的文本', 'send', 'text', '空', '', D, '在 send_at 发出，并且每次变化时再次发出。'], ['发送开始时间', 'send_at', 's', '1 ms', '≥ 0', F, ''], ['Console 行结束符', 'eol', '', 'lf', 'lf, cr, crlf, none', D, '加到 Console 输入中键入的文本。'], ['DTR 置位', 'dtr', '0 / 1', '0', '', L, '实时切换。'], ['RTS 置位', 'rts', '0 / 1', '0', '', L, '实时切换。'], ['硬件流控制', 'flow', '0 / 1', '0', '', F, 'CTS# 为高期间 TXD 等待。']])}
<p>实时值：<b>rx_bytes</b>、<b>tx_bytes</b>（已接收和已发送的字节）以及 <b>tx_queued</b>（等待中的字节）。Console 输入栏及其用法见 ${ref('scope#Console')}。</p>
<h4>I²C 和 SPI 寄存器器件</h4>
<p><code>i2c_dev</code>（VDD、GND、SCL、SDA、INT、ADDR）和 <code>spi_dev</code>（VDD、GND、SCK、MOSI、MISO、CS、INT）可代替任何作为 8 位寄存器块的传感器或外设：温度传感器、加速度计、ADC、端口扩展器。你给出寄存器映射。芯片会响应微控制器（${ref('mcu#Memory, flash and RTC chips')}）或任何你自己驱动的总线。</p>
${bullets([
  '<b>寄存器映射：</b><b>regs</b> 以 register=value 对设置初始值，十六进制或十进制：<code>0x00=0x12 0x01=0x34</code>。未列出的寄存器从 0 开始。<b>ro</b> 列出只读寄存器或范围（<code>0x00 0x10-0x13</code>）：对它们的写入会被确认并忽略。每传送一个字节后，寄存器指针移到下一个寄存器，并在 <b>size</b> 个寄存器后回绕（I²C 为 256，SPI 为 128）。',
  '<b>实时读数：</b>设置 <b>value_reg</b> 后，<b>value</b> × <b>scale</b> 取整后放在从 value_reg 开始的 <b>value_bytes</b>（1 或 2）个只读寄存器中，最高有效字节在前，负数用二进制补码。电路运行时拖动 <b>value</b>，就像给传感器升温一样。TMP102 是 <code>value_reg</code> 0 和 <code>scale</code> 16（每计数 0.0625 °C）。',
  '<b>INT</b> 是开漏：当 value 达到或高于 <b>int_above</b> 时拉低，int_above 为空时保持释放。给它接上拉。',
  '<b>I²C：</b>芯片在 <b>addr</b>（7 位，默认 0x48）响应，或 ADDR 为高时在 addr + 1 响应，不应答其他地址。写操作的首个数据字节设置寄存器指针，后续字节从那里写入。读操作从指针处返回寄存器，所以程序先写指针再读，和大多数传感器一样。SDA 是开漏：SDA 和 SCL 需要上拉（2.2 kΩ 到 10 kΩ）。',
  '<b>SPI：</b>CS 低有效，默认模式 0（<b>cpol</b>、<b>cpha</b> 选择模式 1 到 3）。CS 下降后的第一个字节是命令：bit 7 置位为读，清零为写，位 6 到 0 是第一个寄存器。随后数据写入（写）或读出（读）。MISO 在命令字节期间发送 0x00，CS 为高时呈高阻，因此多个芯片可以共享它。',
  '输入在 VDD 的 0.3 和 0.7 处切换。实时值显示寄存器指针、寄存器 0x00 到 0x0F 的内容以及每个列出的寄存器的内容。',
])}
${params([['I²C 地址', 'addr', '', '72 (0x48)', '0 to 127', D, 'i2c_dev。ADDR 为高时加 1。'], ['初始寄存器值', 'regs', 'text', '空', '', D, 'register=value 对。'], ['只读寄存器', 'ro', 'text', '空', '', D, '数字或范围。'], ['寄存器数量', 'size', '', '256 / 128', '1 to 256', F, '指针在此回绕。'],
  ['实时读数', 'value', '', '0', 'any', L, '运行时原地变化。'], ['每单位计数', 'scale', '', '1', 'any', D, ''], ['读数的寄存器', 'value_reg', '', '无', '0 to 255', D, '空：无读数。'], ['读数宽度', 'value_bytes', 'bytes', '2', '1 or 2', D, ''],
  ['读数达到或高于该值时 INT 拉低', 'int_above', '', '从不', 'any', D, ''], ['时钟空闲为高', 'cpol', '0 / 1', '0', '', D, 'spi_dev。'], ['在第二个边沿采样', 'cpha', '0 / 1', '0', '', D, 'spi_dev。'], ['电源电流', 'idd', 'A', '1 mA', '≥ 0', D, '']])}
${example('通过 I²C 读取温度传感器', ['放置一个微控制器、一个芯片（变体 i2c_dev，value_reg 0、scale 16），以及从 SDA 和 SCL 到 VDD 的 4.7 kΩ 上拉。', '给微控制器这个程序：<code>bus T i2c SDA SCL 400kHz</code>，然后是一个循环：<code>send T 0x48 0</code>、<code>read T 0x48 2 into raw</code>、<code>print "counts" raw</code> 和 <code>wait 100ms</code>。', '运行，然后把芯片的 <b>实时读数</b> 从 25 拖到 30。'], 'Console 显示计数 400（25 × 16），拖动读数后显示 480。')}
<h4>通用 IC</h4>
<p><code>generic</code> 变体是一个任意引脚的 IC 盒，引脚由 <b>pinout</b> 命名（name:side，与 Subcircuit / IC 相同）。元件库现在在其位置提供一个 <b>Generic IC</b> 图块（即 Subcircuit / IC），用旧盒子保存的电路会原样保留它。它从每个电源引脚（名为 VCC、VDD、V3、VBAT、AVDD、DVDD、VIN 或 V+ 的引脚）向接地引脚消耗 <b>idd</b>，其他每个引脚都是带钳位二极管和 1 GΩ 漏电的高阻输入，因此它周围的电路板可以仿真。<b>pullups</b> 列出获得 50 kΩ 到电源的引脚。要赋予它行为，双击它，或右键单击并选择 <b>编辑子电路</b>：它会就地变成一个图页，每个引脚上有一个图页引脚（接线保持连接），内部每个引脚有一个端口，并在自己的 ↳ 选项卡中打开。在那里绘制内部（${ref('sheets#Editing a subcircuit')}）。</p>
`;

// ------------------------------------------------------------------ batteries, board parts, analog blocks, modules
export const board = () => `
<h3>电池和超级电容</h3>
${facts('battery', 'BT', '+、-', 'liion, lifepo4, nimh, alkaline, coin, leadacid, lipo_pack', '近似')}
<p>电池具有其化学体系的开路电压随荷电状态变化的曲线、一个串联电阻和一个极化 R1-C1，以及随放出电荷而下降的荷电状态。拖动 <b>soc</b> 可立即充电或放电。端电压低于截止电压时它会警告。</p>
${tbl(['化学体系', '单体电压（从空到满）'], [['锂离子、LiPo 电池组', '3.0 V、20 % 时 3.6 V、60 % 时 3.84 V、4.2 V'], ['LiFePO4', '2.5 V、3.2 V、3.31 V、3.6 V'], ['NiMH', '1.0 V、1.2 V、1.26 V、1.4 V'], ['碱性', '0.9 V、1.2 V、1.4 V、1.6 V'], ['纽扣（锂）', '2.0 V、2.8 V、2.95 V、3.2 V'], ['铅酸', '1.75 V、1.95 V、2.06 V、2.15 V']])}
${params([['串联单体数', 'cells', '', '1（lipo_pack 3）', '', D, ''], ['容量', 'capacity_ah', 'Ah', '2', '', D, ''], ['荷电状态', 'soc', '0 to 1', '0.8', '', L, ''], ['串联电阻', 'r', 'Ω', '0.05（coin 15）', '', D, ''], ['极化', 'r1, c1', 'Ω, F', '0.02, 2000', '', D, '负载阶跃后的恢复。'], ['固定电压', 'v', 'V', '无', '', F, '若设置，则为固定 EMF，没有荷电状态。']])}
${example('观察电池压降', ['放置一个电池（liion）和一个 4 Ω 负载。给电池电压加探头。', '把时基设为每秒 1 s 并运行。'], '电压立即下降 I · r，然后在约一分钟内随极化充电进一步下降，移除负载后缓慢恢复。')}
<p>超级电容（电容变体 supercap）是一个主 ESR-C 支路加上较慢的 R2-C2 支路和可选的漏电：<code>c</code> 1 F、<code>esr</code> 0.1 Ω、<code>r2</code> 10 x esr、<code>c2</code> 0.1 x c、<code>rleak</code> 无。</p>
<h3>电路板元件</h3>
${tbl(['元件', '类型', '引脚', '模型和参数（默认）'], [
  ['连接器', '<code>conn</code> (J)', '1xN、2xN、usb_c、usb_micro、usb_a、barrel、trs、trs_sw、rj45、sma、microsd、bat_holder、banana', '无电气元件。它只把引脚连接到各自的网络。'],
  ['测试点、安装孔、基准点', '<code>tp</code>、<code>mhole</code>、<code>fiducial</code>', '一个引脚', '无元件。'],
  ['网络连接', '<code>net_tie</code> (NT)', 'a, b（变体 3：a, b, c）', '把它的网络连成一个。'],
  ['跳线', '<code>jumper</code> (JP)', 'a, b（3way：a, b, c）', 'state（0 断开，1 闭合，单击切换）、r（闭合时 1 mΩ）。'],
  ['电阻网络', '<code>rnet</code> (RN)', 'iso2, iso4, iso8: a1, b1, … bus4, bus8: com, r1 …', 'r（10 kΩ）。'],
  ['应变片', '<code>strain</code> (R)', 'a, b', 'R = r0 (1 + gf · strain · 10<sup>-6</sup>)：r0（350 Ω）、gf（2）、strain（0 µε，实时）。'],
  ['铁氧体磁珠', '<code>ferrite</code> (FB)', 'a, b', 'dcr 与由 z100（100 MHz 时 600 Ω）设定的 L、R 和 C 串联，dcr（0.15 Ω）、f_srf（1 GHz）。直流电流超过 irated（0.5 A）时其阻抗下降。'],
  ['穿心电容', '<code>cap3</code> (C)', 'in, out, gnd', 'c（100 nF）到 gnd、l_thru（2 nH）、rdc（10 mΩ）。'],
  ['共模扼流圈', '<code>cmc</code> (L)', 'a1, b1, a2, b2', '两个耦合绕组：l（1 mH）、k（0.995）、dcr（50 mΩ）。'],
], 'blocks')}
<h3>模拟积木</h3>
${tbl(['元件', '类型', '引脚', '功能', '参数（默认）'], [
  ['达林顿阵列', '<code>darr</code> (U)', 'uln2003：in1 … in7、gnd、com、out7 … out1。uln2803：8 通道', '带基极电阻和到 com 的钳位二极管的真实达林顿对。', 'rin（2.7 kΩ）、imax（0.5 A，警告）'],
  ['556 双定时器', '<code>timer556</code> (U)', '14 个引脚', '两个 555 定时器共享电源。', '无'],
  ['双联电位器', '<code>pot_dual</code> (RV)', 'a1, b1, w1, a2, b2, w2', '一个滑片位置同时移动两组。', 'r（10 kΩ）、pos（0.5，实时）、r_end、variant lin 或 log'],
  ['多绕组变压器', '<code>xfmr_multi</code> (T)', 'ct：p1、p2、s1、sct、s2。ct_pri、dual、flyback、current', '耦合绕组，每一对都由 k 耦合。', 'lp（1 mH）、ratio（1）、ratio2、ratio_aux（0.2）、n（100，电流互感器）、k（0.999，flyback 0.98）、rp、rs'],
  ['桥式传感器', '<code>bridge_sensor</code> (U)', 'exc+, exc-, out+, out-', '由被测量失衡的四个电阻：V(out) = (sens · x + zero) mV/V x V(exc)。', 'r_bridge（350 Ω）、sens（2 mV/V）、x（满量程 0 到 1，实时）、zero（0）'],
  ['模拟传感器', '<code>asensor</code> (U)', 'VCC, GND, OUT', 'OUT = offset + sens · x，可选比例式。', 'x（25，实时）、sens（10 mV 每单位）、offset（0）、ratiometric（0）、vcc_ref（5 V）、rout（100 Ω）、icc（60 µA）、tau'],
  ['仪表放大器', '<code>inamp</code> (U)', 'rg：in+、in-、rg1、rg2、ref、out、v+、v-。fixed、diff：6 个引脚', '增益 1 + 2 rf / Rg，使用真实的外部 Rg，或固定增益。失调和共模误差（vcm / CMRR）折算到输入；大阶跃以 slew 转换。', 'rf（24.7 kΩ）、gain（1）、gbw（1 MHz）、slew（1.2 V/µs）、vos（50 µV）、cmrr_db（100）、rail（1.2 V）、iq（1.3 mA）'],
  ['电流检测放大器', '<code>csa</code> (U)', 'uni：IN+、IN-、OUT、VS、GND。bidir：另加 REF。hs：另加 REF1、REF2', 'OUT = gain · (V(IN+) - V(IN-) - vos) + reference，受带宽和输出摆幅限制。', 'gain（50 V/V）、bw（350 kHz）、vos（100 µV）、rail（30 mV）、ib（75 µA）'],
  ['霍尔电流传感器', '<code>isense_hall</code> (U)', 'ip+, ip-, vcc, gnd, out, filt', 'ACS712 类：OUT = VCC/2 + sens · I，比例式。', 'sens（185 mV/A）、r_ip（1.2 mΩ）、bw（80 kHz）'],
  ['模拟乘法器', '<code>mult</code> (U)', 'x1, x2, y1, y2, z, w, v+, v-', 'AD633 类：W = (x1 - x2)(y1 - y2) / scale + z。', 'scale（10 V）、bw（1 MHz）'],
  ['音频放大器', '<code>audioamp</code> (U)', 'btl, se, lm386', '桥接、单端，或带增益引脚的 LM386（开路 20，接电容 200）。btl / se：SD 为低时关断放大器（输出高阻）；SD 开路为开启（300 kΩ 上拉）。', 'gain（20）、iq（4 mA）、rail（0.3 V）'],
  ['数字电位器', '<code>digipot</code> (U)', 'updown（X9C103）、spi（MCP4131）、i2c', '滑片由代码设置。上下计数在 nINC 上计数。SPI 接受 16 位帧。I²C（MCP4017，W 到 B 的变阻器）在地址 0x2F 应答：写设置滑片，读返回滑片，并在 SDA 上 ACK。', 'r（10 kΩ）、steps（100，spi 129，i2c 128）、code（50，实时）、r_w（75 Ω）、addr（47，i2c）'],
  ['OTA', '<code>ota</code> (U)', 'in+, in-, iabc, out, v+, v-', 'LM13700 类：Iout = Iabc · tanh(Vin / 2 Vt)；输出保持在轨内 0.8 V。', 'rout（10 MΩ，Iabc = 500 µA 时，按 1 / Iabc 缩放，因此 Iabc = 0 时输出几乎不漏电）'],
], 'blocks')}
<h3>传感器模块和 RF 元件</h3>
${tbl(['元件', '类型', '引脚', '功能', '参数（默认）'], [
  ['PIR 运动模块', '<code>pir</code> (U)', 'VCC, OUT, GND', '运动开启期间及之后 t_hold 内 OUT 为高（3.3 V）。', 'motion（0，单击）、t_hold（2 s）'],
  ['超声波测距仪', '<code>ultrasonic</code> (U)', 'VCC, TRIG, ECHO, GND', 'HC-SR04：10 µs TRIG 脉冲后，ECHO 在 2 · dist / 343 m/s 期间为高。', 'dist（0.5 m，实时）'],
  ['触摸传感器 IC', '<code>touch</code> (U)', 'Q, VSS, I, AHLB, VDD, TOG', 'TTP223：Q 跟随触摸，或 TOG 为高时翻转。AHLB 反相。', 'touch（0，单击）、t_resp（60 ms）'],
  ['麦克风', '<code>mic</code> (MK)', 'electret：out、gnd。mems_analog：VDD、GND、OUT。mems_pdm：VDD、GND、CLK、DATA、LR', '以 spl dB SPL 播放测试音。PDM 麦克风输出真实的 sigma-delta 位流。', 'sens（-42 dBV/Pa）、spl（94 dB）、tone_f（1 kHz）、i_d（0.5 mA）、vbias（0.9 V）、sens_dbfs（-26）'],
  ['红外接收器', '<code>irrx</code> (U)', 'OUT, GND, VS', '设置 code 后，从 10 ms 开始输出 NEC 帧，低有效。', 'code'],
  ['天线', '<code>antenna</code> (AE)', 'mono：feed。dipole：feed+、feed-。chip、pcb：feed、gnd', '带 f0 处电抗的辐射电阻。', 'r_rad（50 Ω）、x（0）、f0（2.45 GHz）'],
  ['RF 衰减器', '<code>attenuator</code> (AT)', 'IN, OUT, GND', '匹配的 pi 网络。', 'atten_db（10 dB）、z0（50 Ω）'],
  ['巴伦', '<code>balun</code> (T)', 'UNBAL, GND, BAL+, BAL-', '耦合电感，1:1、1:2 或 1:4。', 'lp（100 nH）、k（0.98）'],
  ['SAW 滤波器', '<code>saw</code> (FL)', 'IN, OUT, GND', 'f0 处的串联谐振，具有带宽和插入损耗。', 'f0（433.92 MHz）、bw（1 MHz）、il_db（2.5 dB）、z0（50 Ω）'],
  ['RF 放大器', '<code>rfamp</code> (U)', 'IN, OUT, VCC, GND', '在 p1db 处压缩、在 f3db 处有极点的增益，输入输出 50 Ω。', 'gain_db（15）、f3db（3 GHz）、p1db（15 dBm）、icc（30 mA）'],
  ['帕尔贴（TEC）', '<code>peltier</code> (TEC)', '+, -', '电阻加上由它泵送温差产生的塞贝克电压。', 'r（2 Ω）、seebeck（50 mV/K）、rth（1 K/W）'],
  ['气体传感器', '<code>gas</code> (U)', 'h1, h2, a, b', 'MQ-x：感测电阻随 ppm 下降，并且需要加热器预热。', 'r_h（33 Ω）、ppm（100，实时）、r0、ppm0、k（该变体的数据手册曲线，见下）、tau_heat（30 s）'],
], 'blocks')}
<p>气体传感器（<code>gas</code>）有三种变体，每种以其数据手册曲线开始：感测电阻为 Rs = r0 · (ppm / ppm0)<sup>-k</sup>。<b>r0</b>、<b>ppm0</b> 和 <b>k</b> 字段在你输入自己的值之前显示该变体值的 <i>auto</i>，你键入的值优先。</p>
${tbl(['变体', '气体', 'r0', 'ppm0', 'k'], [['<code>mq2</code>', 'LPG', '10 kΩ', '574 ppm', '0.45'], ['<code>mq135</code>', 'CO<sub>2</sub>', '76.6 kΩ', '117 ppm', '0.361'], ['<code>mq7</code>', 'CO', '10 kΩ', '99 ppm', '0.659']], 'fields')}
<p>MQ-135 在 400 ppm CO<sub>2</sub> 中读数约为 49 kΩ。传感器仍需加热器预热（<b>tau_heat</b> 30 s），电阻才会跟随气体。</p>
`;

// ------------------------------------------------------------------ controller and driver ICs (in the power chapter)
export const controllers = () => `
<h3>控制器和驱动 IC</h3>
<p>这些元件真正地逐边沿开关。逻辑输入和比较器精确到瞬间找到。输出以短边沿在源电阻和灌电流电阻之后变化。输出电流来自元件自身的电源引脚，因此自举电容会像在电路板上一样向栅极放电。</p>
<p><b>占空比和周期读数</b>（自 1.0.0 起）。gatedrv、pwmctl、ledctl、hbridge 和 uc384x 在每个输出开关时测量其占空比和周期：原理图在输出引脚上打印占空比，检查器的实时值读取 <b>Duty cycle GATE 43.5 %</b> 和 <b>Period GATE 10 µs</b>。它们也是信号（<code>@U1[GATE_duty]</code>、<code>@U1[GATE_period]</code>）。读数为 <code>OUT</code>（gatedrv 低边和隔离型，uc384x）、<code>HO</code>（high_boot）、<code>HO</code> 和 <code>LO</code>（half_bridge，以及带 sync 的 pwmctl 或 ledctl）、<code>GATE</code>（pwmctl、ledctl）以及 <code>OUT1</code>、<code>OUT2</code>（hbridge）。它们只读取：引擎求解的任何内容都不依赖它们。</p>
${facts('gatedrv', 'U', 'low：IN、VDD、GND、OUT。high_boot：IN、VDD、GND、HO、HS、VB。half_bridge：HIN、LIN、VDD、GND、HO、HS、LO、VB。isolated：IN、VDD1、GND1、OUT、GND2、VDD2，两侧仅通过 r_iso 和 c_iso 连接（旧的 4 引脚隔离驱动器保留一个地）。', 'low, high_boot, half_bridge, isolated', '近似，验证 ±6.3 %')}
${params([['VDD UVLO', 'vdd_uvlo, vdd_hys', 'V', '4.5, 0.3', '', D, '低于此值时输出保持低。'], ['VB-HS UVLO', 'vb_uvlo', 'V', '4.2', '> 0', D, ''], ['峰值拉 / 灌电流', 'src_a, snk_a', 'A', '2, 3', '> 0', D, '输出电阻 = 10 V / 电流。'], ['传播延迟', 'tpd', 's', '20 ns（放置时 50 ns）', '≥ 0', D, ''], ['死区时间', 'deadtime', 's', '0', '≥ 0', D, '半桥。'], ['输入阈值、迟滞', 'vth, vhys', 'V', '1.65, 0.8', '', D, ''], ['互锁', 'interlock', '0 / 1', '0', '', D, '两个输入都为高时两个输出都为低。'], ['自举二极管', 'boot_diode', '0 / 1', '1', '', D, '']])}
${facts('hbridge', 'U', 'VM、GND、IN1、IN2、OUT1、OUT2', 'in1_in2 (DRV8871), pwm_dir', '近似')}
<p>四个带体二极管的开关。in1_in2：00 滑行，10 正向，01 反向，11 制动。高边电流超过 ilim 时续流 25 µs。</p>
${params([['开关导通电阻', 'rds_on', 'Ω', '0.5（放置时 0.1）', '> 0', D, ''], ['死区时间', 'deadtime', 's', '200 ns', '≥ 0', D, ''], ['电流限制', 'ilim', 'A', '3.6', '> 0', D, ''], ['输入阈值', 'vth', 'V', '1.5', '> 0', D, ''], ['VM UVLO', 'vm_uvlo', 'V', '4.0', '> 0', D, '']])}
${facts('supervisor', 'U', 'VIN、GND、OUT', 'reset, uvlo, window', '近似')}
${params([['阈值', 'vth', 'V', '2.93', '> 0', D, '下降时。'], ['迟滞', 'hys', 'V', 'vth 的 1 %', '≥ 0', D, ''], ['复位延迟', 'delay', 's', '200 µs（reset）', '≥ 0', D, ''], ['窗口上限', 'vth_hi', 'V', '1.1 x vth', '> 0', D, ''], ['输出', 'rout, open_drain, active_high', '', '100 Ω, 0, 0', '', D, '']])}
${facts('pwmctl', 'U', 'VIN、GND、FB、COMP、CS、GATE、SS、EN、RT，同步形式另有 SW、BOOT、HO、LO', 'vmode, cmode (UC3843), hyst, cot, pfc_tm (L6562), llc, qr', '近似，验证 ±0.04 到 ±7.9 %')}
<p>开关控制器。FB 上的误差放大器驱动 COMP，基准软启动。内置 UVLO 和使能。vmode 将 COMP 与斜坡比较。cmode 在 CS 达到 COMP 电平时关断（带斜率补偿和前导沿消隐）。hyst 和 cot 是迟滞和恒定导通时间。pfc_tm 是临界模式 PFC，qr 是准谐振谷底开关。llc 是 50 % 半桥，其频率随 COMP 上升而下降。</p>
${params([['基准', 'vref', 'V', '0.8（pfc_tm 2.5）', '> 0', D, ''], ['开关频率', 'fsw', 'Hz', '200 kHz', '> 0', D, ''], ['误差放大器', 'ea_gm, ea_gain', 'S, -', '1 mS, 10<sup>4</sup>', '> 0', D, ''], ['占空比限制', 'dmin, dmax', '', '0, 0.9', '0 to 1, dmin < dmax', D, ''], ['斜率补偿', 'slope', 'V/s', '0', '≥ 0', D, 'cmode。'], ['CS 增益、限制', 'cs_gain, cs_limit', '-, V', '3, 1.0', '> 0', D, ''],
  ['软启动', 'ss_time', 's', '1 ms', '≥ 0', D, ''], ['UVLO', 'uvlo_on, uvlo_off', 'V', '4.5, uvlo_on - 0.5', 'uvlo_off < uvlo_on', D, '把 uvlo_on 降到 4 V 以下时两个都要设置。'], ['死区时间', 'deadtime', 's', '50 ns', '≥ 0', D, ''], ['栅极驱动', 'gate_drive', 'A', '1.0', '> 0', D, ''], ['导通时间', 'ton', 's', '1 µs（pfc_tm 10 µs）', '> 0', D, ''], ['消隐', 'blanking', 's', '100 ns', '≥ 0', D, ''],
  ['斜坡幅度', 'vramp', 'V', '2.0', '> 0', D, 'vmode。'], ['迟滞窗口', 'vhys', 'V', '10 mV', '≥ 0', D, 'hyst。'], ['频率范围', 'fmin, fmax', 'Hz', '0.5 x fsw, 2 x fsw', 'fmin < fmax', D, 'llc、qr、pfc。'], ['ZCD 阈值', 'zcd_th', 'V', '50 mV', '> 0', D, ''], ['栅极钳位', 'vclamp', 'V', '15', '> 0', D, ''], ['最小关断时间', 'toff_min', 's', '200 ns', '≥ 0', D, ''], ['重启', 't_restart', 's', '50 µs', '> 0', D, '']])}
${facts('ledctl', 'U', 'VIN、GND、CS、GATE、DIM', 'buck_cc, boost_cc', '近似')}
<p>固定频率峰值电流 LED 驱动器：每个周期 GATE 开启，CS 达到 vcs 时关断。DIM 使能它。</p>
${params([['CS 阈值', 'vcs', 'V', '0.2', '> 0', D, ''], ['开关频率', 'fsw', 'Hz', '100 kHz（放置时 200 kHz）', '> 0', D, ''], ['消隐、栅极驱动、钳位、dmax、UVLO', 'blanking, gate_drive, vclamp, dmax, uvlo_on', '', '100 ns, 1 A, 15 V, 0.95, 4.5 V', '', D, '']])}
${facts('uc384x', 'U', 'COMP、FB、CS、RTCT、GND、OUT、VCC、VREF（UC3842 / UC3843 DIP 顺序）', '无', '近似，在 Simulate 中与厂商模型对照检查')}
<p>实时视图中厂商 UC384x 电流模式控制器的替身（0.8.0 新增）。它不从元件库放置：厂商 UC3843 元件将它作为其实时等效模型携带，而 Simulate 继续运行厂商模型。VCC 上的 UVLO 带钳位，VREF 在其输出电阻之后带电流限制和线性调整率，跨导误差放大器驱动 COMP，RT/CT 振荡器，电流比较器，以及比较器释放后由振荡器脉冲置位的锁存器（复位优先）。COMP 被拉到两个二极管压降以下时输出保持低，即数据手册的关断状态。四个 UC3843 示例将其数值设为厂商模型的数值。</p>
${params([['UVLO', 'uvlo_on, uvlo_off', 'V', '8.4, 7.6', 'uvlo_off < uvlo_on', D, ''], ['电源电流', 'iq_off, iq_on', 'A', '0.5 mA, 11 mA', '≥ 0', D, 'TI 数据手册的启动电流和工作电流。'], ['基准', 'vref', 'V', '5', '> 0', D, '在 ref_rout 之后，受 ref_ilim 限制。ref_lnr 给出围绕 ref_vnom（12 V）的线性调整率，默认 0。'], ['振荡器阈值', 'osc_hi, osc_lo', 'V', '2.8, 1.1', 'osc_lo < osc_hi', D, 'RT/CT，由 idis（8.3 mA）放电。'], ['电流检测', 'cs_off, cs_gain, cs_max', 'V, -, V', '1.4, 3, 1', '> 0', D, '跳变电平为 min(max((V(COMP) - cs_off) / cs_gain, 0), cs_max)。']])}
${facts('chgctl', 'U', 'VIN、BAT、GND、CS、GATE', 'cccv (Li-ion), float (lead-acid)', '近似')}
<p>线性充电器，驱动外部 PMOS 或 PNP：预充电、由 CS 和 BAT 之间的检测电阻设定的恒流、恒压、终止。</p>
${params([['充电电流', 'ichg', 'A', '1', '> 0', D, ''], ['浮充电压', 'vfloat', 'V', '4.2（float 13.6）', '> 0', D, ''], ['终止电流', 'iterm', 'A', '0.1 x ichg', '≥ 0', D, ''], ['预充电电流、阈值', 'precharge, vpre', 'A, V', '0.1 x ichg, 3.0', '', D, ''], ['检测电阻', 'rsense', 'Ω', '0.1', '> 0', D, '']])}
`;
