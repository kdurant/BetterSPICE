// Device reference, extended library part B: light and field sensors, LED assemblies and lamps, power ICs,
// protection parts, and the transmission line chapter.
import { fig, pair, tbl, k, note, bullets, example, params, fields, esc, ref, code, m } from '../lib.mjs';
import { facts } from './devices-ext-a.mjs';

const D = '默认值、检查器、元件文件';
const F = '文件或全部参数';
const L = '实时滑块';

export const sensors = () => `
<h3>光和场传感器</h3>
<p>这些传感器有一个实时输入：照度 <b>lux</b>、辐照度 <b>g</b> 或磁场 <b>b</b>。在电路运行时拖动它。光电二极管或光电晶体管也可以由电路中的 LED 照亮：将 <b>link</b> 设为该 LED 的位号，其电流会按每安培 link_gain 勒克斯增加（默认 10 mA 对应 1000 lx），从而构成完整的光链路。</p>
${facts('photodiode', 'D', 'anode, cathode', 'pin, ir, uv (same physics)', '近似，实测 ±0 %')}
${params([['灵敏度', 's_lux', 'A/lx', '50 nA/lx', '> 0', D, '光电流 = s_lux x lux，为反向电流。'], ['照度', 'lux', 'lx', '100', '≥ 0', L, ''], ['暗电流', 'i_dark', 'A', '2 nA', '> 0', D, '同时也是二极管饱和电流。'], ['结电容', 'cj0', 'F', '70 pF', '≥ 0', D, '恒定。'], ['关联发射器', 'link', 'part id', '无', '', F, '电路中的一个 LED 或二极管。'], ['链路增益', 'link_gain', 'lx/A', '10<sup>5</sup>', '≥ 0', F, '']])}
${facts('phototr', 'Q', '2pin: collector, emitter. 3pin: plus base.', '2pin, 3pin', '近似')}
${params([['灵敏度', 's_lux', 'A/lx', '1 µA/lx', '> 0', D, '每勒克斯的集电极光电流。'], ['照度', 'lux', 'lx', '100', '≥ 0', L, '跟随上升时间。'], ['电流增益', 'bf', '', '500', '> 0', D, ''], ['暗电流', 'i_dark', 'A', '100 nA', '> 0', D, ''], ['上升 / 下降时间', 'tr', 's', '15 µs', '> 0', D, ''], ['关联发射器、增益', 'link, link_gain', '', '无, 10<sup>5</sup>', '', F, '']])}
${facts('ldr', 'R', 'a, b', 'none', '近似')}
<p>R = min(r_dark, r10 · (lux / 10)<sup>-gamma</sup>)：暗电阻是上限，跟随光照变化时使用 t_rise（变亮）或 t_fall（变暗）。</p>
${params([['10 lx 时的电阻', 'r10', 'Ω', '15 kΩ', '> 0', D, ''], ['Gamma', 'gamma', '', '0.7', '> 0', D, '对数-对数斜率。'], ['暗电阻', 'r_dark', 'Ω', '1 MΩ', '> 0', D, ''], ['照度', 'lux', 'lx', '100', '≥ 0', L, ''], ['响应时间', 't_rise, t_fall', 's', '20 ms, 30 ms', '> 0', D, '']])}
${facts('solar', 'SC', '+, -', 'none', '近似，实测 ±0.03 %')}
<p>单二极管模型：光电流 isc · g / 1000，一个由 voc 和电池片数设定的二极管，以及串联和并联电阻。开路电压随电池片数缩放，isc 是整个组件的电流。</p>
${params([['短路电流', 'isc', 'A', '0.1', '> 0', D, '在 1000 W/m² 时。'], ['每片开路电压', 'voc', 'V', '0.6', '> 0', D, ''], ['串联电池片数', 'cells', '', '1', '1 到 1000', D, ''], ['辐照度', 'g', 'W/m²', '1000', '≥ 0', L, ''], ['串联电阻', 'rs', 'Ω', '0.1', '≥ 0', D, ''], ['并联电阻', 'rsh', 'Ω', '1 kΩ', '> 0', D, ''], ['理想因子', 'n', '', '1.3', '> 0', D, '']])}
${example('找到最大功率点', ['放置一个太阳能电池（cells 36）并在其两端接一个电阻。为电阻设置一个参数扫描，取 <code>5, 10, 20, 40, 80</code>，并运行短瞬态。', '读取电池的功率读数，或用探头测量电压和电流。'], '功率在一个负载值处达到峰值：最大功率点，约为开路电压的 80 %。')}
${facts('hall', 'U', 'VCC, GND, OUT', 'switch (unipolar), latch (bipolar), omni (omnipolar), linear', '近似')}
<p>开关型在高于 bop 时导通（输出低），低于 brp 时关断。锁存型在高于 bop 时导通，低于 -bop 时关断。全极型对任一磁极都响应。线性传感器输出 VCC/2 加上 sens x B，并以 5 V 参考按比例缩放。</p>
${params([['磁场', 'b', 'mT', '0', '任意', L, ''], ['动作点', 'bop', 'mT', '10', '任意', D, ''], ['释放点', 'brp', 'mT', '7（锁存型 -bop）', '低于 bop', D, ''], ['灵敏度', 'sens', 'mV/mT', '14', '任意', D, '线性。'], ['电源电流', 'icc', 'A', '4 mA', '≥ 0', D, ''], ['开漏输出', 'od', '0 / 1', '1（全极型 0）', '', D, '开漏需要上拉。']])}
`;

export const leds = () => `
<h3>LED 组件和显示器</h3>
${facts('led_rgb, led_bar, seg7, seg7x4, ledmatrix', 'LED, DS', 'led_rgb: r, g, b, com. led_bar: a1, k1, a2, k2 … seg7: a … g, dp, com. seg7x4: a … g, dp, d1 … d4. ledmatrix: r1 … r8, c1 … c8.', 'led_rgb, seg7, seg7x4: cc (common cathode), ca (common anode). led_bar: 10, 8, 4. ledmatrix: row_anode, row_cathode', '近似，LED 精确')}
<p>LED 阵列，每个 LED 都按其测试电流下的正向电压拟合，且没有串联电阻：需要像真实电路板一样自行添加电阻。每个 LED 在画布上按其电流成比例发光。多路复用显示器与硬件上的工作方式相同：依次驱动各位的公共端。四位显示器（<code>seg7x4</code>）在各数字位之间共享段引脚，公共端被驱动的那个数字位会点亮，因此扫描显示会同时显示四位数字。</p>
${fig('seg7x4', '四位多路复用显示器示例，显示共享的段线和每位一根选择线。', '', { crop: false })}
${params([['正向电压', 'vf', 'V', '2.0', '> 0', D, '条形、数码管或点阵中的每个 LED。'], ['正向电压，红 / 绿 / 蓝', 'vf_r, vf_g, vf_b', 'V', '2.0, 3.1, 3.1', '> 0', D, 'RGB LED。'], ['测试电流', 'if_test', 'A', '10 mA（RGB 20 mA）', '> 0', D, 'vf 的测量电流，也是满亮度电流。']])}
<h3>灯泡</h3>
${facts('lamp', 'LA', 'a, b', 'lamp (incandescent), neon', '近似，实测 ±0 %')}
<p>白炽灯是钨丝：电阻随温度上升（冷态到热态约 14 倍），温度来自其辐射的功率。它显示真实的浪涌电流。氖灯在 v_strike 时起辉，在 v_maint 时维持。</p>
${params([['额定电压', 'v_rated', 'V', '12', '> 0', D, ''], ['额定功率', 'p_rated', 'W', '5', '> 0', D, ''], ['灯丝时间常数', 'tau', 's', '50 ms', '> 0', D, ''], ['起辉电压', 'v_strike', 'V', '90', '> 0', D, '氖灯。'], ['维持电压', 'v_maint', 'V', '60', '> 0', D, '氖灯。'], ['额定电流', 'i_rated', 'A', '1 mA', '> 0', D, '氖灯。']])}
<h3>可寻址 LED</h3>
${facts('ws2812', 'LED', 'VDD, DOUT, GND, DIN', 'ws2812b (24 bits, GRB), sk6812_rgbw (32 bits)', '近似')}
<p>将 DIN 上的前 24（或 32）个脉冲解码为颜色，然后在 DOUT 上重复后续脉冲，因此 LED 可以级联。长于 t_reset 的低电平会锁存。读数显示锁存的红色、绿色和蓝色。</p>
${params([['每种颜色的 LED 电流', 'i_led', 'A', '12 mA', '≥ 0', D, '满亮度时。'], ['单比特阈值', 't_th', 's', '0.6 µs', '> 0', D, '长于该值的高脉冲为 1。'], ['复位时间', 't_reset', 's', '50 µs', '> 0', D, ''], ['静态电流', 'idd', 'A', '1 mA', '≥ 0', D, '']])}
`;

export const powerIcs = () => `
<h3>电源 IC</h3>
<p>这些是带有真实引脚的稳压器和驱动器：使能、反馈、开关节点、电源良好。与电源模块（${ref('dev-ics#Power block')}）不同，它们像真实芯片一样接线，并带外部分压器、电感和电容。</p>
<h4>LDO 稳压器 IC</h4>
${facts('ldo', 'U', 'fixed3: IN, GND, OUT. adj3 (LM317): ADJ, OUT, IN. en5 (SOT-23-5): IN, GND, EN, NC, OUT. en_pg: IN, OUT, EN, PG, GND. neg3 (79xx): GND, IN, OUT. ams1117: GND, OUT, IN. adj5 (MIC29752): EN, IN, GND, OUT, ADJ.', 'fixed3, adj3, en5, en_pg, neg3, ams1117, adj5', '近似，LM317 实测 ±0.76 %')}
<p>一个调整元件，将输出调节到 vset（可调型则调节到 ADJ 以上的 vref），受 dropout 和电流限制约束，并带小电流泄放、过压钳位和内部 1 MΩ 放电。使能引脚在高于 ven_on 时将其开启。电源良好输出是开漏，在达到目标的 92 % 以上时释放。</p>
${params([['输出电压', 'vset', 'V', '3.3（neg3 5）', '任意（使用其幅值）', D, '固定型。'], ['参考 / ADJ 电压', 'vref', 'V', '1.25（adj5 1.24）', '> 0', D, '可调型：Vout = vref x (1 + R2/R1)。'], ['Dropout', 'vdo', 'V', '0.3（ams1117 和 adj3 1.2）', '≥ 0', D, '在 ilim 时。'], ['电流限制', 'ilim', 'A', '0.6（ams1117 1.0）', '> 0', D, ''], ['静态电流', 'iq', 'A', '50 µA', '≥ 0', D, ''], ['ADJ 引脚电流', 'iadj', 'A', '50 µA', '≥ 0', F, 'adj3。'], ['使能阈值', 'ven_on', 'V', '1.0', '≥ 0', D, ''], ['输出电阻', 'rout', 'Ω', '0.02', '> 0', F, ''], ['ADJ 跨导', 'gm', 'A/V', '10<sup>4</sup>', '> 0', F, 'adj5。']])}
${example('用 LM317 输出 5 V', ['放置一个 LDO IC，变体选 adj3。将 IN 接到 9 V，在 OUT 与 ADJ 之间接一个 240 Ω 电阻，在 ADJ 与地之间接一个 720 Ω 电阻，并加上 100 mA 负载。', '用探头测量 OUT。'], 'OUT 稳定在 1.25 x (1 + 720/240) = 5.0 V。用滑块降低输入电压，一旦进入 dropout，输出会比输入低 1.2 V 并跟随输入。')}
<h4>降压转换器 IC</h4>
${facts('buckic', 'U', 'async, module: VIN, SW, GND, FB, EN, BST. sync: plus PG.', 'async (external diode), sync, module', '近似')}
<p>将 V(FB) 调节到 vref，因此外部电阻分压器决定输出，并从 SW 提供电感电流。默认是平均模型，快速且平滑。将 <b>ripple</b> 设为高于 0.5 可使用开关峰值电流模式形式，它会在瞬态中显示真实的开关节点和纹波。EN 有到 VIN 的上拉，因此悬空的 EN 会使其使能。基准会经过 ss_time 软启动。</p>
${params([['反馈电压', 'vref', 'V', '0.8', '> 0', D, ''], ['开关频率', 'fsw', 'Hz', '500 kHz', '> 0', D, '开关形式。'], ['开关电流限制', 'ilim', 'A', '3', '> 0', D, ''], ['高边 / 低边 Rds(on)', 'ron_hs, ron_ls', 'Ω', '0.1, 0.08', '> 0', D, ''], ['软启动时间', 'ss_time', 's', '1 ms', '≥ 0', D, ''], ['最大占空比', 'dmax', '', '0.95', '0.05 到 1', F, ''], ['使能阈值', 'ven_on', 'V', '1.2', '≥ 0', F, ''], ['静态电流', 'iq', 'A', '0.5 mA', '≥ 0', D, ''],
  ['开关形式', 'ripple', '', '0', '0 到 1', F, '高于 0.5：开关形式。'], ['误差放大器增益', 'kp', 'A/V', '2', '> 0', F, ''], ['死区时间', 'deadtime', 's', '20 ns', '≥ 0', F, 'sync。'], ['反向电流限制', 'ilim_neg', 'A', '0（二极管仿真）', '≥ 0', F, '']])}
<h4>升压转换器 IC</h4>
${facts('boostic', 'U', 'async: SW, GND, FB, EN, VIN. sync: plus VOUT.', 'async (MT3608), sync', '近似')}
<p>峰值电流模式升压：一个从 SW 到地的低边开关，FB 上的 PI 环路，斜率补偿。异步型需要外部二极管。EN 有下拉，因此悬空的 EN 会将其禁用。它在输入高于 2 V 时工作。</p>
${params([['反馈电压', 'vref', 'V', '0.6', '> 0', D, ''], ['开关频率', 'fsw', 'Hz', '1.2 MHz', '> 0', D, ''], ['开关电流限制', 'ilim', 'A', '4', '> 0', D, ''], ['开关导通电阻', 'ron', 'Ω', '0.08', '> 0', D, ''], ['最大占空比', 'dmax', '', '0.9', '0.05 到 0.98', D, ''], ['软启动时间', 'ss_time', 's', '1 ms', '≥ 0', F, ''], ['斜率补偿', 'slope', 'A/s', '0.3 x ilim x fsw', '≥ 0', F, '']])}
<h4>负载开关、eFuse 和理想二极管</h4>
${facts('loadsw', 'U', 'loadsw: VIN, VOUT, ON, GND. efuse: VIN, VOUT, EN, ILIM, GND. ideal_diode: IN, OUT, CE, GND. hiside: IN, OUT, ON, GND.', 'loadsw, efuse, ideal_diode, hiside', '近似')}
<p>一个具有受控输出上升且无反向电流的开关。eFuse 将电流限制为 k_ilim / R_ILIM，并在限流状态持续 t_flt 后关断，直到其使能被重新切换。理想二极管仅正向导通，压降约为 20 mV。</p>
${params([['导通电阻', 'ron', 'Ω', '0.03', '> 0', D, ''], ['输出上升时间', 't_rise', 's', '1 ms', '> 0', D, ''], ['ILIM 常数', 'k_ilim', 'A·Ω', '10<sup>5</sup>', '> 0', F, 'eFuse 限制 = k_ilim / R_ILIM。'], ['ON 阈值', 'von', 'V', '1.0', '≥ 0', D, ''], ['快速输出放电', 'qod', '0 / 1', '1', '', F, '关断时在 VOUT 上接 100 Ω。'], ['故障时间', 't_flt', 's', '1 ms', '> 0', F, 'eFuse。']])}
<h4>锂离子充电器和电池保护</h4>
${facts('charger', 'U', 'tp4056: TEMP, PROG, GND, VCC, BAT, STDBY, CHRG, CE. mcp73831: STAT, VSS, VBAT, VDD, PROG.', 'tp4056, mcp73831', '近似，TP4056 实测 ±0.08 %')}
<p>恒定电流由 PROG 上的电阻设定（I = k_prog / R_PROG），低于 v_trickle 时为涓流，vfloat 处为恒定电压，低于 i_term 时终止。状态输出是开漏：充电时 CHRG 为低，完成时 STDBY 为低。</p>
${params([['调节电压', 'vfloat', 'V', '4.2', '> 0', D, ''], ['PROG 常数', 'k_prog', 'V', '1200（mcp73831 1000）', '> 0', D, ''], ['终止比例', 'i_term', 'x I_chg', '0.1', '0 到 1', D, ''], ['涓流阈值', 'v_trickle', 'V', '2.9', '> 0', D, ''], ['最低输入', 'vin_min', 'V', '4.0', '> 0', F, '']])}
${facts('batprot', 'U', 'OD, CS, OC, TD, VCC, GND', 'none (DW01A class)', '近似')}
<p>过放电或过流时在延迟后将放电 FET 栅极 OD 拉低，过充电时在延迟后将充电 FET 栅极 OC 拉低。</p>
${params([['过充检测', 'v_oc', 'V', '4.25', '> 0', D, ''], ['过放检测', 'v_od', 'V', '2.4', '> 0', D, ''], ['过流检测', 'v_ocp', 'V', '0.15', '> 0', D, '在 CS 上。'], ['延迟', 't_oc, t_od, t_ocp', 's', '80 ms, 40 ms, 10 ms', '≥ 0', D, ''], ['短路阈值', 'v_sc', 'V', '1.35', '> 0', F, '无延迟触发。']])}
<h4>电源模块和离线开关电源</h4>
${facts('psu_module', 'PS', 'dcdc: VIN, GND, VOUT, EN. dcdc_iso: VIN+, VIN-, VOUT+, VOUT-. acdc: L, N, V+, V-.', 'dcdc, dcdc_iso, acdc', '近似')}
<p>一个成品模块：输出为 vout 经 rout 的戴维南等效，输入功率 = 输出功率 / eff，高于 vin_min 时开启。隔离型和交流型将输入与输出隔离。输出没有电流限制。超过 pout 的 110 % 时给出警告。</p>
${params([['输出电压', 'vout', 'V', '5', '任意', D, ''], ['输出功率', 'pout', 'W', '3', '> 0', D, ''], ['效率', 'eff', '', '0.75', '0.05 到 1', D, ''], ['输入范围', 'vin_min, vin_max', 'V', '4.5, 5.5（acdc 85, 265 V RMS）', '', D, ''], ['输出电阻', 'rout', 'Ω', '0.05', '> 0', F, ''], ['纹波', 'ripple, fsw', 'V p-p, Hz', '0.05, 65 kHz', '', D, '']])}
${facts('offline', 'U', 'buck: D, S, FB, BP. flyback: D, S, FB, VDD.', 'buck, flyback', '近似')}
<p>一个平均化的开/关离线开关电源（LNK、TNY 类）：当 FB 低于 vfb 时，从 D 到 S 的开关电流上升，并受 ilim 的一半和 Rds(on) 限制。供电引脚由漏极稳压。</p>
${params([['电流限制', 'ilim', 'A', '0.25', '> 0', D, ''], ['反馈阈值', 'vfb', 'V', '1.65', '> 0', D, ''], ['MOSFET 导通电阻', 'rds_on', 'Ω', '24', '> 0', D, '']])}
<h4>电机驱动器</h4>
${facts('hbridge2', 'U', 'in_in: AIN1, AIN2, BIN1, BIN2, AOUT1, AOUT2, BOUT1, BOUT2, VM, GND, nSLEEP. pwm_dir: AIN1, AIN2, PWMA, BIN1, BIN2, PWMB, STBY, AO1, AO2, BO1, BO2, VM, VCC, GND.', 'in_in (DRV8833, L298), pwm_dir (TB6612)', '近似')}
<p>四个带体二极管和死区的半桥。in_in 每通道真值表：00 滑行，10 正向，01 反向，11 制动。pwm_dir：IN1 与 PWM 正向，IN2 与 PWM 反向，PWM 低电平制动，STBY 低电平关闭一切。过流保护：开关电流高于 ilim 会关闭该桥（给出 W_RATING 警告），并在 1.6 ms 后重试，与 DRV8833 的行为一致。</p>
${params([['输出导通电阻', 'ron', 'Ω', '0.36', '> 0', D, '高边加低边。'], ['过流跳闸', 'ilim', 'A', '2', '> 0', F, '每个开关。桥在 1.6 ms 后重试。'], ['死区时间', 'deadtime', 's', '200 ns', '≥ 0', F, '']])}
${facts('stepdrv', 'U', 'EN, MS1, MS2, MS3, RST, SLP, STEP, DIR, VMOT, GND, 1A, 1B, 2A, 2B, VDD, VREF', 'a4988, drv8825', '近似')}
<p>每个上升的 STEP 边沿使电机沿 DIR 方向移动一个微步。MS1 到 MS3 设置整步到 1/16（A4988）或 1/32（DRV8825）细分。绕组电流按步进角的正弦和余弦变化，并受 VREF / (8 rsense)（A4988）或 VREF / (5 rsense)（DRV8825）限制。将 ripple 设为高于 0.5 可使用斩波形式。</p>
${params([['采样电阻', 'rsense', 'Ω', '0.1', '> 0', D, ''], ['电流限制', 'ilim', 'A', '1', '> 0', D, '未连接 VREF 时使用。'], ['输出导通电阻', 'ron', 'Ω', '0.32', '> 0', D, '斩波形式。'], ['关断时间', 'toff', 's', '20 µs', '> 0', D, ''], ['斩波形式', 'ripple', '', '0', '0 到 1', F, '']])}
`;

export const protection = () => `
<h3>二极管、晶闸管和保护</h3>
<p>二极管按其测试电流下的正向电压拟合，击穿是带动态电阻的平滑钳位。晶闸管在触发后锁存，并保持到电流低于保持电流。</p>
${tbl(['元件', '类型', '引脚', '作用', '参数（默认值）'], [
  ['双向 TVS', '<code>diode</code>，变体 tvs_bi', 'anode, cathode', '在 ± bv 两个方向上钳位。', 'bv (6.8 V), rdyn (0.5 Ω), cj0 (100 pF)'],
  ['桥式整流器', '<code>bridge</code> (D)', 'ac1, ac2, +, -', '四个带反向击穿的二极管。', 'vf (1 V) at if_test (1 A), bv (1000 V), cj0 (20 pF)'],
  ['双二极管', '<code>diode2</code> (D)', 'cc: a1, a2, k. ca: k1, k2, a. series: a, mid, k. dual: a1, k1, a2, k2', '一个封装中的两个二极管。', 'kind (signal: 0.75 V at 10 mA, bv 75 V, or schottky: 0.4 V, bv 30 V), is, n, bv, cj0 (2 pF)'],
  ['ESD 保护阵列', '<code>esd</code> (D)', '1ch: io, gnd. 2ch: io1, io2, gnd. 4ch, 2ch_vbus, 4ch_vbus, usblc6 (6 pins)', '到 gnd 和 VBUS 的引导二极管以及一个 TVS 钳位。', 'vbr (6.5 V), vc (12 V) at ipp (5 A), cj (1 pF) per line'],
  ['恒流二极管', '<code>crd</code> (D)', 'anode, cathode', '在拐点电压以上保持恒定电流。', 'ip (10 mA), vk (2.5 V)'],
  ['SCR', '<code>scr</code> (Q)', 'anode, cathode, gate', '栅极电流高于 igt、电压高于 vdrm 或 dV/dt 高于 dvdt_crit 时触发。高于 ih 时保持。', 'igt (200 µA), ih (5 mA), vtm (1.4 V) at itm (5 A), vgt (0.8 V), vdrm (600 V), dvdt_crit (50 V/µs)'],
  ['TRIAC', '<code>triac</code> (Q)', 'mt1, mt2, gate', '任一符号的栅极电流高于 igt（仅当允许时包括第 4 象限）或电压高于 vdrm 时触发。', 'igt (10 mA), ih (15 mA), vtm (1.5 V) at itm (10 A), vgt (1 V), vdrm (600 V), quadrants (123)'],
  ['DIAC、SIDAC、浪涌抑制器', '<code>diac</code> (D)', 'a, b', '在任一方向上于 vbo 处击穿。', 'vbo (32 V, sidac 120, tss 58), dv fold-back (6 V), ih, ron'],
  ['压敏电阻（MOV）', '<code>mov</code> (RV)', 'a, b', 'I = 1 mA x (V / v1ma)<sup>alpha</sup>。吸收能量超过 e_max 时给出警告。', 'v1ma (470 V), alpha (30), c (100 pF), r_bulk (1 Ω), e_max (10 J)'],
  ['气体放电管', '<code>gdt</code> (GDT)', '2pin: a, b. 3pin: a, b, gnd', '在 v_spark 处打火（快速边沿时更高），辉光，然后在高于 i_glow 时电弧，低于 i_hold 时熄灭。', 'v_spark (90 V), v_arc (15 V), v_glow (0.7 x v_spark), i_glow (0.5 A), i_hold (0.1 A), k_imp (0.1)'],
], 'blocks')}
${example('用 SCR 做撬棒保护', ['放置一个带 1 Ω 串联电阻的 12 V 电源，输出两端跨接一个 SCR，从输出经 100 Ω 到栅极接一个 9.1 V 稳压二极管，并从栅极到阴极接 1 kΩ。', '用滑块缓慢升高电源电压。'], '高于约 9.8 V 时，稳压二极管驱动栅极，SCR 触发并短路输出；它会保持导通，直到电源降到电流低于 ih 的位置。')}
`;

// ------------------------------------------------------------------ transmission lines chapter
export const tline = () => `
<p>传输线以延迟承载波，因此反射、振铃和端接效应会像真实电路板或电缆上一样出现。BetterSPICE 根据几何结构计算线路的阻抗、延迟和损耗，从 PCB 走线到同轴电缆，并用与 ngspice 的 <code>T</code> 元件相同的特征线法进行仿真，包含趋肤效应和介质损耗。</p>
${pair('tline', '一条微带线：横截面、几何结构以及计算得到的 Z0、延迟和损耗。', 'tline-diff', '一对差分微带线：Zdiff、Zcm 和延迟。')}
<h3>两个元件</h3>
${tbl(['元件', '类型', '引脚', '横截面'], [
  ['传输线', '<code>tline</code> (T)', 'A+, A-, B+, B-。A- 和 B- 是每一端的参考（回流）导体。', 'ideal（Z0、延迟）、microstrip、stripline、cpwg（带地的共面波导）、wire（高于地平面）、pair、coax、twisted'],
  ['差分对', '<code>tline_diff</code> (T)', 'A1, A2, B1, B2, refA, refB', 'microstrip、stripline、twisted（高于地平面）、wires（平行、高于地平面）、ideal（Zodd、Zeven）'],
])}
<p>从元件库的 Transmission lines 系列或 ${m('放置', '传输线')} 放置。检查器中的横截面选择器会改变几何结构。更改它会把几何字段重置为该截面的默认值，但保留长度、损耗拟合频率、分段数和参考连接。</p>
<h3>几何字段</h3>
${params([
  ['长度', 'len', 'm', 'ideal 1，PCB 0.1（cpwg 0.05），cables 1', '> 0', D, '每个分段。'],
  ['阻抗 Z0', 'z0', 'Ω', '50', '> 0', D, '理想。'],
  ['速度因子', 'vf', '', '0.66（pair 0.5）', '0 到 1', D, '理想。'],
  ['延迟', 'td', 's', '0（由长度决定）', '≥ 0', D, '理想。优先于 vf。'],
  ['每米串联 R / 并联 G', 'r, g', 'Ω/m, S/m', '0', '≥ 0', D, '理想。'],
  ['奇模 / 偶模 Z0', 'z0o, z0e', 'Ω', '50, 70', '> 0', D, '理想差分对。Zdiff = 2 Zodd，Zcm = Zeven / 2。'],
  ['走线宽度', 'w', 'm', 'microstrip 3 mm，stripline 0.24 mm，cpwg 1 mm，成对 0.15 mm', '> 0', D, ''],
  ['介质高度', 'h', 'm', 'microstrip 1.6 mm，stripline 到每个平面 0.3 mm，cpwg 0.8 mm，wire 5 mm（中心高于平面）', '> 0', D, ''],
  ['间隙或间距', 's', 'm', 'cpwg 到地 0.2 mm，pair 中心到中心 6 mm，PCB 差分对边到边 0.2 mm', '> 0', D, ''],
  ['铜厚', 't', 'm', '35 µm（差分 stripline 18 µm）', '≥ 0', '检查器、铜重选择器', '0 使用零厚度公式且不计导体损耗。1 oz = 34.79 µm。'],
  ['介质 εr', 'er', '', 'FR-4 4.5（stripline 4.2），coax 2.25，twisted 2.3，air 1', '1 到 300', D, ''],
  ['损耗角正切', 'tand', '', 'PCB 0.02，coax 和 twisted 2 x 10<sup>-4</sup>，wires 0', '0 到 1', D, ''],
  ['线径', 'd', 'm', 'wire 和 pair 1 mm，coax 内导体 0.81 mm，twisted 0.511 mm（AWG 24）', '> 0', '检查器、AWG 和 mm² 选择器', ''],
  ['绝缘层', 'ins', 'm', 'twisted 0.2 mm，其他 0', '≥ 0', D, ''],
  ['有效 εr', 'ereff', '', 'twisted 2.0，其他为估算值', '0 到 300', D, '0 表示根据绝缘层估算。'],
  ['介质直径', 'dout', 'm', '2.95 mm', '> d', D, '同轴。'],
  ['屏蔽层厚度', 'tsh', 'm', '0.15 mm', '≥ 0', D, '同轴编织电阻。'],
  ['每米绞合数', 'twist', '1/m', '30', '≥ 0', D, '双绞线。'],
  ['损耗拟合频率', 'floss', 'Hz', '100 MHz', '> 0', D, '瞬态损耗的拟合频率，也是计算器报告损耗的频率。'],
  ['分段数', 'nseg', '', '0（自动）', '0 到 64', D, '有损线会自动分为最多 16 段。'],
  ['参考连接', 'rref', 'Ω', '1 mΩ', '≥ 0', D, '将 A- 连接到 B-。0 会像 SPICE 中一样隔离两端。'],
  ['电阻率', 'rho', 'Ω·m', '1.72 x 10<sup>-8</sup>（铜）', '> 0', F, ''],
])}
<h3>公式</h3>
${tbl(['横截面', '方法'], [
  ['微带线', 'Hammerstad 和 Jensen 公式，含厚度修正。1.6 mm FR-4 上的 3 mm 走线约为 50 Ω。'],
  ['带状线', 'Wheeler 公式，含厚度修正，居中走线。'],
  ['共面波导', '共形映射，带导体背板，零厚度。'],
  ['高于地平面的导线', '空气中 60 acosh(2h / d) Ω，并计入绝缘层的影响。'],
  ['线对、双绞线', '空气中 120 acosh(s / d) Ω。双绞线默认值约为 100 Ω，速度因子为 0.705。'],
  ['同轴电缆', '60 / √εr · ln(dout / d)。默认值为 RG-58：50 Ω，速度因子 0.667。'],
  ['差分微带线', 'Kirschning 和 Jansen。'],
  ['差分带状线', 'Cohn。'],
])}
<p>导体损耗包含直流电阻和一个随 √f 增大的趋肤项。介质损耗通过损耗角正切随频率增大。检查器的 <b>计算值</b> 块显示 Z0（或 Zdiff、Zodd、Zeven 和 Zcm）、εeff、速度因子、每米延迟和总延迟、每米 L、C 和 R，以及拟合频率处的损耗（dB），当公式超出其拟合范围时会给出警告。</p>
${fig('tline-coax', '一根同轴电缆：默认值为 RG-58，约 50 Ω，每米 5 ns。', 'narrow')}
<h3>反射</h3>
${tbl(['远端端接', '往返后返回源端的内容'], [
  ['开路', '阶跃加倍。'], ['短路', '阶跃反相回零。'], ['电阻 ZL', '(ZL - Z0) / (ZL + Z0) 的反射。'], ['匹配（ZL = Z0）', '无反射。'],
])}
${example('观察反射', ['打开 <b>Transmission lines</b> 的开口端示例，或放置一个带 50 Ω 串联电阻的脉冲源、一根 1 m 同轴电缆，远端不接任何东西。', '用探头测量两端，并以 50 ps 最大步长仿真 50 ns。'], '近端阶跃到一半，远端在 5 ns 后跳到完整值，近端在 10 ns 后达到完整值。在远端接 50 Ω，近端只阶跃到一半并保持。')}
<h3>仿真</h3>
${bullets([
  '瞬态：精确的特征线法，与 ngspice 的 T 元件相同。到达的边沿是断点，因此不会被抹平。只有在波传播期间，时间步长才被限制为线路延迟。',
  '损耗：线路被分成若干段，带有集总电阻、趋肤单元和介质单元，并在 floss 处拟合，因此直流电阻和 floss 处的损耗是精确的。',
  'AC：每个频率下精确的有损二端口。',
  'DC：线路是一根带电阻的导线。',
  '短于约 0.2 mm（延迟低于 1 ps）的线路表现为导线，不会减慢仿真。',
  '导出到 ngspice 时为 T、LTRA 或 R、L、C 与 T 元件的梯形网络，因此 Simulate 和网表导出都包含它。',
])}
<p>命令行：<code>bspice tline-calc microstrip w=3m h=1.6m er=4.5 len=0.1</code> 会打印相同的数字，<code>bspice tline-calc board.bsc --part T1</code> 会从电路计算一条线路。<code>3m</code> 表示 3 mm（milli）。</p>
`;
