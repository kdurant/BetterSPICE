// Dynamic English strings that cannot be looked up word for word: counts, file names, units.
// Each pattern is tried only when the exact catalog has no entry. Keep them narrow: a wrong
// pattern could translate something the user wrote (part names, net names, note text).
export const ZH_PATTERNS: [RegExp, string][] = [
  // examples browser
  [/^Search (\d+) example circuits?$/, '搜索 $1 个示例电路'],
  [/^(\d+) results? · Up and Down to browse · Left and Right to change category · Enter opens in a new tab · Shift Enter replaces$/,
    '$1 条结果 · ↑↓ 浏览 · ←→ 切换分类 · Enter 在新标签页打开 · Shift+Enter 替换当前电路'],
  [/^(\d+) results?$/, '$1 条结果'],
  [/^No example matches “(.*)”\.$/, '没有匹配“$1”的示例。'],
  [/^Nothing matches “(.*)”\.$/, '没有匹配“$1”的内容。'],
  // examples browser footer
  [/^Up and Down to browse · Left and Right to change category · Enter opens in a new tab · Shift Enter replaces$/,
    '↑↓ 浏览 · ←→ 切换分类 · Enter 在新标签页打开 · Shift+Enter 替换当前电路'],
  // minimap and status fragments
  [/^(\d+) parts? · (\d+)%$/, '$1 个元件 · $2%'],
  [/^(\d+) parts?$/, '$1 个元件'],
  // common counts
  [/^(\d+) examples?$/, '$1 个示例'],
  [/^(\d+) items?$/, '$1 项'],
  [/^(\d+) results? found$/, '找到 $1 条结果'],
  [/^(\d+) of (\d+)$/, '$1 / $2'],
  // tabs and file state
  [/^Saved (.+)$/, '已保存 $1'],
  [/^Saved as (.+)$/, '已另存为 $1'],
  [/^Downloaded a copy of (.+)\. This browser cannot save in place\.$/, '已下载 $1 的副本。此浏览器无法原地保存。'],
  [/^Could not load (.+)$/, '无法加载 $1'],
  [/^Copied (\d+) items?$/, '已复制 $1 项'],
  [/^Theme: (.*)$/, '主题：$1'],
  // timebase / speed
  [/^Timebase (.+)$/, '时基 $1'],
  [/^(\d+)× speed$/, '$1× 速度'],
  // "1,000 examples" style
  [/^([\d,.]+) examples$/, '$1 个示例'],
  [/^([\d,.]+) parts$/, '$1 个元件'],
  [/^([\d,]+) in the part library$/, '元件库中有 $1 个'],
  [/^([\d,.]+) groups?$/, '$1 组'],
  [/^([\d,.]+) symbols?$/, '$1 个符号'],
  [/^([\d,]+) threads?$/, '$1 线程'],
  [/^Filter (\d+) parts \(id, type, value\)$/, '筛选 $1 个元件（id、类型、数值）'],
  [/^(\d+) isolated$/, '$1 路隔离'],
  [/^(\d+) bussed$/, '$1 路总线'],
  [/^Update ([\d.]+)\/s$/, '刷新 $1/s'],
  [/^([\d.]+) \(browser\)$/, '$1（浏览器）'],
  [/^([\d,]+) settings?, ([\d,]+) needed, ([\d,]+) variants?$/, '$1 项设置，需要 $2 项，$3 个变体'],
  [/^([\d,]+) settings?, ([\d,]+) needed$/, '$1 项设置，需要 $2 项'],
  [/^([\d,]+) settings?$/, '$1 项设置'],
  [/^Writes (.+)$/, '写入 $1'],
  [/^Auto (.+)$/, '自动 $1'],
  [/^Search ([\d,]+) models, parts$/, '搜索 $1 个模型、元件'],
  [/^Search ([\d,]+) parts?$/, '搜索 $1 个元件'],
  [/^Search (.+): part number, maker or words$/, '搜索 $1：料号、厂商或关键词'],
  [/^(.+) runs it from now on · (.+) opens this setup · 按 Esc 关闭 · 按 Enter 运行$/,
    '$1 从现在起直接运行 · $2 打开此设置 · 按 Esc 关闭 · 按 Enter 运行'],
  [/^Auto, from the circuit: (.+?)\. (\d+) points per time constant of (.+?) \((.+?)\)\. Type a value to set your own\.$/,
    '自动，由电路决定：$1。每个时间常数（$3，$4）取 $2 个点。输入数值可自行设置。'],
  // status-bar hint (the keys can be rebound, so match the words)
  [/^(.+) run · \. step · (.+) place · (.+) everything · (.+) examples$/,
    '$1 运行 · . 单步 · $2 放置 · $3 所有命令 · $4 示例'],
  // engine state, one text node: "Live MNA · JS · running"
  [/^Live MNA · (JS|WASM|native) · idle$/, '实时 MNA · $1 · 空闲'],
  [/^Live MNA · (JS|WASM|native) · halted$/, '实时 MNA · $1 · 已停止'],
  [/^Live MNA · (JS|WASM|native) · running$/, '实时 MNA · $1 · 运行中'],
  [/^Live MNA · (JS|WASM|native) · paused$/, '实时 MNA · $1 · 已暂停'],
  // example tab suffixes
  [/^· example$/, '· 示例'],
  [/^· not saved$/, '· 未保存'],
];
