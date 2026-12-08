// 第三部分，解决问题：按症状排查故障，以及诊断（它们出现的位置、常见代码，A 到 Z）。
import { fig, tbl, k, m, note, caution, steps, bullets, example, ref, idx } from '../lib.mjs';

// ------------------------------------------------------------------ 诊断代码，按分组
export const DIAG = [
  ['电路结构', [
    ['E_NO_GROUND', '电路没有地。', '在 0 V 网络上放置一个地符号。'],
    ['E_FLOATING_NET', '网络 N（引脚…）没有到地的直流路径。', '从该网络到地加一个电阻，或连接隔开它的电容或栅极。'],
    ['W_FLOATING_NET', '同上，但用于名称类似 GND 或 SHIELD、或仅由连接器支撑的网络：它由 gmin 保持在 0 V。', '通常无害。如果重要就把它接上。'],
    ['W_ISO_TIED', '隔离地 ISO1 与主地相连，因此不再隔离。或者：隔离地 ISO1 和 ISO2 被连成一个网络。画布标记显示 <i>ISO1 tied to GND</i>。', '点击 <b>Show the tie</b> 选中相连的导线和标签并删除它们。或者点击 <b>Make it the main ground</b>（两个相连域时为 <b>Name them all ISO1</b>）。'],
    ['E_UNCONNECTED_PIN', 'R1 的引脚 2 没有连接到任何东西。这是一条警告，在最后一次编辑 1.5 s 后以一个小空心点显示。<code>validate</code> 还会报告看起来像笔误的网络标签（VCC 旁边的 VCX、仅大小写不同的同名标签），以及所有引脚都未接到任何东西的元件。', '给该引脚连线或删除该元件。诊断行提供 <b>Wire it</b> 和 <b>Delete</b>。改正拼错的标签。'],
    ['E_VSRC_SHORT', 'V1 被短路：两个引脚在同一个网络上。', '删除跨接它的导线。'],
    ['W_NETS_JOINED', '你画的一条导线把网络 VIN 和 VOUT 并成了同一个网络。这是画完导线后显示的警告。', '如果是笔误就撤销该导线。你画的导线就落在你画的位置，所以这条警告是两个命名网络已合并的唯一迹象。'],
    ['W_PART_SHORTED', 'R1 的两个引脚都在网络 N 上：有导线跨过它，所以它不起作用。对于两个引脚位于同一个非地网络上的电阻、电容、二极管或 LED 会给出警告（元件掉在导线上，或在它上面画了导线）。该位置的电压源则是 E_VSRC_SHORT。', '删除跨过元件的导线，或移动它的一个引脚。'],
    ['W_LEAKAGE_NODE', '网络 N（M1 引脚 d、C1 引脚 1）在工作点对其它每个节点的电导都低于 100 pS，因此它的电压仅由漏电决定。这是一条在工作点之后（以及瞬态之前那次）给出的警告，用于一个网络或一组网络，其对其它一切的小信号直流电导低于 10 GOhm：关断 MOSFET 后面的保持电容、两个背靠背齐纳二极管的中点、关断的 H 桥输出。只有 gmin（1e-12 S）和结漏电决定它，因此它的值不是结果，另一个仿真器可能给出另一个值。', '如果这个值重要，加上真实的漏电（例如在网络与地之间、或网络与电源之间加 1 GOhm）。'],
    ['E_VSRC_LOOP', 'V1 和 L1 构成电压源与电感的回路，绕回路的电流不确定。', '加一个串联电阻，或给电感一个小 dcr。'],
    ['E_ISRC_OPEN', 'I1 的电流没有直流路径。', '从该网络到地或跨接在源两端加一个电阻。'],
    ['E_MODEL (pins)', 'U1（opamp）有 4 个引脚，这种类型需要 3、5、7 或 8 个。', '从元件库重新放置该元件。'],
    ['E_MODEL (type)', 'X1 的类型是 t，引擎不支持。', '换成受支持的元件。'],
    ['E_PARAM (id)', '有两个元件的 id 都是 R1。', '给其中一个改名。'],
  ]],
  ['参数与模型', [
    ['E_PARAM', 'R1 的参数 r = 0 超出范围，允许 > 0。或者：不是数字。还有错误的 PWL 点、未知的功率模块类型、错误的滤波器系数、LUT 表、状态机、导线尺寸、未知变体、min-max 顺序、未知逻辑系列。', '把值设为消息给出的范围内。'],
    ['W_PARAM', 'V2：上升 1 µs + 宽度 9 µs + 下降 1 µs = 11 µs，长于周期 10 µs；每个脉冲都会被截断 … 或者：PWL 源的 Repeat from 时间不在其最后一个点之前，因此这些点只播放一次。或者：运算放大器的 <b>gain</b>、<b>gbw</b> 和 <b>slew</b> 彼此不匹配：按它的压摆率规格限制时，输入级会饱和得如此之早，以致输出永远无法超过 5 V（增益 100、gbw 100 MHz、默认压摆率）。引擎让输出达到电源轨，所以该元件压摆得比其规格更快。或者：二极管的耗尽电容在它的 <b>temp</b> 下使 <b>vj</b> 低于零（147 °C 时类似肖特基的 0.35 V）；引擎把电势保持在 10 mV 并给出警告，而 ngspice 会返回 NaN 并停止。每个值单独看都有效，但合在一起并不等于所写的那样。', '按消息中的修复方法做：对于脉冲，<i>"Make V2 width at most 8 µs (period − rise − fall), or the period at least 11 µs"</i>。对于 PWL 源，把 <b>Repeat from</b> 设为最后一个点之前的时间，或取消勾选 <b>Repeat the points</b>。对于二极管，提高 <b>vj</b> 或降低 <b>temp</b>。对于运算放大器，提高 <b>slew</b>（增益 × 压摆 ÷ (2π × gbw) 是最大输出摆幅）或提高增益。'],
    ['W_NO_MODEL', 'X3 没有模型：请指定一个。没有模型的子电路 / IC 或厂商元件。每种芯片变体都有模型（通用芯片是一个只加载电源的 IC 盒，不会给出此警告）。', '双击该元件并选择一个模型，或者对空白的子电路 / IC 或通用芯片选择 <b>Edit subcircuit</b> 并绘制内部。'],
    ['E_MODEL (Simulate only)', 'X3（厂商模型 …）仅支持精确仿真：它在 Simulate 中运行，实时仿真则让它的引脚悬空。这是一条警告。', '按 Simulate，或给它一个行为等效模型。'],
    ['W_SYMBOL_ONLY', '引擎没有模型的元件保持未连接，其余部分继续运行。', '换成可仿真的元件，或只把它留作绘图。'],
    ['E_PARSE', '电路文件在第 L 行第 C 列不是有效的 .bsc JSON。还有：<i>Unsupported .bsc version: "bsc" is 1.5, expected 1</i>，或某个元件没有 id 或 id 重复。', '修正那里的 JSON。设为 <code>"bsc": 1</code>（1.0 会按 1 读取）。'],
    ['W_MODEL_RETIRED', 'U1：已退役：OPA2189（opamp，TI）已从模型目录中退役：原因。实时视图保留电路中保存的值；Simulate 无法加载该模型。元件上的警告，在画布上显示为 <i>Retired model</i>。', '打开该元件并在 Assign model 中选择另一个模型。原因说明了它为何不能运行（' + ref('catalogue#Retired models') + '）。源码检出会列出每个退役条目以及尝试过什么，见 <code>library/broken/index.csv</code>；安装版不包含该文件。'],
    ['W_EQUIV_STALE', 'U1 有一个实时视图等效模型，但目录后来重新拟合了它（或目录不再列出它）。实时视图仍运行已保存的那个。这是一条警告，每个电路一次。', 'Simulate 不受影响，它运行厂商模型。要采用当前的等效模型，打开该元件的 Assign model 对话框并再次指定同一个模型。要保留已保存的那个，忽略此警告。'],
    ['E_MODEL (sheets)', '某个图页引用了未加载、无法读取或嵌套超过 16 层的文件。', '把文件放在父文件旁边，或去掉递归。'],
  ]],
  ['运行', [
    ['E_NEWTON', '牛顿迭代在 t = T 处未收敛，最大更新在 D2 …', '检查该元件的值和连接，加串联电阻，或降低最大时间步长。'],
    ['E_TIMESTEP', '时间步长在 t = T 处降到最小值以下，牛顿法在 … 失败。或者：每步时间只前进 …。', '加栅极电阻、减慢源边沿、提高最大步长或缩短运行时间。'],
    ['E_SINGULAR', '电路方程在网络 N 处奇异：它的电压无法确定。当网络已连接但电阻跨度约 30 个数量级时，消息会补充电阻跨度有多大：网络并未悬空，而是矩阵条件数很差。', '用电阻或源把该网络接地，或让极端的电阻值彼此接近。'],
    ['W_GMIN_SHUNT', '工作点需要从每个网络到地加一个小电导，类似 ngspice 的 rshunt。JavaScript 后备引擎也保留这个解，和主引擎一样。', '给悬空的网络一条真实的直流路径。'],
    ['W_DC_CYCLE', '元件在直流工作点不断开关：该电路是一个振荡器。', '改用瞬态分析。'],
    ['E_NUMERIC', '某个网络的电压或某个引脚的电流不是有限数。', '查找接近 10<sup>308</sup> 或 10<sup>-308</sup> 的参数。'],
    ['E_PARAM (analyses)', '瞬态停止时间、AC 源和范围、DC 扫描源和步长的问题、点数过多，以及仿真被取消。', '消息会指出具体设置。'],
  ]],
  ['控制块与微控制器', [
    ['E_SCRIPT', 'U3 第 4 行第 18 列：Rhai 消息。或者：代码没有 step 函数。或者：step() 超过 100 000 次操作。对于 MCU 程序：<i>U1 line 3 col 3: FAN is a pwm pin; write FAN = 0.5 for 50 % duty</i>、<i>wait 10 needs a unit</i>、<i>y has no value</i>。', '按行和列修正代码。消息会说明该怎么写。'],
    ['W_MCU_PIN', 'U1 引脚 BTN 悬空：它处在 1.1 V，位于逻辑电平之间，因此读到随机值。或者：引脚 LED 灌出 40 mA（一个引脚的额定值约为 25 mA）。或者：引脚 X 驱动为高但停在 0.2 V，被短路或与另一个输出相争。', '给输入加上拉（<code>pin BTN in pullup</code>）。加串联电阻，或通过晶体管驱动负载。绝不要把两个输出连在一起。'],
    ['W_MCU_BUS', 'U1 总线 OLED：SDA 没有上拉电阻，因此传输失败。或者：没有目标应答（NACK）。或者：UART 帧错误。或者：MCU 复位期间片选 CS 悬空。或者：没有人确认 CAN 帧。', '在 SDA 和 SCL 上加 2.2 至 10 kΩ 上拉，检查地址和连线，两个 UART 使用相同的波特率，在 CS 上加 10 kΩ 上拉，加第二个 CAN 节点和 120 Ω 终端电阻。'],
    ['W_UART', 'UB：RXD 上帧错误（停止位为低）：发送方的波特率与 9600 波特不同，或 RXD 不是 UART 信号。或者：有超过 4096 字节等待发送；其余被丢弃。', '把 USB-UART 桥的 <b>baud</b> 设为发送方的速率，并确认 RXD 接到 TX 引脚。一次少发一些文本，或提高波特率。'],
    ['E_SCRIPT (warning)', '一个不存在的输出或输入通道，或未知的 adc_config 触发。', '使用该块具有的通道。'],
  ]],
  ['器件警告', [
    ['W_RATING', 'K1 触点电流 12 A 超过 imax = 10 A。还有线圈电压、电机堵转、电池截止、功率、能量和电压额定值。', '减小应力或选择额定值更高的元件。'],
    ['W_SUPPLY', 'U1 电源为 1.2 V，低于其最低 2 V。', '在其范围内给该元件供电。'],
    ['W_FUSE_BLOWN', 'F1 在 t = T 时熔断（I = …，I²t = …）。', '点击保险丝更换它，或提高 irated。'],
    ['W_EVENT', 'F1 在 1.20 A 时熔断（I²t 1.80 A²s），或者：断路器 F1 在 … 时跳闸。由 JavaScript 实时引擎中的器件报告，使用该器件自己的措辞，在发生时报告一次。', '更换元件（熔断的保险丝在你更换前保持断开），或减小电流。'],
    ['W_LATCH_BOTH', '锁存继电器的两个线圈都通电，它不动作。', '一次只驱动一个线圈。'],
    ['W_LATCH_MARGIN', '锁存继电器被短于其最小值的脉冲切换。', '加长脉冲。'],
    ['W_TIMING', 'U1：显示器控制器忙时来了一个写操作，因此被忽略。这是一条警告，用于驱动速度超过其数据手册时序允许的元件（忙标志置位时写 HD44780，指令时间 37 µs，清屏和回 home 为 1.52 ms）。', '等待忙标志清除，或在程序中加长两次写之间的延时。'],
  ]],
  ['额定值与应力', [
    ['W_OVER_POWER', 'R3 耗散 1.2 W，超过其 250 mW 额定功率。还有电位器、齐纳二极管或晶体管超过其最大功率。在瞬态中，功率是整个运行时间 1 % 的平均值，因此更短的尖峰不计入。', '使用额定功率更大的元件，或降低电压或电流。没有额定值的元件永远不会给出警告。'],
    ['W_OVER_VOLTAGE', 'C1 承受 28 V，超过其 25 V 额定电压。还有被反向驱动的极性电容、二极管的反向电压和晶体管的最大电压。该值是峰值。', '使用额定电压更高的元件，或降低电压。把极性电容转回来。'],
    ['W_OVER_CURRENT', 'L1 承载 3.4 A，超过其 2 A 额定电流。还有二极管的正向电流和晶体管的最大电流。该值是峰值。', '使用额定电流更大的元件，或加串联电阻。'],
    ['W_DIODE_ACROSS_SOURCE', 'D1 直接跨在 V1 两端：没有任何东西限制其正向电流，电流达到 40 A。二极管或 LED 的两个引脚接在直流源的两个引脚上，且高于 5 A（LED 为 1 A）。它不需要额定值。', '在二极管上串联一个电阻，或移动它使其不接触源的两个引脚。'],
  ]],
  ['使用厂商模型进行 Simulate', [
    ['E_MODEL (files)', '找不到模型文件、未安装、没有该名称的定义，或引脚映射指向其引脚之外。<code>validate</code> 也会报告缺失的文件，并指出文件名和查找位置。', '在 Assign model 中重新选择模型，或设置其文件路径。'],
    ['E_MODEL (encrypted)', '该模型是为无法在此运行的仿真器加密的。', '选择同一元件的未加密模型。'],
    ['E_MODEL (two simulators)', '该电路对某些元件需要 PSpice，对另一些需要 ngspice。', '替换掉其中一边。'],
    ['E_MODEL (PSpice)', 'PSpice 正忙，或报告了错误。', '关闭你自己的 PSpice，或修正所指的元件。'],
    ['E_MODEL (ngspice run)', '<i>"ngspice (accurate mode) failed: …"</i> 并附上 ngspice 自己的输出行。当厂商模型触发 ngspice 的某项内部一致性检查时，运行就此停止（<code>bspice</code> 会说 <i>"ngspice stopped on an internal check: …"</i>）。在 0.8.1 之前，这种检查会弹出 <b>Microsoft Visual C++ Runtime Library: Assertion failed!</b> 对话框，带有 Abort、Retry 和 Ignore，并让运行停住直到有人点击。自 0.8.1 起不再弹窗。', '检查消息中提到的厂商模型，在 Simulation setup 中尝试更小的最大步长或其它求解器设置，或不使用该模型进行仿真。'],
    ['E_PSPICE_MISSING (Simulate)', '使用 Cadence 加密模型的元件需要 PSpice，而这台计算机上没有 PSpice。运行说明会列出这些元件，并说明改用它们拟合的行为模型（近似）。', 'Windows：把 PSpice for TI 安装到 <code>C:\\Cadence\\PSpiceTI</code>（或设置 <code>BSPICE_PSPICE</code>）。Linux：安装 Wine，然后用 <code>wine</code> 把 PSpice for TI 装进其前缀（或设置 <code>BSPICE_PSPICE</code> 和 <code>BSPICE_WINE</code>），然后重启。macOS：不可用。'],
    ['E_PSPICE_MISSING (Diagnostics)', '同上，但作为警告行：所列元件使用了拟合模型。', '该行的修复给出适合你系统的步骤，如上所述。'],
    ['W_LIVE_GENERIC', 'U1（厂商模型 …）在实时视图中作为通用门或拟合等效模型运行：默认阈值和时序，或对模型曲线的拟合；Simulate 运行厂商模型。这是一条警告，显示在模型旁边。', '按 Simulate 运行厂商模型本身，或根据数据手册设置该元件的等效参数。'],
    ['W_TRAP_RINGING', 'V(SW) 连续 138 个时间点每一步都改变方向（4.2 µs 到 7.9 µs，峰峰值 5.1 V）：每隔一个点高、下一个点低，形成周期为两个时间步（92 ns）的交替。这是<b>梯形积分法则带来的数值振荡，不是真实电路中的振铃</b>：该法则不阻尼快速、刚性的节点（硬开关的 MOSFET 或二极管），振荡周期由时间步长决定，而不是由电路的任何 L 或 C 决定。ngspice 的梯形法则也会以同样方式振荡。它破坏该节点上读到的波形和峰值，但不影响信号的平均值（在触发它的 39 个示例电路中，35 个里每个信号的时间均值变化不到其范围的 0.2 %，另外 4 个变化 0.35 % 到 6.5 %：两个自激振荡器、一个反激和一个回扫钳位）。在使用 ngspice 的 Simulate 中，该次运行用 Gear 积分重复过。', '在 ' + m('Simulate', 'Setup') + '（F6）中把 Integration method 设为 Gear 或 Backward Euler。内置引擎把两者都按后向欧拉运行。要区分它与真实振铃，用 Gear 或 Backward Euler 运行一次：数值振荡会消失，真实振铃仍然存在，只是被阻尼。阻尼方法也可能让真实振荡器无法起振（焦耳小偷示例在后向欧拉下不振荡），所以要确认电路仍做它原来做的事。步长能分辨的真实振铃在每个周期内跨多个点且平滑，永远不会被标记。只有当最大步长决定点间距时，降低最大步长才会改变振荡（求解器自身的误差控制常常决定点间距）。和警告一样快的真实振铃（杂散 L 与 C 以每周期几个点的频率振铃）在粗步长下看起来相同：把最大步长设为其周期的十分之一就能看到。给电路加阻尼并不是解决办法。'],
    ['W_TRAP_GEAR', '在 9.97 ns 处检测到梯形振铃（首次在 D1）：切换到 Gear 积分 4 步。共发生 4772 次：总共有 16695 个 Gear 步，占全部步数的 2.3 %。这是一条提示，标记为 <i>Solver ringing damped</i>，不是警告：引擎看到刚性节点每一步都反向，于是自己将其阻尼。', '无需处理。要在整个运行中使用 Gear，在 ' + m('Simulate', 'Setup') + '（F6）中把 Integration method 设为 Gear。'],
    ['W_NGSPICE', '来自 ngspice 的警告，已引用。', '读一下。它通常会指出模型或选项。'],
    ['E_MEMORY', '仿真在内存限制处停止：本次运行将产生的点数超过限制所能容纳的数量（可用内存的 80 %，或 <code>--max-memory</code>、<code>maxMemory</code>、<code>BSPICE_MAX_MEMORY</code>）。它会指出点数、信号和内存需求。在命令行和 MCP 上，运行在开始前就被拒绝；在应用中，厂商运行会在途中停止。', '缩短停止时间，在 Setup（' + k('F6') + '）中提高最大步长，或选择 <b>Keep less and run again</b>：探测的信号保留每一步，其它信号被省略。命令行上 <code>--probes</code> 起同样作用，或提高 <code>--max-memory</code>。'],
    ['E_TIMEOUT', '运行在 <code>--timeout</code>（MCP 的 <code>timeout</code>）之后停止，包括 ngspice 中的厂商运行。除非另有说明，<code>bspice ngspice</code> 在 600 s 后停止。', '给出更长的时间，可以用秒、<code>s</code>、<code>min</code> 或 <code>h</code>（<code>5min</code>、<code>2h</code>）。单独的 <code>m</code> 会被拒绝，因为在 SPICE 值中它表示毫。'],
    ['W_LIVE_SETUP', 'Simulation setup 要求 Gear 或另一个 gmin，而实时视图使用梯形法则和 gmin 1 pS 步进。这是一条提示。', '无需处理。Simulate 会使用该设置。'],
    ['W_PSPICE', '来自 PSpice 的警告，已引用。', '读一下。'],
    ['W_CONVERT', 'U1：模型名使用了 BetterSPICE 转换运行（所应用的规则）：ngspice 无法按书写方式运行该卡片。这是一条提示，在画布上显示为灰色小标签，不是警告框。', '无需处理。<code>docs/MODELS.md</code> 列出了转换器改写的内容，' + ref('catalogue#Dialects and conversion') + ' 解释了琥珀色状态点。'],
    ['W_SAVE_PROBES', '长时间运行只保留了被探测的信号。', '点击一个网络添加其轨迹，或缩短运行。'],
    ['W_BYPASSED', 'R5 被旁路（开路）：仿真将其排除，如同未安装。或者（短路）：仿真用导线连接其两个引脚。这是 Diagnostics 中的一条提示。画布改为以淡色并加阴影显示该元件，并附 OPEN 或 SHORT 标签。由它导致的悬空网络、开路引脚或短路会点名说明：<i>R5 is bypassed (open), so net X floats</i>。', '如果是你有意为之，无需处理。用 ' + k('Ctrl+Shift+D') + ' 或检查器的 <b>In circuit</b> 恢复该元件。'],
    ['W_CONVERGENCE_AIDS', '收敛医生：第一次尝试停止（<code>E_NEWTON</code>、<code>E_SINGULAR</code> 或 <code>E_TIMESTEP</code>，或在 ngspice 中为 <i>timestep too small</i> 或没有直流工作点），于是用其它设置重复运行，并保留第一个成功的。该警告用通俗的话说明哪个设置有效，尽可能指出出问题的元件，并用一句话说明如何从一开始就那样运行。内置引擎：耐心的 DC 求解、更大的 gmin（1 nS，然后 100 nS）、Gear-2 积分、小十倍的最大步长。使用厂商模型的 Simulate：Gear 积分、十分之一的最大步长和更多迭代，或为工作点加 1 TΩ 分流。作为错误时：重试也停止了。', '如果结果看起来正确，无需处理。当该行有 <b>Fix convergence</b> 按钮时，它会把方法、最大步长或 gmin 写入 Simulate 设置，作为一个撤销步骤。参见 ' + ref('accurate#Convergence doctor') + '。'],
    ['W_PSPICE_TRACES', 'PSpice for TI 每次运行最多保留 4 条轨迹。', '探测你需要的信号。'],
    ['E_NGSPICE', 'ngspice 失败。其消息已引用。', '按消息所述修正电路。'],
    ['E_NGSPICE_MISSING', 'ngspice 未安装或找不到。', '重新安装，或设置 <code>BSPICE_NGSPICE</code>。'],
  ]],
  ['文件、编辑与应用', [
    ['E_FILE', '文件不存在、无法读取或写入、是文件夹、太大或只读。还有输出就是电路本身的情况（<code>export-spice x.bsc -o x.bsc</code>），以及 MCP 保存覆盖另一个会话修改过的文件。', '消息会指出文件名和原因。把输出写到另一个文件，或用 <code>open_circuit</code> 再次打开电路。'],
    ['E_DESKTOP', '桌面应用后端报告的一个没有代码的失败，按原话引用。', '看消息。它会指出文件或命令。'],
    ['E_OP', '编辑被拒绝（用户）：…', '检查该值后重试。'],
    ['E_EXPORT', '某个元件的网表导出失败。', '消息会给出修复方法。'],
    ['E_ENGINE', 'WebAssembly 引擎加载失败，改用 JavaScript 引擎运行。它能运行所有元件类型，只是更慢。', '重启应用。'],
    ['E_FORMAT', '工作点被要求以 CSV 输出。', '工作点请使用 JSON。'],
    ['E_RENDER', '无法生成图片。', '消息会给出原因。'],
    ['E_REPORT', '无法生成报告。', '消息会给出原因。'],
    ['E_PART', '元件文件有问题。', '修正所指的字段。'],
    ['W_PART', '元件文件警告，例如某个值超出其通常范围。', '检查所指的字段。'],
    ['E_PART_TODO', '元件文件的某个字段仍标记为 TODO。', '填写该字段。'],
    ['E_INTERNAL', '内部错误。', '请附上电路文件报告。'],
  ]],
  ['导入', [
    ['E_IMPORT_FORMAT', '不是导入器可读取的文件、KiCad 5 原理图，或没有原理图的归档。', '从 KiCad 6 或更高版本导出，或从 EasyEDA Pro 导出。'],
    ['E_IMPORT_PARSE', '行和列处的语法错误。', '在 KiCad 中重新打开并保存文件。'],
    ['E_IMPORT_MISSING', '缺少子图页或符号。', '导入项目 zip。'],
    ['E_IMPORT_CHECK', '连接性与源文件不同。', '手动检查这些元件。'],
    ['W_IMPORT_UNMATCHED', '某个元件作为方框放置。', '指定一个模型。'],
    ['W_IMPORT_APPROX', '低置信度的匹配。', '在 Import report 中检查该元件。'],
    ['W_IMPORT_PIN', '某个引脚被调整以匹配器件。', '在 Import report 中检查引脚映射。'],
    ['W_IMPORT_NET', '某个网络被合并或添加了电源。', 'Import report 会逐项列出。'],
    ['W_IMPORT_VALUE', '某个值无法按书写方式读取。', '在检查器中设置该值。'],
    ['W_IMPORT_MODEL', '项目中指定的模型文件未找到。', '从元件库指定模型。'],
    ['W_NO_SOURCE', '没有任何东西驱动导入的电路。', '在电源网络上放置一个直流源。'],
  ]],
];
export const DIAG_COUNT = new Set(DIAG.flatMap(([, rows]) => rows.map(r => r[0].split(' ')[0]))).size;

// ------------------------------------------------------------------ 故障排查
const GROUPS = [
  ['什么都不发生，或每个读数都是 0 V', '先看状态栏：<b>Live MNA · WASM · running</b>、<b>· paused</b> 或 <b>· halted</b>。只有 halted 还会显示在画布上。', [
    ['每个电压都读到 0 V，状态栏显示 <b>paused</b>', '实时仿真已暂停。', '按 ' + k('Ctrl+R') + '。颜色和读数开始变化。'],
    ['每个电压都读到 0 V，状态栏显示 <b>running</b>', '电路没有源，或源没有接进电路。', '放置一个源（' + k('V') + ' 为直流，' + k('A') + ' 为正弦）并给它的两个引脚连线。'],
    ['一条导线的末端变成一对网络标签而不是一条线', '它两端之间的每条走线都会穿过另一个引脚。', '没有出错：标签连接了两端。移动一个元件腾出空间，如果你想看到线就重新画。'],
    ['画完后导线仍是灰色', '导线端点不在引脚上，所以什么都没连上。', '导线只在端点和引脚处连接。从引脚拖到引脚，或使用 Wire 工具（' + k('W') + '）并点击引脚。'],
    ['一张空白图页带起始提示，状态栏显示 <b>idle</b>', '还没有可运行的东西。', '放置元件，或点击提示中的 <b>Open an example</b> 或 <b>Import</b>。在第一个元件放到图页上之前，Run 和 Simulate 保持不可用，之后实时仿真会自行启动。'],
    ['示波器只显示一行 <i>"No probes yet. Select a part and press Add to scope, drag a trace name here, or"</i>，以及一个 <b>Probe tool (P)</b> 按钮', '没有探测任何东西。', '点击 <b>Probe tool (P)</b>，或按 ' + k('P') + ' 并点击一个网络，或选中一个元件并点击 <b>Add to scope</b>（' + ref('howto-sim#Probe a signal and read it on the scope') + '）。'],
    ['示波器显示模糊或实心带', '窗口内包含了信号的数百个周期。', '运行时用滚轮放大示波器：它会更快采样并显示每个周期。或按 ' + k('1') + '（1 ms/s）或 ' + k('2') + '，或在工具栏输入更慢的时基。'],
    ['分析快捷键（' + k('F7') + '、' + k('F8') + '、' + k('Shift+F7') + '…）打开设置而不是运行', '该电路还没有为这个分析保存设置。', '在设置中点击 <b>Run</b>。它会被保存，此后该键就会运行该分析。' + k('F6') + ' 再次打开设置。'],
    ['在 Split view 中，点击原理图是选中元件而不是添加轨迹', '普通点击执行编辑，与 Schematic view 中一样。', '按住 ' + k('Alt') + ' 并点击网络或元件以添加其轨迹。'],
    ['<b>Esc</b> 没有关闭对话框', '在对话框字段中，第一次 Esc 取消该字段的编辑。', '再按一次 ' + k('Esc') + '。'],
    ['某个键没有反应', '文本框、滑块或对话框拥有焦点。', 'Ctrl 组合键和 F 键到处都能用。对于单字母键，先按 ' + k('Esc') + ' 或点击画布。获得焦点的滑块保留其方向键，复选框保留空格键。'],
    ['探测网络没有添加任何东西：<i>"… already shows this net"</i>', '该网络或电流已被探测。', '无需修复。现有探头被选中并闪烁。'],
  ]],
  ['红色 Halted、红色徽标，或诊断代码', '先按 ' + k('Alt+6') + '：Diagnostics 标签页会指出元件、网络和修复方法。点击该行可缩放到它。', [
    ['红色 <b>Halted</b> 按钮和 <b>Halted · <i>code</i></b> 标签', '实时仿真无法继续。', '点击该按钮。修正诊断所指的问题。仿真会自行重启。'],
    ['<code>E_NO_GROUND</code>：<i>"The circuit has no ground."</i>', '没有 0 V 参考。', '在诊断行点击 <b>Add ground</b>，或放置一个地（' + k('G') + '）并把它接到电路的 0 V 侧。'],
    ['<code>E_FLOATING_NET</code>：<i>"Net … has no DC path to ground."</i>', '某个网络只通过电容或断开的栅极相连，因此没有东西设定其电压。', '在诊断行点击 <b>Add 1 GΩ to ground</b>，或自己从该网络到地加一个电阻，或连接该网络。徽标会清除。'],
    ['<code>W_ISO_TIED</code>：<i>"Isolated ground ISO1 is joined to the main ground"</i>，画布上还有琥珀色标签 <b>ISO1 tied to GND</b>', '隔离侧上有导线、标签或主地符号，因此两个地成为同一个网络。', '在诊断行点击 <b>Show the tie</b> 选中相连的导线和标签，然后删除它们。如果两侧本来就是一回事，点击 <b>Make it the main ground</b>。'],
    ['<code>E_VSRC_LOOP</code>', '两个电压源并联，或一个源与一个电感并联。', '加一个小串联电阻（1 mΩ），或给电感一个小 <code>dcr</code>。'],
    ['<code>E_VSRC_SHORT</code>：<i>"V1 is shorted"</i>', '一条导线连接了源的两个引脚。', '删除那条导线。'],
    ['<code>E_NEWTON</code> 或 <code>E_TIMESTEP</code>（未收敛）', '求解器无法在那一刻找到解，通常出现在硬开关边沿。', '消息会指出元件。加串联电阻、减慢源的边沿，或降低 <b>max step</b>。在 Simulate 中试试 Gear 方法（' + ref('analyses#Transient') + '）。'],
    ['<code>E_PARAM</code>：<i>"R1 parameter r = 0 is out of range"</i>', '值超出该元件接受的范围。', '输入消息给出范围内的值。对于连接，请用导线，而不是 0 Ω。'],
    ['<code>W_PARAM</code>：<i>"V2: rise … + width … + fall … is longer than the period …"</i>', '脉冲源的边沿和宽度放不进其周期，因此每个脉冲在下一个周期开始时被截断。', '按消息所述做：让宽度不超过 周期 − 上升 − 下降，或让周期至少为它们之和（' + ref('dev-sources#Pulse source') + '）。'],
    ['字段下方的红线 <i>"abc" is not a value: try 4k7, 10u, 1meg</i>，以及消息 <i>"… kept …"</i>', '文本不是该元件能接受的数字：不是数字、电阻为零，或负延时。', '输入普通数字或 SI 前缀：<code>4k7</code>、<code>100n</code>、<code>1Meg</code>。不接受逗号小数（<code>1,5</code>）。该行会说明字段需要什么。'],
    ['<code>W_NO_MODEL</code>：<i>"X3 has no model: assign one."</i>', '没有模型的 IC 盒或厂商元件。', '双击该元件并选择一个模型（' + ref('howto-parts#Choose the model a part uses') + '）。空白的 Subcircuit / IC 可以改为自行搭建：双击它（' + ref('sheets#Editing a subcircuit') + '）。'],
    ['<code>W_MCU_PIN</code>：<i>"U1 pin BTN floats … so it reads random values"</i>', '没有任何东西驱动的 MCU 输入停在电源的一半。', '在代码中写 <code>pin BTN in pullup</code>，或把一个 10 kΩ 电阻接到 VDD 或 GND（' + ref('mcu#GPIO: outputs and inputs') + '）。'],
    ['<code>W_MCU_PIN</code>：<i>"pin LED sources 40 mA (an MCU pin is rated about 25 mA)"</i>', '引脚驱动超过其限制，或两个输出连在一起。', '加串联电阻（LED 用 330 Ω），或通过晶体管驱动负载。'],
    ['<code>W_MCU_BUS</code>：<i>"SDA … has no pull-up resistor, so the transfer fails"</i>，且 <code>OLED.ack</code> 为 0', 'I²C 线是开漏的，只有通过上拉才能变高。', '从 SDA 和 SCL 各接 2.2 kΩ 至 10 kΩ 到 VDD（' + ref('mcu#I²C') + '）。'],
    ['<code>W_MCU_BUS</code>：<i>"no target answered (NACK)"</i>', '7 位地址错误，或目标未供电或未接线。', '查数据手册中的地址（SSD1306 为 0x3C）、目标的电源和连线。'],
    ['<code>W_UART</code>：<i>"framing error on RXD (the stop bit is low) …"</i>，且 Console 中来自 MCU 的文本缺失或错误', 'USB-UART 桥以不同于自身的波特率接收到了一个帧，因此该字节被丢弃；或它的 RXD 接到了不是 UART 信号的东西上。', '把桥的 <b>baud</b> 设为 MCU 的 <code>bus … uart</code> 行中的速率，并把桥的 RXD 接到 MCU 的 TX（' + ref('dev-iface#Chips and displays') + '）。'],
    ['Console 没有输入栏，或在那里输入的文本没有去处，或 <i>→ text</i> 行之后跟着错误行', '该栏属于 USB-UART 桥。电路中没有桥就没有可发送的通道。文本还需要实时仿真已启动，且桥供电高于 2.5 V。', '放置一个变体为 <code>usb_uart</code> 的 <code>chip</code>，把它的 TXD 接到 MCU 的 RX、RXD 接到 MCU 的 TX，给它的 VCC 供电，然后按 Play（' + ref('scope#Console') + '）。'],
    ['代码框中某行 MCU 代码标红，芯片不运行', '程序有错误，<code>E_SCRIPT</code>。', '读代码下方的状态行：它会指出行号并说明该怎么写，例如用 <code>wait 10ms</code> 而不是 <code>wait 10</code>（' + ref('mcu#Errors in the code') + '）。'],
    ['MCU 没有我声明的引脚', '该行上方有错误，或该名称是电源引脚，或程序用的是旧脚本 API（<code>fn step()</code>）。', '修正代码下方显示的错误。用 VDD 和 GND 以外的名称声明 I/O 引脚。'],
    ['引脚上有个小空心点，<code>E_UNCONNECTED_PIN</code>', '没有接任何东西的引脚，在你最后一次编辑 1.5 s 后显示。这是警告。', '给引脚连线，或如果本来就该悬空就保留。<b>Wire it</b> 和 <b>Delete</b> 在诊断行一步完成。'],
  ]],
  ['结果看起来不对', '先问自己读的是哪个结果：实时仿真还是 Simulate 运行（' + ref('concepts#When to trust which result') + '）。', [
    ['实时与 Simulate 在运算放大器或稳压器上不一致', '实时仿真运行对厂商模型拟合的模型。Simulate 运行厂商文件。', '在边缘数值上（削波、电源轨、启动）相信 Simulate。'],
    ['运算放大器输出到不了电源轨', '厂商模型限制了摆幅，有时比数据手册更严。', '对照数据手册检查。模型不等于元件。'],
    ['在 Simulate 中纹波或过冲显得平滑或太小', '<b>max step</b> 对最快的边沿太大了。', '把 <b>max step</b> 设为最短上升时间的十分之一并重新运行。'],
    ['电容一开始就有电，或运行跳过了启动', '某个元件设置了 <code>ic</code>，或电路设置了 <code>uic</code>。', '检查 Transient 标签页和电路设置（' + ref('accurate#Settings saved in the circuit') + '）。'],
    ['实时仿真开始时所有电容都是空的，但我期望的是稳定状态', '用 File > New 创建的电路从静止开始。', '取消勾选 ' + m('Simulate', 'Start at rest (power-on)') + '（' + ref('howto-sim#Start a circuit from rest or from the operating point') + '）。示例和较旧的文件从稳定状态开始。'],
    ['某个示例从第一瞬间输出就是稳定的，没有启动过程', '示例从直流工作点开始。', '勾选 ' + m('Simulate', 'Start at rest (power-on)') + ' 以查看上电过程。'],
    ['隔离侧上的探头读到的电压与旁边元件不同：<i>"… (vs GND)"</i>', '它是用 Shift+点击创建的，以主地为参考，因此包含了隔离侧的浮动。', '删除它，用普通点击重新探测（<i>"… (ISO2)"</i>，以该侧的地为参考）。'],
    ['读数显示 <b>0</b>，其提示给出一个很小的数，如 <i>−2.3 fV (solver residue)</i>', '低于电路自身尺度十亿分之一的值是求解器噪声，显示为 0。', '无需处理。精确值在提示中，CSV 和 Copy 保留原始数字。'],
    ['某个分析标签页显示 <i>No FFT result yet</i>（或其它分析名），并有一个 <b>Run</b> 按钮', '每个分析标签页保留自己的结果，这一页还没运行过。', '点击 <b>Run</b>。其他标签页保留各自的结果。'],
    ['结果上方显示 <b>Circuit edited since this run</b>', '运行后元件或导线有改动，图可能不再与电路相符。', '再次运行该分析（' + k('Ctrl+F5') + '）。'],
    ['有警告说 Simulate 从 0 V 重新运行了', 'ngspice 没找到直流工作点，某些厂商运算放大器模型常见。', '无需处理。运行从上电开始，所有电容都放电。'],
    ['图上说某条轨迹无法读取：<i>"this run has no signal for it"</i>', '该信号不在这次结果中，例如某元件的交流电流本来就不存在。', '改为探测附近的网络或元件。'],
    ['Bode 图上没有边距条', '输出轨迹从未越过 0 dB 或 −180°。', '边距只对环路增益有意义。探测环路，而不是闭环输出。'],
    ['FFT 什么都不显示，或要求更长的停止时间', '<b>Use data from</b> 越过了瞬态的末尾。', '把 Transient 停止时间设长一些，或把 <b>Use data from</b> 设小一些（' + ref('analyses#FFT') + '）。'],
    ['<b>Run</b> 变灰，且 <b>Start saving at</b> 下方显示 <i>"Must be earlier than the stop time…"</i>', '什么都不会被保留。', '把 <b>Start saving at</b> 设在停止时间之前。'],
    ['直流扫描提示：<i>"All signals skipped… only the probes were kept"</i>', '扫描太长，无法保留每个信号。', '在运行前探测你需要的信号。'],
  ]],
  ['缓慢、卡住或繁忙', '先看 Simulate 按钮：运行进行中时它会显示百分比、秒数和 <b>Cancel</b>。', [
    ['状态栏显示 <b>Live MNA · JS</b>', '某个元件不在快速 WebAssembly 引擎中，因此整个实时仿真在 JavaScript 中运行。', '没有出错。结果相同，只是更慢。诊断会指出该元件。'],
    ['长时间运行看起来卡住', '它仍在运行。厂商模型很慢：二十个可能需要 30 秒。', '看进度条。<b>Cancel</b> 会停止运行。'],
    ['<i>"A simulation is already running (N s, P %). Press Cancel to stop it, then Simulate again."</i>', '你在运行期间按了 ' + k('F5') + '。', '等待，或先按 <b>Cancel</b>。'],
    ['<i>"This run uses the built-in engine and cannot be cancelled; it stops by itself when it reaches the stop time."</i>', '浏览器版：其引擎会运行到结束。', '等待，或下次缩短 <b>Simulate for</b>。'],
    ['<i>"The circuit changed while the transient ran; its result was discarded."</i>', '你在运行期间编辑了电路。', '编辑后重新运行。'],
    ['实时仿真比时基慢', '计算机跟不上，于是电路时间变慢，而不是变得不准确。', '使用更慢的时基，或关闭弹出窗口。'],
  ]],
  ['模型与元件库', '先看模型行的状态点：绿色表示按原样运行，琥珀色表示经过转换，红色表示有替代模型。', [
    ['状态栏显示 <b>ngspice not found</b>，或 <code>E_NGSPICE_MISSING</code>', 'ngspice 库（Windows 上是 <code>ngspice.dll</code>，macOS 上是 <code>libngspice.dylib</code>，Linux 上是 <code>libngspice.so</code>）不在 BetterSPICE 查找的位置。', '消息和状态栏提示给出适合本系统的修复。简言之：重新安装，或把 <code>BSPICE_NGSPICE</code> 设为该库或其文件夹的完整路径（' + ref('install-details#ngspice for vendor models') + '）。'],
    ['横幅：<i>"Simulation failed:"</i> 和一个原因', '运行失败：通常是缺少模型文件、ngspice 缺失，或不收敛。对于 ngspice 失败，横幅给出简短摘要（<i>"ngspice stopped at 2.158 ms: timestep too small near Q1"</i>、<i>"singular matrix at …"</i>、<i>"no DC operating point"</i>、<i>"could not find model …"</i>），以及可能的原因和可尝试的做法。ngspice 点名的元件会映射回你的元件。', '按 <b>Try</b> 所说的做。<b>Show full log</b> 打开 ngspice 自己的日志，逐行显示，并带 <b>Copy log</b>。诊断代码在 Diagnostics 中。'],
    ['使用 TI 运算放大器模型时出现 <i>"timestep too small"</i>', '当运算放大器离开饱和区时（例如稳压器脱离压差），模型的输出钳位会突然切换。', 'Simulate 已经用收敛辅助重跑过一次（警告 <code>W_CONVERGENCE_AIDS</code>）。如果仍然失败，降低最大步长并在 ' + m('Simulate', 'Setup') + ' 中设置 Gear，同时确认运算放大器的电源在其额定范围内。'],
    ['Simulate 中运算放大器输出是一条实心带，或稳压器在高输入时失去调节，而实时视图干净', '指定的模型是比较器而不是运算放大器（TLV902x、TLV18xx、LMV393 …）：在线性环路中它会开关。有些 TI 比较器模型在超过电源额定值后会把输出浮到电源中点。', '指定运算放大器模型。让该元件的电源保持在其额定范围内。'],
    ['使用加密 TI 模型的运行停止', '另一个 PSpice 正在运行。', '关闭你自己的 PSpice 并重新运行（' + ref('howto-parts#Run a model that is encrypted') + '）。'],
    ['模型行上有 <b>Needs PSpice</b> 徽标（<b>Needs PSpice · not found</b>，虚线）', '模型由 Cadence 加密。只有 PSpice 能运行它。<i>not found</i>：这台计算机上没有 PSpice，因此使用拟合的行为模型（近似）。', '把指针悬停在徽标上查看步骤。Windows：PSpice for TI。Linux：Wine + PSpice for TI。macOS：不可用。'],
    ['<b>Accurate</b> 之后状态栏显示 <b>no PSpice</b>', '没找到 PSpice（Linux 上：缺少 Wine，或前缀中没有 PSpice）。其它一切正常。', '悬停查看步骤，安装后重启 BetterSPICE。装好后会显示 <b>PSpice found</b>。'],
    ['放置元件时提示模型已被替换', '该模型在所有引擎中都失败，于是用同一元件可运行的模型替代。', '无需处理。替代品是来自另一个元件库的同一元件。'],
    ['你知道的某个模型不在元件库中', '它在任何引擎中都无法运行，已被退役。', '在 <code>library/broken/index.csv</code> 中查看原因，并选择该元件在另一个库中的模型（' + ref('catalogue#Retired models') + '）。'],
    ['<i>"its N pins (…) do not match this op-amp: Simulate may wire it wrongly"</i>', '模型的引脚顺序与符号不同。', '改为从元件库放置该模型，这样它会带上自己的引脚。'],
    ['<i>"No compatible model … Use the Quick model tab"</i>', '目录中没有适合这类元件的东西。', '根据数据手册构建一个（' + ref('howto-parts#Get a model from datasheet numbers') + '）。'],
  ]],
  ['文件、导入、代理与安装', '先看窗口底部的消息。它会指出文件和原因。', [
    ['拖到窗口上的电路以 <b>… · not saved</b> 打开', '拖入的文件作为未保存副本打开，没有其路径。', '使用 ' + m('File', 'Open') + '（' + k('Ctrl+O') + '），或在资源管理器中双击该文件，以便直接在文件上继续工作。'],
    ['对示例或导入按 Ctrl+S 会要求名称', '它们还没有自己的文件。标记为 <b>example</b> 的标签页不是你的文件。', '选择文件夹和名称。以后保存会直接写入而不询问。在浏览器中名称在窗口里询问，按 Esc 会让电路保持未保存。'],
    ['缺少 <b>Help > User manual (PDF)</b>', 'BetterSPICE 在应用旁边或仓库中没找到 <code>BetterSPICE-User-Manual.pdf</code>，或浏览器的服务器不提供它。用户指南（<b>Help > User guide</b>，' + k('F1') + '）是应用的一部分，始终存在。', '把 PDF 放到 <code>betterspice.exe</code> 旁边的 <code>docs\\manual</code> 中。'],
    ['我找不到某个标签页', '打开的标签页很多，标签条会滚动。', '点击标签条右端的下箭头按钮查看列表，或使用 ‹ › 箭头。'],
    ['<code>E_FILE</code>：文件无法打开或保存', '缺失、只读、是文件夹、超过 64 MB，或不是 UTF-8 JSON。', '消息会指出文件名和原因。'],
    ['<i>"Recovered N unsaved circuits from &lt;date&gt;. Save to keep it."</i>', '应用关闭时有未保存的工作。自动保存保留了一份副本。', '逐个保存恢复的标签页（' + k('Ctrl+S') + '）。'],
    ['导入的板子到处都读 0 V：<i>"No supply in the imported circuit: add a DC source"</i>', '导入中没有源，或有未指定模型的 IC。', '在电源网络上加一个直流源，并给重要的 IC 指定模型（' + ref('howto-io#Import a KiCad or EasyEDA Pro design') + '）。'],
    ['层次化 KiCad 设计导入时缺少子图页', '单个 <code>.kicad_sch</code> 无法带入其子图页文件。', '把项目文件夹打包成 zip 并导入 zip。'],
    ['<b>AI 代理无法连接</b>', '控制端口无法打开，通常是因为另一个程序占用了它。', '为应用和代理把 <code>BSPICE_PORT</code> 设为一个空闲端口（' + ref('agents') + '）。'],
    ['代理报告 <i>"this ran headless on files, NOT in the BetterSPICE window"</i>', '代理没有连上正在运行的应用，于是它编辑了磁盘上的文件。', '检查端口和令牌，然后重新请求（' + ref('howto-io#Hand a task to an AI agent and check what it did') + '）。'],
    ['窗口在屏幕外打开或被压扁', '来自更大显示器的窗口和面板尺寸。', m('View', 'Reset pane sizes') + '。在另一个显示器上保存的尺寸会适配到这一个。'],
    ['某个窗格显示 <b>… stopped after an error</b> 和 <b>Reload panel</b> 按钮', '元件库、检查器、Measurements、Analysis view 或示波器停靠区在绘制自身时遇到错误。只有该窗格停止：窗口其余部分、画布和实时仿真继续工作，Console 面板（' + k('Alt+5') + '）中有 <i>"The … panel stopped after an error: …"</i> 这一行。', '按 <b>Reload panel</b>：该窗格重新开始。如果同一电路再次停止，保存它并附上 Console 行报告（' + ref('trouble#Reporting a problem') + '）。'],
    ['提示 <b>Some keys do not reach BetterSPICE</b>（或 <b>A key does not reach BetterSPICE</b>）', 'PC 上的另一个程序为整个 PC 占用了这些键，例如显卡驱动的录制快捷键可能占用 ' + k('Ctrl+Shift+C') + '、' + k('Ctrl+Shift+S') + '、' + k('Ctrl+Shift+G') + '、' + k('Ctrl+Shift+M') + ' 和 ' + k('Ctrl+Alt+L') + '。Windows 随后把该键交给那个程序，永远不交给 BetterSPICE。Windows 上的桌面应用在启动后不久检查其快捷键，并指出哪些命令无法获得自己的键。对话框或菜单打开时该提示会等待。', '在提示中按 <b>Keyboard shortcuts</b>：每个被占用的键在那里标有 <i>"Taken by another program on this PC"</i>。为该命令另选一个键（你选的键会立即检查），或在另一个程序中释放该键。<b>Don\'t show again</b> 会隐藏这组键的提示。之后被占用的键仍会通告。该命令仍可从其菜单运行。'],
  ]],
];
export const TROUBLE_ROWS = GROUPS.reduce((s, g) => s + g[2].length, 0);
// 屏幕上的词会变成索引条目，读者可以直接查找消息本身。
const onScreen = cell => [...cell.matchAll(/<b>([^<]{3,60})<\/b>|<i>"([^"<]{6,90})/g)].map(mm => (mm[1] ?? mm[2]).replace(/[.…:。]+$/, '').trim())
  .filter(t => !/^(First check|Paused|Running)$/.test(t)).map(t => idx(t.replace(/>/g, '') + '>屏幕上')).join('');
const trouble = () => `
<p class="lead">找到与所见相符的那一行。消息按应用的显示方式引用，因此可以在本页搜索屏幕上的词。</p>
${GROUPS.map(([title, first, rows]) => `<h3>${title}</h3><p class="small"><b>先检查。</b> ${first}</p>${tbl(['你看到的', '原因', '怎么办'], rows.map(([a, ...rest]) => [onScreen(a) + a, ...rest]), 'trouble')}`).join('')}
<h3>报告问题</h3>
${steps([
  '保存电路（' + k('Ctrl+S') + '）。文件是纯 JSON，包含复现结果所需的一切。',
  '写下你按了什么、期望什么、看到了什么。',
  '复制任何诊断、横幅或消息的文本。',
  '附上 <code>%APPDATA%\\BetterSPICE\\betterspice.log</code>。' + m('Help', 'About BetterSPICE') + ' 会显示该文件夹。',
])}
`;

// ------------------------------------------------------------------ 诊断
const COMMON = ['E_NO_GROUND', 'E_FLOATING_NET', 'E_VSRC_LOOP', 'E_NEWTON', 'E_TIMESTEP', 'E_PARAM', 'W_NO_MODEL', 'E_UNCONNECTED_PIN', 'E_NGSPICE_MISSING', 'W_NO_SOURCE'];
const FLAT = DIAG.flatMap(([g, rows]) => rows.map(([c, msg, fix]) => ({ c, g, msg, fix })));
const diagnostics = () => `
<p class="lead">BetterSPICE 在每次求解前以及运行期间检查电路。问题会变成 ${'diagnostic'}：一个代码、一句点名元件和网络的话，以及修复方法。</p>
<p><b>E_</b> 代码是错误：运行停止。<b>W_</b> 代码是警告：继续运行。消息中的数字使用工程单位，例如 4.7 kΩ 或 1.5 µs。</p>
${fig('diagnostics-quickfix', 'C2 使中间网络没有到地的直流路径。诊断指出网络、元件和修复方法，并带一个快速修复按钮。', '', { width: 150, crop: false })}
<h3>诊断出现的位置</h3>
${fig('diag-tab', 'Diagnostics 标签页：错误和警告显示为芯片，有过滤框、Group，以及带修复、快速修复按钮和 Guide 链接的行。')}
${bullets([
  '<b>Diagnostics</b> 标签页（' + k('Alt+6') + '）：每条诊断一行，带红色或琥珀色圆点、代码、消息、带建议的 <b>Fix</b>，以及相关元件。运行时问题还会加上电路时间。',
  '状态栏徽标：错误数（红色）和警告数（琥珀色）。只有存在错误时徽标才是红色。编辑停止 1.5 s 后，开路引脚会被计入。',
  '画布上的标记和标签：问题位置处的红色或琥珀色徽标，以及用文字写的短标签，如 <i>ISO1 tied to GND</i> 或 <i>Floating net</i>。把指针停在标记上可看文本。',
  '红色 <b>Halted</b> 按钮和标签，点击可打开该标签页。',
  '窗口底部为最重要的消息显示提示，例如无法打开的文件。',
])}
<p>该标签页按严重程度或元件（<b>Group</b>）对行分组，用两个芯片隐藏错误或警告，并按代码、元件或文本过滤。每行给出其代码的一行原因和一个 <b>Guide</b> 链接。长列表每组一次绘制 100 行，并带 <b>Show more</b> 按钮。</p>
<p>点击一行或一个标记，会圈出相关元件、选中第一个并缩放到它。${k('Tab')} 可到达各行，${k('Enter')} 选中一行。有些行带快速修复按钮，每个都是一个撤销步骤：<code>E_NO_GROUND</code> 的 <b>Add ground</b>，<code>E_FLOATING_NET</code> 的 <b>Add 1 GΩ to ground</b>（放在该网络第一个空闲方向，因此绝不会切断导线），<code>E_UNCONNECTED_PIN</code> 的 <b>Wire it</b> 或 <b>Delete</b>，以及 <code>W_ISO_TIED</code> 的 <b>Show the tie</b> 和 <b>Make it the main ground</b>。没有问题时该标签页显示 <i>"No problems. The circuit passed every pre-solve check."</i>。失败分析产生的诊断会在之后某次运行成功后清除。</p>
${example('查找悬空网络', ['把一个直流源、一个电阻和一个电容串联到地，再从中间到地接第二个电容。', '看状态栏。', '点击徽标，然后在行中点击 <b>Add 1 GΩ to ground</b>。'], '徽标变红并显示 <code>E_FLOATING_NET</code>。点击它会圈出该网络和两个电容。快速修复会加上电阻，徽标清除。')}
<h3>最常见的代码</h3>
${tbl(['代码', '含义', '怎么办'], COMMON.map(c => { const d = FLAT.find(x => x.c === c); return [`<code>${c}</code>`, d.msg, d.fix]; }), 'diag')}
<h3>被拒绝的编辑</h3>
<p>会破坏电路的编辑，例如不是数字的值，会被拒绝。它会抛出 <code>E_OP</code> 和消息 <i>"Edit rejected (user): …"</i>。无法打开或保存的文件会抛出带原因的 <code>E_FILE</code>。</p>
<h3>所有代码，A 到 Z</h3>
${tbl(['代码', '分组', '消息和原因', '怎么办'], [...FLAT].sort((a, b) => a.c.localeCompare(b.c)).map(d => [`<code class="dcode">${d.c}</code>`, `<span class="small dim">${d.g}</span>`, d.msg, d.fix]), 'diag diagaz')}
`;

export const FIX = { id: 'p3', roman: 'III', title: '解决问题', tab: '修复', blurb: '某个东西停了、读到 0 V 或看起来不对。在屏幕上找到你看到的情况，再找到原因和修复方法。所有诊断代码也都在这里。', chapters: [
  { key: 'trouble', title: '按症状排查', short: '排查', kind: 'howto', body: trouble, indexHeadings: 'sub' },
  { key: 'diagnostics', title: '诊断及其含义', short: '诊断', kind: 'reference', body: diagnostics },
] };
