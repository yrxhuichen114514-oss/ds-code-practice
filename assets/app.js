/* 数据结构 · 期末刷题室 —— 前端逻辑（无依赖） */
(function () {
  'use strict';

  const BANK = window.DS_BANK;
  const STUDY = window.DS_STUDY;
  const EXAM = window.DS_EXAM;
  const REVIEW = window.DS_REVIEW;
  const view = document.getElementById('view');

  if (
    !BANK ||
    !STUDY ||
    !EXAM ||
    !REVIEW ||
    !Array.isArray(BANK.questions) ||
    !Array.isArray(BANK.chapters) ||
    !Array.isArray(EXAM.questions) ||
    !Array.isArray(EXAM.sections) ||
    !Array.isArray(STUDY.cards) ||
    !Array.isArray(REVIEW.cards)
  ) {
    view.innerHTML =
      '<div class="empty-state"><strong>题库加载失败</strong><p>请确认 data/bank.js、data/study.js、data/exam.js、data/review.js 都存在，然后刷新页面。</p></div>';
    return;
  }

  const VERSION = BANK.meta.version;
  const UPDATED = BANK.meta.updated;
  const EXAM_VERSION = EXAM.meta.version;
  const EXAM_UPDATED = EXAM.meta.updated;
  const QUESTIONS = BANK.questions;
  const CHAPTERS = BANK.chapters;
  const STUDY_CARDS = STUDY.cards;
  const EXAM_QUESTIONS = EXAM.questions;
  const EXAM_SECTIONS = EXAM.sections;
  const REVIEW_CARDS = REVIEW.cards;
  const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));
  const CHAPTER_BY_ID = new Map(CHAPTERS.map((c) => [c.id, c]));
  const STUDY_CARD_BY_ID = new Map(STUDY_CARDS.map((c) => [c.id, c]));
  const EXAM_QUESTION_BY_ID = new Map(EXAM_QUESTIONS.map((q) => [q.id, q]));
  const EXAM_SECTION_BY_ID = new Map(EXAM_SECTIONS.map((s) => [s.id, s]));
  const STORAGE_KEY = 'ds-code-practice-v1';
  const THEME_KEY = 'ds-theme';

  const STUDY_SEARCH = new Map(
    STUDY_CARDS.map((card) => {
      const chapter = CHAPTER_BY_ID.get(card.chapter);
      return [
        card.id,
        [
          card.title,
          card.summary,
          card.code,
          ...(card.points || []),
          ...(card.pitfalls || []),
          chapter ? chapter.title : '',
          chapter ? chapter.source : ''
        ]
          .join(' ')
          .toLowerCase()
      ];
    })
  );

  const EXAM_SEARCH = new Map(
    EXAM_QUESTIONS.map((question) => {
      const section = EXAM_SECTION_BY_ID.get(question.section);
      const blocks = [...(question.prompt || []), ...(question.answer || [])];
      const blockText = blocks
        .map((block) =>
          [
            block.text,
            block.code,
            block.title,
            ...(block.items || []),
            ...(block.rows ? block.rows.flat() : [])
          ]
            .filter(Boolean)
            .join(' ')
        )
        .join(' ');
      return [
        question.id,
        [
          question.title,
          question.tags.join(' '),
          question.types.join(' '),
          section ? section.title : '',
          blockText
        ]
          .join(' ')
          .replace(/<[^>]*>/g, ' ')
          .toLowerCase()
      ];
    })
  );

  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.4v-6H9.4v6H5a1 1 0 0 1-1-1v-9.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 5.5A2.5 2.5 0 0 1 6 3h4.5v17H6a2.5 2.5 0 0 1-2.5-2.5v-12ZM20.5 5.5A2.5 2.5 0 0 0 18 3h-4.5v17H18a2.5 2.5 0 0 0 2.5-2.5v-12Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m8 6-6 6 6 6M16 6l6 6-6 6M13.5 4l-3 16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    review: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 4v6h6M20 20v-6h-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.2 15A8 8 0 0 0 18.7 14M18.8 9A8 8 0 0 0 5.3 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.2 15.3A8.6 8.6 0 0 1 8.7 3.8 8.6 8.6 0 1 0 20.2 15.3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.2" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.4" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
    activity: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12h4l2.1-6 4.1 12 2.2-6H21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    percent: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m18 6-12 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="7.2" cy="7.2" r="2.2" stroke="currentColor" stroke-width="1.8"/><circle cx="16.8" cy="16.8" r="2.2" stroke="currentColor" stroke-width="1.8"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5 21 19h-18L12 3.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 9v4.5M12 16.8v.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 1.4 4.1L17.5 8.5l-4.1 1.4L12 14l-1.4-4.1-4.1-1.4 4.1-1.4L12 3ZM19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14ZM5.2 14.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 10.5v5M12 7.3v.3" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11a8 8 0 0 0-13.6-4.9L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 13.6 4.9L20 15.5M20 20v-4.5h-4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 9 6-9 6V6Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h2.8c4.4 0 6 10 10.4 10H20M4 17h2.8c1.4 0 2.5-1 3.5-2.2M13.8 9c1-1.2 2-2 3.4-2H20M17 4l3 3-3 3M17 14l3 3-3 3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M5 20h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 1.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="4" cy="6" r="1.3" fill="currentColor"/><circle cx="4" cy="12" r="1.3" fill="currentColor"/><circle cx="4" cy="18" r="1.3" fill="currentColor"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  const NAV = [
    { route: 'home', label: '总览', icon: 'home' },
    { route: 'review', label: '复习', icon: 'book' },
    { route: 'bank', label: '题库', icon: 'list' },
    { route: 'practice', label: '默写', icon: 'code' },
    { route: 'wrong', label: '错题', icon: 'review' }
  ];

  const ROUTE_TITLES = {
    home: '总览',
    review: '复习',
    bank: '题库',
    practice: '默写',
    wrong: '错题',
    study: '代码卡片'
  };

  let state;
  let sessionDroppedOnLoad = false;
  let diagramSeq = 0;

  function icon(name) {
    return ICONS[name] || '';
  }

  function escapeHTML(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(value) {
    return escapeHTML(value).replace(/\n/g, '&#10;');
  }

  function stripHtml(value) {
    return String(value == null ? '' : value)
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function count(value) {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }

  function normalizeRecord(record) {
    if (!record || typeof record !== 'object') return null;
    const lastResult = ['correct', 'wrong', 'revealed'].includes(record.lastResult) ? record.lastResult : null;
    let mastered = Boolean(record.mastered);
    if (lastResult === 'correct') mastered = true;
    if (lastResult === 'wrong' || lastResult === 'revealed') mastered = false;
    return {
      mastered,
      correctCount: count(record.correctCount),
      wrongCount: count(record.wrongCount),
      revealedCount: count(record.revealedCount),
      lastResult,
      lastAt: Number.isFinite(Number(record.lastAt)) ? Number(record.lastAt) : null
    };
  }

  function sanitizeProgress(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach((id) => {
      if (!QUESTION_BY_ID.has(id)) return;
      const record = normalizeRecord(raw[id]);
      if (record) out[id] = record;
    });
    return out;
  }

  function normalizeExamRecord(record) {
    if (!record || typeof record !== 'object') return null;
    const status = record.status === 'mastered' || record.mastered === true
      ? 'mastered'
      : record.status === 'review'
        ? 'review'
        : null;
    if (!status) return null;
    return {
      status,
      mastered: status === 'mastered',
      lastAt: Number.isFinite(Number(record.lastAt)) ? Number(record.lastAt) : null
    };
  }

  function sanitizeExamProgress(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach((id) => {
      if (!EXAM_QUESTION_BY_ID.has(id)) return;
      const record = normalizeExamRecord(raw[id]);
      if (record) out[id] = record;
    });
    return out;
  }

  function normalizeExamDrill(drill) {
    if (!drill || drill.version !== EXAM_VERSION || !Array.isArray(drill.ids)) return null;
    const ids = drill.ids.filter((id) => typeof id === 'string' && EXAM_QUESTION_BY_ID.has(id));
    if (!ids.length) return null;
    const idSet = new Set(ids);
    const index = Math.min(Math.max(Number.isInteger(drill.index) ? drill.index : 0, 0), ids.length);
    const done = Boolean(drill.done) || index >= ids.length;
    const results = {};
    if (drill.results && typeof drill.results === 'object') {
      Object.keys(drill.results).forEach((id) => {
        if (idSet.has(id) && ['mastered', 'review'].includes(drill.results[id])) {
          results[id] = drill.results[id];
        }
      });
    }
    return {
      ids,
      index,
      done,
      results,
      label: typeof drill.label === 'string' ? drill.label : '题库刷题',
      custom: Boolean(drill.custom),
      startedAt: Number.isFinite(Number(drill.startedAt)) ? Number(drill.startedAt) : Date.now(),
      version: EXAM_VERSION
    };
  }

  function normalizeSession(session) {
    if (!session || session.version !== VERSION || !Array.isArray(session.ids)) return null;
    const ids = session.ids.filter((id) => typeof id === 'string' && QUESTION_BY_ID.has(id));
    if (!ids.length) return null;
    const idSet = new Set(ids);
    const index = Math.min(Math.max(Number.isInteger(session.index) ? session.index : 0, 0), ids.length);
    const done = Boolean(session.done) || index >= ids.length;
    const results = {};
    if (session.results && typeof session.results === 'object') {
      Object.keys(session.results).forEach((id) => {
        if (idSet.has(id) && ['correct', 'wrong', 'revealed'].includes(session.results[id])) results[id] = session.results[id];
      });
    }
    const checks = {};
    if (session.checks && typeof session.checks === 'object') {
      Object.keys(session.checks).forEach((id) => {
        const check = session.checks[id];
        if (!idSet.has(id) || !check || typeof check !== 'object') return;
        if (!['correct', 'wrong', 'revealed'].includes(check.status)) return;
        checks[id] = {
          status: check.status,
          wrong: Array.isArray(check.wrong) ? check.wrong.filter((blankId) => typeof blankId === 'string') : []
        };
      });
    }
    const drafts = {};
    if (session.drafts && typeof session.drafts === 'object') {
      Object.keys(session.drafts).forEach((id) => {
        if (!idSet.has(id) || !session.drafts[id] || typeof session.drafts[id] !== 'object') return;
        const values = {};
        Object.keys(session.drafts[id]).forEach((blankId) => {
          values[blankId] = String(session.drafts[id][blankId] == null ? '' : session.drafts[id][blankId]);
        });
        drafts[id] = values;
      });
    }
    const hints = {};
    if (session.hints && typeof session.hints === 'object') {
      Object.keys(session.hints).forEach((id) => {
        if (idSet.has(id) && session.hints[id]) hints[id] = true;
      });
    }
    return {
      filter: typeof session.filter === 'string' ? session.filter : 'all',
      title: typeof session.title === 'string' ? session.title : '本轮练习',
      order: session.order === 'random' ? 'random' : 'seq',
      ids,
      index,
      done,
      results,
      checks,
      drafts,
      hints,
      startedAt: Number.isFinite(Number(session.startedAt)) ? Number(session.startedAt) : Date.now(),
      version: VERSION
    };
  }

  function loadState() {
    const base = {
      progress: {},
      settings: { practiceOrder: 'seq' },
      session: null,
      study: { chapter: 'all', query: '' },
      examProgress: {},
      exam: { section: 'all', status: 'all', view: 'list', query: '', drill: null },
      review: { section: 'all' }
    };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return base;
      base.progress = sanitizeProgress(raw.progress);
      if (raw.settings && raw.settings.practiceOrder === 'random') base.settings.practiceOrder = 'random';
      if (raw.study && typeof raw.study === 'object') {
        if (CHAPTER_BY_ID.has(raw.study.chapter) || raw.study.chapter === 'all') base.study.chapter = raw.study.chapter;
        if (typeof raw.study.query === 'string') base.study.query = raw.study.query;
      }
      base.examProgress = sanitizeExamProgress(raw.examProgress);
      if (raw.exam && typeof raw.exam === 'object') {
        if (EXAM_SECTION_BY_ID.has(raw.exam.section) || raw.exam.section === 'all') base.exam.section = raw.exam.section;
        if (['all', 'unmastered', 'review', 'mastered'].includes(raw.exam.status)) base.exam.status = raw.exam.status;
        if (raw.exam.view === 'drill' || raw.exam.view === 'list') base.exam.view = raw.exam.view;
        if (typeof raw.exam.query === 'string') base.exam.query = raw.exam.query;
        base.exam.drill = normalizeExamDrill(raw.exam.drill);
      }
      if (raw.review && typeof raw.review === 'object') {
        if (EXAM_SECTION_BY_ID.has(raw.review.section) || raw.review.section === 'all') base.review.section = raw.review.section;
      }
      if (raw.session && raw.session.version !== VERSION) {
        sessionDroppedOnLoad = true;
      } else {
        base.session = normalizeSession(raw.session);
      }
    } catch (error) {
      return base;
    }
    return base;
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      /* 存储不可用时仍可练习，只是不保存进度。 */
    }
  }

  function getRoute() {
    const route = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return Object.prototype.hasOwnProperty.call(ROUTE_TITLES, route) ? route : 'home';
  }

  function chapterQuestions(chapterId) {
    return QUESTIONS.filter((q) => q.chapter === chapterId);
  }

  function chapterStats(chapterId) {
    const questions = chapterQuestions(chapterId);
    const mastered = questions.filter((q) => state.progress[q.id] && state.progress[q.id].mastered).length;
    return {
      total: questions.length,
      mastered,
      percent: questions.length ? Math.round((mastered / questions.length) * 100) : 0
    };
  }

  function isReviewRecord(record) {
    return Boolean(record && !record.mastered && (record.lastResult === 'wrong' || record.lastResult === 'revealed'));
  }

  function unresolvedQuestions() {
    return QUESTIONS.filter((q) => isReviewRecord(state.progress[q.id]));
  }

  function overallStats() {
    let mastered = 0;
    let practiced = 0;
    let correct = 0;
    let wrong = 0;
    let revealed = 0;
    QUESTIONS.forEach((q) => {
      const record = state.progress[q.id];
      if (!record) return;
      practiced += 1;
      if (record.mastered) mastered += 1;
      correct += record.correctCount;
      wrong += record.wrongCount;
      revealed += record.revealedCount;
    });
    const judged = correct + wrong;
    return {
      total: QUESTIONS.length,
      mastered,
      practiced,
      correct,
      wrong,
      revealed,
      attempts: correct + wrong + revealed,
      accuracy: judged ? Math.round((correct / judged) * 100) : null,
      unresolved: unresolvedQuestions().length
    };
  }

  function examQuestionStatus(questionId) {
    const record = state.examProgress[questionId];
    return record ? record.status : 'new';
  }

  function examOverallStats() {
    let mastered = 0;
    let review = 0;
    let practiced = 0;
    EXAM_QUESTIONS.forEach((question) => {
      const record = state.examProgress[question.id];
      if (!record) return;
      practiced += 1;
      if (record.status === 'mastered') mastered += 1;
      else if (record.status === 'review') review += 1;
    });
    return {
      total: EXAM_QUESTIONS.length,
      mastered,
      review,
      practiced,
      percent: EXAM_QUESTIONS.length ? Math.round((mastered / EXAM_QUESTIONS.length) * 100) : 0
    };
  }

  function examSectionStats(sectionId) {
    const questions = EXAM_QUESTIONS.filter((question) => question.section === sectionId);
    const mastered = questions.filter((question) => examQuestionStatus(question.id) === 'mastered').length;
    return {
      total: questions.length,
      mastered,
      review: questions.filter((question) => examQuestionStatus(question.id) === 'review').length,
      percent: questions.length ? Math.round((mastered / questions.length) * 100) : 0
    };
  }

  function examReviewQuestions() {
    return EXAM_QUESTIONS.filter((question) => examQuestionStatus(question.id) === 'review');
  }

  function getExamFilterIds(section, status) {
    return EXAM_QUESTIONS.filter((question) => {
      if (section !== 'all' && question.section !== section) return false;
      const current = examQuestionStatus(question.id);
      if (status === 'unmastered') return current !== 'mastered';
      if (status === 'review') return current === 'review';
      if (status === 'mastered') return current === 'mastered';
      return true;
    }).map((question) => question.id);
  }

  function getExamDrillActive() {
    return state.exam.drill && !state.exam.drill.done ? state.exam.drill : null;
  }

  function getExamDrillQuestion() {
    const drill = getExamDrillActive();
    if (!drill) return null;
    const id = drill.ids[drill.index];
    return EXAM_QUESTION_BY_ID.get(id) || null;
  }

  function totalReviewCount() {
    return examOverallStats().review + unresolvedQuestions().length;
  }

  function getFilterIds(filter) {
    if (filter === 'all') return QUESTIONS.map((q) => q.id);
    if (filter === 'unmastered') return QUESTIONS.filter((q) => !state.progress[q.id] || !state.progress[q.id].mastered).map((q) => q.id);
    if (filter === 'wrong') return unresolvedQuestions().map((q) => q.id);
    if (CHAPTER_BY_ID.has(filter)) return chapterQuestions(filter).map((q) => q.id);
    return [];
  }

  function filterTitle(filter) {
    if (filter === 'all') return '全部题目';
    if (filter === 'unmastered') return '未掌握题目';
    if (filter === 'wrong') return '错题重练';
    if (filter === 'random10') return '随机 10 题';
    if (filter === 'custom') return '单题重练';
    const chapter = CHAPTER_BY_ID.get(filter);
    return chapter ? chapter.title : '本轮练习';
  }

  function filterEmptyMessage(filter) {
    if (filter === 'unmastered') return '当前题目都已经掌握啦，可以按章节再巩固一遍。';
    if (filter === 'wrong') return '错题本目前是空的，继续保持。';
    if (CHAPTER_BY_ID.has(filter)) return '这一章暂时没有题目。';
    return '暂时没有可以练习的题目。';
  }

  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getActiveSession() {
    return state.session && !state.session.done ? state.session : null;
  }

  function getCurrentQuestion(session) {
    if (!session || session.done) return null;
    const id = session.ids[session.index];
    return QUESTION_BY_ID.get(id) || null;
  }

  function buildSession(options) {
    const filter = options.filter || 'all';
    let ids = options.ids ? options.ids.slice() : getFilterIds(filter);
    if (!ids.length) return null;
    if (options.order === 'random') ids = shuffle(ids);
    return {
      filter,
      title: options.title || filterTitle(filter),
      order: options.order === 'random' ? 'random' : 'seq',
      ids,
      index: 0,
      done: false,
      results: {},
      checks: {},
      drafts: {},
      hints: {},
      startedAt: Date.now(),
      version: VERSION
    };
  }

  function activateSession(session) {
    if (!session) return;
    state.session = session;
    persist();
    updateChrome();
    if (getRoute() === 'practice') {
      renderRoute({ animate: false, scroll: true });
    } else {
      navigate('practice');
    }
  }

  function startFilterSession(filter, order) {
    const ids = getFilterIds(filter);
    if (!ids.length) {
      toast(filterEmptyMessage(filter));
      return;
    }
    const session = buildSession({ filter, order: order || state.settings.practiceOrder, ids });
    activateSession(session);
  }

  function startChapter(chapterId) {
    startFilterSession(chapterId, state.settings.practiceOrder);
  }

  function startRandom10() {
    const ids = shuffle(QUESTIONS.map((q) => q.id)).slice(0, Math.min(10, QUESTIONS.length));
    const session = buildSession({ filter: 'random10', order: 'seq', ids, title: '随机 10 题' });
    activateSession(session);
  }

  function startCustomQuestion(questionId) {
    const question = QUESTION_BY_ID.get(questionId);
    if (!question) return;
    const session = buildSession({
      filter: 'custom',
      order: 'seq',
      ids: [questionId],
      title: '单题重练 · ' + question.title
    });
    activateSession(session);
  }

  function repeatCurrentSession() {
    const old = state.session;
    if (!old) return;
    if (old.filter === 'random10') {
      startRandom10();
      return;
    }
    if (old.filter === 'custom') {
      const session = buildSession({
        filter: 'custom',
        order: old.order,
        ids: old.ids.slice(),
        title: old.title
      });
      activateSession(session);
      return;
    }
    startFilterSession(old.filter, old.order);
  }

  function toggleTheme() {
    const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (error) {
      /* ignore */
    }
    updateThemeButton();
  }

  function updateThemeButton() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    const button = document.querySelector('[data-action="toggle-theme"]');
    if (!button) return;
    const iconElement = document.getElementById('theme-icon');
    if (iconElement) iconElement.innerHTML = isDark ? icon('sun') : icon('moon');
    button.setAttribute('aria-label', isDark ? '切换到浅色模式' : '切换到深色模式');
  }

  function buildNav() {
    document.getElementById('side-nav').innerHTML = NAV.map((item) => {
      return (
        '<a class="nav-item" href="#/' +
        item.route +
        '" data-nav-route="' +
        item.route +
        '">' +
        icon(item.icon) +
        '<span class="nav-label">' +
        item.label +
        '</span>' +
        (item.route === 'wrong' ? '<span class="nav-badge" data-nav-badge hidden></span>' : '') +
        '</a>'
      );
    }).join('');
    document.getElementById('tabbar').innerHTML = NAV.map((item) => {
      return (
        '<a class="tab-item" href="#/' +
        item.route +
        '" data-nav-route="' +
        item.route +
        '">' +
        (item.route === 'wrong' ? '<span class="tab-badge" data-nav-badge hidden></span>' : '') +
        icon(item.icon) +
        '<span>' +
        item.label +
        '</span>' +
        '</a>'
      );
    }).join('');
  }

  function updateChrome() {
    const route = getRoute();
    document.querySelectorAll('[data-nav-route]').forEach((element) => {
      const active = element.dataset.navRoute === route;
      element.classList.toggle('is-active', active);
      if (active) element.setAttribute('aria-current', 'page');
      else element.removeAttribute('aria-current');
    });
    const badgeCount = totalReviewCount();
    document.querySelectorAll('[data-nav-badge]').forEach((element) => {
      element.textContent = String(badgeCount);
      element.hidden = badgeCount === 0;
    });
    const title = ROUTE_TITLES[route] || '总览';
    const pageTitle = document.getElementById('page-title');
    if (pageTitle) pageTitle.textContent = title;
    document.title = title + ' · 数据结构 · 期末刷题室';
    const sideVersion = document.getElementById('side-version');
    if (sideVersion) sideVersion.textContent = '题库 v' + EXAM_VERSION;
    updateThemeButton();
  }

  function pageHead(kicker, title, description, actions) {
    return (
      '<div class="page-head">' +
      '<div><span class="eyebrow">' +
      escapeHTML(kicker) +
      '</span><h2>' +
      escapeHTML(title) +
      '</h2>' +
      (description ? '<p>' + description + '</p>' : '') +
      '</div>' +
      (actions || '') +
      '</div>'
    );
  }

  function statCard(label, valueHTML, note, iconName) {
    return (
      '<article class="stat-card">' +
      '<div class="stat-label">' +
      icon(iconName) +
      '<span>' +
      escapeHTML(label) +
      '</span></div>' +
      '<div class="stat-value">' +
      valueHTML +
      '</div>' +
      '<div class="stat-note">' +
      escapeHTML(note) +
      '</div>' +
      '</article>'
    );
  }

  function chapterTone(chapter) {
    const tone = ((Math.max(1, Number(chapter.num) || 1) - 1) % 5) + 1;
    return '--tone:var(--tone-' + tone + ');--tone-bg:var(--tone-' + tone + '-bg)';
  }

  function renderChapterCard(chapter, mode) {
    const stats = chapterStats(chapter.id);
    const num = String(chapter.num).padStart(2, '0');
    const actionButtons =
      mode === 'setup'
        ? '<button type="button" class="btn btn--primary" data-action="start-chapter" data-chapter="' +
          escapeAttr(chapter.id) +
          '">开始本章</button>'
        : '<button type="button" class="btn" data-action="study-chapter" data-chapter="' +
          escapeAttr(chapter.id) +
          '">学习</button><button type="button" class="btn btn--primary" data-action="start-chapter" data-chapter="' +
          escapeAttr(chapter.id) +
          '">默写</button>';
    return (
      '<article class="chapter-card">' +
      '<div class="chapter-head"><span class="chapter-num" style="' +
      chapterTone(chapter) +
      '">' +
      num +
      '</span><span class="chapter-source">' +
      escapeHTML(chapter.source) +
      '</span></div>' +
      '<h3>' +
      escapeHTML(chapter.title) +
      '</h3>' +
      '<p class="chapter-sub">' +
      escapeHTML(chapter.subtitle) +
      '</p>' +
      '<div class="chapter-progress"><div class="bar"><span style="width:' +
      stats.percent +
      '%"></span></div><small>' +
      stats.mastered +
      ' / ' +
      stats.total +
      ' 已掌握</small></div>' +
      '<div class="chapter-actions">' +
      actionButtons +
      '</div>' +
      '</article>'
    );
  }

  function renderExamSectionCard(section) {
    const stats = examSectionStats(section.id);
    return (
      '<article class="chapter-card">' +
      '<div class="chapter-head"><span class="chapter-num" style="' +
      chapterTone(section) +
      '">' +
      String(section.num).padStart(2, '0') +
      '</span><span class="chapter-source">' +
      escapeHTML(section.range) +
      '</span></div>' +
      '<h3>' +
      escapeHTML(section.title) +
      '</h3>' +
      '<p class="chapter-sub">' +
      escapeHTML(section.blurb) +
      '</p>' +
      '<div class="chapter-progress"><div class="bar"><span style="width:' +
      stats.percent +
      '%"></span></div><small>' +
      stats.mastered +
      ' / ' +
      stats.total +
      ' 已掌握</small></div>' +
      '<div class="chapter-actions">' +
      '<button type="button" class="btn" data-action="review-section" data-section="' +
      escapeAttr(section.id) +
      '">复习</button>' +
      '<button type="button" class="btn btn--primary" data-action="exam-start-section" data-section="' +
      escapeAttr(section.id) +
      '">刷题</button>' +
      '</div>' +
      '</article>'
    );
  }

  function renderHome() {
    const stats = examOverallStats();
    const old = overallStats();
    const active = getExamDrillActive();
    const reviewTotal = totalReviewCount();
    const cta = active
      ? '<button type="button" class="btn btn--amber btn--lg" data-action="continue-exam-drill">继续刷题 · 第 ' +
        (active.index + 1) +
        ' / ' +
        active.ids.length +
        ' 题</button>'
      : '<button type="button" class="btn btn--amber btn--lg" data-action="start-exam-home">开始刷题</button>';
    const sessionChip = active
      ? '<div class="session-chip">上次练到：' +
        escapeHTML(active.label) +
        ' · 第 ' +
        (active.index + 1) +
        ' 题</div>'
      : '';
    const sectionCards = EXAM_SECTIONS.map(renderExamSectionCard).join('');

    return (
      '<div class="page">' +
      '<section class="hero">' +
      '<div class="hero-copy">' +
      '<span class="eyebrow">2026—2027 学年第一学期 · 期末题库</span>' +
      '<h1>把 37 道题，<br><em>刷成自己的。</em></h1>' +
      '<p class="hero-lead">覆盖线性表、栈和队列、树和二叉树、图、算法设计。先自己写，再展开参考答案；不会的题一键标记「需再看」。</p>' +
      sessionChip +
      '<div class="hero-actions">' +
      cta +
      '<a class="btn btn--ghost btn--lg" href="#/review">看复习要点</a>' +
      '</div>' +
      '<div class="hero-meta"><span>题库 v' +
      escapeHTML(EXAM_VERSION) +
      '</span><span>' +
      escapeHTML(EXAM_UPDATED) +
      ' 更新</span><span>参考答案 AI 整理</span></div>' +
      '</div>' +
      '<div class="hero-aside">' +
      '<div class="hero-progress">' +
      '<div class="ring" style="--p:' +
      stats.percent +
      '" role="img" aria-label="题库已掌握 ' +
      stats.percent +
      '%"><div class="ring-inner"><strong>' +
      stats.percent +
      '%</strong><span>题库已掌握</span></div></div>' +
      '<div class="hero-progress-copy"><span>当前进度</span><strong>' +
      stats.mastered +
      ' / ' +
      stats.total +
      ' 题</strong><span>先写再看，自评掌握</span></div>' +
      '</div>' +
      '</div>' +
      '</section>' +
      '<div class="stat-grid">' +
      statCard('题库已掌握', stats.mastered + '<small> / ' + stats.total + ' 题</small>', '对照参考答案自评', 'target') +
      statCard('已自评', stats.practiced + '<small> 道</small>', '先自己写，再看答案', 'activity') +
      statCard('待复习', reviewTotal + '<small> 题</small>', '题库需再看 + 代码填空错题', 'review') +
      statCard('代码填空', old.mastered + '<small> / ' + old.total + ' 题</small>', '作业补充练习', 'code') +
      '</div>' +
      '<div class="section-head"><div><h2>五大模块</h2><p>每道题先做再看答案；「需再看」会自动进入待复习。</p></div></div>' +
      '<div class="chapter-grid">' +
      sectionCards +
      '</div>' +
      '<div class="update-card">' +
      '<span class="update-icon">' +
      icon('info') +
      '</span>' +
      '<div class="update-copy"><strong>参考答案说明</strong><p>参考答案由 AI 根据题目整理，主观题表述可能不同；只要思路、步骤、边界和复杂度一致即可。发现偏差可以随时让我改。</p></div>' +
      '<button type="button" class="btn btn--sm" data-action="open-settings">题库信息</button>' +
      '</div>' +
      '<div class="update-card">' +
      '<span class="update-icon">' +
      icon('code') +
      '</span>' +
      '<div class="update-copy"><strong>想再练代码填空？</strong><p>九次作业的 42 道补全题保留为补充练习；代码设计题第 30–37 题的完整参考答案已经放进题库。</p></div>' +
      '<button type="button" class="btn btn--sm" data-action="go-practice">去默写</button>' +
      '</div>' +
      '</div>'
    );
  }

  function renderStudyCard(card) {
    const chapter = CHAPTER_BY_ID.get(card.chapter);
    const lines = card.code.split('\n').length;
    const collapsible = lines > 18;
    const collapsed = lines > 26;
    const points = (card.points || [])
      .map((point) => '<li>' + escapeHTML(point) + '</li>')
      .join('');
    const pitfalls = (card.pitfalls || [])
      .map((pitfall) => '<li>' + escapeHTML(pitfall) + '</li>')
      .join('');
    return (
      '<article class="study-card" data-card-id="' +
      escapeAttr(card.id) +
      '">' +
      '<div class="study-card-head"><div><p class="study-card-kicker">' +
      escapeHTML(chapter ? chapter.source : '') +
      ' · 学习卡片</p><h4>' +
      escapeHTML(card.title) +
      '</h4><p class="study-summary">' +
      escapeHTML(card.summary) +
      '</p></div></div>' +
      '<div class="study-grid">' +
      '<div class="code-shell">' +
      '<div class="code-head"><span class="code-head-label">关键代码</span><div class="code-head-actions">' +
      '<button type="button" class="code-mini-btn" data-action="copy-study-code" data-card="' +
      escapeAttr(card.id) +
      '">复制</button>' +
      (collapsible
        ? '<button type="button" class="code-mini-btn" data-action="toggle-study-code" data-card="' +
          escapeAttr(card.id) +
          '">' +
          (collapsed ? '展开' : '收起') +
          '</button>'
        : '') +
      '</div></div>' +
      '<div class="code-body' +
      (collapsed ? ' is-collapsed' : '') +
      '">' +
      renderCodeHtml(card.code) +
      '</div>' +
      '</div>' +
      '<div class="notes">' +
      (points
        ? '<div class="note-group"><h5>' +
          icon('sparkles') +
          '必记点</h5><ul>' +
          points +
          '</ul></div>'
        : '') +
      (pitfalls
        ? '<div class="note-group note-group--pitfall"><h5>' +
          icon('alert') +
          '易错点</h5><ul>' +
          pitfalls +
          '</ul></div>'
        : '') +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function renderStudy() {
    const selectedChapter = state.study.chapter;
    const query = state.study.query || '';
    const chapters = selectedChapter === 'all' ? CHAPTERS : [CHAPTER_BY_ID.get(selectedChapter)].filter(Boolean);
    const totalCards = STUDY_CARDS.length;
    const chips = [
      '<button type="button" class="chip' +
        (selectedChapter === 'all' ? ' is-active' : '') +
        '" data-action="study-filter" data-chapter="all">全部<span class="chip-count">' +
        totalCards +
        '</span></button>'
    ]
      .concat(
        CHAPTERS.map((chapter) => {
          const cardCount = STUDY_CARDS.filter((card) => card.chapter === chapter.id).length;
          return (
            '<button type="button" class="chip' +
            (selectedChapter === chapter.id ? ' is-active' : '') +
            '" data-action="study-filter" data-chapter="' +
            escapeAttr(chapter.id) +
            '">' +
            escapeHTML(chapter.title) +
            '<span class="chip-count">' +
            cardCount +
            '</span></button>'
          );
        })
      )
      .join('');
    const sections = chapters
      .map((chapter) => {
        const cards = STUDY_CARDS.filter((card) => card.chapter === chapter.id);
        if (!cards.length) return '';
        const stats = chapterStats(chapter.id);
        return (
          '<section class="study-chapter" data-study-chapter="' +
          escapeAttr(chapter.id) +
          '">' +
          '<header class="study-chapter-head">' +
          '<div class="study-chapter-title"><span class="chapter-num" style="' +
          chapterTone(chapter) +
          '">' +
          String(chapter.num).padStart(2, '0') +
          '</span><div><h3>' +
          escapeHTML(chapter.title) +
          '</h3><p>' +
          escapeHTML(chapter.source) +
          ' · ' +
          escapeHTML(chapter.blurb) +
          ' · 已掌握 ' +
          stats.mastered +
          ' / ' +
          stats.total +
          '</p></div></div>' +
          '<button type="button" class="btn btn--sm btn--primary" data-action="start-chapter" data-chapter="' +
          escapeAttr(chapter.id) +
          '">默写本章</button>' +
          '</header>' +
          cards.map(renderStudyCard).join('') +
          '</section>'
        );
      })
      .join('');

    return (
      '<div class="page">' +
      pageHead(
        '代码卡片 · ' + STUDY_CARDS.length + ' 张 · 作业补充',
        '作业代码速查',
        '九次作业里的关键代码、必记点和易错点。想练手感可以再去「默写」里做代码填空。',
        '<button type="button" class="btn btn--primary" data-action="go-practice">去默写 ' +
          icon('arrow') +
          '</button>'
      ) +
      '<div class="control-panel panel">' +
      '<div class="search-box">' +
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
      '<input class="search-input" id="study-search" type="search" value="' +
      escapeAttr(query) +
      '" placeholder="搜索：判满、后移、先序、指针、边界…" aria-label="搜索学习卡片" autocomplete="off">' +
      '<button type="button" class="search-clear" data-action="clear-study-search" aria-label="清除搜索"' +
      (query ? '' : ' hidden') +
      '>×</button>' +
      '</div>' +
      '<div class="filter-head"><strong id="study-count">共 ' +
      STUDY_CARDS.length +
      ' 张卡片</strong><span class="study-progress">已掌握 <strong>' +
      overallStats().mastered +
      '</strong> / ' +
      QUESTIONS.length +
      '</span></div>' +
      '<div class="chip-row">' +
      chips +
      '</div>' +
      '</div>' +
      '<div id="study-empty" class="study-empty" hidden><strong>没有找到相关卡片</strong><p>换一个关键词，或者清除搜索后再看看。</p></div>' +
      sections +
      '</div>'
    );
  }

  function applyStudyFilters() {
    if (getRoute() !== 'study') return;
    const query = (state.study.query || '').trim().toLowerCase();
    const cards = Array.from(document.querySelectorAll('.study-card'));
    let shown = 0;
    cards.forEach((card) => {
      const searchable = STUDY_SEARCH.get(card.dataset.cardId) || '';
      const matches = !query || searchable.includes(query);
      card.hidden = !matches;
      if (matches) shown += 1;
    });
    document.querySelectorAll('.study-chapter').forEach((section) => {
      const anyVisible = Array.from(section.querySelectorAll('.study-card')).some((card) => !card.hidden);
      section.hidden = !anyVisible;
    });
    const countElement = document.getElementById('study-count');
    if (countElement) {
      countElement.textContent = query ? '找到 ' + shown + ' 张卡片' : '共 ' + cards.length + ' 张卡片';
    }
    const empty = document.getElementById('study-empty');
    if (empty) empty.hidden = shown !== 0;
    const clearButton = document.querySelector('[data-action="clear-study-search"]');
    if (clearButton) clearButton.hidden = !query;
  }

  function renderBlocks(blocks, options) {
    const opts = options || {};
    return (blocks || [])
      .map((block) => {
        if (!block) return '';
        switch (block.kind) {
          case 'p':
            return '<p>' + block.text + '</p>';
          case 'h':
            return '<h4 class="answer-subhead">' + block.text + '</h4>';
          case 'list': {
            const tag = block.ordered ? 'ol' : 'ul';
            return (
              '<' +
              tag +
              '>' +
              (block.items || []).map((item) => '<li>' + item + '</li>').join('') +
              '</' +
              tag +
              '>'
            );
          }
          case 'formula':
            return '<div class="formula-block">' + escapeHTML(block.text).replace(/\n/g, '<br>') + '</div>';
          case 'pre':
            return '<pre class="answer-pre">' + escapeHTML(block.text) + '</pre>';
          case 'table':
            return (
              '<div class="table-scroll"><table class="answer-table"><thead><tr>' +
              (block.head || []).map((cell) => '<th>' + cell + '</th>').join('') +
              '</tr></thead><tbody>' +
              (block.rows || [])
                .map((row) => '<tr>' + row.map((cell) => '<td>' + cell + '</td>').join('') + '</tr>')
                .join('') +
              '</tbody></table></div>'
            );
          case 'code':
            return (
              '<div class="code-shell answer-code"><div class="code-head"><span class="code-head-label">' +
              escapeHTML(opts.codeLabel || '参考代码') +
              '</span></div><div class="code-body">' +
              renderCodeHtml(block.code) +
              '</div></div>'
            );
          case 'diagram':
            return renderDiagram(block.figure);
          case 'note': {
            const tones = ['info', 'warn', 'success'];
            const tone = tones.includes(block.tone) ? block.tone : 'info';
            const iconName = tone === 'warn' ? 'alert' : tone === 'success' ? 'check' : 'info';
            return (
              '<div class="answer-note answer-note--' +
              tone +
              '"><span class="answer-note-icon">' +
              icon(iconName) +
              '</span><div><strong>' +
              escapeHTML(block.title || '') +
              '</strong>' +
              (block.text ? '<span>' + block.text + '</span>' : '') +
              '</div></div>'
            );
          }
          default:
            return '';
        }
      })
      .join('');
  }

  function renderDiagram(figureKey) {
    const figure = typeof figureKey === 'string' ? (EXAM.figures || {})[figureKey] : figureKey;
    if (!figure) return '';
    let svg = '';
    if (figure.type === 'tree') svg = renderTreeSvg(figure);
    else if (figure.type === 'graph') svg = renderGraphSvg(figure);
    if (!svg) return '';
    return (
      '<figure class="diagram">' +
      svg +
      (figure.caption ? '<figcaption>' + escapeHTML(figure.caption) + '</figcaption>' : '') +
      '</figure>'
    );
  }

  function renderTreeSvg(figure) {
    let leafIndex = 0;
    let maxDepth = 0;
    let leafCount = 0;
    const nodes = [];
    function layout(node, depth) {
      if (!node) return null;
      if (!node.left && !node.right) {
        node.__x = leafIndex;
        node.__y = depth;
        node.__leaf = true;
        leafIndex += 1;
        leafCount += 1;
      } else {
        const left = layout(node.left, depth + 1);
        const right = layout(node.right, depth + 1);
        node.__leaf = false;
        if (left && right) node.__x = (left.__x + right.__x) / 2;
        else if (left) node.__x = left.__x;
        else if (right) node.__x = right.__x;
        node.__y = depth;
      }
      maxDepth = Math.max(maxDepth, depth);
      nodes.push(node);
      return node;
    }
    layout(figure.root, 0);
    const xGap = 82;
    const yGap = 68;
    const marginX = 46;
    const marginY = 38;
    const width = Math.max(240, leafCount * xGap + marginX * 2);
    const height = Math.max(190, (maxDepth + 1) * yGap + marginY * 2 + 22);
    const pos = new Map(nodes.map((node) => [node, { x: marginX + node.__x * xGap, y: marginY + node.__y * yGap }]));
    const lines = [];
    function addEdge(parent, child, label) {
      if (!child) return;
      const a = pos.get(parent);
      const b = pos.get(child);
      lines.push(
        '<line class="tree-edge" x1="' +
          a.x +
          '" y1="' +
          a.y +
          '" x2="' +
          b.x +
          '" y2="' +
          b.y +
          '"></line>'
      );
      if (label) {
        lines.push(
          '<text class="tree-edge-label" x="' +
            (a.x + b.x) / 2 +
            '" y="' +
            (a.y + b.y) / 2 +
            '">' +
            label +
            '</text>'
        );
      }
    }
    nodes.forEach((node) => {
      const labels = figure.edgeLabels;
      addEdge(node, node.left, labels ? '0' : '');
      addEdge(node, node.right, labels ? '1' : '');
    });
    const circles = nodes
      .map((node) => {
        const point = pos.get(node);
        const radius = String(node.label).length >= 4 ? 24 : 21;
        return (
          '<g class="tree-node-group">' +
          '<circle class="tree-node' +
          (node.__leaf ? ' is-leaf' : '') +
          '" cx="' +
          point.x +
          '" cy="' +
          point.y +
          '" r="' +
          radius +
          '"></circle>' +
          '<text class="tree-node-text" x="' +
          point.x +
          '" y="' +
          point.y +
          '">' +
          escapeHTML(node.label) +
          '</text>' +
          '</g>'
        );
      })
      .join('');
    const maxWidth = 860;
    return (
      '<svg class="tree-svg" viewBox="0 0 ' +
      width +
      ' ' +
      height +
      '" style="max-width:' +
      Math.min(width, maxWidth) +
      'px" role="img" aria-label="' +
      escapeAttr(figure.caption || '二叉树示意图') +
      '">' +
      lines.join('') +
      circles +
      '</svg>'
    );
  }

  function renderGraphSvg(figure) {
    const radius = 25;
    const margin = 68;
    const minX = Math.min(...figure.nodes.map((node) => node.x));
    const maxX = Math.max(...figure.nodes.map((node) => node.x));
    const minY = Math.min(...figure.nodes.map((node) => node.y));
    const maxY = Math.max(...figure.nodes.map((node) => node.y));
    const width = Math.max(240, maxX - minX + margin * 2);
    const height = Math.max(220, maxY - minY + margin * 2);
    const pos = new Map(
      figure.nodes.map((node) => [node.id, { x: node.x - minX + margin, y: node.y - minY + margin }])
    );
    const markerId = 'ds-graph-arrow-' + ++diagramSeq;
    const defs = figure.directed
      ? '<defs><marker id="' +
        markerId +
        '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 Z" class="graph-arrow"></path></marker></defs>'
      : '';
    const edges = (figure.edges || [])
      .map((edge) => {
        const a = pos.get(edge.from);
        const b = pos.get(edge.to);
        if (!a || !b) return '';
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const length = Math.sqrt(dx * dx + dy * dy) || 1;
        const ux = dx / length;
        const uy = dy / length;
        let x1 = a.x;
        let y1 = a.y;
        let x2 = b.x;
        let y2 = b.y;
        if (figure.directed) {
          x1 = a.x + ux * radius;
          y1 = a.y + uy * radius;
          x2 = b.x - ux * (radius + 3);
          y2 = b.y - uy * (radius + 3);
        }
        const midpointX = (a.x + b.x) / 2;
        const midpointY = (a.y + b.y) / 2;
        const offset = 14;
        const labelX = midpointX - uy * offset;
        const labelY = midpointY + ux * offset;
        return (
          '<line class="graph-edge" x1="' +
          x1 +
          '" y1="' +
          y1 +
          '" x2="' +
          x2 +
          '" y2="' +
          y2 +
          '"' +
          (figure.directed ? ' marker-end="url(#' + markerId + ')"' : '') +
          '></line>' +
          (edge.w != null
            ? '<text class="graph-edge-label" x="' +
              labelX +
              '" y="' +
              labelY +
              '">' +
              escapeHTML(edge.w) +
              '</text>'
            : '')
        );
      })
      .join('');
    const nodes = (figure.nodes || [])
      .map((node) => {
        const point = pos.get(node.id);
        return (
          '<g class="graph-node-group">' +
          '<circle class="graph-node" cx="' +
          point.x +
          '" cy="' +
          point.y +
          '" r="' +
          radius +
          '"></circle>' +
          '<text class="graph-node-text" x="' +
          point.x +
          '" y="' +
          point.y +
          '">' +
          escapeHTML(node.id) +
          '</text>' +
          '</g>'
        );
      })
      .join('');
    return (
      '<svg class="graph-svg" viewBox="0 0 ' +
      width +
      ' ' +
      height +
      '" style="max-width:' +
      Math.min(width, 880) +
      'px" role="img" aria-label="' +
      escapeAttr(figure.caption || '图') +
      '">' +
      defs +
      edges +
      nodes +
      '</svg>'
    );
  }

  function examStatusLabel(status) {
    if (status === 'mastered') return '已掌握';
    if (status === 'review') return '需再看';
    return '未自评';
  }

  function examDrillLabel() {
    const section = state.exam.section === 'all' ? null : EXAM_SECTION_BY_ID.get(state.exam.section);
    const parts = [];
    parts.push(section ? section.title : '全部题库');
    if (state.exam.status === 'unmastered') parts.push('未掌握');
    else if (state.exam.status === 'review') parts.push('需再看');
    else if (state.exam.status === 'mastered') parts.push('已掌握');
    return parts.join(' · ');
  }

  function renderExamSectionChips() {
    const selected = state.exam.section;
    return (
      '<button type="button" class="chip' +
      (selected === 'all' ? ' is-active' : '') +
      '" data-action="exam-section" data-section="all">全部<span class="chip-count">' +
      EXAM_QUESTIONS.length +
      '</span></button>' +
      EXAM_SECTIONS.map((section) => {
        const total = EXAM_QUESTIONS.filter((question) => question.section === section.id).length;
        return (
          '<button type="button" class="chip' +
          (selected === section.id ? ' is-active' : '') +
          '" data-action="exam-section" data-section="' +
          escapeAttr(section.id) +
          '">' +
          escapeHTML(section.title) +
          '<span class="chip-count">' +
          total +
          '</span></button>'
        );
      }).join('')
    );
  }

  function renderExamStatusChips() {
    const selected = state.exam.status;
    const stats = examOverallStats();
    const counts = [
      ['all', '全部', stats.total],
      ['unmastered', '未掌握', stats.total - stats.mastered],
      ['review', '需再看', stats.review],
      ['mastered', '已掌握', stats.mastered]
    ];
    return counts
      .map(
        ([value, label, total]) =>
          '<button type="button" class="chip' +
          (selected === value ? ' is-active' : '') +
          '" data-action="exam-status-filter" data-status="' +
          value +
          '">' +
          label +
          '<span class="chip-count" data-exam-count="' +
          value +
          '">' +
          total +
          '</span></button>'
      )
      .join('');
  }

  function renderExamControls(options) {
    const opts = options || {};
    const query = state.exam.query || '';
    const shown = getExamFilterIds(state.exam.section, state.exam.status).length;
    const stats = examOverallStats();
    return (
      '<div class="control-panel panel exam-controls">' +
      (opts.showSearch
        ? '<div class="search-box"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
          '<input class="search-input" id="exam-search" type="search" value="' +
          escapeAttr(query) +
          '" placeholder="搜索：Huffman、DFS、循环队列、插入…" aria-label="搜索题库" autocomplete="off">' +
          '<button type="button" class="search-clear" data-action="clear-exam-search" aria-label="清除搜索"' +
          (query ? '' : ' hidden') +
          '>×</button></div>'
        : '') +
      '<div class="filter-head"><strong id="exam-count">' +
      (opts.showSearch && query ? '筛选结果' : '共 ' + shown + ' 题') +
      '</strong><span class="study-progress">题库已掌握 <strong data-exam-mastered>' +
      stats.mastered +
      '</strong> / ' +
      stats.total +
      '</span></div>' +
      '<div class="filter-row"><span class="filter-label">范围</span><div class="chip-row chip-row--wrap">' +
      renderExamSectionChips() +
      '</div></div>' +
      '<div class="filter-row"><span class="filter-label">状态</span><div class="chip-row chip-row--wrap">' +
      renderExamStatusChips() +
      '</div></div>' +
      '</div>'
    );
  }

  function applyExamSearchFilters() {
    if (getRoute() !== 'bank' || state.exam.view !== 'list') return;
    const query = (state.exam.query || '').trim().toLowerCase();
    const cards = Array.from(document.querySelectorAll('.exam-card'));
    let shown = 0;
    cards.forEach((card) => {
      const searchable = EXAM_SEARCH.get(card.dataset.examCard) || '';
      const matches = !query || searchable.includes(query);
      card.hidden = !matches;
      if (matches) shown += 1;
    });
    document.querySelectorAll('.exam-section').forEach((section) => {
      const anyVisible = Array.from(section.querySelectorAll('.exam-card')).some((card) => !card.hidden);
      section.hidden = !anyVisible;
    });
    const countElement = document.getElementById('exam-count');
    if (countElement) countElement.textContent = query ? '找到 ' + shown + ' 题' : '共 ' + cards.length + ' 题';
    const empty = document.getElementById('exam-empty');
    if (empty) empty.hidden = shown !== 0;
    const clearButton = document.querySelector('[data-action="clear-exam-search"]');
    if (clearButton) clearButton.hidden = !query;
  }

  function renderExamMarkButtons(question, options) {
    const opts = options || {};
    const status = examQuestionStatus(question.id);
    return (
      '<div class="exam-mark-row">' +
      '<div class="exam-mark-left"><span class="exam-status-badge exam-status-badge--' +
      status +
      '" data-exam-card-status>' +
      examStatusLabel(status) +
      '</span><span class="exam-mark-tip">对照参考答案后自评</span></div>' +
      '<div class="exam-mark-actions">' +
      '<button type="button" class="btn btn--sm exam-mark-btn' +
      (status === 'mastered' ? ' is-active' : '') +
      '" data-action="exam-mark" data-result="mastered" data-exam-id="' +
      escapeAttr(question.id) +
      '">' +
      icon('check') +
      '我掌握了</button>' +
      '<button type="button" class="btn btn--sm exam-mark-btn' +
      (status === 'review' ? ' is-active' : '') +
      '" data-action="exam-mark" data-result="review" data-exam-id="' +
      escapeAttr(question.id) +
      '">' +
      icon('refresh') +
      '需再看</button>' +
      (opts.drill
        ? '<button type="button" class="btn btn--sm btn--ghost" data-action="exam-drill-next">下一题</button>'
        : '') +
      '</div></div>'
    );
  }

  function renderExamQuestionCard(question, options) {
    const opts = options || {};
    const section = EXAM_SECTION_BY_ID.get(question.section);
    const status = examQuestionStatus(question.id);
    return (
      '<article class="question-card exam-card" data-exam-card="' +
      escapeAttr(question.id) +
      '">' +
      '<div class="question-topline"><span>第 ' +
      question.number +
      ' 题</span><span class="dot"></span><span>' +
      escapeHTML(section ? section.title : '') +
      '</span><span class="dot"></span><span>' +
      escapeHTML(question.types.join(' / ')) +
      '</span><span class="dot"></span><span class="exam-status-inline">' +
      examStatusLabel(status) +
      '</span></div>' +
      '<h2>' +
      escapeHTML(question.title) +
      '</h2>' +
      '<div class="question-meta">' +
      (question.tags || []).map((tag) => '<span class="tag">' + escapeHTML(tag) + '</span>').join('') +
      '</div>' +
      '<div class="exam-prompt answer-body">' +
      renderBlocks(question.prompt, { codeLabel: '类型定义' }) +
      '</div>' +
      '<details class="exam-answer">' +
      '<summary><span class="exam-answer-label">' +
      icon('sparkles') +
      '展开参考答案并自评</span><span class="exam-answer-hint">先自己写，再展开</span></summary>' +
      '<div class="exam-answer-body">' +
      '<div class="answer-body">' +
      renderBlocks(question.answer) +
      '</div>' +
      renderExamMarkButtons(question, { drill: Boolean(opts.drill) }) +
      '</div>' +
      '</details>' +
      '</article>'
    );
  }

  function renderExamList() {
    const sectionList =
      state.exam.section === 'all'
        ? EXAM_SECTIONS
        : [EXAM_SECTION_BY_ID.get(state.exam.section)].filter(Boolean);
    const sections = sectionList
      .map((section) => {
        const questions = EXAM_QUESTIONS.filter(
          (question) => question.section === section.id && getExamFilterIds(section.id, state.exam.status).includes(question.id)
        );
        if (!questions.length) return '';
        const stats = examSectionStats(section.id);
        return (
          '<section class="study-chapter exam-section" data-exam-section="' +
          escapeAttr(section.id) +
          '">' +
          '<header class="study-chapter-head">' +
          '<div class="study-chapter-title"><span class="chapter-num" style="' +
          chapterTone(section) +
          '">' +
          String(section.num).padStart(2, '0') +
          '</span><div><h3>' +
          escapeHTML(section.title) +
          '</h3><p>' +
          escapeHTML(section.range) +
          ' · ' +
          escapeHTML(section.blurb) +
          ' · 已掌握 ' +
          stats.mastered +
          ' / ' +
          stats.total +
          '</p></div></div>' +
          '<button type="button" class="btn btn--sm" data-action="exam-start-section" data-section="' +
          escapeAttr(section.id) +
          '">刷这一节</button>' +
          '</header>' +
          questions.map((question) => renderExamQuestionCard(question, { drill: false })).join('') +
          '</section>'
        );
      })
      .join('');
    return (
      '<div class="exam-list">' +
      sections +
      '<div id="exam-empty" class="empty-state" hidden><span class="empty-icon">' +
      icon('search') +
      '</span><strong>没有符合条件的题目</strong><p>换一个范围、状态或关键词再试试。</p></div>' +
      '</div>'
    );
  }

  function renderExamDrillSummary(drill) {
    let mastered = 0;
    let review = 0;
    Object.keys(drill.results).forEach((id) => {
      if (drill.results[id] === 'mastered') mastered += 1;
      else if (drill.results[id] === 'review') review += 1;
    });
    return (
      '<div class="summary-card"><div class="summary-inner">' +
      '<div class="summary-mark">' +
      icon('check') +
      '</div>' +
      '<h2>这一轮刷完了。</h2>' +
      '<p>本轮共 ' +
      drill.ids.length +
      ' 题。标记为「需再看」的题已经进入错题页，可以单独回炉。</p>' +
      '<div class="summary-stats">' +
      '<div class="summary-stat"><span>本轮题数</span><strong>' +
      drill.ids.length +
      '</strong></div>' +
      '<div class="summary-stat"><span>已掌握</span><strong>' +
      mastered +
      '</strong></div>' +
      '<div class="summary-stat"><span>需再看</span><strong>' +
      review +
      '</strong></div>' +
      '</div>' +
      '<div class="summary-actions">' +
      '<button type="button" class="btn btn--primary btn--lg" data-action="exam-drill-restart">再刷一轮</button>' +
      '<button type="button" class="btn btn--lg" data-action="exam-show-list">返回题目列表</button>' +
      '<a class="btn btn--ghost btn--lg" href="#/wrong">去错题页</a>' +
      '</div>' +
      '</div></div>'
    );
  }

  function renderExamDrill(drill) {
    const question = getExamDrillQuestion();
    const total = drill.ids.length;
    const percent = total ? Math.round(((drill.index + 1) / total) * 100) : 0;
    return (
      '<div class="exam-drill">' +
      '<div class="session-bar">' +
      '<div class="session-info"><div class="session-title-row"><strong>' +
      escapeHTML(drill.label) +
      '</strong><span>' +
      (drill.custom ? '单题' : '题库模式') +
      '</span></div><div class="session-progress"><div class="bar"><span style="width:' +
      percent +
      '%"></span></div><small>第 ' +
      (drill.index + 1) +
      ' / ' +
      total +
      ' 题</small></div></div>' +
      '<button type="button" class="btn btn--sm session-exit" data-action="exam-drill-restart">重新开始</button>' +
      '</div>' +
      (question ? renderExamQuestionCard(question, { drill: true }) : '') +
      '</div>'
    );
  }

  function renderBank() {
    if (state.exam.view === 'drill' && !state.exam.drill) {
      const drill = buildExamDrillFromFilters();
      if (drill) {
        state.exam.drill = drill;
        persist();
      } else {
        state.exam.view = 'list';
        persist();
      }
    }
    const viewMode = state.exam.view === 'drill' ? 'drill' : 'list';
    const drill = state.exam.drill;
    const custom = viewMode === 'drill' && drill && drill.custom;
    const activeDrill = getExamDrillActive();
    const headAction =
      viewMode === 'drill'
        ? '<button type="button" class="btn" data-action="exam-show-list">返回题目列表</button>'
        : '<button type="button" class="btn btn--primary" data-action="exam-start-drill">' +
          icon('play') +
          (activeDrill ? '继续刷题' : '开始刷题') +
          '</button>';
    let content = '';
    if (viewMode === 'list') {
      content = renderExamControls({ showSearch: true }) + renderExamList();
    } else if (custom) {
      content = drill && drill.done ? renderExamDrillSummary(drill) : drill ? renderExamDrill(drill) : renderExamList();
    } else {
      content = drill && drill.done ? renderExamDrillSummary(drill) : drill ? renderExamDrill(drill) : '';
    }
    return (
      '<div class="page">' +
      pageHead(
        '期末题库 · ' + EXAM_QUESTIONS.length + ' 题',
        '按题刷，按点记',
        '每道题先自己在纸上写，再展开参考答案，最后标记「已掌握」或「需再看」。主观题不要求字句相同，思路、步骤、边界和复杂度对上即可。参考答案由 AI 整理。',
        headAction
      ) +
      content +
      '</div>'
    );
  }

  function renderReviewCard(card) {
    const questionText = (card.questionIds || []).length
      ? '对应第 ' + card.questionIds.join('、') + ' 题'
      : '';
    return (
      '<article class="review-card">' +
      '<div class="review-card-head"><div><p class="study-card-kicker">' +
      escapeHTML(card.tags.join(' · ')) +
      '</p><h3>' +
      escapeHTML(card.title) +
      '</h3></div>' +
      (questionText ? '<span class="review-qnums">' + escapeHTML(questionText) + '</span>' : '') +
      '</div>' +
      '<div class="answer-body review-body">' +
      renderBlocks(card.body) +
      '</div>' +
      '</article>'
    );
  }

  function renderReview() {
    const selected = state.review.section;
    const guide = selected === 'all'
      ? '<div class="review-guide-grid">' +
        REVIEW.guide
          .map(
            (item) =>
              '<article class="review-guide-card"><h3>' +
              escapeHTML(item.title) +
              '</h3><div class="answer-body review-guide-body">' +
              renderBlocks(item.body) +
              '</div></article>'
          )
          .join('') +
        '</div>'
      : '';
    const chips =
      '<button type="button" class="chip' +
      (selected === 'all' ? ' is-active' : '') +
      '" data-action="review-filter" data-section="all">全部<span class="chip-count">' +
      REVIEW_CARDS.length +
      '</span></button>' +
      EXAM_SECTIONS.map((section) => {
        const total = REVIEW_CARDS.filter((card) => card.section === section.id).length;
        return (
          '<button type="button" class="chip' +
          (selected === section.id ? ' is-active' : '') +
          '" data-action="review-filter" data-section="' +
          escapeAttr(section.id) +
          '">' +
          escapeHTML(section.title) +
          '<span class="chip-count">' +
          total +
          '</span></button>'
        );
      }).join('');
    const sections = EXAM_SECTIONS.map((section) => {
      if (selected !== 'all' && selected !== section.id) return '';
      const cards = REVIEW_CARDS.filter((card) => card.section === section.id);
      if (!cards.length) return '';
      return (
        '<section class="review-section">' +
        '<header class="study-chapter-head">' +
        '<div class="study-chapter-title"><span class="chapter-num" style="' +
        chapterTone(section) +
        '">' +
        String(section.num).padStart(2, '0') +
        '</span><div><h3>' +
        escapeHTML(section.title) +
        '</h3><p>' +
        escapeHTML(section.range) +
        ' · ' +
        escapeHTML(section.blurb) +
        '</p></div></div>' +
        '<button type="button" class="btn btn--sm btn--primary" data-action="exam-start-section" data-section="' +
        escapeAttr(section.id) +
        '">刷这一节</button>' +
        '</header>' +
        cards.map(renderReviewCard).join('') +
        '</section>'
      );
    }).join('');
    return (
      '<div class="page">' +
      pageHead(
        '复习 · 按考法整理',
        '考试怎么问，就怎么记',
        '先看通用答题动作，再看五个模块的必背公式、操作步骤和易错点。每个模块都能直接跳去刷对应题目。',
        '<button type="button" class="btn btn--primary" data-action="exam-start-home">开始刷题 ' +
          icon('arrow') +
          '</button>'
      ) +
      guide +
      '<div class="control-panel panel">' +
      '<div class="filter-head"><strong>复习要点</strong><span class="study-progress">' +
      REVIEW_CARDS.length +
      ' 张</span></div>' +
      '<div class="chip-row chip-row--wrap">' +
      chips +
      '</div>' +
      '</div>' +
      sections +
      '<div class="update-card">' +
      '<span class="update-icon">' +
      icon('code') +
      '</span>' +
      '<div class="update-copy"><strong>还想看作业代码卡片？</strong><p>九次作业的 17 张代码卡片和 42 道代码填空题还在，作为补充练习保留。</p></div>' +
      '<a class="btn btn--sm" href="#/study">代码卡片</a>' +
      '</div>' +
      '</div>'
    );
  }

  function buildExamDrillFromFilters() {
    const ids = getExamFilterIds(state.exam.section, state.exam.status);
    if (!ids.length) return null;
    return {
      ids,
      index: 0,
      done: false,
      results: {},
      label: examDrillLabel(),
      custom: false,
      startedAt: Date.now(),
      version: EXAM_VERSION
    };
  }

  function activateExamDrill(drill) {
    if (!drill) return false;
    state.exam.drill = drill;
    state.exam.view = 'drill';
    state.exam.query = '';
    persist();
    updateChrome();
    if (getRoute() === 'bank') {
      renderRoute({ animate: false, scroll: true });
    } else {
      navigate('bank');
    }
    return true;
  }

  function startExamDrillFromFilters() {
    const active = getExamDrillActive();
    if (active) {
      state.exam.view = 'drill';
      persist();
      updateChrome();
      if (getRoute() === 'bank') renderRoute({ animate: false, scroll: true });
      else navigate('bank');
      return;
    }
    const drill = buildExamDrillFromFilters();
    if (!drill) {
      toast('这个范围暂时没有题目。');
      return;
    }
    activateExamDrill(drill);
  }

  function startExamHome() {
    const active = getExamDrillActive();
    if (active) {
      state.exam.view = 'drill';
      persist();
      updateChrome();
      if (getRoute() === 'bank') renderRoute({ animate: false, scroll: true });
      else navigate('bank');
      return;
    }
    state.exam.section = 'all';
    state.exam.status = 'all';
    state.exam.query = '';
    state.exam.view = 'drill';
    state.exam.drill = null;
    persist();
    updateChrome();
    if (getRoute() === 'bank') renderRoute({ animate: false, scroll: true });
    else navigate('bank');
  }

  function continueExamDrill() {
    if (!getExamDrillActive()) {
      startExamHome();
      return;
    }
    state.exam.view = 'drill';
    persist();
    updateChrome();
    if (getRoute() === 'bank') renderRoute({ animate: false, scroll: true });
    else navigate('bank');
  }

  function startExamSectionDrill(sectionId) {
    if (sectionId !== 'all' && !EXAM_SECTION_BY_ID.has(sectionId)) return;
    state.exam.section = sectionId;
    state.exam.status = 'all';
    state.exam.query = '';
    state.exam.view = 'drill';
    state.exam.drill = null;
    if (!getExamFilterIds(sectionId, 'all').length) {
      toast('这个范围暂时没有题目。');
      return;
    }
    persist();
    updateChrome();
    if (getRoute() === 'bank') renderRoute({ animate: false, scroll: true });
    else navigate('bank');
  }

  function startExamReviewDrill() {
    state.exam.section = 'all';
    state.exam.status = 'review';
    state.exam.query = '';
    state.exam.view = 'drill';
    state.exam.drill = null;
    if (!getExamFilterIds('all', 'review').length) {
      toast('目前没有标记为「需再看」的题目。');
      return;
    }
    persist();
    updateChrome();
    if (getRoute() === 'bank') renderRoute({ animate: false, scroll: true });
    else navigate('bank');
  }

  function startExamQuestionDrill(questionId) {
    const question = EXAM_QUESTION_BY_ID.get(questionId);
    if (!question) return;
    activateExamDrill({
      ids: [question.id],
      index: 0,
      done: false,
      results: {},
      label: '单题重练 · ' + question.title,
      custom: true,
      startedAt: Date.now(),
      version: EXAM_VERSION
    });
  }

  function restartExamDrill() {
    const old = state.exam.drill;
    if (old && old.custom) {
      activateExamDrill({
        ids: old.ids.slice(),
        index: 0,
        done: false,
        results: {},
        label: old.label,
        custom: true,
        startedAt: Date.now(),
        version: EXAM_VERSION
      });
      return;
    }
    state.exam.view = 'drill';
    state.exam.query = '';
    state.exam.drill = buildExamDrillFromFilters();
    if (!state.exam.drill) {
      state.exam.view = 'list';
      state.exam.drill = null;
      persist();
      toast('这个范围暂时没有可重刷的题目。');
      if (getRoute() === 'bank') renderRoute({ animate: false, scroll: false });
      return;
    }
    persist();
    updateChrome();
    if (getRoute() === 'bank') renderRoute({ animate: false, scroll: true });
  }

  function showExamList() {
    state.exam.view = 'list';
    persist();
    updateChrome();
    if (getRoute() === 'bank') renderRoute({ animate: false, scroll: true });
    else navigate('bank');
  }

  function updateExamCardInDom(questionId) {
    const cards = Array.from(document.querySelectorAll('.exam-card'));
    const card = cards.find((item) => item.dataset.examCard === questionId);
    if (!card) return;
    const status = examQuestionStatus(questionId);
    const badge = card.querySelector('[data-exam-card-status]');
    if (badge) {
      badge.className = 'exam-status-badge exam-status-badge--' + status;
      badge.textContent = examStatusLabel(status);
    }
    const inline = card.querySelector('.exam-status-inline');
    if (inline) inline.textContent = examStatusLabel(status);
    card.querySelectorAll('.exam-mark-btn').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.result === status);
    });
  }

  function refreshExamStatusCounts() {
    const stats = examOverallStats();
    const values = {
      all: stats.total,
      unmastered: stats.total - stats.mastered,
      review: stats.review,
      mastered: stats.mastered
    };
    document.querySelectorAll('[data-exam-count]').forEach((element) => {
      const key = element.dataset.examCount;
      if (Object.prototype.hasOwnProperty.call(values, key)) element.textContent = String(values[key]);
    });
    document.querySelectorAll('[data-exam-mastered]').forEach((element) => {
      element.textContent = String(stats.mastered);
    });
  }

  function markExamQuestion(questionId, result) {
    const question = EXAM_QUESTION_BY_ID.get(questionId);
    if (!question) return;
    state.examProgress[questionId] = {
      status: result === 'mastered' ? 'mastered' : 'review',
      mastered: result === 'mastered',
      lastAt: Date.now()
    };
    const drill = state.exam.drill;
    if (state.exam.view === 'drill' && drill) {
      const currentId = drill.ids[drill.index];
      if (currentId === questionId) {
        drill.results[questionId] = result === 'mastered' ? 'mastered' : 'review';
        drill.index += 1;
        if (drill.index >= drill.ids.length) {
          drill.index = drill.ids.length;
          drill.done = true;
        }
      }
      persist();
      updateChrome();
      if (getRoute() === 'bank') renderRoute({ animate: false, scroll: true });
      else navigate('bank');
      return;
    }
    persist();
    updateExamCardInDom(questionId);
    refreshExamStatusCounts();
    updateChrome();
    toast(result === 'mastered' ? '已标记为已掌握。' : '已加入「需再看」。');
  }

  function nextExamDrill() {
    const drill = state.exam.drill;
    if (!drill || drill.done) return;
    drill.index += 1;
    if (drill.index >= drill.ids.length) {
      drill.index = drill.ids.length;
      drill.done = true;
    }
    persist();
    updateChrome();
    if (getRoute() === 'bank') renderRoute({ animate: false, scroll: true });
  }

  function setExamSection(sectionId) {
    if (sectionId !== 'all' && !EXAM_SECTION_BY_ID.has(sectionId)) return;
    state.exam.section = sectionId;
    state.exam.drill = null;
    if (state.exam.view === 'drill' && !getExamFilterIds(sectionId, state.exam.status).length) {
      state.exam.view = 'list';
      toast('这个范围暂时没有题目。');
    }
    persist();
    renderRoute({ animate: false, scroll: false });
  }

  function setExamStatus(status) {
    if (!['all', 'unmastered', 'review', 'mastered'].includes(status)) return;
    state.exam.status = status;
    state.exam.drill = null;
    if (state.exam.view === 'drill' && !getExamFilterIds(state.exam.section, status).length) {
      state.exam.view = 'list';
      toast('这个状态下暂时没有题目。');
    }
    persist();
    renderRoute({ animate: false, scroll: false });
  }

  function setReviewSection(sectionId) {
    if (sectionId !== 'all' && !EXAM_SECTION_BY_ID.has(sectionId)) return;
    state.review.section = sectionId;
    persist();
    renderRoute({ animate: false, scroll: false });
  }

  function clearExamSearch() {
    state.exam.query = '';
    const search = document.getElementById('exam-search');
    if (search) {
      search.value = '';
      search.focus();
    }
    applyExamSearchFilters();
  }

  function renderPracticeSetup() {
    const stats = overallStats();
    const order = state.settings.practiceOrder;
    const unmastered = stats.total - stats.mastered;
    const chapterCards = CHAPTERS.map((chapter) => renderChapterCard(chapter, 'setup')).join('');
    return (
      '<div class="page">' +
      pageHead(
        '代码填空 · 作业补充',
        '今天练哪一块？',
        '九次作业的 42 道补全题，作为代码手感练习。期末题库里的代码设计题（第 30–37 题）请到「题库」对照完整答案。',
        ''
      ) +
      '<div class="setup-intro">' +
      '<div><span class="eyebrow">新练习方式</span><h2>顺序练，还是随机抽？</h2><p>章节练习会按这里的选择排序。想先巩固记忆就顺序练；想检验自己就随机打乱。</p></div>' +
      '<div class="order-switch" role="group" aria-label="练习顺序">' +
      '<button type="button" class="' +
      (order === 'seq' ? 'is-active' : '') +
      '" data-action="set-order" data-order="seq">顺序</button>' +
      '<button type="button" class="' +
      (order === 'random' ? 'is-active' : '') +
      '" data-action="set-order" data-order="random">随机</button>' +
      '</div>' +
      '</div>' +
      '<div class="quick-grid">' +
      '<button type="button" class="quick-action" data-action="start-all"><span class="quick-icon">' +
      icon('play') +
      '</span><span class="quick-copy"><strong>开始全部题目</strong><span>' +
      stats.total +
      ' 题 · ' +
      (order === 'seq' ? '顺序' : '随机') +
      '</span></span></button>' +
      '<button type="button" class="quick-action" data-action="start-random10"><span class="quick-icon">' +
      icon('shuffle') +
      '</span><span class="quick-copy"><strong>随机抽 10 题</strong><span>快速自测 · 每次重新抽</span></span></button>' +
      '<button type="button" class="quick-action" data-action="start-unmastered"' +
      (unmastered === 0 ? ' disabled' : '') +
      '><span class="quick-icon">' +
      icon('target') +
      '</span><span class="quick-copy"><strong>只练未掌握</strong><span>' +
      unmastered +
      ' 题 · 已经掌握的跳过</span></span></button>' +
      '</div>' +
      '<div class="setup-section-head"><h3>按章节开始</h3><span>共 ' +
      CHAPTERS.length +
      ' 章 · ' +
      QUESTIONS.length +
      ' 题</span></div>' +
      '<div class="chapter-grid">' +
      chapterCards +
      '</div>' +
      '</div>'
    );
  }

  function currentHomeCode(qid) {
    return qid;
  }

  function renderDifficulty(difficulty) {
    const level = Math.max(1, Math.min(3, Number(difficulty) || 1));
    let dots = '';
    for (let i = 1; i <= 3; i += 1) dots += '<i class="' + (i <= level ? 'on' : '') + '"></i>';
    return '<span class="difficulty">难度 ' + dots + '</span>';
  }

  function renderPracticeQuestion(session, question) {
    const chapter = CHAPTER_BY_ID.get(question.chapter);
    const check = session.checks && session.checks[question.id] ? session.checks[question.id] : null;
    const hintShown = Boolean(session.hints && session.hints[question.id]);
    const drafts = (session.drafts && session.drafts[question.id]) || {};
    const total = session.ids.length;
    const currentNumber = session.index + 1;
    const percent = total ? Math.round((currentNumber / total) * 100) : 0;
    const isLast = session.index >= total - 1;
    const nextLabel = isLast ? '查看本轮结果' : '下一题';
    const tags = (question.tags || []).map((tag) => '<span class="tag">' + escapeHTML(tag) + '</span>').join('');
    const status = check ? check.status : null;
    const wrongSet = new Set(check && Array.isArray(check.wrong) ? check.wrong : []);

    let feedback = '';
    if (status === 'correct') {
      feedback =
        '<div class="feedback feedback--correct"><span class="feedback-icon">' +
        icon('check') +
        '</span><div><strong>全部正确</strong><p>已自动记为「已掌握」。记住这组关键代码，下一题继续保持。</p></div></div>';
    } else if (status === 'wrong') {
      feedback =
        '<div class="feedback feedback--wrong"><span class="feedback-icon">' +
        icon('alert') +
        '</span><div><strong>还差 ' +
        wrongSet.size +
        ' 个空</strong><p>红框里的内容再想想；点「再试一次」可以修改，也可以直接看答案。</p></div></div>';
    } else if (status === 'revealed') {
      feedback =
        '<div class="feedback feedback--info"><span class="feedback-icon">' +
        icon('info') +
        '</span><div><strong>参考答案已展开</strong><p>这道题已进入待复习，稍后可以在错题本里再练一遍。</p></div></div>';
    }

    const statusText = check ? (status === 'correct' ? '已答对' : status === 'revealed' ? '待复习' : '需要修改') : '未检查';
    const hintBox = hintShown
      ? '<div class="hint-box">' +
        icon('sparkles') +
        '<div><strong>提示</strong>' +
        escapeHTML(question.hint || '再想想关键代码的顺序和循环边界。') +
        '</div></div>'
      : '';

    const reference =
      status === 'revealed'
        ? '<div class="reference-wrap"><p>参考答案（黄色部分就是需要填的内容）</p>' +
          '<div class="code-shell"><div class="code-head"><span class="code-head-label">参考答案</span></div><div class="code-body">' +
          renderCodeHtml(question.code, { question, reference: true }) +
          '</div></div></div>'
        : '';

    const explanation =
      check && (status === 'correct' || status === 'revealed') && question.explanation
        ? '<div class="explanation"><strong>要点</strong> ' + escapeHTML(question.explanation) + '</div>'
        : '';

    let secondaryActions = '';
    let primaryAction = '';
    if (!check) {
      secondaryActions =
        '<button type="button" class="btn btn--sm" data-action="toggle-hint">' +
        (hintShown ? '收起提示' : '看提示') +
        '</button>' +
        '<button type="button" class="btn btn--sm btn--ghost" data-action="reveal-answer">不会，看答案</button>';
      primaryAction = '<button type="button" class="btn btn--primary" data-action="check-answer">检查答案</button>';
    } else if (status === 'wrong') {
      secondaryActions =
        '<button type="button" class="btn btn--sm" data-action="toggle-hint">' +
        (hintShown ? '收起提示' : '看提示') +
        '</button>' +
        '<button type="button" class="btn btn--sm btn--ghost" data-action="reveal-answer">看答案</button>';
      primaryAction = '<button type="button" class="btn btn--primary" data-action="retry-question">再试一次</button>';
    } else if (status === 'revealed') {
      secondaryActions = '<button type="button" class="btn btn--sm" data-action="retry-question">再试一次</button>';
      primaryAction = '<button type="button" class="btn btn--primary" data-action="next-question">' + nextLabel + '</button>';
    } else {
      primaryAction = '<button type="button" class="btn btn--primary" data-action="next-question">' + nextLabel + '</button>';
    }

    const keyboardTip = !check
      ? '<span class="keyboard-tip"><kbd>Enter</kbd> 下一空 · 最后一空按 <kbd>Enter</kbd> 检查</span>'
      : '';

    return (
      '<div class="page">' +
      '<div class="session-bar">' +
      '<div class="session-info"><div class="session-title-row"><strong>' +
      escapeHTML(session.title) +
      '</strong><span>' +
      (session.order === 'random' ? '随机顺序' : '顺序练习') +
      '</span></div><div class="session-progress"><div class="bar"><span style="width:' +
      percent +
      '%"></span></div><small>第 ' +
      currentNumber +
      ' / ' +
      total +
      ' 题</small></div></div>' +
      '<button type="button" class="btn btn--sm session-exit" data-action="exit-session">退出本轮</button>' +
      '</div>' +
      '<article class="question-card">' +
      '<div class="question-topline"><span>' +
      escapeHTML(chapter ? chapter.title : '') +
      '</span><span class="dot"></span><span>' +
      escapeHTML(chapter ? chapter.source : '') +
      '</span><span class="dot"></span><span>' +
      statusText +
      '</span></div>' +
      '<h2>' +
      escapeHTML(question.title) +
      '</h2>' +
      '<p class="question-prompt">' +
      escapeHTML(question.prompt) +
      '</p>' +
      '<div class="question-meta">' +
      renderDifficulty(question.difficulty) +
      tags +
      '</div>' +
      '<div class="code-shell question-code">' +
      '<div class="code-head"><span class="code-head-label">补全代码</span><span>把下面挖空的地方补完整</span></div>' +
      '<div class="code-body">' +
      renderCodeHtml(question.code, {
        question,
        answers: drafts,
        check: check
      }) +
      '</div>' +
      '</div>' +
      hintBox +
      feedback +
      reference +
      explanation +
      '<div class="question-actions"><div class="question-actions-group">' +
      secondaryActions +
      '</div><div class="question-actions-group">' +
      keyboardTip +
      primaryAction +
      '</div></div>' +
      '</article>' +
      '</div>'
    );
  }

  function renderPracticeSummary(session) {
    let correct = 0;
    let wrong = 0;
    let revealed = 0;
    session.ids.forEach((id) => {
      const result = session.results[id];
      if (result === 'correct') correct += 1;
      else if (result === 'wrong') wrong += 1;
      else if (result === 'revealed') revealed += 1;
    });
    const review = wrong + revealed;
    const title = review === 0 ? '这一轮，全对。' : '这一轮结束，继续回炉。';
    const copy = review === 0
      ? '每一道题都是自己写出来的。保持这个手感，考场上看到挖空代码也不会慌。'
      : '答错和看过答案的题已经收进错题本。隔一会儿再回来写一遍，比一直看答案更有用。';
    return (
      '<div class="page">' +
      '<div class="summary-card"><div class="summary-inner">' +
      '<div class="summary-mark">' +
      icon('check') +
      '</div>' +
      '<h2>' +
      title +
      '</h2>' +
      '<p>' +
      copy +
      '</p>' +
      '<div class="summary-stats">' +
      '<div class="summary-stat"><span>本轮题数</span><strong>' +
      session.ids.length +
      '</strong></div>' +
      '<div class="summary-stat"><span>答对</span><strong>' +
      correct +
      '</strong></div>' +
      '<div class="summary-stat"><span>待复习</span><strong>' +
      review +
      '</strong></div>' +
      '</div>' +
      '<div class="summary-actions">' +
      '<button type="button" class="btn btn--primary btn--lg" data-action="repeat-session">再练一轮</button>' +
      '<button type="button" class="btn btn--lg" data-action="new-session">换个范围</button>' +
      '<a class="btn btn--ghost btn--lg" href="#/wrong">去看错题页</a>' +
      '</div>' +
      '</div></div>' +
      '</div>'
    );
  }

  function renderPractice() {
    const session = state.session;
    if (!session) return renderPracticeSetup();
    if (session.done) return renderPracticeSummary(session);
    const question = getCurrentQuestion(session);
    if (!question) {
      state.session = null;
      persist();
      return renderPracticeSetup();
    }
    return renderPracticeQuestion(session, question);
  }

  function renderWrong() {
    const oldItems = unresolvedQuestions().sort((a, b) => {
      const aTime = state.progress[a.id] && state.progress[a.id].lastAt ? state.progress[a.id].lastAt : 0;
      const bTime = state.progress[b.id] && state.progress[b.id].lastAt ? state.progress[b.id].lastAt : 0;
      return bTime - aTime;
    });
    const examItems = examReviewQuestions().sort((a, b) => {
      const aTime = state.examProgress[a.id] && state.examProgress[a.id].lastAt ? state.examProgress[a.id].lastAt : 0;
      const bTime = state.examProgress[b.id] && state.examProgress[b.id].lastAt ? state.examProgress[b.id].lastAt : 0;
      return bTime - aTime;
    });
    const oldList = oldItems
      .map((question) => {
        const chapter = CHAPTER_BY_ID.get(question.chapter);
        const record = state.progress[question.id];
        const status = record && record.lastResult === 'revealed' ? '上次看了答案' : '上次答错了';
        return (
          '<article class="wrong-item">' +
          '<div class="wrong-item-main">' +
          '<div class="wrong-item-meta"><span class="chapter-mini">' +
          escapeHTML(chapter ? chapter.title : '') +
          '</span><span class="tag">' +
          escapeHTML(chapter ? chapter.source : '') +
          '</span><span class="wrong-item-status">' +
          status +
          '</span></div>' +
          '<h3>' +
          escapeHTML(question.title) +
          '</h3>' +
          '<p>' +
          escapeHTML(question.prompt) +
          '</p>' +
          '</div>' +
          '<div class="wrong-item-actions"><button type="button" class="btn btn--sm" data-action="practice-question" data-question="' +
          escapeAttr(question.id) +
          '">重练这题</button></div>' +
          '</article>'
        );
      })
      .join('');
    const examList = examItems
      .map((question) => {
        const section = EXAM_SECTION_BY_ID.get(question.section);
        const promptText = stripHtml(
          (question.prompt || [])
            .map((block) => block.text || '')
            .filter(Boolean)
            .join(' ')
        );
        return (
          '<article class="wrong-item">' +
          '<div class="wrong-item-main">' +
          '<div class="wrong-item-meta"><span class="chapter-mini">' +
          escapeHTML(section ? section.title : '') +
          '</span><span class="tag">第 ' +
          question.number +
          ' 题</span><span class="tag">' +
          escapeHTML(question.types.join(' / ')) +
          '</span><span class="wrong-item-status">需再看</span></div>' +
          '<h3>' +
          escapeHTML(question.title) +
          '</h3>' +
          '<p>' +
          escapeHTML(promptText.slice(0, 110) + (promptText.length > 110 ? '…' : '')) +
          '</p>' +
          '</div>' +
          '<div class="wrong-item-actions"><button type="button" class="btn btn--sm" data-action="practice-exam-question" data-question="' +
          escapeAttr(question.id) +
          '">重练这题</button></div>' +
          '</article>'
        );
      })
      .join('');
    const total = oldItems.length + examItems.length;
    return (
      '<div class="page">' +
      pageHead(
        '错题与待复习',
        '没掌握的，再写一遍',
        '题库里标记「需再看」的主观题，以及代码填空答错/看过答案的题，都会集中在这里。',
        ''
      ) +
      (total
        ? '<div class="wrong-overview"><div><strong>' +
          total +
          ' 道待复习</strong><p>题库需再看 ' +
          examItems.length +
          ' 道，代码填空错题 ' +
          oldItems.length +
          ' 道。</p></div><div class="wrong-overview-actions">' +
          (examItems.length
            ? '<button type="button" class="btn btn--primary" data-action="start-exam-review">重练题库需再看</button>'
            : '') +
          (oldItems.length
            ? '<button type="button" class="btn" data-action="start-wrong-all">重练代码错题</button>'
            : '') +
          '</div></div>' +
          (examItems.length
            ? '<div class="setup-section-head"><h3>题库 · 需再看</h3><span>' +
              examItems.length +
              ' 道</span></div><div class="wrong-list">' +
              examList +
              '</div>'
            : '') +
          (oldItems.length
            ? '<div class="setup-section-head"><h3>代码填空 · 错题</h3><span>' +
              oldItems.length +
              ' 道</span></div><div class="wrong-list">' +
              oldList +
              '</div>'
            : '')
        : '<div class="empty-state"><span class="empty-icon">' +
          icon('check') +
          '</span><strong>目前没有待复习的题</strong><p>去题库刷几题，把不会的题标记为「需再看」；或者去代码填空练几组。</p><a class="btn btn--primary" style="margin-top:8px" href="#/bank">去题库</a><a class="btn" style="margin-top:8px" href="#/practice">去默写</a></div>') +
      '</div>'
    );
  }

  function renderSettingsContent() {
    const stats = examOverallStats();
    const old = overallStats();
    const repo = (EXAM.meta.repo || BANK.meta.repo)
      ? '<a class="repo-link" href="' +
        escapeAttr(EXAM.meta.repo || BANK.meta.repo) +
        '" target="_blank" rel="noopener">打开 GitHub 仓库 ' +
        icon('arrow') +
        '</a>'
      : '';
    return (
      '<section class="settings-section"><h3>学习档案</h3><div class="mini-stats">' +
      '<div class="mini-stat"><span>题库已掌握</span><strong>' +
      stats.mastered +
      ' / ' +
      stats.total +
      '</strong></div>' +
      '<div class="mini-stat"><span>题库需再看</span><strong>' +
      stats.review +
      '</strong></div>' +
      '<div class="mini-stat"><span>代码填空</span><strong>' +
      old.mastered +
      ' / ' +
      old.total +
      '</strong></div>' +
      '</div><p class="settings-note">学习记录只保存在当前浏览器里。手机、电脑之间不会自动同步；换设备请用下面的导出 / 导入。</p></section>' +
      '<section class="settings-section"><h3>备份与恢复</h3><p>导出一个 JSON 文件，发送到另一台设备后导入，就能带着进度继续练。</p><div class="settings-actions">' +
      '<button type="button" class="btn btn--sm" data-action="export-progress">' +
      icon('download') +
      '导出进度</button>' +
      '<button type="button" class="btn btn--sm" data-action="import-progress">' +
      icon('upload') +
      '导入进度</button>' +
      '<input class="file-input" type="file" accept="application/json,.json" data-import-file>' +
      '</div></section>' +
      '<section class="settings-section"><h3>题库信息</h3><p>当前收录期末题库 ' +
      EXAM_QUESTIONS.length +
      ' 题（5 个模块）、作业代码填空 ' +
      QUESTIONS.length +
      ' 题、学习卡片 ' +
      STUDY_CARDS.length +
      ' 张。题库版本 v' +
      escapeHTML(EXAM_VERSION) +
      '，更新于 ' +
      escapeHTML(EXAM_UPDATED) +
      '。参考答案由 AI 根据题目整理，主观题请先自己写再对照。</p><p class="settings-note">手机浏览器菜单里选「添加到主屏幕」，可以像 App 一样打开。</p></section>' +
      '<section class="settings-section"><h3>如何更新题库</h3><p>老师给出新作业、新题型或考试范围后，按下面的顺序更新：</p><ol class="update-steps">' +
      '<li>期末题库在 <code>data/exam.js</code>（题目、答案、图、版本号），复习要点在 <code>data/review.js</code>。</li>' +
      '<li>作业代码填空和代码卡片在 <code>data/bank.js</code>、<code>data/study.js</code>（补充内容）。</li>' +
      '<li>把修改提交到 GitHub 仓库的 main 分支，GitHub Pages 会自动更新。</li>' +
      '<li>手机重新打开网页或刷新一次；如仍是旧版，完全关掉页面再打开。</li>' +
      '</ol>' +
      '<p class="settings-note">新增期末题目后请把 <code>exam.js</code> 里的 <code>meta.version</code> 加一，方便区分题库版本。</p>' +
      repo +
      '</section>' +
      '<section class="settings-section danger-zone"><h3>重置</h3><p>清空题库自评、代码填空记录、待复习和未完成的练习，回到初始状态。这个操作不能撤销。</p><button type="button" class="btn btn--sm btn--danger" data-action="reset-progress">清空学习记录</button></section>'
    );
  }

  function openSettings() {
    lastFocused = document.activeElement;
    const modalLayer = document.getElementById('modal-layer');
    document.getElementById('modal-title').textContent = '设置';
    document.getElementById('modal-body').innerHTML = renderSettingsContent();
    modalLayer.hidden = false;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      const closeButton = modalLayer.querySelector('.modal-head .icon-button');
      if (closeButton) closeButton.focus();
    });
  }

  function closeModal() {
    const modalLayer = document.getElementById('modal-layer');
    if (modalLayer.hidden) return;
    modalLayer.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
    lastFocused = null;
  }

  let lastFocused = null;

  function toast(message) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const element = document.createElement('div');
    element.className = 'toast';
    element.textContent = message;
    root.appendChild(element);
    while (root.children.length > 3) root.removeChild(root.firstElementChild);
    window.setTimeout(() => {
      element.classList.add('is-out');
      window.setTimeout(() => element.remove(), 260);
    }, 2600);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      }
      toast('代码已复制');
    } catch (error) {
      toast('复制失败，请手动选择代码');
    }
  }

  function escapeCssSelector(value) {
    return String(value).replace(/["\\]/g, '\\$&');
  }

  function focusAfterRender(selector) {
    window.requestAnimationFrame(() => {
      const element = document.querySelector(selector);
      if (element && typeof element.focus === 'function') {
        element.focus({ preventScroll: false });
      }
    });
  }

  function renderCurrentWithoutAnimation(options) {
    const opts = options || {};
    const scrollY = window.scrollY;
    renderRoute({ animate: false, scroll: false });
    if (opts.preserveScroll) {
      window.scrollTo(0, scrollY);
    }
  }

  function collectAnswers(question) {
    const answers = {};
    document.querySelectorAll('.blank-input').forEach((input) => {
      if (input.dataset.question === question.id) {
        answers[input.dataset.blank] = input.value;
      }
    });
    return answers;
  }

  function saveDraft(question, answers) {
    if (!state.session || !question) return;
    state.session.drafts[question.id] = answers;
  }

  function evaluateAnswers(question, answers) {
    const wrong = [];
    question.blanks.forEach((blank) => {
      if (!isCorrectAnswer(question, blank, answers[blank.id] || '')) wrong.push(blank.id);
    });
    return wrong;
  }

  function normalizeAnswer(value) {
    return String(value == null ? '' : value)
      .replace(/[（]/g, '(')
      .replace(/[）]/g, ')')
      .replace(/[；]/g, ';')
      .replace(/[，]/g, ',')
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/[＝]/g, '=')
      .replace(/[－—–−]/g, '-')
      .replace(/[×]/g, '*')
      .replace(/[ ]/g, ' ')
      .replace(/\s+/g, '')
      .replace(/nullptr/gi, 'NULL')
      .replace(/\bnull\b/gi, 'NULL')
      .replace(/;+$/g, '');
  }

  function isCorrectAnswer(question, blank, value) {
    const normalized = normalizeAnswer(value);
    if (!normalized) return false;
    const accepted = [blank.answer].concat(blank.accept || []).map(normalizeAnswer);
    return accepted.includes(normalized);
  }

  function recordAttempt(question, result) {
    const record = state.progress[question.id] || {
      mastered: false,
      correctCount: 0,
      wrongCount: 0,
      revealedCount: 0,
      lastResult: null,
      lastAt: null
    };
    if (result === 'correct') {
      record.correctCount += 1;
      record.mastered = true;
    } else if (result === 'wrong') {
      record.wrongCount += 1;
      record.mastered = false;
    } else if (result === 'revealed') {
      record.revealedCount += 1;
      record.mastered = false;
    }
    record.lastResult = result;
    record.lastAt = Date.now();
    state.progress[question.id] = record;
  }

  function checkCurrentQuestion() {
    const session = state.session;
    const question = getCurrentQuestion(session);
    if (!session || !question) return;
    if (session.checks[question.id]) return;
    const answers = collectAnswers(question);
    saveDraft(question, answers);
    const missing = question.blanks.find((blank) => !String(answers[blank.id] || '').trim());
    if (missing) {
      toast('还有空没填，先把它们补全。');
      const input = Array.from(document.querySelectorAll('.blank-input')).find(
        (item) => item.dataset.question === question.id && item.dataset.blank === missing.id
      );
      if (input) input.focus();
      return;
    }
    const wrong = evaluateAnswers(question, answers);
    const allCorrect = wrong.length === 0;
    session.checks[question.id] = { status: allCorrect ? 'correct' : 'wrong', wrong };
    session.results[question.id] = allCorrect ? 'correct' : 'wrong';
    recordAttempt(question, allCorrect ? 'correct' : 'wrong');
    persist();
    renderCurrentWithoutAnimation({ preserveScroll: true });
    updateChrome();
    if (allCorrect) {
      focusAfterRender('[data-action="next-question"]');
      toast('全部正确，已标记为掌握。');
    } else {
      focusAfterRender('[data-action="retry-question"]');
    }
  }

  function revealCurrentQuestion() {
    const session = state.session;
    const question = getCurrentQuestion(session);
    if (!session || !question) return;
    if (session.checks[question.id] && session.checks[question.id].status === 'correct') return;
    const answers = collectAnswers(question);
    saveDraft(question, answers);
    const wrong = evaluateAnswers(question, answers);
    const allCorrect = wrong.length === 0;
    if (allCorrect) {
      session.checks[question.id] = { status: 'correct', wrong: [] };
      session.results[question.id] = 'correct';
      recordAttempt(question, 'correct');
      persist();
      renderCurrentWithoutAnimation({ preserveScroll: true });
      updateChrome();
      focusAfterRender('[data-action="next-question"]');
      return;
    }
    session.checks[question.id] = { status: 'revealed', wrong };
    session.results[question.id] = 'revealed';
    recordAttempt(question, 'revealed');
    persist();
    renderCurrentWithoutAnimation({ preserveScroll: false });
    updateChrome();
    window.requestAnimationFrame(() => {
      const reference = document.querySelector('.reference-wrap');
      if (reference) reference.scrollIntoView({ block: 'start' });
    });
  }

  function retryCurrentQuestion() {
    const session = state.session;
    const question = getCurrentQuestion(session);
    if (!session || !question) return;
    delete session.checks[question.id];
    delete session.results[question.id];
    persist();
    renderCurrentWithoutAnimation({ preserveScroll: true });
    const firstBlank = document.querySelector('.blank-input');
    if (firstBlank) firstBlank.focus();
  }

  function toggleHint() {
    const session = state.session;
    const question = getCurrentQuestion(session);
    if (!session || !question) return;
    const showing = Boolean(session.hints[question.id]);
    if (showing) delete session.hints[question.id];
    else session.hints[question.id] = true;
    persist();
    renderCurrentWithoutAnimation({ preserveScroll: true });
    if (!showing) {
      window.requestAnimationFrame(() => {
        const hint = document.querySelector('.hint-box');
        if (hint) hint.scrollIntoView({ block: 'center' });
      });
    }
  }

  function nextQuestion() {
    const session = state.session;
    const question = getCurrentQuestion(session);
    if (!session || !question) return;
    if (!session.checks[question.id]) return;
    const answers = collectAnswers(question);
    saveDraft(question, answers);
    session.index += 1;
    if (session.index >= session.ids.length) {
      session.index = session.ids.length;
      session.done = true;
    }
    persist();
    renderRoute({ animate: false, scroll: true });
    updateChrome();
  }

  function exitSession() {
    state.session = null;
    persist();
    renderRoute({ animate: false, scroll: true });
    updateChrome();
    toast('已退出本轮，已答对的题会保留为掌握。');
  }

  function setPracticeOrder(order) {
    state.settings.practiceOrder = order === 'random' ? 'random' : 'seq';
    persist();
    renderRoute({ animate: false, scroll: false });
  }

  function setStudyChapter(chapterId) {
    state.study.chapter = chapterId === 'all' || CHAPTER_BY_ID.has(chapterId) ? chapterId : 'all';
    persist();
    renderRoute({ animate: false, scroll: false });
  }

  function exportProgress() {
    const data = {
      app: 'ds-code-practice',
      schema: 1,
      exportedAt: new Date().toISOString(),
      version: VERSION,
      examVersion: EXAM_VERSION,
      progress: state.progress,
      examProgress: state.examProgress,
      settings: { practiceOrder: state.settings.practiceOrder }
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = 'ds-code-progress-' + stamp + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('学习进度已导出');
  }

  async function importProgressFile(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const parsed = data && typeof data === 'object' ? data : {};
      const hasOld = parsed.progress && typeof parsed.progress === 'object' && !Array.isArray(parsed.progress);
      const hasExam = parsed.examProgress && typeof parsed.examProgress === 'object' && !Array.isArray(parsed.examProgress);
      let importedOld = hasOld ? sanitizeProgress(parsed.progress) : null;
      let importedExam = hasExam ? sanitizeExamProgress(parsed.examProgress) : null;
      if (importedOld === null && importedExam === null) {
        const legacy = sanitizeProgress(parsed);
        if (Object.keys(legacy).length) importedOld = legacy;
      }
      if (importedOld === null && importedExam === null) {
        toast('没有找到可导入的学习记录');
        return;
      }
      if (!window.confirm('导入会覆盖当前的学习记录，确定继续吗？')) return;
      if (importedOld !== null) state.progress = importedOld;
      if (importedExam !== null) state.examProgress = importedExam;
      state.session = null;
      state.exam.drill = null;
      state.exam.view = 'list';
      state.exam.section = 'all';
      state.exam.status = 'all';
      state.exam.query = '';
      state.review.section = 'all';
      if (data && data.settings && data.settings.practiceOrder === 'random') state.settings.practiceOrder = 'random';
      persist();
      closeModal();
      renderRoute({ animate: false, scroll: false });
      updateChrome();
      toast('学习记录已导入');
    } catch (error) {
      toast('导入失败：请选择有效的进度文件');
    }
  }

  function resetProgress() {
    if (!window.confirm('确定清空全部学习记录吗？这个操作不能撤销。')) return;
    state.progress = {};
    state.examProgress = {};
    state.session = null;
    state.exam.drill = null;
    state.exam.view = 'list';
    state.exam.section = 'all';
    state.exam.status = 'all';
    state.exam.query = '';
    persist();
    closeModal();
    renderRoute({ animate: false, scroll: true });
    updateChrome();
    toast('学习记录已清空');
  }

  function navigate(route) {
    const target = '#/' + route;
    if (location.hash === target) {
      renderRoute();
    } else {
      location.hash = target;
    }
  }

  function renderRoute(options) {
    const opts = options || {};
    const route = getRoute();
    if (route !== 'practice' && state.session && state.session.done) {
      state.session = null;
      persist();
    }
    if (route !== 'bank' && state.exam.drill && state.exam.drill.done) {
      state.exam.drill = null;
      state.exam.view = 'list';
      persist();
    }
    let html = '';
    if (route === 'study') html = renderStudy();
    else if (route === 'bank') html = renderBank();
    else if (route === 'review') html = renderReview();
    else if (route === 'practice') html = renderPractice();
    else if (route === 'wrong') html = renderWrong();
    else html = renderHome();
    view.innerHTML = html;
    if (opts.animate === false) {
      const page = view.querySelector('.page');
      if (page) page.classList.add('is-static');
    }
    if (route === 'study') applyStudyFilters();
    if (route === 'bank') applyExamSearchFilters();
    updateChrome();
    if (opts.scroll !== false) window.scrollTo(0, 0);
  }

  function handleAction(action, element) {
    switch (action) {
      case 'open-settings':
        openSettings();
        break;
      case 'close-modal':
        closeModal();
        break;
      case 'toggle-theme':
        toggleTheme();
        break;
      case 'continue-session':
        navigate('practice');
        break;
      case 'go-practice':
        navigate('practice');
        break;
      case 'go-bank':
        navigate('bank');
        break;
      case 'start-exam-home':
        startExamHome();
        break;
      case 'continue-exam-drill':
        continueExamDrill();
        break;
      case 'exam-start-drill':
        startExamDrillFromFilters();
        break;
      case 'exam-show-list':
        showExamList();
        break;
      case 'exam-drill-restart':
        restartExamDrill();
        break;
      case 'exam-drill-next':
        nextExamDrill();
        break;
      case 'exam-mark':
        markExamQuestion(element.dataset.examId, element.dataset.result);
        break;
      case 'exam-section':
        setExamSection(element.dataset.section);
        break;
      case 'exam-status-filter':
        setExamStatus(element.dataset.status);
        break;
      case 'clear-exam-search':
        clearExamSearch();
        break;
      case 'exam-start-section':
        startExamSectionDrill(element.dataset.section);
        break;
      case 'start-exam-review':
        startExamReviewDrill();
        break;
      case 'practice-exam-question':
        startExamQuestionDrill(element.dataset.question);
        break;
      case 'review-filter':
        setReviewSection(element.dataset.section);
        break;
      case 'review-section': {
        const sectionId = element.dataset.section;
        state.review.section = sectionId === 'all' || EXAM_SECTION_BY_ID.has(sectionId) ? sectionId : 'all';
        persist();
        navigate('review');
        break;
      }
      case 'study-chapter': {
        const chapterId = element.dataset.chapter;
        state.study.chapter = CHAPTER_BY_ID.has(chapterId) ? chapterId : 'all';
        state.study.query = '';
        persist();
        navigate('study');
        break;
      }
      case 'start-chapter':
        startChapter(element.dataset.chapter);
        break;
      case 'start-all':
        startFilterSession('all', state.settings.practiceOrder);
        break;
      case 'start-random10':
        startRandom10();
        break;
      case 'start-unmastered':
        startFilterSession('unmastered', state.settings.practiceOrder);
        break;
      case 'start-wrong-all':
        startFilterSession('wrong', state.settings.practiceOrder);
        break;
      case 'practice-question':
        startCustomQuestion(element.dataset.question);
        break;
      case 'set-order':
        setPracticeOrder(element.dataset.order);
        break;
      case 'study-filter':
        setStudyChapter(element.dataset.chapter);
        break;
      case 'clear-study-search': {
        state.study.query = '';
        const search = document.getElementById('study-search');
        if (search) {
          search.value = '';
          search.focus();
        }
        applyStudyFilters();
        break;
      }
      case 'copy-study-code': {
        const card = STUDY_CARD_BY_ID.get(element.dataset.card);
        if (card) copyText(card.code);
        break;
      }
      case 'toggle-study-code': {
        const cardElement = element.closest('.study-card');
        if (!cardElement) break;
        const body = cardElement.querySelector('.code-body');
        if (!body) break;
        const collapsed = body.classList.toggle('is-collapsed');
        element.textContent = collapsed ? '展开' : '收起';
        break;
      }
      case 'check-answer':
        checkCurrentQuestion();
        break;
      case 'reveal-answer':
        revealCurrentQuestion();
        break;
      case 'retry-question':
        retryCurrentQuestion();
        break;
      case 'toggle-hint':
        toggleHint();
        break;
      case 'next-question':
        nextQuestion();
        break;
      case 'exit-session':
        exitSession();
        break;
      case 'repeat-session':
        repeatCurrentSession();
        break;
      case 'new-session':
        state.session = null;
        persist();
        renderRoute({ animate: false, scroll: true });
        updateChrome();
        break;
      case 'export-progress':
        exportProgress();
        break;
      case 'import-progress': {
        const input = document.querySelector('[data-import-file]');
        if (input) input.click();
        break;
      }
      case 'reset-progress':
        resetProgress();
        break;
      default:
        break;
    }
  }

  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    if (target.tagName === 'A' && target.getAttribute('href')) return;
    if (target.tagName === 'INPUT') return;
    event.preventDefault();
    handleAction(target.dataset.action, target);
  });

  document.addEventListener('input', (event) => {
    const target = event.target;
    if (target.id === 'study-search') {
      state.study.query = target.value;
      applyStudyFilters();
      return;
    }
    if (target.id === 'exam-search') {
      state.exam.query = target.value;
      applyExamSearchFilters();
      return;
    }
    if (target.classList && target.classList.contains('blank-input')) {
      const session = state.session;
      const questionId = target.dataset.question;
      if (!session || !questionId) return;
      if (!session.drafts[questionId]) session.drafts[questionId] = {};
      session.drafts[questionId][target.dataset.blank] = target.value;
      window.clearTimeout(window.__dsDraftTimer);
      window.__dsDraftTimer = window.setTimeout(persist, 250);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !document.getElementById('modal-layer').hidden) {
      closeModal();
      return;
    }
    if (!document.getElementById('modal-layer').hidden) return;
    if (event.isComposing) return;
    const target = event.target;
    if (event.key === 'Enter' && target.classList && target.classList.contains('blank-input')) {
      event.preventDefault();
      const session = state.session;
      const question = getCurrentQuestion(session);
      if (!session || !question) return;
      if (session.checks[question.id]) return;
      const inputs = Array.from(document.querySelectorAll('.blank-input')).filter(
        (input) => input.dataset.question === question.id
      );
      const index = inputs.indexOf(target);
      if (index >= 0 && index < inputs.length - 1) {
        inputs[index + 1].focus();
      } else {
        checkCurrentQuestion();
      }
      return;
    }
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && getRoute() === 'practice') {
      const session = state.session;
      const question = getCurrentQuestion(session);
      if (!session || !question || session.checks[question.id]) return;
      event.preventDefault();
      checkCurrentQuestion();
    }
  });

  document.addEventListener('change', (event) => {
    const target = event.target;
    if (target && target.matches && target.matches('[data-import-file]')) {
      const file = target.files && target.files[0];
      target.value = '';
      importProgressFile(file);
    }
  });

  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[data-nav-route]');
    if (!anchor) return;
    const target = anchor.getAttribute('href');
    if (target && location.hash === target) {
      event.preventDefault();
      renderRoute({ animate: false, scroll: true });
    }
  });

  window.addEventListener('hashchange', () => {
    renderRoute();
  });

  buildNav();
  state = loadState();
  if (!location.hash || location.hash === '#' || location.hash === '#/') {
    history.replaceState(null, '', '#/home');
  }
  if (state.study.chapter !== 'all' && !CHAPTER_BY_ID.has(state.study.chapter)) state.study.chapter = 'all';
  state = state || {};
  updateThemeButton();
  renderRoute();
  if (sessionDroppedOnLoad) {
    window.setTimeout(() => toast('题库已更新，练习进度保留，当前轮次需要重新开始。'), 500);
  }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    const registerServiceWorker = () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    };
    if (document.readyState === 'complete') registerServiceWorker();
    else window.addEventListener('load', registerServiceWorker, { once: true });
  }

  // 高亮与代码渲染工具放在文件底部，保证所有页面共享。
  function highlightLine(line) {
    const keywords = new Set([
      'using', 'namespace', 'typedef', 'struct', 'class', 'void', 'int', 'char', 'float', 'double', 'bool',
      'if', 'else', 'while', 'for', 'do', 'return', 'new', 'delete', 'NULL', 'nullptr', 'true', 'false',
      'const', 'auto', 'template', 'typename', 'public', 'private'
    ]);
    const types = new Set([
      'sqList', 'node', 'nodeptr', 'polynode', 'poly', 'SNode', 'LinkStack', 'sqstack', 'sqQueue',
      'qnode', 'qnodeptr', 'lkQueue', 'treenode', 'tree', 'pair', 'stack', 'elemType', 'sElemType',
      'SElemType'
    ]);
    const builtins = new Set(['cin', 'cout', 'endl']);
    let out = '';
    let i = 0;
    while (i < line.length) {
      const rest = line.slice(i);
      if (rest.startsWith('//')) {
        out += '<span class="tok-comment">' + escapeHTML(rest) + '</span>';
        break;
      }
      if (line[i] === '#' && line.slice(0, i).trim() === '') {
        out += '<span class="tok-pre">' + escapeHTML(rest) + '</span>';
        break;
      }
      if (line[i] === '"' || line[i] === "'") {
        const quote = line[i];
        let j = i + 1;
        while (j < line.length) {
          if (line[j] === '\\') j += 2;
          else {
            j += 1;
            if (line[j - 1] === quote) break;
          }
        }
        out += '<span class="tok-string">' + escapeHTML(line.slice(i, j)) + '</span>';
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(line[i])) {
        let j = i + 1;
        while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j += 1;
        const word = line.slice(i, j);
        let cls = '';
        if (keywords.has(word)) cls = 'tok-key';
        else if (types.has(word)) cls = 'tok-type';
        else if (builtins.has(word)) cls = 'tok-builtin';
        else if (/^\s*\(/.test(line.slice(j))) cls = 'tok-fn';
        out += cls ? '<span class="' + cls + '">' + escapeHTML(word) + '</span>' : escapeHTML(word);
        i = j;
        continue;
      }
      if (/[0-9]/.test(line[i])) {
        let j = i + 1;
        while (j < line.length && /[0-9.]/.test(line[j])) j += 1;
        out += '<span class="tok-num">' + escapeHTML(line.slice(i, j)) + '</span>';
        i = j;
        continue;
      }
      out += escapeHTML(line[i]);
      i += 1;
    }
    return out;
  }

  function renderLineContent(line, options) {
    const question = options.question;
    if (!question || !Array.isArray(question.blanks)) return highlightLine(line);
    const blankMap = new Map(question.blanks.map((blank) => [String(blank.id), blank]));
    const check = options.check || null;
    const wrongSet = new Set(check && Array.isArray(check.wrong) ? check.wrong : []);
    let out = '';
    let last = 0;
    const pattern = /\[\[(\d+)\]\]/g;
    let match;
    while ((match = pattern.exec(line))) {
      out += highlightLine(line.slice(last, match.index));
      const blank = blankMap.get(match[1]);
      if (!blank) {
        out += highlightLine(match[0]);
      } else if (options.reference) {
        out += '<span class="ref-answer">' + highlightLine(blank.answer) + '</span>';
      } else {
        const value = (options.answers && options.answers[blank.id]) || '';
        const width = Math.min(36, Math.max(7, blank.answer.length + 1));
        let statusClass = '';
        let readonly = '';
        let invalid = '';
        if (check) {
          readonly = ' readonly';
          if (wrongSet.has(blank.id)) {
            statusClass = ' is-wrong';
            invalid = ' aria-invalid="true"';
          } else {
            statusClass = ' is-correct';
          }
        }
        out +=
          '<input class="blank-input' +
          statusClass +
          '" data-question="' +
          escapeAttr(question.id) +
          '" data-blank="' +
          escapeAttr(blank.id) +
          '" aria-label="第 ' +
          escapeAttr(blank.id) +
          ' 空" style="width:' +
          width +
          'ch" value="' +
          escapeAttr(value) +
          '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"' +
          readonly +
          invalid +
          '>';
      }
      last = pattern.lastIndex;
    }
    out += highlightLine(line.slice(last));
    return out;
  }

  function renderCodeHtml(code, options) {
    const opts = options || {};
    const lines = String(code).split('\n');
    const rows = lines
      .map((line, index) => {
        const content = renderLineContent(line, opts);
        return (
          '<div class="code-line"><span class="ln">' +
          String(index + 1).padStart(2, '0') +
          '</span><span class="lc">' +
          content +
          '</span></div>'
        );
      })
      .join('');
    return '<div class="code-scroller"><div class="code-lines">' + rows + '</div></div>';
  }

  // 把会和旧浏览器/旧版 CSS 冲突的少量选择器补齐：这里只做一次事件委托之外的初始化。
  window.__dsPractice = {
    getState: function () {
      return state;
    }
  };
})();
