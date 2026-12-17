/* 数据结构 · 代码默写室 —— 前端逻辑（无依赖） */
(function () {
  'use strict';

  const BANK = window.DS_BANK;
  const STUDY = window.DS_STUDY;
  const view = document.getElementById('view');

  if (!BANK || !STUDY || !Array.isArray(BANK.questions) || !Array.isArray(BANK.chapters)) {
    view.innerHTML = '<div class="empty-state"><strong>题库加载失败</strong><p>请确认 data/bank.js 和 data/study.js 存在，然后刷新页面。</p></div>';
    return;
  }

  const VERSION = BANK.meta.version;
  const UPDATED = BANK.meta.updated;
  const QUESTIONS = BANK.questions;
  const CHAPTERS = BANK.chapters;
  const STUDY_CARDS = STUDY.cards;
  const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));
  const CHAPTER_BY_ID = new Map(CHAPTERS.map((c) => [c.id, c]));
  const STUDY_CARD_BY_ID = new Map(STUDY_CARDS.map((c) => [c.id, c]));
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
    clock: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 1.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const NAV = [
    { route: 'home', label: '总览', icon: 'home' },
    { route: 'study', label: '学习', icon: 'book' },
    { route: 'practice', label: '默写', icon: 'code' },
    { route: 'wrong', label: '错题本', icon: 'review' }
  ];

  const ROUTE_TITLES = {
    home: '总览',
    study: '学习',
    practice: '默写',
    wrong: '错题本'
  };

  let state;
  let sessionDroppedOnLoad = false;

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
      study: { chapter: 'all', query: '' }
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
    const badgeCount = unresolvedQuestions().length;
    document.querySelectorAll('[data-nav-badge]').forEach((element) => {
      element.textContent = String(badgeCount);
      element.hidden = badgeCount === 0;
    });
    const title = ROUTE_TITLES[route] || '总览';
    const pageTitle = document.getElementById('page-title');
    if (pageTitle) pageTitle.textContent = title;
    document.title = title + ' · 数据结构 · 代码默写室';
    const sideVersion = document.getElementById('side-version');
    if (sideVersion) sideVersion.textContent = '题库 v' + VERSION;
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

  function renderHome() {
    const stats = overallStats();
    const active = getActiveSession();
    const percent = stats.total ? Math.round((stats.mastered / stats.total) * 100) : 0;
    const accuracy = stats.accuracy === null ? '—' : stats.accuracy + '%';
    const cta = active
      ? '<button type="button" class="btn btn--amber btn--lg" data-action="continue-session">继续默写 · 第 ' +
        (active.index + 1) +
        ' / ' +
        active.ids.length +
        ' 题</button>'
      : '<button type="button" class="btn btn--amber btn--lg" data-action="go-practice">开始默写</button>';
    const sessionChip = active
      ? '<div class="session-chip">上次练到：' + escapeHTML(active.title) + ' · 第 ' + (active.index + 1) + ' 题</div>'
      : '';
    const chapterCards = CHAPTERS.map((chapter) => renderChapterCard(chapter, 'home')).join('');

    return (
      '<div class="page">' +
      '<section class="hero">' +
      '<div class="hero-copy">' +
      '<span class="eyebrow">数据结构 · 期末代码练习</span>' +
      '<h1>把关键代码，<br><em>写到手上。</em></h1>' +
      '<p class="hero-lead">九次作业，' +
      QUESTIONS.length +
      ' 道补全题。先读懂，再默写；答错或看过答案的题会自动回流到错题本。</p>' +
      sessionChip +
      '<div class="hero-actions">' +
      cta +
      '<a class="btn btn--ghost btn--lg" href="#/study">先看学习页</a>' +
      '</div>' +
      '<div class="hero-meta"><span>题库 v' +
      escapeHTML(VERSION) +
      '</span><span>' +
      escapeHTML(UPDATED) +
      ' 更新</span><span>手机 / 电脑自动适配</span></div>' +
      '</div>' +
      '<div class="hero-aside">' +
      '<div class="hero-progress">' +
      '<div class="ring" style="--p:' +
      percent +
      '" role="img" aria-label="已掌握 ' +
      percent +
      '%"><div class="ring-inner"><strong>' +
      percent +
      '%</strong><span>已掌握</span></div></div>' +
      '<div class="hero-progress-copy"><span>当前进度</span><strong>' +
      stats.mastered +
      ' / ' +
      stats.total +
      ' 题</strong><span>答对后自动记入</span></div>' +
      '</div>' +
      '</div>' +
      '</section>' +
      '<div class="stat-grid">' +
      statCard('已掌握', stats.mastered + '<small> / ' + stats.total + ' 题</small>', '答对后自动标记', 'target') +
      statCard('已练题', stats.practiced + '<small> 道</small>', '累计答题 ' + stats.attempts + ' 次', 'activity') +
      statCard('正确率', accuracy, '按判题结果统计', 'percent') +
      statCard('待复习', stats.unresolved + '<small> 题</small>', '错题 + 看过答案', 'review') +
      '</div>' +
      '<div class="section-head"><div><h2>章节地图</h2><p>点「学习」先过一遍，再点「默写」开始补全代码。</p></div></div>' +
      '<div class="chapter-grid">' +
      chapterCards +
      '</div>' +
      '<div class="update-card">' +
      '<span class="update-icon">' +
      icon('refresh') +
      '</span>' +
      '<div class="update-copy"><strong>题库会跟着课程更新</strong><p>目前收录九次作业。老师给出新范围或新题型后，更新 data/bank.js 与 data/study.js 并推送到 GitHub，手机刷新就能看到新版。</p></div>' +
      '<button type="button" class="btn btn--sm" data-action="open-settings">更新说明</button>' +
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
        '学习 · ' + STUDY_CARDS.length + ' 张卡片',
        '先把代码读薄',
        '一段关键代码，配上必记点和易错点。读完后可以遮住按钮自己回想一遍，再去「默写」里补全。',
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

  function renderPracticeSetup() {
    const stats = overallStats();
    const order = state.settings.practiceOrder;
    const unmastered = stats.total - stats.mastered;
    const chapterCards = CHAPTERS.map((chapter) => renderChapterCard(chapter, 'setup')).join('');
    return (
      '<div class="page">' +
      pageHead(
        '默写 · 补全代码',
        '今天练哪一块？',
        '考场上看到的是挖空的代码。选择范围，按顺序练或随机抽题；每一空都要自己写出来。',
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
      '<a class="btn btn--ghost btn--lg" href="#/wrong">去看错题本</a>' +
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
    const items = unresolvedQuestions().sort((a, b) => {
      const aTime = state.progress[a.id] && state.progress[a.id].lastAt ? state.progress[a.id].lastAt : 0;
      const bTime = state.progress[b.id] && state.progress[b.id].lastAt ? state.progress[b.id].lastAt : 0;
      return bTime - aTime;
    });
    const list = items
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
    return (
      '<div class="page">' +
      pageHead(
        '错题回炉',
        '错过的，再写一遍',
        '答错或看过答案的题会自动进入这里，答对后自动移出。把不会的题留在这一页，直到清零。',
        ''
      ) +
      (items.length
        ? '<div class="wrong-overview"><div><strong>' +
          items.length +
          ' 道需要回炉</strong><p>点击「重练这题」立即再写一次，或一次重练当前全部。</p></div>' +
          '<button type="button" class="btn btn--primary" data-action="start-wrong-all">重练全部</button></div>' +
          '<div class="wrong-list">' +
          list +
          '</div>'
        : '<div class="empty-state"><span class="empty-icon">' +
          icon('check') +
          '</span><strong>错题本是空的</strong><p>目前答错的题都已经重新掌握。去默写里随机抽几题，看看手感还在不在。</p><button type="button" class="btn btn--primary" style="margin-top:8px" data-action="go-practice">去默写</button></div>') +
      '</div>'
    );
  }

  function renderSettingsContent() {
    const stats = overallStats();
    const repo = BANK.meta.repo
      ? '<a class="repo-link" href="' +
        escapeAttr(BANK.meta.repo) +
        '" target="_blank" rel="noopener">打开 GitHub 仓库 ' +
        icon('arrow') +
        '</a>'
      : '';
    return (
      '<section class="settings-section"><h3>学习档案</h3><div class="mini-stats">' +
      '<div class="mini-stat"><span>已掌握</span><strong>' +
      stats.mastered +
      ' / ' +
      stats.total +
      '</strong></div>' +
      '<div class="mini-stat"><span>已练题</span><strong>' +
      stats.practiced +
      '</strong></div>' +
      '<div class="mini-stat"><span>待复习</span><strong>' +
      stats.unresolved +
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
      '<section class="settings-section"><h3>题库信息</h3><p>当前收录九次作业：' +
      CHAPTERS.length +
      ' 章、' +
      QUESTIONS.length +
      ' 道补全题、' +
      STUDY_CARDS.length +
      ' 张学习卡片。版本 v' +
      escapeHTML(VERSION) +
      '，更新于 ' +
      escapeHTML(UPDATED) +
      '。</p><p class="settings-note">手机浏览器菜单里选「添加到主屏幕」，可以像 App 一样打开。</p></section>' +
      '<section class="settings-section"><h3>如何更新题库</h3><p>老师给出新作业、新题型或考试范围后，按下面的顺序更新：</p><ol class="update-steps">' +
      '<li>在电脑上修改 <code>data/bank.js</code>（题目、答案、版本号）和 <code>data/study.js</code>（学习卡片）。</li>' +
      '<li>把修改提交到 GitHub 仓库的 main 分支，GitHub Pages 会自动更新。</li>' +
      '<li>手机重新打开网页或刷新一次；如仍是旧版，完全关掉页面再打开。</li>' +
      '</ol>' +
      '<p class="settings-note">新增题目后请把 <code>bank.js</code> 里的 <code>meta.version</code> 加一，方便区分题库版本。</p>' +
      repo +
      '</section>' +
      '<section class="settings-section danger-zone"><h3>重置</h3><p>清空全部掌握记录、错题和未完成的练习，回到初始状态。这个操作不能撤销。</p><button type="button" class="btn btn--sm btn--danger" data-action="reset-progress">清空学习记录</button></section>'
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
      progress: state.progress,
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
      const rawProgress =
        data && typeof data === 'object' && data.progress && typeof data.progress === 'object'
          ? data.progress
          : data;
      const imported = sanitizeProgress(rawProgress);
      if (!Object.keys(imported).length) {
        toast('没有找到可导入的学习记录');
        return;
      }
      if (!window.confirm('导入会覆盖当前的学习记录，确定继续吗？')) return;
      state.progress = imported;
      state.session = null;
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
    state.session = null;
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
    let html = '';
    if (route === 'study') html = renderStudy();
    else if (route === 'practice') html = renderPractice();
    else if (route === 'wrong') html = renderWrong();
    else html = renderHome();
    view.innerHTML = html;
    if (opts.animate === false) {
      const page = view.querySelector('.page');
      if (page) page.classList.add('is-static');
    }
    if (route === 'study') applyStudyFilters();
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
