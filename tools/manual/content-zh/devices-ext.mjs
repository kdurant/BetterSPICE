// The extended device library, grouped into chapters.
import { relays, switches, opto, thermal, freq, motors, audio } from './devices-ext-a.mjs';
import { sensors, leds, powerIcs, protection, tline } from './devices-ext-b.mjs';
import { digitalExt, iface, board, controllers } from './devices-ext-c.mjs';

const intro = s => `<p>${s}参数表使用与 ${'{{ref:dev-passive}}'} 相同的列。每个元件在检查器和“全部参数”里都有带单位的标签字段；传感器的实时激励（光照、温度、场强、应变、距离、负载）是它的主字段，排在列表第一位，并配有一个适合它的滑块范围。显示为 <i>auto</i> 的字段会采用由其他参数推导出的值，直到你手动输入一个值（例如继电器的必须吸合电压是线圈电压的 0.75）。清除该值即可恢复。从元件库放置的变体以它自己的典型值作为初始值，例如 Pt1000 为 1 kΩ，AMS1117 的压差为 1.2 V。从元件库放置的元件可以带自己的初始值，而用元件向导制作的元件则从它的数据手册字段取值（${'{{ref:templates}}'}）。</p>`;
export const other = () => intro('继电器、开关与按钮，电机与执行器，蜂鸣器与扬声器。') + relays() + switches() + motors() + audio();
export const sensorsCh = () => intro('光耦、热学元件、晶体与振荡器、光与磁场传感器、LED 组件、显示器件与灯。') + opto() + thermal() + freq() + sensors() + leds();
export const power = () => intro('稳压器、转换器、充电器与驱动器芯片及其真实引脚，控制器芯片，以及保护器件。') + powerIcs() + controllers() + protection();
export const boardCh = () => intro('电池与超级电容、板级元件、模拟积木模块、传感器模块和射频器件。') + board();
export const ifaceCh = () => intro('电平转换器、总线收发器、隔离器、模拟开关、微控制器、存储器和显示芯片。') + iface();
export { tline, digitalExt };
export const chips = ifaceCh;
