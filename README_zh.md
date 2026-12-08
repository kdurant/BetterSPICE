# BetterSPICE（简体中文）

[English README](README.md) · **简体中文**

<p align="center">
  <img src="docs/readme/brand/betterspice-banner.svg" width="100%" alt="BetterSPICE，实时电路仿真器">
</p>

<p align="center">
  <b>一边画电路，一边运行仿真；需要精确数值时，再交给 ngspice 校验。</b><br>
  导线用颜色表示电压，圆点表示电流，微控制器可以直接在电路里运行你的程序。<br>
  按一个键，同一张原理图就能跑完整的瞬态、AC 或 DC 分析。<br>
  原生支持 Windows、macOS 和 Linux。
</p>

<p align="center">
  <img src="docs/readme/brand/badge-engine.svg" alt="引擎：Rust 与 WebAssembly">
  <img src="docs/readme/brand/badge-systems.svg" alt="支持 Windows、macOS 和 Linux">
  <img src="docs/readme/brand/badge-status.svg" alt="版本：1.1.0">
  <br>
  <img src="docs/readme/brand/badge-ngspice.svg" alt="4,647 个信号全部在 ngspice 容差范围内">
  <img src="docs/readme/brand/badge-models.svg" alt="160,784 个厂商模型">
  <img src="docs/readme/brand/badge-examples.svg" alt="1,000 个示例">
</p>

<p align="center">
  <b>在浏览器中直接运行完整应用：<a href="https://app.bspicesim.com">app.bspicesim.com</a></b>（免费，无需安装）
</p>

<p align="center">
  <b>网站：<a href="https://bspicesim.com">bspicesim.com</a></b> ·
  <a href="https://bspicesim.com/manual/">在线手册</a> ·
  <a href="https://bspicesim.com/calculators.html">计算器</a>
</p>

## 目录

- [中文界面](#中文界面)
  - [切换语言](#切换语言)
  - [当前覆盖范围](#当前覆盖范围)
  - [翻译文件](#翻译文件)
  - [上游同步](#上游同步)
  - [已知限制](#已知限制)
- [功能](#功能)
- [获取与安装](#获取与安装)
- [从源码构建](#从源码构建)
- [项目结构](#项目结构)
- [精度与验证](#精度与验证)
- [许可证](#许可证)
- [相关链接](#相关链接)

---

## 中文界面

本分支（`chinese-ui`）在保持上游英文源码不变的前提下，增加了简体中文界面，包括菜单、工具栏、面板、对话框、分析设置，以及全部 1,000 个示例的名称和简介。

### 切换语言

- **菜单**：`View > Language > 中文 / English`
- **URL**：`?lang=zh` 或 `?lang=en`
- **构建配置**：在 `ui/.env.local` 中设置 `VITE_BSPICE_LANG=zh`
- **记忆选择**：菜单中的选择保存在 `localStorage` 的 `bs.lang`，下次启动保持

英文仍是默认语言；自动化测试和 `?e2e` 运行默认使用英文，除非 URL 显式指定 `?lang=zh`。

### 当前覆盖范围

| 内容 | 状态 |
|---|---|
| 主界面、菜单、工具栏、面板、对话框 | 约 950 条中文词条 |
| 示例浏览器名称和简介 | 1,000 / 1,000 条 |
| 示例画布说明 | Basics 分类 31 个示例、100 条说明 |
| 命令面板搜索 | 支持中文搜索 |
| 示例浏览器搜索 | 支持中文搜索 |
| 其他 39 个分类的画布详细说明 | 暂为英文，可按分类逐步补充 |

界面翻译不会改动用户电路中的网络名、文本、元件值或料号；画布上的用户内容不会被自动翻译。

### 翻译文件

```
ui/src/i18n/
├── index.ts                 # 语言信号、DOM 翻译、持久化
├── patterns.ts              # 带数字/动态内容的字符串规则
├── examples.ts              # 示例名称、简介、画布说明的本地化
├── README.md                # 翻译维护说明
└── zh/
    ├── ui.json              # 主界面词条
    ├── examples/*.json      # 按示例分类存放名称和简介
    └── notes/*.json         # 按示例分类存放画布说明
```

新增界面词条时，在 `zh/ui.json` 中写入英文原文到中文的映射：

```json
{
  "Save as…": "另存为…"
}
```

带变量的字符串在 `patterns.ts` 中增加规则，例如：

```ts
[/^(\d+) results?$/, '$1 条结果'],
```

示例名称/简介：

```json
{
  "filters/rc-low-pass.bsc": {
    "name": "RC 低通滤波器",
    "description": "……"
  }
}
```

画布说明使用完整的英文原文（包括换行）作为键，存放于 `zh/notes/<分类>.json`。

### 上游同步

`examples/index.json`、`examples/**/*.bsc` 和绝大部分上游源码都未修改。中文层只在 4 个位置接入：

1. `ui/src/main.tsx`、`ui/src/viewer/main.tsx`
2. `ui/src/shell/coreCommands.ts`（View > Language）
3. `ui/src/panels/examples/data.ts`（示例列表和示例文档本地化）
4. `ui/src/shell/Palette.tsx`（中文命令搜索）

上游新增的文案如果没有对应词条，会安全地回退为英文，不会阻止构建。同步后可用下面的命令检查示例覆盖率，以及画布说明的英文键是否仍与 `.bsc` 文件匹配：

```bash
node tools/i18n-check.mjs
```

输出示例：

```
examples: 1000, translated: 1000, missing: 0
canvas notes: 100, unmatched keys: 0
```

### 已知限制

- 其他分类的示例画布说明仍为英文。
- 少量很长的动态提示、厂商模型描述和料号保持英文。
- 已经打开的示例在切换语言后需要重新打开，画布说明才会切换。
- 中文界面是本分支新增的能力，上游英文 README 仍是项目的权威说明。

---

## 中文用户手册（PDF）

本分支提供独立的中文用户手册：

- [BetterSPICE-User-Manual-zh.pdf](docs/manual/BetterSPICE-User-Manual-zh.pdf)
- 构建源文件：`tools/manual/content-zh/`
- 构建命令：`BS_MANUAL_LANG=zh CHROME=/path/to/chrome node tools/manual/build.mjs`

手册截图沿用英文界面，正文、目录、索引、PDF 书签和元数据为简体中文。界面控件名保留英文，便于与截图对照；应用界面本身可在 `视图 > 语言` 中切换为中文。

## 功能

### 实时视图

电路一旦有电源和地就开始运行。导线颜色表示电压，圆点表示电流，示波器和每个元件的电压、电流、功率随着编辑实时更新。

- **1–4** 切换时间基；**Ctrl+R** 运行/暂停
- 拖动滑块时数值按真实时间连续变化，而不是每帧跳一次
- 运行时修改电容值会保持其电压，修改电感值会保持其电流
- 大电路可切换到原生引擎，状态栏显示 `Live MNA · native`
- **View > Tolerance band** 可在实时视图中显示元件容差造成的波形范围
- **View > Live look** 可在 New 与 Classic 两种电压配色之间切换

### 精确分析

选中原理图后直接按 **F5**，即可运行精确的瞬态分析；同一套界面还提供：

| 快捷键 | 分析 |
|---|---|
| **F5** | 瞬态（Transient） |
| **F7** | AC 扫描 |
| **F8** | DC 扫描 |
| **F9** | 工作点 |
| **Shift+F7** | 参数扫描 / 温度扫描 / 角点 |
| **Shift+F8** | FFT |
| **Shift+F9** | 容差（蒙特卡洛 / 最坏情况） |

此外还有噪声、零极点和环路增益分析。结果支持游标读数、FFT、逻辑分析、测量限值和报告导出。

### 元件与模型

- 约 **160,784** 个厂商 SPICE 模型，来自 70 多家制造商
- **132** 种元件类型，覆盖从电阻到步进电机驱动
- 数据手册曲线编辑：电容直流偏置、电感随电流饱和、LED I-V、基准随温度变化等
- 支持 Datasheet checked、Unverified、Corrected from datasheet 等模型状态标记
- 保险丝、TVS、ESD、晶闸管、继电器等真实器件模型

### 示例

按 **E** 打开示例浏览器。1,000 个示例分为约 40 个分类，覆盖：

- 基础电路、滤波器、二极管电路、电荷泵
- 开关变换器、线性稳压器、运放电路、振荡器
- 晶体管放大器、电源与驱动、数字与混合信号
- 传感器、传输线、电池与充电、机电
- 保护、接口、定时、显示、音频、射频
- 组合逻辑、锁存器与触发器、计数器、状态机、逻辑门系列
- 数据转换器、PLL 与时钟、控制系统、电机、LED 驱动等

每个示例都带有画布说明，解释它做什么、如何工作、观察什么、可以尝试什么。

### 微控制器与 AI

- 微控制器程序可以直接在电路中运行，支持 Arduino 风格代码和 STM32 HAL 导出
- MCU 调试器支持断点、单步、继续和变量查看
- AI 代理可以通过 MCP 在同一张原理图上工作，所有编辑都走与手工操作相同的文档操作

### 计算器

**Ctrl+Shift+C** 打开 17 个计算器，覆盖电路、元件、PCB 和单位换算。每个计算器都有 Simple 和 Advanced 视图，Advanced 视图可以放置它计算出的电路并直接在仿真器中验证。

### 导入

支持导入：

- KiCad
- EasyEDA Pro
- LTspice
- Altium
- Multisim
- SPICE 网表（`.cir`、`.net`、`.sp`、`.spi`、`.spice`、`.ckt`）

---

## 获取与安装

完整的下载列表、文件大小、校验和与更新包在 [Releases](https://github.com/arwidcool/BetterSPICE/releases) 页面。

| 系统 | 形式 |
|---|---|
| **Windows 10/11 x64** | Full Setup（含模型库）或 Setup |
| **macOS 11+（Apple Silicon）** | Full `.pkg` 或 `.dmg` |
| **Ubuntu / Debian** | Full `.deb` 或普通 `.deb`，模型库可后装 |
| **Arch Linux** | `betterspice`、`betterspice-full`、`betterspice-models` |
| **NixOS / Nix** | Flake 或预构建 closure |
| **任意 Linux x86-64** | AppImage（Full 或普通版） |

安装细节见 [docs/INSTALL.md](docs/INSTALL.md)，十分钟快速上手见 [docs/QUICK_START.md](docs/QUICK_START.md)。

> 安装包目前没有代码签名。Windows SmartScreen 会提示一次；macOS 首次启动时需要在“系统设置 > 隐私与安全性”中允许打开。

### 浏览器中运行

[app.bspicesim.com](https://app.bspicesim.com) 是同一套程序在浏览器中的版本，使用内置引擎，免费且无需安装。

浏览器版包含编辑器、实时视图、示波器、逻辑分析仪、检查器、瞬态/AC/DC/噪声/零极点/环路增益/FFT、容差分析、微控制器、计算器、元件向导以及大部分示例。

桌面版额外提供：

- 完整的 160,784 个厂商模型库和 ngspice
- 原地保存到本地文件夹
- 完整的 HTML 报告
- AI 代理与 MCP 服务器
- 大电路的原生引擎加速

---

## 从源码构建

### 浏览器 UI

需要 Node.js 20+。只有引擎改动时才需要 Rust 和 `wasm-pack`。

```bash
cd ui
npm install
npm run dev            # http://localhost:5173
```

### 桌面应用

```bash
cd ui
export TAURI_APP_PATH=../src-tauri
npm run tauri dev
```

Windows PowerShell：

```powershell
cd ui
$env:TAURI_APP_PATH = "../src-tauri"
npm run tauri dev
```

### 测试

```bash
# quick、prerelease 或 weekly（完整测试），生成 JSON 和 HTML 报告
python tools/test/run_tier.py quick
```

完整环境搭建（ngspice、命令行和 MCP）见 [docs/GETTING_STARTED.md](docs/GETTING_STARTED.md)。

---

## 项目结构

| 路径 | 内容 |
|---|---|
| `crates/bs-engine` | 仿真引擎：实时瞬态、工作点、瞬态、AC、DC 和所有器件 |
| `crates/bs-wasm` | 编译为 WebAssembly 的引擎，供页面使用 |
| `crates/bs-live` | 桌面应用中用于大电路的原生实时引擎 |
| `crates/bs-cli` | `bspice` 命令行、MCP 服务器和浏览器中继 |
| `crates/bs-ngspice` | ngspice 共享库加载器 |
| `crates/bs-verify` | 引擎与 ngspice 的逐信号对比和报告 |
| `crates/bs-models` | 厂商 SPICE 模型解析与转换 |
| `crates/bs-import` | KiCad、EasyEDA Pro、LTspice、Altium、Multisim 和 SPICE 导入 |
| `crates/bs-parts` | `.bspart` 元件标准与快速建模 |
| `crates/bs-update` | 签名补丁和更新检查 |
| `src-tauri` | 桌面外壳和控制 API |
| `ui` | Preact + TypeScript 用户界面 |
| `examples` | 示例电路（`.bsc`） |
| `parts` | `.bspart` 元件库和模板 |
| `verification` | 与 ngspice、闭式解和数据手册窗口对比的验证套件 |
| `docs` | 设计文档、安装说明、用户指南和手册 |
| `tools/test` | 测试套件运行器 |

更完整的代码地图和六条真实代码路径见 [CODEBASE.md](CODEBASE.md)。

---

## 精度与验证

- **5,767 / 5,767** 个信号（455 个测试电路）通过
- **4,647 / 4,647** 个信号在 ngspice 容差范围内
- 实时视图与 Simulate 在相同步长下给出相同数值
- 每个示例都可打开并运行，每种元件类型至少出现在三个示例中

验证套件可通过 `bspice verify verification/circuits` 重新运行。

---

## 许可证

BetterSPICE 采用 [GNU Affero General Public License v3.0 with the Commons Clause](LICENSE) 源码可见许可证。

- 可自由使用，包括工作和商业环境；可以用它设计和销售产品。
- 可以分叉、修改和分享，免费。任何包含或基于 BetterSPICE 代码的作品，必须以相同许可证公开源代码，作为服务运行时也一样。
- 不允许销售 BetterSPICE：包括程序本身、修改版本，以及基于它的付费服务或付费支持。
- 保留版权声明，并在“关于”中注明 “Based on BetterSPICE”。修改版本必须声明已修改。BetterSPICE 名称只能用于如实说明作品基于它。
- 你的电路、元件、结果、报告和导出文件归你所有，许可证不覆盖它们。

厂商模型库不在此许可证范围内，每个模型仍受其制造商条款约束。

---

## 相关链接

- [项目网站](https://bspicesim.com)
- [在线手册](https://bspicesim.com/manual/)
- [在线计算器](https://bspicesim.com/calculators.html)
- [浏览器版应用](https://app.bspicesim.com)
- [GitHub Releases](https://github.com/arwidcool/BetterSPICE/releases)
- [English README](README.md)
- [中文界面维护说明](ui/src/i18n/README.md)
- [代码结构说明](CODEBASE.md)
- [开始开发](docs/GETTING_STARTED.md)

---

<sub>本文件是项目的中文说明，重点补充了本分支的中文界面与上游同步方式。功能细节、发布说明和许可证以英文 [README.md](README.md) 与 [LICENSE](LICENSE) 为准。</sub>
