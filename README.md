# 数据结构 · 期末刷题室

> 在线地址：https://yrxhuichen114514-oss.github.io/ds-code-practice/  
> 源码仓库：https://github.com/yrxhuichen114514-oss/ds-code-practice

纯静态的数据结构期末复习网站。打开网页就能用，不需要注册、不需要后端。

## 现在有什么

- **期末题库 37 题**：来自《数据结构与算法》复习练习题（2026—2027 学年第一学期），覆盖线性表、栈和队列、树和二叉树、图、算法设计。
- **全部参考答案**：37 题都由 AI 根据题目整理；简答、画图、计算、Huffman、图算法、C 语言算法设计都给出完整过程。
- **刷题模式**：按模块/状态筛选，开始顺序刷题；先看题、再看参考答案，最后自评「我掌握了 / 需再看」。中途可退出再继续。
- **错题与待复习**：题库里标为「需再看」的题会进入错题页，可重练全部或单题重练；答完自动移出。
- **复习要点**：4 条通用答题方法 + 12 张考法复习卡，整理公式、操作步骤、模板和易错点。
- **17 个算法动画**：顺序表插入/删除、单链表插入/删除、顺序栈/链栈、循环队列/链队列、二叉树先序/中序/后序、Huffman、G1 的 DFS/BFS、G2 的 Prim/Kruskal、G3 的 Dijkstra。支持播放/暂停、上一步/下一步、重播、0.25×/0.5×/0.75×/1×/1.5×/2×。
- **画图答案**：每个动画都能一键跳到结果帧；另有「画图答案」画廊，汇总 17 个动画结果和 5 张题库树图，共 22 张。
- **按题型准备**：首页新增「按题型拿分」入口——算法理解（画图）10′×3、算法应用（含画图）15′×2、简答题 25′、编程 15′。
- **自动生成的图**：G1/G2/G3、最小生成树、遍历还原树、Huffman 树、数组完全二叉树都在页面里直接画出。
- **作业补充练习**：保留九次作业的 42 道代码填空题、17 张代码卡片和原来的错题本，作为代码手感练习。
- **进度记录**：题库自评、代码填空记录、待复习、章节进度保存在当前浏览器本地。
- **导出 / 导入进度**：换手机或电脑时可以把学习记录带过去。
- **手机 / 电脑适配 + PWA**：可添加到主屏幕；支持深色模式；断网也能打开已缓存页面。

## 文件结构

```text
.
├─ index.html              页面骨架
├─ assets/
│  ├─ app.js               路由、题库、复习、动画播放器、判分、进度、错题、设置
│  ├─ style.css            响应式样式
│  ├─ icon.svg             站点图标
│  └─ icon-*.png           PWA 图标
├─ data/
│  ├─ exam.js              期末题库 37 题、答案、图、元信息
│  ├─ review.js            复习指南与 12 张复习卡片
│  ├─ anim.js              17 个动画的帧数据与 5 张题库画图结果
│  ├─ bank.js              作业代码填空（补充）
│  └─ study.js             作业代码卡片（补充）
├─ manifest.webmanifest    PWA 配置
├─ sw.js                   离线缓存（网络优先）
├─ tools/
│  ├─ validate.mjs         数据结构、图引用、题号等自检
│  └─ deploy.mjs           GitHub API 发布脚本
└─ README.md
```

## 本地预览

```powershell
python -m http.server 8765 --directory .
```

浏览器打开 <http://127.0.0.1:8765/>。  
不要直接双击 `index.html`，部分浏览器在 `file://` 下会限制 PWA / 存储功能。

## 更新期末题库

主要改 `data/exam.js`。文件顶部有一组块类型辅助函数：

```js
P('一段文字')                 // 普通段落，可以带 <code>、<strong> 等 HTML
H('（1）小标题')              // 小标题
LIST(['要点 1', '要点 2'])    // 无序列表；第二个参数传 true 是有序列表
F('公式一\n公式二')           // 公式块
PRE(`等宽示意图`)             // 等宽块
TABLE(['表头'], [['单元格']]) // 表格
CODE(`参考代码`)              // 代码块（带行号、语法高亮）
DIAGRAM('g1')                 // 引用 figures 里的图
NOTE('info', '标题', '提示文字') // 提示框，tone 可为 info / warn / success
```

新增题目时在 `questions` 里加一项，至少包含：

- `id`、`number`、`section`：题目 id、题号、所属模块；
- `title`、`types`、`tags`：标题、题型、标签；
- `prompt`：题面块数组；
- `answer`：参考答案块数组。

新增图时放到 `DS_EXAM.figures`：

- 图：`{ type: 'graph', nodes: [{ id, x, y }], edges: [{ from, to, w }], directed?: true }`；
- 树：`{ type: 'tree', root: { label, left, right, leaf?: true }, edgeLabels?: true }`。

新增模块时同时更新 `sections`。改完把 `meta.version` 加一、更新 `meta.updated`。

### 更新复习要点

编辑 `data/review.js`：

- `guide`：通用答题方法卡片；
- `cards`：每个模块的复习要点；`section` 要和 `data/exam.js` 的模块 id 一致，`questionIds` 填对应题号。

### 更新动画与画图答案

动画帧在 `data/anim.js`：

- `scenarios[]`：每个场景有 `id`、`title`、`section`、`questionNumbers`、`description`、`frames`、`resultIndex`；
- `resultIndex` 指向「画图结果」帧，动画页的「看画图结果」按钮会跳到这一帧；
- `extraResults[]`：不属于动画、但需要放进画图答案画廊的题库图；
- 每个 `frames` 里可用的 `kind`：`array`、`list`、`stack`、`queue`、`boxes`、`tree`、`graph`、`dijkstra`。

题库题卡会自动读取 `questionNumbers`，在题号下显示「看动画」入口。

### 作业补充内容

`data/bank.js` 是原来的 42 道代码填空题，`data/study.js` 是 17 张代码卡片。它们不属于期末题库，但保留作补充。格式与之前相同：

- 代码填空：代码里写 `[[1]]`、`[[2]]`，`blanks` 给出答案；
- 代码卡片：`code` + `points` + `pitfalls`。

## 校验、预览、发布

```powershell
node tools\validate.mjs
python -m http.server 8765 --directory .
```

发布到 GitHub Pages（需要自己的 token）：

```powershell
$env:GITHUB_TOKEN = "你的 token"
$env:NODE_USE_ENV_PROXY = "0"
node tools\deploy.mjs
```

不设置 token 时，也可以直接在 GitHub 网页里修改或上传对应文件。

> 只改题库/复习数据时，网络优先的 Service Worker 会获取最新文件；手机如果仍是旧内容，刷新或完全关掉页面再打开即可。  
> 如果改了 `index.html`、样式、脚本或 `sw.js`，把 `sw.js` 里的 `CACHE_NAME` 版本号也加一。

## GitHub Pages 设置

- 仓库：`main` 分支；Pages 来源为 `main` / `(root)`。
- 主分支根目录就是网站，没有构建步骤。
- 首次部署后等待 1–3 分钟，再打开 GitHub Pages 地址。

## 学习记录说明

- 记录使用 `localStorage` 保存，键名仍为 `ds-code-practice-v1`，旧版本代码填空进度会保留。
- 题库自评：`mastered`（已掌握）/ `review`（需再看）；题库刷题轮次也会本地保存。
- 不同浏览器、不同设备之间不会自动同步；用设置里的「导出进度 / 导入进度」迁移。
- 设置页可清空记录；清空后不可恢复。

## 已做的检查

- `node tools/validate.mjs`：期末题库 37 题 + 12 张复习卡片 + 17 个动画 / 22 张画图结果 + 作业补充 42 题 / 101 空，全部通过。
- 无头 Edge 真实渲染：桌面 1440×1000、手机 390×844。
- 动画测试：17 个场景逐帧播放检查、播放/暂停、速度切换、画图结果跳转、题库题卡直达动画、移动端场景自动定位。
- 交互测试：题库列表、搜索、筛选、开始刷题、展开答案、自评、下一题、错题回炉、复习筛选、首页进度、设置弹窗。
- 图与动画状态：G1/G2/G3、最小生成树、Huffman 树、数组完全二叉树，以及访问/选中/舍弃边的状态均正常渲染。
- 控制台无报错。

## 备注

参考答案由 AI 根据 PDF 题目整理。主观题请先自己写，再对照参考答案；只要思路、步骤、边界和复杂度一致即可，表述不要求完全相同。发现答案偏差可以直接让助手修正。
