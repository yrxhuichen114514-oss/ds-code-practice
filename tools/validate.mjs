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

const bank = context.window.DS_BANK;
const study = context.window.DS_STUDY;
const errors = [];
const fail = (message) => errors.push(message);

if (!bank || !Array.isArray(bank.questions) || !Array.isArray(bank.chapters)) {
  fail('data/bank.js 没有导出有效的 DS_BANK');
}
if (!study || !Array.isArray(study.cards)) {
  fail('data/study.js 没有导出有效的 DS_STUDY');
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

if (!/^\d{4}-\d{2}-\d{2}$/.test(bank.meta.updated || '')) fail('meta.updated 应为 YYYY-MM-DD');
if (!bank.meta.version) fail('缺少 meta.version');

if (errors.length) {
  console.error('题库校验失败：');
  errors.forEach((message) => console.error(' - ' + message));
  process.exit(1);
}

console.log(
  `校验通过：${bank.chapters.length} 章 / ${bank.questions.length} 题 / ${blankCount} 空 / ${study.cards.length} 张学习卡片 / v${bank.meta.version}`
);
