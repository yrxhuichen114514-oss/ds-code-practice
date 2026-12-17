# 数据结构 · 代码默写室

> 在线地址：https://yrxhuichen114514-oss.github.io/ds-code-practice/  
> 源码仓库：https://github.com/yrxhuichen114514-oss/ds-code-practice

一个纯静态的数据结构期末复习网站，根据九次作业里的代码整理。打开网页就能用，不需要注册、不需要后端。

## 现在有什么

- **9 个章节**：顺序表、单链表、多项式相加、顺序栈、链栈与进制转换、循环队列、链队列、数组完全二叉树、链式二叉树。
- **42 道补全题 / 101 个空**：按期末「补全代码」的形式挖空关键条件、循环边界、指针操作和递归调用。
- **17 张学习卡片**：完整关键代码 + 必记点 + 易错点，适合先读后默写。
- **默写练习**：章节练习、全部题目、随机 10 题、只练未掌握；支持顺序/随机。
- **即时判分**：空格、全半角标点、末尾分号做容错；支持等价答案 `accept`。
- **错题本**：答错或看过答案的题自动进入，重练答对后自动移出。
- **进度记录**：已掌握、练习次数、正确率、待复习、章节进度，全部保存在当前浏览器。
- **导出 / 导入进度**：换手机或电脑时可以把学习记录带过去。
- **手机 / 电脑适配 + PWA**：可以添加到主屏幕；支持深色模式。
- **容易更新**：题目和学习内容都在 `data/` 下的两个文件里，改完推送即可更新。

## 文件结构

```text
.
├─ index.html              页面骨架
├─ assets/
│  ├─ app.js               路由、判分、进度、错题本、设置等功能
│  ├─ style.css            响应式样式
│  ├─ icon.svg             站点图标
│  └─ icon-*.png           PWA 图标
├─ data/
│  ├─ bank.js              章节、题目、挖空、答案、解析
│  └─ study.js             学习卡片、必记点、易错点
├─ manifest.webmanifest    PWA 配置
├─ sw.js                   离线缓存（网络优先）
├─ tools/
│  ├─ validate.mjs         题库自检
│  └─ deploy.mjs           GitHub API 发布脚本
└─ README.md
```

## 本地预览

在项目目录打开 PowerShell：

```powershell
python -m http.server 8765 --directory .
```

浏览器打开 <http://127.0.0.1:8765/>。  
不要直接双击 `index.html`，部分浏览器在 `file://` 下会限制 PWA / 存储功能。

## 更新题库 / 学习卡片

内容与页面逻辑分离，日常加题只需要改两个数据文件：

### 加一道补全题

1. 打开 `data/bank.js`，在 `questions` 数组里加一项。
2. 代码里需要挖空的地方写 `[[1]]`、`[[2]]`……；`blanks` 里给出对应编号的答案。
3. 可选字段：`accept`（等价答案数组）、`difficulty`（1–3）、`tags`、`hint`、`explanation`。
4. 把 `meta.version` 加一（例如 `1.0.0` → `1.1.0`），并更新 `meta.updated`。

示例：

```js
{
  id: "sq-insert",
  chapter: "seqlist",
  title: "顺序表插入",
  prompt: "补全插入逻辑。",
  difficulty: 2,
  tags: ["顺序表", "插入"],
  hint: "从表尾开始搬。",
  explanation: "循环要从后往前。",
  code: `void insertSqList(sqList& list, int pos, elemType val) {
    if ([[1]]) return;
    for (int i = list.length - 1; i >= pos - 1; i--) {
        [[2]]
    }
    list.elem[pos - 1] = val;
    list.length++;
}`,
  blanks: [
    { id: "1", answer: "list.length == list.listsize" },
    { id: "2", answer: "list.elem[i + 1] = list.elem[i];" }
  ]
}
```

### 加一张学习卡片

编辑 `data/study.js` 的 `cards` 数组：

```js
{
  id: "linkedlist-reverse",
  chapter: "linkedlist",
  title: "单链表反转",
  summary: "一句话记住做法。",
  points: ["必记点 1", "必记点 2"],
  pitfalls: ["易错点 1"],
  code: `// 完整关键代码`
}
```

`chapter` 必须和 `data/bank.js` 里的章节 id 一致。

### 校验、预览、发布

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

不设置 token 时，也可以直接在 GitHub 网页里上传修改后的 `data/bank.js`、`data/study.js` 等文件。

> 只改题库数据时，页面会通过网络优先的 Service Worker 获取最新文件；手机如果仍是旧内容，刷新或完全关掉页面再打开即可。  
> 如果改了 `index.html`、样式或脚本，建议把 `sw.js` 里的 `CACHE_NAME` 版本号也加一。

## GitHub Pages 设置

- 仓库：`main` 分支；Pages 来源为 `main` / `(root)`。
- 主分支根目录就是网站，没有构建步骤。
- 首次部署后等待 1–3 分钟，再打开 GitHub Pages 地址。

## 学习记录说明

- 记录使用 `localStorage` 保存，键名为 `ds-code-practice-v1`。
- 不同浏览器、不同设备之间不会自动同步；用设置里的「导出进度 / 导入进度」迁移。
- 设置页可清空记录；清空后不可恢复。

## 已做的检查

- `node tools/validate.mjs`：9 章 / 42 题 / 101 空 / 17 张学习卡片，全部通过。
- 无头 Edge 真实渲染：桌面 1440×1000、手机 390×844。
- 交互测试：章节练习、判对、判错、提示、看答案、再试一次、错题重练、错题清空、设置弹窗、深色模式、搜索过滤。
- 控制台无报错。

## 备注

当前题库范围来自现有九次作业。后续老师给出新作业、新题型或明确考试范围后，按上面的方式继续加题即可；如果新增了图、查找、排序等章节，也可以继续沿用同一个数据格式。
