// 题库自检：node tools/validate.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'data', 'bank.js'), 'utf8'), context, { filename: 'data/bank.js' });
vm.runInContext(fs.readFileSync(path.join(root, 'data', 'study.js'), 'utf8'), context, { filename: 'data/study.js' });
vm.runInContext(fs.readFileSync(path.join(root, 'data', 'exam.js'), 'utf8'), context, { filename: 'data/exam.js' });
vm.runInContext(fs.readFileSync(path.join(root, 'data', 'review.js'), 'utf8'), context, { filename: 'data/review.js' });
vm.runInContext(fs.readFileSync(path.join(root, 'data', 'anim.js'), 'utf8'), context, { filename: 'data/anim.js' });

const bank = context.window.DS_BANK;
const study = context.window.DS_STUDY;
const exam = context.window.DS_EXAM;
const review = context.window.DS_REVIEW;
const anim = context.window.DS_ANIM;
const errors = [];
const fail = (message) => errors.push(message);

if (!bank || !Array.isArray(bank.questions) || !Array.isArray(bank.chapters)) {
  fail('data/bank.js 没有导出有效的 DS_BANK');
}
if (!study || !Array.isArray(study.cards)) {
  fail('data/study.js 没有导出有效的 DS_STUDY');
}
if (!exam || !Array.isArray(exam.questions) || !Array.isArray(exam.sections)) {
  fail('data/exam.js 没有导出有效的 DS_EXAM');
}
if (!review || !Array.isArray(review.cards) || !Array.isArray(review.guide)) {
  fail('data/review.js 没有导出有效的 DS_REVIEW');
}
if (!anim || !Array.isArray(anim.scenarios) || !Array.isArray(anim.extraResults)) {
  fail('data/anim.js 没有导出有效的 DS_ANIM');
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const chapterIds = new Set();
bank.chapters.forEach((chapter, index) => {
  if (!chapter.id || chapterIds.has(chapter.id)) fail(`章节 id 重复或为空：${chapter.id}`);
  chapterIds.add(chapter.id);
  if (chapter.num !== index + 1) fail(`章节编号不连续：${chapter.id} 的 num=${chapter.num}`);
  ['title', 'subtitle', 'source', 'blurb'].forEach((key) => {
    if (!chapter[key]) fail(`章节 ${chapter.id} 缺少 ${key}`);
  });
});

const questionIds = new Set();
let blankCount = 0;
bank.questions.forEach((question) => {
  if (!question.id || questionIds.has(question.id)) fail(`题目 id 重复或为空：${question.id}`);
  questionIds.add(question.id);
  if (!chapterIds.has(question.chapter)) fail(`题目 ${question.id} 的章节不存在：${question.chapter}`);
  ['title', 'prompt', 'code', 'hint', 'explanation'].forEach((key) => {
    if (!question[key]) fail(`题目 ${question.id} 缺少 ${key}`);
  });
  if (!Array.isArray(question.blanks) || !question.blanks.length) {
    fail(`题目 ${question.id} 没有 blanks`);
    return;
  }
  const blankIds = new Set();
  question.blanks.forEach((blank) => {
    if (!blank.id || blankIds.has(blank.id)) fail(`题目 ${question.id} 的空 id 重复或为空：${blank.id}`);
    blankIds.add(blank.id);
    if (!blank.answer) fail(`题目 ${question.id} 的第 ${blank.id} 空没有答案`);
    if (blank.accept && !Array.isArray(blank.accept)) fail(`题目 ${question.id} 的 accept 不是数组`);
    blankCount += 1;
  });
  const codeIds = new Set([...question.code.matchAll(/\[\[(\d+)\]\]/g)].map((match) => match[1]));
  codeIds.forEach((id) => {
    if (!blankIds.has(id)) fail(`题目 ${question.id} 的代码占位 [[${id}]] 没有对应答案`);
  });
  blankIds.forEach((id) => {
    if (!codeIds.has(id)) fail(`题目 ${question.id} 的第 ${id} 空在代码里没有占位`);
  });
});

const cardIds = new Set();
study.cards.forEach((card) => {
  if (!card.id || cardIds.has(card.id)) fail(`学习卡片 id 重复或为空：${card.id}`);
  cardIds.add(card.id);
  if (!chapterIds.has(card.chapter)) fail(`学习卡片 ${card.id} 的章节不存在：${card.chapter}`);
  ['title', 'summary', 'code'].forEach((key) => {
    if (!card[key]) fail(`学习卡片 ${card.id} 缺少 ${key}`);
  });
  if (!Array.isArray(card.points) || !card.points.length) fail(`学习卡片 ${card.id} 缺少必记点`);
  if (!Array.isArray(card.pitfalls) || !card.pitfalls.length) fail(`学习卡片 ${card.id} 缺少易错点`);
});

bank.chapters.forEach((chapter) => {
  if (!bank.questions.some((q) => q.chapter === chapter.id)) fail(`章节 ${chapter.id} 没有题目`);
  if (!study.cards.some((card) => card.chapter === chapter.id)) fail(`章节 ${chapter.id} 没有学习卡片`);
});

const examSectionIds = new Set();
exam.sections.forEach((section, index) => {
  if (!section.id || examSectionIds.has(section.id)) fail(`期末题库章节 id 重复或为空：${section.id}`);
  examSectionIds.add(section.id);
  if (section.num !== index + 1) fail(`期末题库章节编号不连续：${section.id}`);
});

const examQuestionIds = new Set();
const examNumbers = new Set();
const figureRefs = new Set();
function checkBlocks(blocks, label) {
  if (!Array.isArray(blocks) || !blocks.length) {
    fail(`${label} 没有内容块`);
    return;
  }
  blocks.forEach((block) => {
    if (!block || !block.kind) {
      fail(`${label} 存在缺少 kind 的内容块`);
      return;
    }
    if (block.kind === 'diagram') figureRefs.add(block.figure);
    if (block.kind === 'code' && !block.code) fail(`${label} 的代码块为空`);
    if (block.kind === 'table' && (!Array.isArray(block.head) || !Array.isArray(block.rows))) {
      fail(`${label} 的 table 结构不完整`);
    }
  });
}
exam.questions.forEach((question) => {
  if (!question.id || examQuestionIds.has(question.id)) fail(`期末题目 id 重复或为空：${question.id}`);
  examQuestionIds.add(question.id);
  if (!Number.isInteger(question.number) || examNumbers.has(question.number)) {
    fail(`期末题目编号重复或非法：${question.id}`);
  }
  examNumbers.add(question.number);
  if (!examSectionIds.has(question.section)) fail(`期末题目 ${question.id} 的章节不存在`);
  ['title', 'tags', 'types', 'prompt', 'answer'].forEach((key) => {
    if (!question[key] || (Array.isArray(question[key]) && !question[key].length)) {
      fail(`期末题目 ${question.id} 缺少 ${key}`);
    }
  });
  checkBlocks(question.prompt, `题目 ${question.id} 题面`);
  checkBlocks(question.answer, `题目 ${question.id} 答案`);
});

if (exam.questions.length !== exam.meta.total) {
  fail(`meta.total=${exam.meta.total}，但题目数为 ${exam.questions.length}`);
}
if (exam.questions.length !== 37) fail(`期末题库应为 37 题，当前 ${exam.questions.length} 题`);
for (let number = 1; number <= exam.questions.length; number += 1) {
  if (!examNumbers.has(number)) fail(`缺少第 ${number} 题`);
}
figureRefs.forEach((figure) => {
  if (!exam.figures || !exam.figures[figure]) fail(`题目引用了不存在的图：${figure}`);
});
Object.entries(exam.figures || {}).forEach(([id, figure]) => {
  if (figure.type === 'tree' && !figure.root) fail(`图 ${id} 缺少 root`);
  if (figure.type === 'graph' && (!Array.isArray(figure.nodes) || !Array.isArray(figure.edges))) {
    fail(`图 ${id} 缺少 nodes 或 edges`);
  }
});

const reviewIds = new Set();
review.cards.forEach((card) => {
  if (!card.id || reviewIds.has(card.id)) fail(`复习卡片 id 重复或为空：${card.id}`);
  reviewIds.add(card.id);
  if (!examSectionIds.has(card.section)) fail(`复习卡片 ${card.id} 的章节不存在`);
  if (!Array.isArray(card.questionIds) || !card.questionIds.length) fail(`复习卡片 ${card.id} 缺少对应题号`);
  (card.questionIds || []).forEach((number) => {
    if (!examNumbers.has(number)) fail(`复习卡片 ${card.id} 引用了不存在的题号 ${number}`);
  });
  checkBlocks(card.body, `复习卡片 ${card.id}`);
});
review.guide.forEach((item, index) => {
  if (!item.title) fail(`复习指南第 ${index + 1} 项缺少标题`);
  checkBlocks(item.body, `复习指南第 ${index + 1} 项`);
});
if (!/^\d{4}-\d{2}-\d{2}$/.test(exam.meta.updated || '')) fail('exam.meta.updated 应为 YYYY-MM-DD');
if (!exam.meta.version) fail('缺少 exam.meta.version');

const animIds = new Set();
const animKinds = new Set(['array', 'list', 'stack', 'queue', 'boxes', 'tree', 'graph', 'dijkstra']);
anim.scenarios.forEach((scenario) => {
  if (!scenario.id || animIds.has(scenario.id)) fail(`动画场景 id 重复或为空：${scenario.id}`);
  animIds.add(scenario.id);
  if (!examSectionIds.has(scenario.section)) fail(`动画 ${scenario.id} 的模块不存在：${scenario.section}`);
  ['title', 'description'].forEach((key) => {
    if (!scenario[key]) fail(`动画 ${scenario.id} 缺少 ${key}`);
  });
  if (!Array.isArray(scenario.questionNumbers) || !scenario.questionNumbers.length) {
    fail(`动画 ${scenario.id} 缺少对应题号`);
  }
  (scenario.questionNumbers || []).forEach((number) => {
    if (!examNumbers.has(number)) fail(`动画 ${scenario.id} 引用了不存在的题号 ${number}`);
  });
  if (!Array.isArray(scenario.frames) || !scenario.frames.length) {
    fail(`动画 ${scenario.id} 没有帧`);
    return;
  }
  if (
    !Number.isInteger(scenario.resultIndex) ||
    scenario.resultIndex < 0 ||
    scenario.resultIndex >= scenario.frames.length
  ) {
    fail(`动画 ${scenario.id} 的 resultIndex 不合法：${scenario.resultIndex}`);
  }
  scenario.frames.forEach((frame, index) => {
    const label = `动画 ${scenario.id} 第 ${index + 1} 帧`;
    if (!frame || !animKinds.has(frame.kind)) {
      fail(`${label} 的 kind 不合法：${frame && frame.kind}`);
      return;
    }
    if (!frame.caption) fail(`${label} 缺少 caption`);
    if (frame.kind === 'array' && !Array.isArray(frame.values)) fail(`${label} 的 values 不是数组`);
    if (frame.kind === 'list' && (!Array.isArray(frame.nodes) || !Array.isArray(frame.links))) {
      fail(`${label} 的 list 结构不完整`);
    }
    if (frame.kind === 'stack' && !Array.isArray(frame.items)) fail(`${label} 的 items 不是数组`);
    if (frame.kind === 'queue' && !Array.isArray(frame.cells)) fail(`${label} 的 cells 不是数组`);
    if (frame.kind === 'boxes' && !Array.isArray(frame.items)) fail(`${label} 的 items 不是数组`);
    if (['tree', 'graph', 'dijkstra'].includes(frame.kind)) {
      const figure = exam.figures && exam.figures[frame.figure];
      if (!figure) fail(`${label} 引用了不存在的图：${frame.figure}`);
      else if (frame.kind === 'tree' && figure.type !== 'tree') fail(`${label} 的图不是树：${frame.figure}`);
      else if (frame.kind !== 'tree' && figure.type !== 'graph') fail(`${label} 的图不是图：${frame.figure}`);
    }
  });
});
const animExtraIds = new Set();
anim.extraResults.forEach((result) => {
  if (!result.id || animExtraIds.has(result.id)) fail(`画图结果 id 重复或为空：${result.id}`);
  animExtraIds.add(result.id);
  if (!examSectionIds.has(result.section)) fail(`画图结果 ${result.id} 的模块不存在：${result.section}`);
  if (!result.title) fail(`画图结果 ${result.id} 缺少标题`);
  if (!exam.figures || !exam.figures[result.figure]) fail(`画图结果 ${result.id} 引用了不存在的图：${result.figure}`);
  (result.questionNumbers || []).forEach((number) => {
    if (!examNumbers.has(number)) fail(`画图结果 ${result.id} 引用了不存在的题号 ${number}`);
  });
});
if (anim.scenarios.length !== 17) fail(`算法动画应为 17 个，当前 ${anim.scenarios.length} 个`);
if (!/^\d{4}-\d{2}-\d{2}$/.test(anim.meta && anim.meta.updated ? anim.meta.updated : '')) {
  fail('anim.meta.updated 应为 YYYY-MM-DD');
}

if (!/^\d{4}-\d{2}-\d{2}$/.test(bank.meta.updated || '')) fail('meta.updated 应为 YYYY-MM-DD');
if (!bank.meta.version) fail('缺少 meta.version');

if (errors.length) {
  console.error('题库校验失败：');
  errors.forEach((message) => console.error(' - ' + message));
  process.exit(1);
}

console.log(
  `校验通过：期末题库 ${exam.questions.length} 题 / ${review.cards.length} 张复习卡片 / 算法动画 ${anim.scenarios.length} 个 / 画图结果 ${anim.scenarios.length + anim.extraResults.length} 张，作业补充 ${bank.chapters.length} 章 / ${bank.questions.length} 题 / ${blankCount} 空 / ${study.cards.length} 张代码卡片`
);
