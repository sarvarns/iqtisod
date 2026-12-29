/* ==========================================================================
   Iqtisodiyot Nazariyasi — Interactive 400-Question Learning Platform
   Zero-dependency vanilla JS • Fisher-Yates shuffling • LocalStorage state
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'iqtisodiyot_test_v1';
  const QUESTIONS = window.QUESTIONS || [];
  const SECTIONS = window.SECTIONS || [];
  const Q_BY_ID = new Map(QUESTIONS.map(q => [q.id, q]));
  const CALC_COUNT = QUESTIONS.filter(q => q.c === 1).length;
  const LABELS = ['A', 'B', 'C', 'D'];

  const { renderInline, renderExplanation, Confetti } = window.MathUI;

  /* ---- SVG Icons ---- */
  const ICONS = {
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    check: `<svg class="opt-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>`,
    cross: `<svg class="opt-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
    bulb: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2h6c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 19l-7-7 7-7"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
    search: `<svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
    eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>`,
    eyeOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-6.5 0-10-8-10-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
    exam: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    catalog: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
    mistake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
    calc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="10" y2="11"/><line x1="14" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="10" y2="15"/><line x1="14" y1="15" x2="16" y2="15"/></svg>`
  };

  /* ---- Persistent State ---- */
  function defaultState() {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return {
      theme: prefersDark ? 'dark' : 'light',
      solved: {},            // { [id]: { correct: bool, attempts: num, rightCount: num } }
      mistakes: [],          // number[]
      starred: [],           // number[]
      blitzRecord: { score: 0, bestStreak: 0 },
      examHistory: [],       // [{ date, count, score, pct, elapsed }]
      studyPositions: {}     // { [filterKey]: index }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, {
        blitzRecord: Object.assign({ score: 0, bestStreak: 0 }, parsed.blitzRecord || {})
      });
    } catch (_) {
      return defaultState();
    }
  }

  let store = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (_) {}
    updateGlobalBadges();
  }

  /* ---- Pure Fisher-Yates Algorithms ---- */
  function fisherYates(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // Always shuffles A, B, C, D automatically using Fisher-Yates
  function shuffleOptions(question) {
    const origKeys = fisherYates(['A', 'B', 'C', 'D']);
    const letterMap = {};
    let correctLabel = 'A';
    const items = origKeys.map((origKey, idx) => {
      const displayLabel = LABELS[idx];
      letterMap[origKey] = displayLabel;
      const isCorrect = origKey === question.a;
      if (isCorrect) correctLabel = displayLabel;
      return {
        label: displayLabel,
        origKey,
        text: question.o[origKey],
        isCorrect
      };
    });
    return { items, letterMap, correctLabel };
  }

  /* ---- Recording Answers & Bookmarks ---- */
  function recordAttempt(qId, isCorrect) {
    const prev = store.solved[qId] || { correct: false, attempts: 0, rightCount: 0 };
    store.solved[qId] = {
      correct: isCorrect,
      attempts: prev.attempts + 1,
      rightCount: prev.rightCount + (isCorrect ? 1 : 0)
    };
    if (!isCorrect && !store.mistakes.includes(qId)) {
      store.mistakes.unshift(qId);
    }
    saveState();
  }

  function toggleStar(qId) {
    const idx = store.starred.indexOf(qId);
    let starred = false;
    if (idx === -1) {
      store.starred.unshift(qId);
      starred = true;
      showToast('Savol saqlanganlarga qo‘shildi ★', 'amber');
    } else {
      store.starred.splice(idx, 1);
      starred = false;
      showToast('Saqlanganlardan olib tashlandi');
    }
    saveState();
    return starred;
  }

  function removeMistake(qId) {
    const idx = store.mistakes.indexOf(qId);
    if (idx !== -1) {
      store.mistakes.splice(idx, 1);
      saveState();
      return true;
    }
    return false;
  }

  /* ---- Statistics Helpers ---- */
  function getStats() {
    const ids = Object.keys(store.solved);
    const totalSolved = ids.length;
    let totalAttempts = 0;
    let totalRight = 0;
    let mastered = 0;
    for (const id of ids) {
      const s = store.solved[id];
      totalAttempts += s.attempts || 0;
      totalRight += s.rightCount || 0;
      if (s.correct) mastered++;
    }
    const accuracy = totalAttempts > 0 ? Math.round((totalRight / totalAttempts) * 100) : 0;
    return {
      totalSolved,
      mastered,
      accuracy,
      mistakesCount: store.mistakes.length,
      savedCount: store.starred.length,
      blitzBest: store.blitzRecord.score || 0,
      blitzStreak: store.blitzRecord.bestStreak || 0
    };
  }

  function getSectionSolvedCount(secId) {
    const sec = SECTIONS[secId];
    let count = 0;
    for (let id = sec.start; id <= sec.end; id++) {
      if (store.solved[id]) count++;
    }
    return count;
  }

  function formatDuration(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function normalizeUz(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/['’‘`ʻʼ]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* ---- Toast & Modal ---- */
  function showToast(msg, variant = '') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast ${variant ? 'toast-' + variant : ''}`;
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2400);
  }

  function showConfirm({ title, body, confirmText = 'Tasdiqlash', danger = false, onConfirm }) {
    const root = document.getElementById('modal-root');
    const tEl = document.getElementById('modal-title');
    const bEl = document.getElementById('modal-body');
    const cBtn = document.getElementById('modal-cancel');
    const okBtn = document.getElementById('modal-confirm');
    tEl.textContent = title;
    bEl.textContent = body;
    okBtn.textContent = confirmText;
    okBtn.className = `btn ${danger ? 'btn-rose' : 'btn-primary'}`;
    root.hidden = false;

    function close() {
      root.hidden = true;
      cBtn.onclick = null;
      okBtn.onclick = null;
      root.onclick = null;
    }
    cBtn.onclick = close;
    root.onclick = (e) => { if (e.target === root) close(); };
    okBtn.onclick = () => {
      close();
      if (onConfirm) onConfirm();
    };
  }

  /* ---- Theme Management ---- */
  function applyTheme(theme) {
    store.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#080E1C' : '#4F46E5');
    saveState();
  }

  /* ---- Global Nav & Badge Sync ---- */
  let currentView = 'dashboard';

  function updateGlobalBadges() {
    const mCount = store.mistakes.length;
    const sCount = store.starred.length;

    const pairs = [
      ['nav-mistakes-count', mCount],
      ['mob-mistakes-count', mCount],
      ['nav-saved-count', sCount],
      ['mob-saved-count', sCount]
    ];
    for (const [id, val] of pairs) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.textContent = val > 99 ? '99+' : String(val);
      el.hidden = val === 0;
    }
  }

  function syncActiveNav(view) {
    document.querySelectorAll('[data-nav]').forEach(btn => {
      if (btn.classList.contains('brand-btn')) return;
      btn.classList.toggle('active', btn.dataset.nav === view);
    });
  }

  /* ---- Runtime Session States ---- */
  const studyState = {
    filter: 'all',          // 'all' | 'calc' | 'sec-0'..'sec-7'
    list: QUESTIONS,
    index: 0,
    shuffled: null,
    selectedLabel: null,
    streak: 0,
    paletteOpen: false,
    animDir: 'next'
  };

  const examState = {
    phase: 'setup',         // 'setup' | 'active' | 'results'
    selectedCount: 30,
    items: [],              // [{ q, shuffled, chosenLabel }]
    index: 0,
    startedAt: 0,
    durationSec: 1800,
    remainingSec: 1800,
    elapsedSec: 0,
    timerId: null,
    reviewTab: 'wrong',     // 'wrong' | 'all'
    animDir: 'next'
  };

  const blitzState = {
    phase: 'intro',         // 'intro' | 'playing' | 'gameover'
    deck: [],
    deckPos: 0,
    currentQ: null,
    shuffled: null,
    chosenLabel: null,
    timedOut: false,
    lives: 3,
    score: 0,
    streak: 0,
    bestStreakRun: 0,
    isNewRecord: false,
    missed: [],             // [{ q, shuffled, chosenLabel, timedOut }]
    questionStartMs: 0,
    limitMs: 15000,
    rafTimerId: null,
    autoNextId: null
  };

  const catalogState = {
    query: '',
    filter: 'all',          // 'all' | 'calc' | 'saved'
    section: 'all',         // 'all' | '0'..'7'
    showAnswers: true,
    revealedIds: new Set(),
    filtered: QUESTIONS,
    renderedCount: 0,
    observer: null
  };

  const mistakesState = {
    tab: 'quiz',            // 'quiz' | 'list'
    index: 0,
    currentId: null,
    shuffled: null,
    chosenLabel: null,
    animDir: 'next'
  };

  const savedState = {
    tab: 'quiz',            // 'quiz' | 'list'
    index: 0,
    currentId: null,
    shuffled: null,
    chosenLabel: null,
    showListAnswers: true,
    animDir: 'next'
  };

  /* ---- Cleanup Timers When Leaving Views ---- */
  function stopActiveTimers() {
    if (examState.timerId) {
      clearInterval(examState.timerId);
      examState.timerId = null;
    }
    if (blitzState.rafTimerId) {
      clearInterval(blitzState.rafTimerId);
      blitzState.rafTimerId = null;
    }
    if (blitzState.autoNextId) {
      clearTimeout(blitzState.autoNextId);
      blitzState.autoNextId = null;
    }
    if (catalogState.observer) {
      catalogState.observer.disconnect();
      catalogState.observer = null;
    }
  }

  function navigate(view, opts = {}) {
    if (currentView === 'exam' && examState.phase === 'active' && view !== 'exam' && !opts.force) {
      showConfirm({
        title: 'Imtihondan chiqilsinmi?',
        body: 'Hozir davom etayotgan imtihon yakunlanmagan. Chiqsangiz joriy urinish bekor qilinadi.',
        confirmText: 'Ha, chiqish',
        danger: true,
        onConfirm: () => {
          examState.phase = 'setup';
          navigate(view, { ...opts, force: true });
        }
      });
      return;
    }

    if (currentView === 'blitz' && blitzState.phase === 'playing' && view !== 'blitz' && !opts.force) {
      blitzState.phase = 'intro';
    }

    stopActiveTimers();
    currentView = view;
    syncActiveNav(view);
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (view === 'dashboard') renderDashboard();
    else if (view === 'study') {
      if (opts.filter) setStudyFilter(opts.filter, opts.startIndex);
      else initStudyIfNeeded();
      renderStudy();
    } else if (view === 'exam') {
      if (opts.reset) examState.phase = 'setup';
      renderExam();
    } else if (view === 'blitz') {
      if (blitzState.phase === 'playing') blitzState.phase = 'intro';
      renderBlitz();
    } else if (view === 'catalog') {
      renderCatalog();
    } else if (view === 'mistakes') {
      prepareMistakesQuestion(false);
      renderMistakes();
    } else if (view === 'saved') {
      prepareSavedQuestion(false);
      renderSaved();
    }
  }

  /* ==========================================================================
     VIEW 1: DASHBOARD
     ========================================================================== */
  function renderDashboard() {
    const main = document.getElementById('app-main');
    const st = getStats();
    const pctDone = Math.round((st.totalSolved / QUESTIONS.length) * 100);
    const radius = 64;
    const circ = 2 * Math.PI * radius;
    const offset = circ * (1 - st.totalSolved / QUESTIONS.length);

    main.innerHTML = `
      <div class="view-enter">
        <section class="hero-card">
          <div>
            <div class="hero-eyebrow">
              <span class="hero-eyebrow-dot"></span>
              Iqtisodiyot nazariyasi · To‘liq 400 ta savol bazasi
            </div>
            <h1 class="hero-title">Bilimingizni zamonaviy interaktiv test bilan mustahkamlang</h1>
            <p class="hero-sub">
              Nazariy savollar va ${CALC_COUNT} ta hisob-kitob masalalari, har safar avtomatik aralashtiriluvchi variantlar va batafsil izohlar bilan.
            </p>
            <div class="hero-cta-row">
              <button class="btn btn-hero-light btn-lg" id="hero-start-study">
                ${ICONS.book} O‘rganishni boshlash
              </button>
              <button class="btn btn-hero-glass btn-lg" id="hero-start-exam">
                ${ICONS.exam} Imtihon topshirish
              </button>
            </div>
          </div>

          <div class="hero-ring-wrap" aria-label="Umumiy progress ${pctDone}%">
            <svg class="hero-ring-svg" viewBox="0 0 158 158">
              <defs>
                <linearGradient id="heroRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#34D399"/>
                  <stop offset="100%" stop-color="#38BDF8"/>
                </linearGradient>
              </defs>
              <circle class="ring-track" cx="79" cy="79" r="${radius}"></circle>
              <circle class="ring-fill" cx="79" cy="79" r="${radius}"
                stroke-dasharray="${circ.toFixed(2)}"
                stroke-dashoffset="${offset.toFixed(2)}"></circle>
            </svg>
            <div class="hero-ring-label">
              <span class="hero-ring-num">${st.totalSolved}<span style="font-size:0.95rem;opacity:0.75">/400</span></span>
              <span class="hero-ring-sub">${pctDone}% yechilgan</span>
            </div>
          </div>
        </section>

        <!-- Key Performance Indicators -->
        <section class="kpi-grid" aria-label="Asosiy ko‘rsatkichlar">
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Yechilgan savollar</span>
              <span class="kpi-dot indigo">${ICONS.book}</span>
            </div>
            <div class="kpi-val">${st.totalSolved} <span style="font-size:0.95rem;color:var(--text-muted);font-weight:600">/ 400</span></div>
            <div class="kpi-meta">${st.mastered} tasi to‘g‘ri o‘zlashtirilgan</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Umumiy aniqlik</span>
              <span class="kpi-dot emerald">${ICONS.trophy}</span>
            </div>
            <div class="kpi-val">${st.accuracy}%</div>
            <div class="kpi-meta">${st.totalSolved > 0 ? 'Barcha urinishlar bo‘yicha' : 'Hali test yechilmagan'}</div>
          </div>

          <div class="kpi-card clickable" data-go="blitz">
            <div class="kpi-top">
              <span class="kpi-label">Blits rekordi</span>
              <span class="kpi-dot cyan">${ICONS.bolt}</span>
            </div>
            <div class="kpi-val">${st.blitzBest} <span style="font-size:0.9rem;color:var(--text-muted);font-weight:600">ball</span></div>
            <div class="kpi-meta">Eng uzun seriya: 🔥 ${st.blitzStreak}</div>
          </div>

          <div class="kpi-card clickable" data-go="mistakes">
            <div class="kpi-top">
              <span class="kpi-label">Xatolarim</span>
              <span class="kpi-dot rose">${ICONS.mistake}</span>
            </div>
            <div class="kpi-val">${st.mistakesCount}</div>
            <div class="kpi-meta">${st.mistakesCount > 0 ? 'Qayta ishlash uchun tayyor' : 'Xatolar yo‘q — ajoyib!'}</div>
          </div>

          <div class="kpi-card clickable" data-go="saved">
            <div class="kpi-top">
              <span class="kpi-label">Saqlanganlar</span>
              <span class="kpi-dot amber">${ICONS.star}</span>
            </div>
            <div class="kpi-val">${st.savedCount}</div>
            <div class="kpi-meta">Yulduzcha bilan belgilangan</div>
          </div>
        </section>

        <!-- Mode Launcher Cards -->
        <div class="section-head">
          <h2 class="section-title">Test rejimlari</h2>
        </div>
        <section class="modes-grid">
          <button class="mode-card" data-go="study" style="--card-accent: linear-gradient(135deg, #4F46E5, #2563EB)">
            <div class="mode-card-top">
              <span class="mode-icon">${ICONS.book}</span>
              <span class="mode-pill">400 ta savol</span>
            </div>
            <h3 class="mode-name">O‘rganish rejimi</h3>
            <p class="mode-desc">Bo‘limlar (1–50 dan 351–400 gacha) va ${CALC_COUNT} ta hisob-kitob masalalari bo‘yicha darhol Izoh bilan o‘rganing.</p>
            <span class="mode-foot">O‘rganishni ochish ${ICONS.arrowRight}</span>
          </button>

          <button class="mode-card" data-go="exam" style="--card-accent: linear-gradient(135deg, #059669, #10B981)">
            <div class="mode-card-top">
              <span class="mode-icon">${ICONS.exam}</span>
              <span class="mode-pill">30 / 50 savol</span>
            </div>
            <h3 class="mode-name">Imtihon rejimi</h3>
            <p class="mode-desc">Real taymerli sinov: imtihon yakunida umumiy ball, foiz, sarflangan vaqt va to‘liq Izoh tahlili.</p>
            <span class="mode-foot">Imtihon tanlash ${ICONS.arrowRight}</span>
          </button>

          <button class="mode-card" data-go="blitz" style="--card-accent: linear-gradient(135deg, #F59E0B, #F43F5E)">
            <div class="mode-card-top">
              <span class="mode-icon">${ICONS.bolt}</span>
              <span class="mode-pill">15s · 3 jon</span>
            </div>
            <h3 class="mode-name">Blits rejimi</h3>
            <p class="mode-desc">Har bir savolga 15 soniya va 3 ta yurakcha! Seriyalar to‘plang va shaxsiy rekordingizni yangilang.</p>
            <span class="mode-foot">Tezkor sinovni boshlash ${ICONS.arrowRight}</span>
          </button>

          <button class="mode-card" data-go="catalog" style="--card-accent: linear-gradient(135deg, #0891B2, #0EA5E9)">
            <div class="mode-card-top">
              <span class="mode-icon">${ICONS.catalog}</span>
              <span class="mode-pill">Jonli qidiruv</span>
            </div>
            <h3 class="mode-name">Qidiruv va To‘liq baza</h3>
            <p class="mode-desc">Kalit so‘z (Giffen, YaIM, monopoliya) yoki raqam bo‘yicha qidiring, javoblarni yashirib konspektdek o‘qing.</p>
            <span class="mode-foot">Katalogni ochish ${ICONS.arrowRight}</span>
          </button>

          <button class="mode-card" data-go="mistakes" style="--card-accent: linear-gradient(135deg, #E11D48, #F43F5E)">
            <div class="mode-card-top">
              <span class="mode-icon">${ICONS.mistake}</span>
              <span class="mode-pill">${st.mistakesCount} ta xato</span>
            </div>
            <h3 class="mode-name">Xatolarim</h3>
            <p class="mode-desc">Istalgan rejimda xato qilingan savollar avtomatik yig‘iladi. Qayta to‘g‘ri yechib ro‘yxatdan chiqaring.</p>
            <span class="mode-foot">Xatolar ustida ishlash ${ICONS.arrowRight}</span>
          </button>

          <button class="mode-card" data-go="saved" style="--card-accent: linear-gradient(135deg, #D97706, #F59E0B)">
            <div class="mode-card-top">
              <span class="mode-icon">${ICONS.star}</span>
              <span class="mode-pill">${st.savedCount} ta savol</span>
            </div>
            <h3 class="mode-name">Saqlanganlar</h3>
            <p class="mode-desc">Yulduzcha bosib saqlab qo‘ygan muhim yoki qiyin savollaringizni alohida o‘qing va qayta yeching.</p>
            <span class="mode-foot">Saqlanganlarni ko‘rish ${ICONS.arrowRight}</span>
          </button>
        </section>

        <!-- Section Mastery Overview -->
        <div class="section-head">
          <h2 class="section-title">Bo‘limlar bo‘yicha progress</h2>
          <button class="btn btn-ghost btn-sm" id="dash-calc-jump">
            ${ICONS.calc} Hisob-kitob masalalari (${CALC_COUNT})
          </button>
        </div>
        <section class="sections-overview">
          ${SECTIONS.map(sec => {
            const done = getSectionSolvedCount(sec.id);
            const pct = Math.round((done / 50) * 100);
            return `
              <button class="sec-mini-card" data-sec="${sec.id}">
                <div class="sec-mini-top">
                  <span class="sec-mini-title">${sec.label}</span>
                  <span class="sec-mini-count">${done}/50</span>
                </div>
                <div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%"></div></div>
              </button>
            `;
          }).join('')}
        </section>

        <footer class="dashboard-footer">
          <span>Barcha natijalar, xatolar va sozlamalar brauzeringizda avtomatik saqlanadi.</span>
          ${(st.totalSolved > 0 || st.mistakesCount > 0 || st.blitzBest > 0 || store.examHistory.length > 0) ? `
            <button class="btn btn-ghost btn-sm" id="btn-reset-all" style="color:var(--rose)">
              ${ICONS.trash} Progressni tozalash
            </button>
          ` : ''}
        </footer>
      </div>
    `;

    main.querySelector('#hero-start-study').onclick = () => navigate('study');
    main.querySelector('#hero-start-exam').onclick = () => navigate('exam');
    main.querySelector('#dash-calc-jump').onclick = () => navigate('study', { filter: 'calc' });

    main.querySelectorAll('[data-go]').forEach(el => {
      el.onclick = () => navigate(el.dataset.go);
    });
    main.querySelectorAll('[data-sec]').forEach(el => {
      el.onclick = () => navigate('study', { filter: 'sec-' + el.dataset.sec });
    });

    const resetBtn = main.querySelector('#btn-reset-all');
    if (resetBtn) {
      resetBtn.onclick = () => {
        showConfirm({
          title: 'Barcha progressni tozalash',
          body: 'Yechilgan savollar statistikasi, xatolarim, Blits rekordi va imtihon tarixi o‘chiriladi (saqlangan yulduzchalar qoldiriladi). Davom etasizmi?',
          confirmText: 'Tozalash',
          danger: true,
          onConfirm: () => {
            store.solved = {};
            store.mistakes = [];
            store.blitzRecord = { score: 0, bestStreak: 0 };
            store.examHistory = [];
            store.studyPositions = {};
            saveState();
            showToast('Statistika tozalandi');
            renderDashboard();
          }
        });
      };
    }
  }

  /* ==========================================================================
     VIEW 2: STUDY MODE (O‘rganish rejimi)
     ========================================================================== */
  function getFilteredQuestions(filterKey) {
    if (filterKey === 'all') return QUESTIONS;
    if (filterKey === 'calc') return QUESTIONS.filter(q => q.c === 1);
    if (filterKey.startsWith('sec-')) {
      const secId = Number(filterKey.slice(4));
      return QUESTIONS.filter(q => q.s === secId);
    }
    return QUESTIONS;
  }

  function setStudyFilter(filterKey, explicitIndex) {
    studyState.filter = filterKey;
    studyState.list = getFilteredQuestions(filterKey);
    const savedPos = store.studyPositions[filterKey];
    let idx = typeof explicitIndex === 'number' ? explicitIndex : (typeof savedPos === 'number' ? savedPos : 0);
    if (idx < 0 || idx >= studyState.list.length) idx = 0;
    studyState.index = idx;
    studyState.selectedLabel = null;
    studyState.shuffled = studyState.list[idx] ? shuffleOptions(studyState.list[idx]) : null;
    studyState.animDir = 'next';
  }

  function initStudyIfNeeded() {
    if (!studyState.shuffled || !studyState.list.length) {
      setStudyFilter(studyState.filter || 'all');
    }
  }

  function moveStudy(newIndex, dir = 'next') {
    if (newIndex < 0 || newIndex >= studyState.list.length) return;
    studyState.index = newIndex;
    store.studyPositions[studyState.filter] = newIndex;
    saveState();
    studyState.selectedLabel = null;
    studyState.shuffled = shuffleOptions(studyState.list[newIndex]);
    studyState.animDir = dir;
    renderStudy();
  }

  function renderStudy() {
    const main = document.getElementById('app-main');
    const q = studyState.list[studyState.index];
    if (!q) return;

    const total = studyState.list.length;
    const solvedInFilter = studyState.list.filter(item => store.solved[item.id]).length;
    const pct = Math.round(((studyState.index + 1) / total) * 100);
    const isStarred = store.starred.includes(q.id);
    const answered = studyState.selectedLabel !== null;
    const isRight = answered && studyState.selectedLabel === studyState.shuffled.correctLabel;

    main.innerHTML = `
      <div class="view-enter">
        <div class="page-header">
          <div>
            <h1 class="page-title">O‘rganish rejimi</h1>
            <p class="page-subtitle">Variantni tanlang — natija va Izoh darhol ochiladi</p>
          </div>
          <button class="btn btn-secondary btn-sm" id="btn-toggle-palette">
            ${ICONS.grid} Savollar (${studyState.index + 1}/${total})
          </button>
        </div>

        <!-- Filters -->
        <div class="filter-strip" role="tablist" aria-label="Savollar filtri">
          <button class="filter-pill ${studyState.filter === 'all' ? 'active' : ''}" data-sfilter="all">
            Barcha 400 ta savol <span class="fp-badge">${Object.keys(store.solved).length}/400</span>
          </button>
          <button class="filter-pill ${studyState.filter === 'calc' ? 'active' : ''}" data-sfilter="calc">
            Hisob-kitob masalalari <span class="fp-badge">${CALC_COUNT}</span>
          </button>
          ${SECTIONS.map(sec => `
            <button class="filter-pill ${studyState.filter === 'sec-' + sec.id ? 'active' : ''}" data-sfilter="sec-${sec.id}">
              ${sec.label} <span class="fp-badge">${getSectionSolvedCount(sec.id)}/50</span>
            </button>
          `).join('')}
        </div>

        <!-- Optional Jump Palette -->
        ${studyState.paletteOpen ? `
          <div class="palette-drawer">
            <div class="palette-grid">
              ${studyState.list.map((item, idx) => {
                const sv = store.solved[item.id];
                const cls = idx === studyState.index ? 'current' : (sv ? (sv.correct ? 'ok' : 'err') : '');
                return `<button class="pal-btn ${cls}" data-jump="${idx}" title="Savol #${item.id}">${item.id}</button>`;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div class="quiz-container">
          <!-- Progress Bar -->
          <div class="progress-wrap">
            <div class="progress-meta">
              <span>Savol <strong>${studyState.index + 1}</strong> / ${total}</span>
              <span>Yechilgan: <strong>${solvedInFilter}</strong> / ${total}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>

          <!-- Question Card -->
          <article class="question-card ${studyState.animDir === 'prev' ? 'slide-prev' : (studyState.animDir === 'next' ? 'slide-next' : '')}">
            <div class="q-card-head">
              <div class="q-badges">
                <span class="q-num-badge">#${q.id}</span>
                <span class="q-sec-badge">${SECTIONS[q.s].label}</span>
                ${q.c ? `<span class="q-calc-badge">Hisob-kitob</span>` : ''}
                ${studyState.streak >= 3 ? `<span class="streak-badge">🔥 ${studyState.streak}</span>` : ''}
              </div>
              <button class="star-btn ${isStarred ? 'starred' : ''}" id="study-star" aria-label="Saqlanganlarga qo‘shish" title="Saqlash (S)">
                ${ICONS.star}
              </button>
            </div>

            <h2 class="q-text">${renderInline(q.q)}</h2>

            <div class="options-list" id="study-options">
              ${studyState.shuffled.items.map((opt, idx) => {
                let stateCls = '';
                let iconHtml = '';
                if (answered) {
                  if (opt.isCorrect) {
                    stateCls = 'correct';
                    iconHtml = ICONS.check;
                  } else if (opt.label === studyState.selectedLabel) {
                    stateCls = 'wrong';
                    iconHtml = ICONS.cross;
                  } else {
                    stateCls = 'dimmed';
                  }
                }
                return `
                  <button class="option-btn ${stateCls}" data-opt="${opt.label}" ${answered ? 'disabled' : ''}>
                    <span class="opt-letter">${opt.label}</span>
                    <span class="opt-text">${renderInline(opt.text)}</span>
                    ${iconHtml || `<span class="opt-kbd">${idx + 1}</span>`}
                  </button>
                `;
              }).join('')}
            </div>

            ${answered ? `
              <div class="izoh-box ${isRight ? '' : 'izoh-wrong'}">
                <div class="izoh-head">
                  <span class="izoh-icon">${ICONS.bulb}</span>
                  <span class="izoh-title">Izoh</span>
                </div>
                <div class="izoh-content">
                  ${renderExplanation(q.e, studyState.shuffled.letterMap)}
                </div>
              </div>
            ` : ''}

            <div class="quiz-actions">
              <button class="btn btn-secondary" id="study-prev" ${studyState.index === 0 ? 'disabled' : ''}>
                ${ICONS.arrowLeft} Oldingi
              </button>

              <div class="quiz-actions-group">
                ${answered ? `
                  <button class="btn btn-ghost btn-sm" id="study-retry" title="Variantlarni yangidan aralashtirib qayta yechish">
                    ${ICONS.refresh} Qayta
                  </button>
                ` : ''}
                <button class="btn btn-primary" id="study-next" ${studyState.index >= total - 1 ? 'disabled' : ''}>
                  Keyingi ${ICONS.arrowRight}
                </button>
              </div>
            </div>
          </article>

          <div class="kbd-hint">
            <span><kbd class="kbd-chip">1</kbd>–<kbd class="kbd-chip">4</kbd> Variant</span>
            <span><kbd class="kbd-chip">Enter</kbd> Keyingi</span>
            <span><kbd class="kbd-chip">←</kbd> <kbd class="kbd-chip">→</kbd> Navigatsiya</span>
            <span><kbd class="kbd-chip">S</kbd> Yulduzcha</span>
          </div>
        </div>
      </div>
    `;

    // Prevent card re-animating on option click / star toggle
    studyState.animDir = 'none';

    main.querySelectorAll('[data-sfilter]').forEach(btn => {
      btn.onclick = () => {
        setStudyFilter(btn.dataset.sfilter);
        renderStudy();
      };
    });

    main.querySelector('#btn-toggle-palette').onclick = () => {
      studyState.paletteOpen = !studyState.paletteOpen;
      renderStudy();
    };

    main.querySelectorAll('[data-jump]').forEach(btn => {
      btn.onclick = () => {
        studyState.paletteOpen = false;
        moveStudy(Number(btn.dataset.jump), 'next');
      };
    });

    main.querySelector('#study-star').onclick = (e) => {
      const starred = toggleStar(q.id);
      e.currentTarget.classList.toggle('starred', starred);
    };

    main.querySelectorAll('#study-options .option-btn').forEach(btn => {
      btn.onclick = () => handleStudyAnswer(btn.dataset.opt, btn);
    });

    main.querySelector('#study-prev').onclick = () => moveStudy(studyState.index - 1, 'prev');
    main.querySelector('#study-next').onclick = () => moveStudy(studyState.index + 1, 'next');

    const retryBtn = main.querySelector('#study-retry');
    if (retryBtn) {
      retryBtn.onclick = () => {
        studyState.selectedLabel = null;
        studyState.shuffled = shuffleOptions(q);
        studyState.animDir = 'next';
        renderStudy();
      };
    }
  }

  function handleStudyAnswer(label, btnEl) {
    if (studyState.selectedLabel !== null) return;
    const q = studyState.list[studyState.index];
    studyState.selectedLabel = label;
    const isCorrect = label === studyState.shuffled.correctLabel;
    recordAttempt(q.id, isCorrect);

    if (isCorrect) {
      studyState.streak++;
      if (btnEl) Confetti.sparkleElement(btnEl, 16);
      if (studyState.streak > 0 && studyState.streak % 5 === 0) {
        Confetti.burst({ count: 44, spread: 10 });
        showToast(`🔥 Ajoyib! Ketma-ket ${studyState.streak} ta to‘g‘ri javob!`, 'emerald');
      }
    } else {
      studyState.streak = 0;
    }
    studyState.animDir = 'none';
    renderStudy();
  }

  /* ==========================================================================
     VIEW 3: EXAM MODE (Imtihon rejimi — 30 yoki 50 ta savol + Taymer)
     ========================================================================== */
  function startExam(count) {
    const picked = fisherYates(QUESTIONS).slice(0, count);
    examState.phase = 'active';
    examState.selectedCount = count;
    examState.items = picked.map(q => ({
      q,
      shuffled: shuffleOptions(q),
      chosenLabel: null
    }));
    examState.index = 0;
    examState.durationSec = count * 60; // 30 daq / 50 daq
    examState.remainingSec = examState.durationSec;
    examState.startedAt = Date.now();
    examState.elapsedSec = 0;
    examState.animDir = 'next';

    if (examState.timerId) clearInterval(examState.timerId);
    examState.timerId = setInterval(() => {
      const elapsed = Math.floor((Date.now() - examState.startedAt) / 1000);
      examState.elapsedSec = elapsed;
      examState.remainingSec = Math.max(0, examState.durationSec - elapsed);
      updateExamTimerDom();
      if (examState.remainingSec <= 0) {
        finishExam();
      }
    }, 500);

    renderExam();
  }

  function updateExamTimerDom() {
    const pill = document.getElementById('exam-timer-pill');
    const txt = document.getElementById('exam-timer-text');
    if (!pill || !txt) return;
    txt.textContent = formatDuration(examState.remainingSec);
    pill.classList.remove('warn', 'danger');
    if (examState.remainingSec <= 60) pill.classList.add('danger');
    else if (examState.remainingSec <= 300) pill.classList.add('warn');
  }

  function finishExam() {
    if (examState.timerId) {
      clearInterval(examState.timerId);
      examState.timerId = null;
    }
    examState.elapsedSec = Math.max(1, Math.floor((Date.now() - examState.startedAt) / 1000));
    let correctCount = 0;
    let wrongCount = 0;

    for (const item of examState.items) {
      const isRight = item.chosenLabel === item.shuffled.correctLabel;
      if (isRight) correctCount++;
      else wrongCount++;
      recordAttempt(item.q.id, isRight);
    }

    const total = examState.items.length;
    const pct = Math.round((correctCount / total) * 100);
    store.examHistory.unshift({
      date: new Date().toLocaleDateString('uz-UZ'),
      count: total,
      score: correctCount,
      pct,
      elapsed: examState.elapsedSec
    });
    store.examHistory = store.examHistory.slice(0, 8);
    saveState();

    examState.phase = 'results';
    examState.reviewTab = wrongCount > 0 ? 'wrong' : 'all';
    renderExam();

    if (pct >= 75) {
      setTimeout(() => Confetti.celebrate(), 180);
    }
  }

  function renderExam() {
    const main = document.getElementById('app-main');

    if (examState.phase === 'setup') {
      main.innerHTML = `
        <div class="view-enter">
          <div class="setup-card">
            <h1 class="page-title">Imtihon rejimi</h1>
            <p class="page-subtitle">
              400 ta savol bazasidan tasodifiy savollar tanlanadi. Imtihon davomida izohlar yashirin bo‘ladi — yakunda to‘liq tahlil taqdim etiladi.
            </p>

            <div class="choice-grid">
              <button class="choice-tile ${examState.selectedCount === 30 ? 'selected' : ''}" data-ecount="30">
                <span class="choice-big">30 ta savol</span>
                <span class="choice-title">Standart imtihon</span>
                <span class="choice-meta">Taymer: 30 daqiqa · Tezkor tekshiruv</span>
              </button>

              <button class="choice-tile ${examState.selectedCount === 50 ? 'selected' : ''}" data-ecount="50">
                <span class="choice-big">50 ta savol</span>
                <span class="choice-title">To‘liq sinov imtihoni</span>
                <span class="choice-meta">Taymer: 50 daqiqa · Chuqur baholash</span>
              </button>
            </div>

            <button class="btn btn-primary btn-lg" id="btn-exam-start" style="width:100%">
              ${ICONS.exam} ${examState.selectedCount} ta savollik imtihonni boshlash
            </button>

            ${store.examHistory.length > 0 ? `
              <div style="margin-top:26px">
                <div class="section-head" style="margin-bottom:8px">
                  <h3 class="section-title" style="font-size:0.98rem">Oxirgi imtihon natijalari</h3>
                </div>
                <div class="history-list">
                  ${store.examHistory.slice(0, 5).map(h => `
                    <div class="history-row">
                      <span><strong>${h.score} / ${h.count}</strong> (${h.pct}%)</span>
                      <span style="color:var(--text-muted)">⏱ ${formatDuration(h.elapsed)} · ${h.date}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      main.querySelectorAll('[data-ecount]').forEach(btn => {
        btn.onclick = () => {
          examState.selectedCount = Number(btn.dataset.ecount);
          renderExam();
        };
      });
      main.querySelector('#btn-exam-start').onclick = () => startExam(examState.selectedCount);
      return;
    }

    if (examState.phase === 'active') {
      const total = examState.items.length;
      const item = examState.items[examState.index];
      const q = item.q;
      const answeredCount = examState.items.filter(x => x.chosenLabel !== null).length;
      const pct = Math.round((answeredCount / total) * 100);
      const isStarred = store.starred.includes(q.id);

      main.innerHTML = `
        <div class="view-enter quiz-container">
          <div class="exam-hud">
            <div style="display:flex;align-items:center;gap:10px">
              <span class="q-num-badge">Imtihon · ${examState.index + 1}/${total}</span>
              <span style="font-size:0.85rem;color:var(--text-muted);font-weight:600">${answeredCount} ta belgilandi</span>
            </div>

            <div class="timer-pill ${examState.remainingSec <= 60 ? 'danger' : (examState.remainingSec <= 300 ? 'warn' : '')}" id="exam-timer-pill">
              ${ICONS.clock} <span id="exam-timer-text">${formatDuration(examState.remainingSec)}</span>
            </div>

            <button class="btn btn-emerald btn-sm" id="btn-exam-finish">
              Yakunlash
            </button>
          </div>

          <div class="progress-wrap" style="margin-bottom:10px">
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>

          <div class="exam-strip" aria-label="Imtihon savollari raqamlari">
            ${examState.items.map((it, idx) => {
              const cls = idx === examState.index ? 'current' : (it.chosenLabel ? 'answered' : '');
              return `<button class="pal-btn ${cls}" data-ejump="${idx}">${idx + 1}</button>`;
            }).join('')}
          </div>

          <article class="question-card ${examState.animDir === 'prev' ? 'slide-prev' : (examState.animDir === 'next' ? 'slide-next' : '')}">
            <div class="q-card-head">
              <div class="q-badges">
                <span class="q-num-badge">Savol #${q.id}</span>
                ${q.c ? `<span class="q-calc-badge">Hisob-kitob</span>` : ''}
              </div>
              <button class="star-btn ${isStarred ? 'starred' : ''}" id="exam-star" aria-label="Saqlash">
                ${ICONS.star}
              </button>
            </div>

            <h2 class="q-text">${renderInline(q.q)}</h2>

            <div class="options-list" id="exam-options">
              ${item.shuffled.items.map((opt, idx) => `
                <button class="option-btn ${item.chosenLabel === opt.label ? 'selected' : ''}" data-eopt="${opt.label}">
                  <span class="opt-letter">${opt.label}</span>
                  <span class="opt-text">${renderInline(opt.text)}</span>
                  <span class="opt-kbd">${idx + 1}</span>
                </button>
              `).join('')}
            </div>

            <div class="quiz-actions">
              <button class="btn btn-secondary" id="exam-prev" ${examState.index === 0 ? 'disabled' : ''}>
                ${ICONS.arrowLeft} Oldingi
              </button>
              ${examState.index < total - 1 ? `
                <button class="btn btn-primary" id="exam-next">
                  Keyingi ${ICONS.arrowRight}
                </button>
              ` : `
                <button class="btn btn-emerald" id="exam-submit-last">
                  Imtihonni yakunlash ${ICONS.arrowRight}
                </button>
              `}
            </div>
          </article>

          <div class="kbd-hint">
            <span><kbd class="kbd-chip">1</kbd>–<kbd class="kbd-chip">4</kbd> Tanlash</span>
            <span><kbd class="kbd-chip">Enter</kbd> Keyingi</span>
            <span><kbd class="kbd-chip">←</kbd> <kbd class="kbd-chip">→</kbd> O‘tish</span>
          </div>
        </div>
      `;

      examState.animDir = 'none';

      main.querySelector('#exam-star').onclick = (e) => {
        e.currentTarget.classList.toggle('starred', toggleStar(q.id));
      };

      main.querySelectorAll('[data-ejump]').forEach(btn => {
        btn.onclick = () => {
          const target = Number(btn.dataset.ejump);
          examState.animDir = target >= examState.index ? 'next' : 'prev';
          examState.index = target;
          renderExam();
        };
      });

      main.querySelectorAll('[data-eopt]').forEach(btn => {
        btn.onclick = () => {
          item.chosenLabel = btn.dataset.eopt;
          examState.animDir = 'none';
          renderExam();
        };
      });

      main.querySelector('#exam-prev').onclick = () => {
        if (examState.index > 0) {
          examState.index--;
          examState.animDir = 'prev';
          renderExam();
        }
      };

      const nextBtn = main.querySelector('#exam-next');
      if (nextBtn) {
        nextBtn.onclick = () => {
          examState.index++;
          examState.animDir = 'next';
          renderExam();
        };
      }

      const confirmFinish = () => {
        const unanswered = examState.items.filter(x => !x.chosenLabel).length;
        if (unanswered > 0) {
          showConfirm({
            title: 'Imtihonni yakunlash',
            body: `Hali ${unanswered} ta savolga javob belgilanmagan. Baribir yakunlab natijani ko‘rasizmi?`,
            confirmText: 'Ha, yakunlash',
            onConfirm: finishExam
          });
        } else {
          finishExam();
        }
      };

      main.querySelector('#btn-exam-finish').onclick = confirmFinish;
      const submitLast = main.querySelector('#exam-submit-last');
      if (submitLast) submitLast.onclick = confirmFinish;
      return;
    }

    // Phase: Results & Full Review
    const total = examState.items.length;
    const correctCount = examState.items.filter(x => x.chosenLabel === x.shuffled.correctLabel).length;
    const wrongCount = total - correctCount;
    const pct = Math.round((correctCount / total) * 100);
    const radius = 58;
    const circ = 2 * Math.PI * radius;
    const offset = circ * (1 - pct / 100);
    const ringColor = pct >= 80 ? '#10B981' : (pct >= 55 ? '#F59E0B' : '#F43F5E');
    const verdict = pct >= 90 ? 'A’lo natija! Mukammal tayyorgarlik!'
      : pct >= 75 ? 'Yaxshi natija! Bilimingiz mustahkam.'
      : pct >= 55 ? 'O‘rtacha natija — xatolarni ko‘rib chiqing.'
      : 'Ko‘proq mashq qilish tavsiya etiladi.';

    const reviewItems = examState.reviewTab === 'wrong'
      ? examState.items.filter(x => x.chosenLabel !== x.shuffled.correctLabel)
      : examState.items;

    main.innerHTML = `
      <div class="view-enter quiz-container">
        <section class="result-hero">
          <div class="score-ring-wrap">
            <svg class="score-ring-svg" viewBox="0 0 146 146">
              <circle class="score-track" cx="73" cy="73" r="${radius}"></circle>
              <circle class="score-fill" cx="73" cy="73" r="${radius}"
                stroke="${ringColor}"
                stroke-dasharray="${circ.toFixed(2)}"
                stroke-dashoffset="${offset.toFixed(2)}"></circle>
            </svg>
            <div class="score-center">
              <span class="score-pct" style="color:${ringColor}">${pct}%</span>
              <span style="font-size:0.78rem;color:var(--text-muted);font-weight:700">${correctCount}/${total}</span>
            </div>
          </div>

          <div>
            <h1 class="page-title">${verdict}</h1>
            <div class="result-stats">
              <span class="stat-chip ok">✓ To‘g‘ri: ${correctCount}</span>
              <span class="stat-chip err">✕ Xato: ${wrongCount}</span>
              <span class="stat-chip info">⏱ Sarflangan vaqt: ${formatDuration(examState.elapsedSec)}</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px">
              <button class="btn btn-primary" id="btn-exam-again">${ICONS.refresh} Yangi imtihon</button>
              ${wrongCount > 0 ? `<button class="btn btn-secondary" id="btn-exam-mistakes">Xatolarimni ishlash</button>` : ''}
              <button class="btn btn-ghost" id="btn-exam-home">Bosh sahifa</button>
            </div>
          </div>
        </section>

        <div class="section-head">
          <h2 class="section-title">Savollar bo‘yicha to‘liq tahlil</h2>
          <div class="seg-tabs">
            <button class="seg-tab ${examState.reviewTab === 'wrong' ? 'active' : ''}" data-rtab="wrong">
              Xato qilinganlar (${wrongCount})
            </button>
            <button class="seg-tab ${examState.reviewTab === 'all' ? 'active' : ''}" data-rtab="all">
              Barcha savollar (${total})
            </button>
          </div>
        </div>

        ${reviewItems.length === 0 ? `
          <div class="empty-state">
            <div class="empty-icon" style="background:var(--emerald-soft);color:var(--emerald)">${ICONS.trophy}</div>
            <h3 class="empty-title">Bitta ham xato yo‘q!</h3>
            <p class="empty-desc">Barcha savollarga 100% to‘g‘ri javob berdingiz. Istasangiz «Barcha savollar» bo‘limida izohlarni ko‘rishingiz mumkin.</p>
          </div>
        ` : `
          <div class="review-list">
            ${reviewItems.map((it) => {
              const origIdx = examState.items.indexOf(it) + 1;
              const isRight = it.chosenLabel === it.shuffled.correctLabel;
              const isStarred = store.starred.includes(it.q.id);
              return `
                <article class="review-card ${isRight ? 'is-right' : 'is-wrong'}">
                  <div class="q-card-head">
                    <div class="q-badges">
                      <span class="q-num-badge">${origIdx}-savol · #${it.q.id}</span>
                      <span class="q-status-pill ${isRight ? 'ok' : 'err'}">
                        ${isRight ? 'To‘g‘ri' : (it.chosenLabel ? 'Xato (' + it.chosenLabel + ' tanlangan)' : 'Javob belgilanmagan')}
                      </span>
                    </div>
                    <button class="star-btn ${isStarred ? 'starred' : ''}" data-rstar="${it.q.id}" aria-label="Saqlash">
                      ${ICONS.star}
                    </button>
                  </div>

                  <div class="cat-q-text">${renderInline(it.q.q)}</div>

                  <div class="review-options">
                    ${it.shuffled.items.map(opt => {
                      let cls = '';
                      if (opt.isCorrect) cls = 'rev-correct';
                      else if (opt.label === it.chosenLabel) cls = 'rev-wrong';
                      return `
                        <div class="rev-opt ${cls}">
                          <span class="rev-letter">${opt.label})</span>
                          <span>${renderInline(opt.text)}</span>
                        </div>
                      `;
                    }).join('')}
                  </div>

                  <div class="izoh-box ${isRight ? '' : 'izoh-wrong'}" style="margin-top:12px">
                    <div class="izoh-head">
                      <span class="izoh-icon">${ICONS.bulb}</span>
                      <span class="izoh-title">Izoh</span>
                    </div>
                    <div class="izoh-content">
                      ${renderExplanation(it.q.e, it.shuffled.letterMap)}
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    main.querySelector('#btn-exam-again').onclick = () => {
      examState.phase = 'setup';
      renderExam();
    };
    const mBtn = main.querySelector('#btn-exam-mistakes');
    if (mBtn) mBtn.onclick = () => navigate('mistakes');
    main.querySelector('#btn-exam-home').onclick = () => navigate('dashboard');

    main.querySelectorAll('[data-rtab]').forEach(btn => {
      btn.onclick = () => {
        examState.reviewTab = btn.dataset.rtab;
        renderExam();
      };
    });

    main.querySelectorAll('[data-rstar]').forEach(btn => {
      btn.onclick = () => {
        const id = Number(btn.dataset.rstar);
        btn.classList.toggle('starred', toggleStar(id));
      };
    });
  }

  /* ==========================================================================
     VIEW 4: BLITZ MODE (15 soniya · 3 ta jon · Seriya · Rekord)
     ========================================================================== */
  function startBlitz() {
    blitzState.phase = 'playing';
    blitzState.deck = fisherYates(QUESTIONS);
    blitzState.deckPos = 0;
    blitzState.lives = 3;
    blitzState.score = 0;
    blitzState.streak = 0;
    blitzState.bestStreakRun = 0;
    blitzState.isNewRecord = false;
    blitzState.missed = [];
    loadNextBlitzQuestion();
  }

  function loadNextBlitzQuestion() {
    if (blitzState.rafTimerId) clearInterval(blitzState.rafTimerId);
    if (blitzState.autoNextId) clearTimeout(blitzState.autoNextId);

    if (blitzState.lives <= 0) {
      endBlitz();
      return;
    }

    if (blitzState.deckPos >= blitzState.deck.length) {
      blitzState.deck = fisherYates(QUESTIONS);
      blitzState.deckPos = 0;
    }

    blitzState.currentQ = blitzState.deck[blitzState.deckPos++];
    blitzState.shuffled = shuffleOptions(blitzState.currentQ);
    blitzState.chosenLabel = null;
    blitzState.timedOut = false;
    blitzState.questionStartMs = performance.now();

    renderBlitz();
    startBlitzCountdown();
  }

  function startBlitzCountdown() {
    if (blitzState.rafTimerId) clearInterval(blitzState.rafTimerId);
    const circ = 2 * Math.PI * 26;

    blitzState.rafTimerId = setInterval(() => {
      if (blitzState.phase !== 'playing' || blitzState.chosenLabel !== null || blitzState.timedOut) {
        clearInterval(blitzState.rafTimerId);
        return;
      }
      const elapsed = performance.now() - blitzState.questionStartMs;
      const remainMs = Math.max(0, blitzState.limitMs - elapsed);
      const frac = remainMs / blitzState.limitMs;
      const secs = Math.ceil(remainMs / 1000);

      const numEl = document.getElementById('blitz-sec-num');
      const fillEl = document.getElementById('blitz-ring-fill');
      const ringEl = document.getElementById('blitz-ring');
      const barEl = document.getElementById('blitz-bar-fill');
      const cardEl = document.getElementById('blitz-card');

      if (numEl) numEl.textContent = String(secs);
      if (fillEl) fillEl.style.strokeDashoffset = (circ * (1 - frac)).toFixed(2);
      if (barEl) barEl.style.width = `${(frac * 100).toFixed(1)}%`;

      const state = secs <= 5 ? 'danger' : (secs <= 8 ? 'warn' : '');
      if (ringEl) {
        ringEl.classList.toggle('warn', state === 'warn');
        ringEl.classList.toggle('danger', state === 'danger');
      }
      if (barEl) {
        barEl.classList.toggle('warn', state === 'warn');
        barEl.classList.toggle('danger', state === 'danger');
      }
      if (cardEl) {
        cardEl.classList.toggle('blitz-card-urgent', state === 'danger');
      }

      if (remainMs <= 0) {
        clearInterval(blitzState.rafTimerId);
        handleBlitzAnswer(null, null, true);
      }
    }, 60);
  }

  function handleBlitzAnswer(label, btnEl, isTimeout = false) {
    if (blitzState.chosenLabel !== null || blitzState.timedOut) return;
    if (blitzState.rafTimerId) clearInterval(blitzState.rafTimerId);

    const q = blitzState.currentQ;
    blitzState.chosenLabel = label;
    blitzState.timedOut = isTimeout;

    const isCorrect = !isTimeout && label === blitzState.shuffled.correctLabel;
    recordAttempt(q.id, isCorrect);

    if (isCorrect) {
      blitzState.score++;
      blitzState.streak++;
      if (blitzState.streak > blitzState.bestStreakRun) {
        blitzState.bestStreakRun = blitzState.streak;
      }
      if (blitzState.score > store.blitzRecord.score) {
        const wasRecord = blitzState.isNewRecord;
        store.blitzRecord.score = blitzState.score;
        blitzState.isNewRecord = true;
        if (!wasRecord && blitzState.score > 1) {
          Confetti.celebrate();
          showToast(`🏆 Yangi Blits rekordi: ${blitzState.score} ball!`, 'amber');
        }
      }
      if (blitzState.bestStreakRun > store.blitzRecord.bestStreak) {
        store.blitzRecord.bestStreak = blitzState.bestStreakRun;
      }
      saveState();

      if (btnEl) Confetti.sparkleElement(btnEl, 18);
      if ([3, 5, 10, 15, 20, 30, 50].includes(blitzState.streak)) {
        Confetti.burst({ count: 42, spread: 10 });
      }

      renderBlitz();
      blitzState.autoNextId = setTimeout(() => {
        if (currentView === 'blitz' && blitzState.phase === 'playing') {
          loadNextBlitzQuestion();
        }
      }, 920);
    } else {
      blitzState.lives--;
      blitzState.streak = 0;
      blitzState.missed.push({
        q,
        shuffled: blitzState.shuffled,
        chosenLabel: label,
        timedOut: isTimeout
      });
      renderBlitz();
    }
  }

  function endBlitz() {
    if (blitzState.rafTimerId) clearInterval(blitzState.rafTimerId);
    if (blitzState.autoNextId) clearTimeout(blitzState.autoNextId);
    blitzState.phase = 'gameover';
    renderBlitz();
    if (blitzState.isNewRecord && blitzState.score > 0) {
      setTimeout(() => Confetti.celebrate(), 150);
    }
  }

  function renderBlitz() {
    const main = document.getElementById('app-main');

    if (blitzState.phase === 'intro') {
      main.innerHTML = `
        <div class="view-enter">
          <div class="setup-card" style="text-align:center">
            <div class="empty-icon" style="background:linear-gradient(135deg,#F59E0B,#F43F5E);color:#fff;box-shadow:0 12px 26px -6px rgba(244,63,94,0.45)">
              ${ICONS.bolt}
            </div>
            <h1 class="page-title">Blits rejimi — Tezkor sinov</h1>
            <p class="page-subtitle" style="max-width:460px;margin:8px auto 0">
              Tezlik va aniqlik bellashuvi! Ketma-ket to‘g‘ri javoblar bilan seriya to‘plang va shaxsiy rekordingizni o‘rnating.
            </p>

            <div class="blitz-rules-grid">
              <div class="blitz-rule">
                <div class="blitz-rule-val" style="color:var(--primary)">15 soniya</div>
                <div class="blitz-rule-lbl">Har bir savolga</div>
              </div>
              <div class="blitz-rule">
                <div class="blitz-rule-val" style="color:var(--rose)">❤️❤️❤️ 3 ta</div>
                <div class="blitz-rule-lbl">Imkoniyat (jon)</div>
              </div>
              <div class="blitz-rule">
                <div class="blitz-rule-val" style="color:var(--amber)">🏆 ${store.blitzRecord.score}</div>
                <div class="blitz-rule-lbl">Rekord (🔥 ${store.blitzRecord.bestStreak})</div>
              </div>
            </div>

            <button class="btn btn-primary btn-lg" id="btn-blitz-start" style="width:100%;background:linear-gradient(135deg,#F59E0B 0%,#F43F5E 100%);box-shadow:0 10px 24px -5px rgba(244,63,94,0.45)">
              ${ICONS.bolt} Blitsni boshlash
            </button>
          </div>
        </div>
      `;
      main.querySelector('#btn-blitz-start').onclick = startBlitz;
      return;
    }

    if (blitzState.phase === 'playing') {
      const q = blitzState.currentQ;
      const answered = blitzState.chosenLabel !== null || blitzState.timedOut;
      const isRight = !blitzState.timedOut && blitzState.chosenLabel === blitzState.shuffled.correctLabel;
      const isStarred = store.starred.includes(q.id);
      const circ = 2 * Math.PI * 26;

      main.innerHTML = `
        <div class="view-enter quiz-container">
          <div class="blitz-hud">
            <div class="hearts-row" aria-label="Qolgan jonlar: ${blitzState.lives}">
              ${[0, 1, 2].map(i => `
                <span class="heart-icon ${i >= blitzState.lives ? 'lost' : ''} ${answered && !isRight && i === blitzState.lives ? 'breaking' : ''}">
                  ${ICONS.heart}
                </span>
              `).join('')}
            </div>

            <div class="blitz-timer-ring" id="blitz-ring">
              <svg viewBox="0 0 62 62">
                <circle class="bt-track" cx="31" cy="31" r="26"></circle>
                <circle class="bt-fill" id="blitz-ring-fill" cx="31" cy="31" r="26"
                  stroke-dasharray="${circ.toFixed(2)}"
                  stroke-dashoffset="${answered ? (blitzState.timedOut ? circ.toFixed(2) : '0') : '0'}"></circle>
              </svg>
              <span class="blitz-timer-num" id="blitz-sec-num">${blitzState.timedOut ? '0' : '15'}</span>
            </div>

            <div class="blitz-score-group">
              <span class="streak-badge ${answered && isRight ? 'pop' : ''}">🔥 ${blitzState.streak}</span>
              <span class="score-badge">★ ${blitzState.score}</span>
            </div>
          </div>

          <div class="blitz-bar-track">
            <div class="blitz-bar-fill" id="blitz-bar-fill" style="width:${blitzState.timedOut ? '0%' : '100%'}"></div>
          </div>

          <article class="question-card ${!answered ? 'slide-next' : ''}" id="blitz-card">
            <div class="q-card-head">
              <div class="q-badges">
                <span class="q-num-badge">#${q.id}</span>
                ${q.c ? `<span class="q-calc-badge">Hisob-kitob</span>` : ''}
                ${blitzState.timedOut ? `<span class="q-status-pill err">⏱ Vaqt tugadi!</span>` : ''}
                ${answered && isRight ? `<span class="q-status-pill ok">✓ To‘g‘ri!</span>` : ''}
              </div>
              <button class="star-btn ${isStarred ? 'starred' : ''}" id="blitz-star" aria-label="Saqlash">
                ${ICONS.star}
              </button>
            </div>

            <h2 class="q-text">${renderInline(q.q)}</h2>

            <div class="options-list" id="blitz-options">
              ${blitzState.shuffled.items.map((opt, idx) => {
                let stateCls = '';
                let iconHtml = '';
                if (answered) {
                  if (opt.isCorrect) {
                    stateCls = 'correct';
                    iconHtml = ICONS.check;
                  } else if (opt.label === blitzState.chosenLabel) {
                    stateCls = 'wrong';
                    iconHtml = ICONS.cross;
                  } else {
                    stateCls = 'dimmed';
                  }
                }
                return `
                  <button class="option-btn ${stateCls}" data-bopt="${opt.label}" ${answered ? 'disabled' : ''}>
                    <span class="opt-letter">${opt.label}</span>
                    <span class="opt-text">${renderInline(opt.text)}</span>
                    ${iconHtml || `<span class="opt-kbd">${idx + 1}</span>`}
                  </button>
                `;
              }).join('')}
            </div>

            ${answered && !isRight ? `
              <div class="izoh-box izoh-wrong">
                <div class="izoh-head">
                  <span class="izoh-icon">${ICONS.bulb}</span>
                  <span class="izoh-title">Izoh</span>
                </div>
                <div class="izoh-content">
                  ${renderExplanation(q.e, blitzState.shuffled.letterMap)}
                </div>
              </div>
            ` : ''}

            ${answered ? `
              <div class="quiz-actions" style="justify-content:flex-end">
                <button class="btn ${blitzState.lives > 0 ? 'btn-primary' : 'btn-rose'}" id="btn-blitz-next">
                  ${blitzState.lives > 0 ? `Davom etish ${ICONS.arrowRight}` : `Natijani ko‘rish ${ICONS.arrowRight}`}
                </button>
              </div>
            ` : ''}
          </article>
        </div>
      `;

      main.querySelector('#blitz-star').onclick = (e) => {
        e.currentTarget.classList.toggle('starred', toggleStar(q.id));
      };

      main.querySelectorAll('[data-bopt]').forEach(btn => {
        btn.onclick = () => handleBlitzAnswer(btn.dataset.bopt, btn, false);
      });

      const nextBtn = main.querySelector('#btn-blitz-next');
      if (nextBtn) {
        nextBtn.onclick = () => {
          if (blitzState.lives > 0) loadNextBlitzQuestion();
          else endBlitz();
        };
      }
      return;
    }

    // Phase: Game Over
    main.innerHTML = `
      <div class="view-enter quiz-container">
        <section class="result-hero" style="grid-template-columns:1fr;text-align:center;justify-items:center">
          <div class="empty-icon" style="margin:0;background:${blitzState.isNewRecord ? 'var(--amber-soft)' : 'var(--primary-soft)'};color:${blitzState.isNewRecord ? 'var(--amber)' : 'var(--primary)'}">
            ${ICONS.trophy}
          </div>
          <div>
            ${blitzState.isNewRecord && blitzState.score > 0 ? `<span class="stat-chip gold" style="margin-bottom:8px">🏆 YANGI REKORD!</span>` : ''}
            <h1 class="page-title">Blits yakunlandi!</h1>
            <div class="result-stats" style="justify-content:center">
              <span class="stat-chip ok">★ Ball: ${blitzState.score}</span>
              <span class="stat-chip gold">🔥 Eng uzun seriya: ${blitzState.bestStreakRun}</span>
              <span class="stat-chip info">🏆 Shaxsiy rekord: ${store.blitzRecord.score}</span>
            </div>
            <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:10px">
              <button class="btn btn-primary" id="btn-blitz-replay">${ICONS.refresh} Qayta o‘ynash</button>
              <button class="btn btn-secondary" id="btn-blitz-home">Bosh sahifa</button>
            </div>
          </div>
        </section>

        ${blitzState.missed.length > 0 ? `
          <div class="section-head">
            <h2 class="section-title">Xato qilingan savollar tahlili (${blitzState.missed.length})</h2>
          </div>
          <div class="review-list">
            ${blitzState.missed.map(m => {
              const isStarred = store.starred.includes(m.q.id);
              return `
                <article class="review-card is-wrong">
                  <div class="q-card-head">
                    <div class="q-badges">
                      <span class="q-num-badge">#${m.q.id}</span>
                      <span class="q-status-pill err">${m.timedOut ? '⏱ Vaqt tugadi' : 'Xato javob'}</span>
                    </div>
                    <button class="star-btn ${isStarred ? 'starred' : ''}" data-bstar="${m.q.id}">${ICONS.star}</button>
                  </div>
                  <div class="cat-q-text">${renderInline(m.q.q)}</div>
                  <div class="review-options">
                    ${m.shuffled.items.map(opt => {
                      let cls = opt.isCorrect ? 'rev-correct' : (opt.label === m.chosenLabel ? 'rev-wrong' : '');
                      return `<div class="rev-opt ${cls}"><span class="rev-letter">${opt.label})</span><span>${renderInline(opt.text)}</span></div>`;
                    }).join('')}
                  </div>
                  <div class="izoh-box izoh-wrong" style="margin-top:12px">
                    <div class="izoh-head">
                      <span class="izoh-icon">${ICONS.bulb}</span>
                      <span class="izoh-title">Izoh</span>
                    </div>
                    <div class="izoh-content">${renderExplanation(m.q.e, m.shuffled.letterMap)}</div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>
    `;

    main.querySelector('#btn-blitz-replay').onclick = startBlitz;
    main.querySelector('#btn-blitz-home').onclick = () => navigate('dashboard');
    main.querySelectorAll('[data-bstar]').forEach(btn => {
      btn.onclick = () => btn.classList.toggle('starred', toggleStar(Number(btn.dataset.bstar)));
    });
  }

  /* ==========================================================================
     VIEW 5: CATALOG & INSTANT LIVE SEARCH (To‘liq 400 ta savol bazasi)
     ========================================================================== */
  function computeCatalogFilter() {
    let list = QUESTIONS;
    if (catalogState.filter === 'calc') list = list.filter(q => q.c === 1);
    else if (catalogState.filter === 'saved') list = list.filter(q => store.starred.includes(q.id));

    if (catalogState.section !== 'all') {
      const sId = Number(catalogState.section);
      list = list.filter(q => q.s === sId);
    }

    const rawQ = catalogState.query.trim();
    if (rawQ) {
      const numMatch = rawQ.match(/^#?(\d+)$/);
      if (numMatch) {
        const targetStr = numMatch[1];
        const exactNum = Number(targetStr);
        const exact = list.filter(q => q.id === exactNum);
        const partial = list.filter(q => q.id !== exactNum && String(q.id).includes(targetStr));
        // If 3-digit exact match (e.g. 179), show exact match cleanly
        list = targetStr.length >= 3 && exact.length ? exact : [...exact, ...partial];
      } else {
        const needle = normalizeUz(rawQ);
        list = list.filter(q => {
          const hay = normalizeUz(q.q + ' ' + q.o.A + ' ' + q.o.B + ' ' + q.o.C + ' ' + q.o.D + ' ' + q.e);
          return hay.includes(needle);
        });
      }
    }
    catalogState.filtered = list;
  }

  function buildCatalogCardHtml(q) {
    const isStarred = store.starred.includes(q.id);
    const revealed = catalogState.showAnswers || catalogState.revealedIds.has(q.id);
    const hl = /^#?\d+$/.test(catalogState.query.trim()) ? '' : catalogState.query.trim();

    return `
      <article class="catalog-card" data-cid="${q.id}">
        <div class="q-card-head" style="margin-bottom:11px">
          <div class="q-badges">
            <span class="q-num-badge">#${q.id}</span>
            <span class="q-sec-badge">${SECTIONS[q.s].label}</span>
            ${q.c ? `<span class="q-calc-badge">Hisob-kitob</span>` : ''}
          </div>
          <button class="star-btn ${isStarred ? 'starred' : ''}" data-cstar="${q.id}" aria-label="Saqlash">
            ${ICONS.star}
          </button>
        </div>

        <h3 class="cat-q-text">${renderInline(q.q, null, hl)}</h3>

        <div class="cat-opts">
          ${LABELS.map(l => `
            <div class="cat-opt ${revealed && l === q.a ? 'is-ans' : ''}">
              <span class="cat-opt-l">${l})</span>
              <span>${renderInline(q.o[l], null, hl)}</span>
            </div>
          `).join('')}
        </div>

        ${revealed ? `
          <div class="izoh-box izoh-neutral" style="margin-top:10px;padding:14px 16px">
            <div class="izoh-head" style="margin-bottom:7px">
              <span class="izoh-icon">${ICONS.bulb}</span>
              <span class="izoh-title">Izoh</span>
              <span class="q-status-pill ok" style="margin-left:auto">To‘g‘ri javob: ${q.a}</span>
            </div>
            <div class="izoh-content">${renderExplanation(q.e, null, hl)}</div>
          </div>
        ` : `
          <button class="btn btn-secondary btn-sm" data-creveal="${q.id}">
            ${ICONS.eye} Javob va izohni ko‘rish
          </button>
        `}
      </article>
    `;
  }

  function renderCatalogResults(resetCount = true) {
    computeCatalogFilter();
    const listEl = document.getElementById('catalog-results');
    const countEl = document.getElementById('catalog-count');
    const moreEl = document.getElementById('catalog-more-wrap');
    if (!listEl || !countEl) return;

    const total = catalogState.filtered.length;
    countEl.textContent = `${total} ta savol`;

    if (catalogState.observer) {
      catalogState.observer.disconnect();
      catalogState.observer = null;
    }

    if (total === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon" style="background:var(--primary-soft);color:var(--primary)">${ICONS.catalog}</div>
          <h3 class="empty-title">Hech qanday savol topilmadi</h3>
          <p class="empty-desc">«${window.MathUI.escapeHtml(catalogState.query)}» bo‘yicha mos savol chiqmadi. Boshqa kalit so‘z yoki 1 dan 400 gacha raqam kiriting.</p>
          <button class="btn btn-secondary" id="cat-reset-search">Qidiruvni tozalash</button>
        </div>
      `;
      if (moreEl) moreEl.innerHTML = '';
      const rBtn = listEl.querySelector('#cat-reset-search');
      if (rBtn) rBtn.onclick = () => {
        catalogState.query = '';
        catalogState.filter = 'all';
        catalogState.section = 'all';
        renderCatalog();
      };
      return;
    }

    const BATCH = 30;
    if (resetCount) catalogState.renderedCount = Math.min(BATCH, total);
    else catalogState.renderedCount = Math.min(catalogState.renderedCount, total);

    listEl.innerHTML = catalogState.filtered
      .slice(0, catalogState.renderedCount)
      .map(buildCatalogCardHtml)
      .join('');

    updateCatalogLoadMore(moreEl, listEl, total, BATCH);
  }

  function updateCatalogLoadMore(moreEl, listEl, total, batchSize) {
    if (!moreEl) return;
    if (catalogState.renderedCount >= total) {
      moreEl.innerHTML = '';
      return;
    }
    const rem = total - catalogState.renderedCount;
    moreEl.innerHTML = `
      <div id="catalog-sentinel" style="height:1px;width:100%"></div>
      <div class="load-more-wrap">
        <button class="btn btn-secondary btn-sm" id="cat-load-next">Yana yuklash (${rem} ta qoldi)</button>
        <button class="btn btn-ghost btn-sm" id="cat-load-all">Barchasini ochish (${total})</button>
      </div>
    `;

    const appendBatch = (count) => {
      const start = catalogState.renderedCount;
      const end = Math.min(total, start + count);
      const fragHtml = catalogState.filtered.slice(start, end).map(buildCatalogCardHtml).join('');
      listEl.insertAdjacentHTML('beforeend', fragHtml);
      catalogState.renderedCount = end;
      updateCatalogLoadMore(moreEl, listEl, total, batchSize);
    };

    const nextBtn = moreEl.querySelector('#cat-load-next');
    if (nextBtn) nextBtn.onclick = () => appendBatch(batchSize);
    const allBtn = moreEl.querySelector('#cat-load-all');
    if (allBtn) allBtn.onclick = () => appendBatch(total - catalogState.renderedCount);

    const sentinel = moreEl.querySelector('#catalog-sentinel');
    if (sentinel && 'IntersectionObserver' in window) {
      catalogState.observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          catalogState.observer.disconnect();
          appendBatch(batchSize);
        }
      }, { rootMargin: '260px' });
      catalogState.observer.observe(sentinel);
    }
  }

  function renderCatalog() {
    const main = document.getElementById('app-main');
    main.innerHTML = `
      <div class="view-enter">
        <div class="page-header">
          <div>
            <h1 class="page-title">Qidiruv va To‘liq baza</h1>
            <p class="page-subtitle">Barcha 400 ta savol raqami, variantlari va izohlari bilan</p>
          </div>
          <button class="btn ${catalogState.showAnswers ? 'btn-secondary' : 'btn-primary'} btn-sm" id="btn-toggle-answers">
            ${catalogState.showAnswers ? `${ICONS.eyeOff} Javob va izohlarni yashirish` : `${ICONS.eye} Javob va izohlarni ko‘rsatish`}
          </button>
        </div>

        <section class="catalog-toolbar">
          <div class="catalog-row">
            <div class="search-box">
              ${ICONS.search}
              <input type="search" id="catalog-search" class="search-input"
                placeholder="Kalit so‘z (Giffen, monopoliya, YaIM) yoki raqam (179)..."
                value="${window.MathUI.escapeHtml(catalogState.query)}" autocomplete="off" />
              <button class="search-clear" id="catalog-clear" aria-label="Tozalash" ${catalogState.query ? '' : 'hidden'}>✕</button>
            </div>

            <select id="catalog-section" class="select-pill" aria-label="Bo‘lim bo‘yicha filtrlash">
              <option value="all" ${catalogState.section === 'all' ? 'selected' : ''}>Barcha bo‘limlar</option>
              ${SECTIONS.map(sec => `
                <option value="${sec.id}" ${catalogState.section === String(sec.id) ? 'selected' : ''}>${sec.title}</option>
              `).join('')}
            </select>
          </div>

          <div class="catalog-row" style="justify-content:space-between">
            <div style="display:flex;gap:7px;flex-wrap:wrap">
              <button class="filter-pill ${catalogState.filter === 'all' ? 'active' : ''}" data-cfilter="all">Barchasi (400)</button>
              <button class="filter-pill ${catalogState.filter === 'calc' ? 'active' : ''}" data-cfilter="calc">Hisob-kitob (${CALC_COUNT})</button>
              <button class="filter-pill ${catalogState.filter === 'saved' ? 'active' : ''}" data-cfilter="saved">Saqlanganlar (${store.starred.length})</button>
            </div>
            <span id="catalog-count" style="font-family:var(--font-mono);font-size:0.82rem;font-weight:700;color:var(--text-muted)">400 ta savol</span>
          </div>
        </section>

        <section id="catalog-results" class="catalog-list"></section>
        <div id="catalog-more-wrap"></div>
      </div>
    `;

    const searchInput = main.querySelector('#catalog-search');
    const clearBtn = main.querySelector('#catalog-clear');

    searchInput.addEventListener('input', () => {
      catalogState.query = searchInput.value;
      clearBtn.hidden = !catalogState.query;
      renderCatalogResults(true);
    });

    clearBtn.onclick = () => {
      catalogState.query = '';
      searchInput.value = '';
      clearBtn.hidden = true;
      searchInput.focus();
      renderCatalogResults(true);
    };

    main.querySelector('#catalog-section').onchange = (e) => {
      catalogState.section = e.target.value;
      renderCatalogResults(true);
    };

    main.querySelectorAll('[data-cfilter]').forEach(btn => {
      btn.onclick = () => {
        catalogState.filter = btn.dataset.cfilter;
        main.querySelectorAll('[data-cfilter]').forEach(b => b.classList.toggle('active', b === btn));
        renderCatalogResults(true);
      };
    });

    main.querySelector('#btn-toggle-answers').onclick = () => {
      catalogState.showAnswers = !catalogState.showAnswers;
      catalogState.revealedIds.clear();
      const btn = main.querySelector('#btn-toggle-answers');
      btn.className = `btn ${catalogState.showAnswers ? 'btn-secondary' : 'btn-primary'} btn-sm`;
      btn.innerHTML = catalogState.showAnswers
        ? `${ICONS.eyeOff} Javob va izohlarni yashirish`
        : `${ICONS.eye} Javob va izohlarni ko‘rsatish`;
      renderCatalogResults(false);
    };

    // Event delegation on catalog results for stars & individual card reveal
    const resultsEl = main.querySelector('#catalog-results');
    resultsEl.addEventListener('click', (e) => {
      const starBtn = e.target.closest('[data-cstar]');
      if (starBtn) {
        const id = Number(starBtn.dataset.cstar);
        starBtn.classList.toggle('starred', toggleStar(id));
        const savedPill = main.querySelector('[data-cfilter="saved"]');
        if (savedPill) savedPill.textContent = `Saqlanganlar (${store.starred.length})`;
        return;
      }
      const revBtn = e.target.closest('[data-creveal]');
      if (revBtn) {
        const id = Number(revBtn.dataset.creveal);
        catalogState.revealedIds.add(id);
        const card = revBtn.closest('.catalog-card');
        const q = Q_BY_ID.get(id);
        if (card && q) {
          card.outerHTML = buildCatalogCardHtml(q);
        }
      }
    });

    renderCatalogResults(true);
  }

  /* ==========================================================================
     VIEW 6: MISTAKES (Xatolarim bo‘limi)
     ========================================================================== */
  function prepareMistakesQuestion(forceReshuffle = true) {
    if (!store.mistakes.length) {
      mistakesState.currentId = null;
      mistakesState.shuffled = null;
      mistakesState.chosenLabel = null;
      return;
    }
    if (mistakesState.index >= store.mistakes.length) mistakesState.index = 0;
    const id = store.mistakes[mistakesState.index];
    if (forceReshuffle || mistakesState.currentId !== id || !mistakesState.shuffled) {
      mistakesState.currentId = id;
      mistakesState.shuffled = shuffleOptions(Q_BY_ID.get(id));
      mistakesState.chosenLabel = null;
    }
  }

  function renderMistakes() {
    const main = document.getElementById('app-main');
    const total = store.mistakes.length;

    if (total === 0) {
      main.innerHTML = `
        <div class="view-enter">
          <div class="empty-state">
            <div class="empty-icon" style="background:var(--emerald-soft);color:var(--emerald)">${ICONS.trophy}</div>
            <h1 class="empty-title">Xatolar ro‘yxati bo‘sh!</h1>
            <p class="empty-desc">
              Ajoyib natija! Istalgan rejimda (O‘rganish, Imtihon, Blits) xato javob berilgan savollar avtomatik shu bo‘limga tushadi.
            </p>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
              <button class="btn btn-primary" id="m-go-study">O‘rganishga o‘tish</button>
              <button class="btn btn-secondary" id="m-go-exam">Imtihon topshirish</button>
            </div>
          </div>
        </div>
      `;
      main.querySelector('#m-go-study').onclick = () => navigate('study');
      main.querySelector('#m-go-exam').onclick = () => navigate('exam');
      return;
    }

    prepareMistakesQuestion(false);
    const q = Q_BY_ID.get(mistakesState.currentId);
    const answered = mistakesState.chosenLabel !== null;
    const isRight = answered && mistakesState.chosenLabel === mistakesState.shuffled.correctLabel;
    const isStarred = store.starred.includes(q.id);

    main.innerHTML = `
      <div class="view-enter">
        <div class="page-header">
          <div>
            <h1 class="page-title">Xatolarim (${total})</h1>
            <p class="page-subtitle">Qayta to‘g‘ri yechgan savollaringizni ro‘yxatdan chiqarib yuboring</p>
          </div>
          <div class="seg-tabs">
            <button class="seg-tab ${mistakesState.tab === 'quiz' ? 'active' : ''}" data-mtab="quiz">Qayta yechish</button>
            <button class="seg-tab ${mistakesState.tab === 'list' ? 'active' : ''}" data-mtab="list">Ro‘yxat (${total})</button>
          </div>
        </div>

        ${mistakesState.tab === 'quiz' ? `
          <div class="quiz-container">
            <div class="progress-wrap">
              <div class="progress-meta">
                <span>Xato savol <strong>${mistakesState.index + 1}</strong> / ${total}</span>
                <span>ID #${q.id}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${Math.round(((mistakesState.index + 1) / total) * 100)}%"></div>
              </div>
            </div>

            <article class="question-card ${mistakesState.animDir === 'prev' ? 'slide-prev' : (mistakesState.animDir === 'next' ? 'slide-next' : '')}">
              <div class="q-card-head">
                <div class="q-badges">
                  <span class="q-num-badge">#${q.id}</span>
                  <span class="q-sec-badge">${SECTIONS[q.s].label}</span>
                  ${q.c ? `<span class="q-calc-badge">Hisob-kitob</span>` : ''}
                </div>
                <button class="star-btn ${isStarred ? 'starred' : ''}" id="m-star">${ICONS.star}</button>
              </div>

              <h2 class="q-text">${renderInline(q.q)}</h2>

              <div class="options-list" id="m-options">
                ${mistakesState.shuffled.items.map((opt, idx) => {
                  let stateCls = '';
                  let iconHtml = '';
                  if (answered) {
                    if (opt.isCorrect) { stateCls = 'correct'; iconHtml = ICONS.check; }
                    else if (opt.label === mistakesState.chosenLabel) { stateCls = 'wrong'; iconHtml = ICONS.cross; }
                    else stateCls = 'dimmed';
                  }
                  return `
                    <button class="option-btn ${stateCls}" data-mopt="${opt.label}" ${answered ? 'disabled' : ''}>
                      <span class="opt-letter">${opt.label}</span>
                      <span class="opt-text">${renderInline(opt.text)}</span>
                      ${iconHtml || `<span class="opt-kbd">${idx + 1}</span>`}
                    </button>
                  `;
                }).join('')}
              </div>

              ${answered && isRight ? `
                <div class="mastery-bar">
                  <span class="mastery-text">✓ Ajoyib! Bu savolni endi to‘g‘ri yechdingiz.</span>
                  <button class="btn btn-emerald btn-sm" id="btn-remove-mistake">
                    Ro‘yxatdan chiqarish ✓
                  </button>
                </div>
              ` : ''}

              ${answered ? `
                <div class="izoh-box ${isRight ? '' : 'izoh-wrong'}">
                  <div class="izoh-head">
                    <span class="izoh-icon">${ICONS.bulb}</span>
                    <span class="izoh-title">Izoh</span>
                  </div>
                  <div class="izoh-content">${renderExplanation(q.e, mistakesState.shuffled.letterMap)}</div>
                </div>
              ` : ''}

              <div class="quiz-actions">
                <button class="btn btn-secondary" id="m-prev" ${mistakesState.index === 0 ? 'disabled' : ''}>
                  ${ICONS.arrowLeft} Oldingi
                </button>
                <div class="quiz-actions-group">
                  ${answered && !isRight ? `<button class="btn btn-ghost btn-sm" id="m-retry">${ICONS.refresh} Qayta urinish</button>` : ''}
                  <button class="btn btn-primary" id="m-next" ${mistakesState.index >= total - 1 ? 'disabled' : ''}>
                    Keyingi ${ICONS.arrowRight}
                  </button>
                </div>
              </div>
            </article>
          </div>
        ` : `
          <div class="catalog-list">
            ${store.mistakes.map((id, idx) => {
              const item = Q_BY_ID.get(id);
              const st = store.starred.includes(id);
              return `
                <article class="catalog-card">
                  <div class="q-card-head" style="margin-bottom:10px">
                    <div class="q-badges">
                      <span class="q-num-badge">#${item.id}</span>
                      <span class="q-sec-badge">${SECTIONS[item.s].label}</span>
                      ${item.c ? `<span class="q-calc-badge">Hisob-kitob</span>` : ''}
                    </div>
                    <div style="display:flex;gap:8px;align-items:center">
                      <button class="btn btn-primary btn-sm" data-mpractice="${idx}">Yechish</button>
                      <button class="star-btn ${st ? 'starred' : ''}" data-mlstar="${item.id}">${ICONS.star}</button>
                    </div>
                  </div>
                  <div class="cat-q-text" style="margin-bottom:0">${renderInline(item.q)}</div>
                </article>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    mistakesState.animDir = 'none';

    main.querySelectorAll('[data-mtab]').forEach(btn => {
      btn.onclick = () => {
        mistakesState.tab = btn.dataset.mtab;
        renderMistakes();
      };
    });

    if (mistakesState.tab === 'quiz') {
      main.querySelector('#m-star').onclick = (e) => {
        e.currentTarget.classList.toggle('starred', toggleStar(q.id));
      };
      main.querySelectorAll('[data-mopt]').forEach(btn => {
        btn.onclick = () => {
          if (mistakesState.chosenLabel !== null) return;
          mistakesState.chosenLabel = btn.dataset.mopt;
          const ok = mistakesState.chosenLabel === mistakesState.shuffled.correctLabel;
          recordAttempt(q.id, ok);
          if (ok) Confetti.sparkleElement(btn, 18);
          mistakesState.animDir = 'none';
          renderMistakes();
        };
      });
      const rmBtn = main.querySelector('#btn-remove-mistake');
      if (rmBtn) {
        rmBtn.onclick = () => {
          removeMistake(q.id);
          if (store.mistakes.length === 0) {
            Confetti.celebrate();
            showToast('🎉 Barcha xatolar tozalandi!', 'emerald');
          } else {
            showToast('Savol xatolarimdan chiqarildi ✓', 'emerald');
          }
          mistakesState.animDir = 'next';
          prepareMistakesQuestion(true);
          renderMistakes();
        };
      }
      main.querySelector('#m-prev').onclick = () => {
        if (mistakesState.index > 0) {
          mistakesState.index--;
          mistakesState.animDir = 'prev';
          prepareMistakesQuestion(true);
          renderMistakes();
        }
      };
      main.querySelector('#m-next').onclick = () => {
        if (mistakesState.index < store.mistakes.length - 1) {
          mistakesState.index++;
          mistakesState.animDir = 'next';
          prepareMistakesQuestion(true);
          renderMistakes();
        }
      };
      const retryBtn = main.querySelector('#m-retry');
      if (retryBtn) {
        retryBtn.onclick = () => {
          mistakesState.animDir = 'next';
          prepareMistakesQuestion(true);
          renderMistakes();
        };
      }
    } else {
      main.querySelectorAll('[data-mpractice]').forEach(btn => {
        btn.onclick = () => {
          mistakesState.index = Number(btn.dataset.mpractice);
          mistakesState.tab = 'quiz';
          mistakesState.animDir = 'next';
          prepareMistakesQuestion(true);
          renderMistakes();
        };
      });
      main.querySelectorAll('[data-mlstar]').forEach(btn => {
        btn.onclick = () => btn.classList.toggle('starred', toggleStar(Number(btn.dataset.mlstar)));
      });
    }
  }

  /* ==========================================================================
     VIEW 7: SAVED / BOOKMARKS (Yulduzcha / Saqlanganlar)
     ========================================================================== */
  function prepareSavedQuestion(forceReshuffle = true) {
    if (!store.starred.length) {
      savedState.currentId = null;
      savedState.shuffled = null;
      savedState.chosenLabel = null;
      return;
    }
    if (savedState.index >= store.starred.length) savedState.index = 0;
    const id = store.starred[savedState.index];
    if (forceReshuffle || savedState.currentId !== id || !savedState.shuffled) {
      savedState.currentId = id;
      savedState.shuffled = shuffleOptions(Q_BY_ID.get(id));
      savedState.chosenLabel = null;
    }
  }

  function renderSaved() {
    const main = document.getElementById('app-main');
    const total = store.starred.length;

    if (total === 0) {
      main.innerHTML = `
        <div class="view-enter">
          <div class="empty-state">
            <div class="empty-icon" style="background:var(--amber-soft);color:var(--amber)">${ICONS.star}</div>
            <h1 class="empty-title">Saqlangan savollar yo‘q</h1>
            <p class="empty-desc">
              Qiyin yoki muhim savollarni istalgan bo‘limda yulduzcha tugmasini bosib saqlab qo‘ying — keyin shu yerda qayta yechishingiz mumkin.
            </p>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
              <button class="btn btn-primary" id="s-go-study">O‘rganishga o‘tish</button>
              <button class="btn btn-secondary" id="s-go-cat">Katalogni ochish</button>
            </div>
          </div>
        </div>
      `;
      main.querySelector('#s-go-study').onclick = () => navigate('study');
      main.querySelector('#s-go-cat').onclick = () => navigate('catalog');
      return;
    }

    prepareSavedQuestion(false);
    const q = Q_BY_ID.get(savedState.currentId);
    const answered = savedState.chosenLabel !== null;
    const isRight = answered && savedState.chosenLabel === savedState.shuffled.correctLabel;

    main.innerHTML = `
      <div class="view-enter">
        <div class="page-header">
          <div>
            <h1 class="page-title">Saqlanganlar (${total})</h1>
            <p class="page-subtitle">Yulduzcha bilan belgilangan muhim savollaringiz</p>
          </div>
          <div class="seg-tabs">
            <button class="seg-tab ${savedState.tab === 'quiz' ? 'active' : ''}" data-stab="quiz">Qayta yechish</button>
            <button class="seg-tab ${savedState.tab === 'list' ? 'active' : ''}" data-stab="list">Ro‘yxat (${total})</button>
          </div>
        </div>

        ${savedState.tab === 'quiz' ? `
          <div class="quiz-container">
            <div class="progress-wrap">
              <div class="progress-meta">
                <span>Saqlangan savol <strong>${savedState.index + 1}</strong> / ${total}</span>
                <span>ID #${q.id}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${Math.round(((savedState.index + 1) / total) * 100)}%"></div>
              </div>
            </div>

            <article class="question-card ${savedState.animDir === 'prev' ? 'slide-prev' : (savedState.animDir === 'next' ? 'slide-next' : '')}">
              <div class="q-card-head">
                <div class="q-badges">
                  <span class="q-num-badge">#${q.id}</span>
                  <span class="q-sec-badge">${SECTIONS[q.s].label}</span>
                  ${q.c ? `<span class="q-calc-badge">Hisob-kitob</span>` : ''}
                </div>
                <button class="star-btn starred" id="s-unstar" title="Saqlanganlardan olib tashlash">${ICONS.star}</button>
              </div>

              <h2 class="q-text">${renderInline(q.q)}</h2>

              <div class="options-list" id="s-options">
                ${savedState.shuffled.items.map((opt, idx) => {
                  let stateCls = '';
                  let iconHtml = '';
                  if (answered) {
                    if (opt.isCorrect) { stateCls = 'correct'; iconHtml = ICONS.check; }
                    else if (opt.label === savedState.chosenLabel) { stateCls = 'wrong'; iconHtml = ICONS.cross; }
                    else stateCls = 'dimmed';
                  }
                  return `
                    <button class="option-btn ${stateCls}" data-sopt="${opt.label}" ${answered ? 'disabled' : ''}>
                      <span class="opt-letter">${opt.label}</span>
                      <span class="opt-text">${renderInline(opt.text)}</span>
                      ${iconHtml || `<span class="opt-kbd">${idx + 1}</span>`}
                    </button>
                  `;
                }).join('')}
              </div>

              ${answered ? `
                <div class="izoh-box ${isRight ? '' : 'izoh-wrong'}">
                  <div class="izoh-head">
                    <span class="izoh-icon">${ICONS.bulb}</span>
                    <span class="izoh-title">Izoh</span>
                  </div>
                  <div class="izoh-content">${renderExplanation(q.e, savedState.shuffled.letterMap)}</div>
                </div>
              ` : ''}

              <div class="quiz-actions">
                <button class="btn btn-secondary" id="s-prev" ${savedState.index === 0 ? 'disabled' : ''}>
                  ${ICONS.arrowLeft} Oldingi
                </button>
                <div class="quiz-actions-group">
                  ${answered ? `<button class="btn btn-ghost btn-sm" id="s-retry">${ICONS.refresh} Qayta</button>` : ''}
                  <button class="btn btn-primary" id="s-next" ${savedState.index >= total - 1 ? 'disabled' : ''}>
                    Keyingi ${ICONS.arrowRight}
                  </button>
                </div>
              </div>
            </article>
          </div>
        ` : `
          <div style="margin-bottom:14px;display:flex;justify-content:flex-end">
            <button class="btn btn-secondary btn-sm" id="s-toggle-ans">
              ${savedState.showListAnswers ? `${ICONS.eyeOff} Javob va izohlarni yashirish` : `${ICONS.eye} Javob va izohlarni ko‘rsatish`}
            </button>
          </div>
          <div class="catalog-list">
            ${store.starred.map((id, idx) => {
              const item = Q_BY_ID.get(id);
              return `
                <article class="catalog-card">
                  <div class="q-card-head" style="margin-bottom:10px">
                    <div class="q-badges">
                      <span class="q-num-badge">#${item.id}</span>
                      <span class="q-sec-badge">${SECTIONS[item.s].label}</span>
                      ${item.c ? `<span class="q-calc-badge">Hisob-kitob</span>` : ''}
                    </div>
                    <div style="display:flex;gap:8px;align-items:center">
                      <button class="btn btn-primary btn-sm" data-spractice="${idx}">Yechish</button>
                      <button class="star-btn starred" data-slstar="${item.id}" aria-label="Olib tashlash">${ICONS.star}</button>
                    </div>
                  </div>
                  <h3 class="cat-q-text">${renderInline(item.q)}</h3>
                  <div class="cat-opts">
                    ${LABELS.map(l => `
                      <div class="cat-opt ${savedState.showListAnswers && l === item.a ? 'is-ans' : ''}">
                        <span class="cat-opt-l">${l})</span>
                        <span>${renderInline(item.o[l])}</span>
                      </div>
                    `).join('')}
                  </div>
                  ${savedState.showListAnswers ? `
                    <div class="izoh-box izoh-neutral" style="margin-top:10px;padding:14px 16px">
                      <div class="izoh-head" style="margin-bottom:7px">
                        <span class="izoh-icon">${ICONS.bulb}</span>
                        <span class="izoh-title">Izoh</span>
                      </div>
                      <div class="izoh-content">${renderExplanation(item.e, null)}</div>
                    </div>
                  ` : ''}
                </article>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    savedState.animDir = 'none';

    main.querySelectorAll('[data-stab]').forEach(btn => {
      btn.onclick = () => {
        savedState.tab = btn.dataset.stab;
        renderSaved();
      };
    });

    if (savedState.tab === 'quiz') {
      main.querySelector('#s-unstar').onclick = () => {
        toggleStar(q.id);
        prepareSavedQuestion(true);
        renderSaved();
      };
      main.querySelectorAll('[data-sopt]').forEach(btn => {
        btn.onclick = () => {
          if (savedState.chosenLabel !== null) return;
          savedState.chosenLabel = btn.dataset.sopt;
          const ok = savedState.chosenLabel === savedState.shuffled.correctLabel;
          recordAttempt(q.id, ok);
          if (ok) Confetti.sparkleElement(btn, 16);
          savedState.animDir = 'none';
          renderSaved();
        };
      });
      main.querySelector('#s-prev').onclick = () => {
        if (savedState.index > 0) {
          savedState.index--;
          savedState.animDir = 'prev';
          prepareSavedQuestion(true);
          renderSaved();
        }
      };
      main.querySelector('#s-next').onclick = () => {
        if (savedState.index < store.starred.length - 1) {
          savedState.index++;
          savedState.animDir = 'next';
          prepareSavedQuestion(true);
          renderSaved();
        }
      };
      const retryBtn = main.querySelector('#s-retry');
      if (retryBtn) {
        retryBtn.onclick = () => {
          savedState.animDir = 'next';
          prepareSavedQuestion(true);
          renderSaved();
        };
      }
    } else {
      main.querySelector('#s-toggle-ans').onclick = () => {
        savedState.showListAnswers = !savedState.showListAnswers;
        renderSaved();
      };
      main.querySelectorAll('[data-spractice]').forEach(btn => {
        btn.onclick = () => {
          savedState.index = Number(btn.dataset.spractice);
          savedState.tab = 'quiz';
          savedState.animDir = 'next';
          prepareSavedQuestion(true);
          renderSaved();
        };
      });
      main.querySelectorAll('[data-slstar]').forEach(btn => {
        btn.onclick = () => {
          toggleStar(Number(btn.dataset.slstar));
          prepareSavedQuestion(true);
          renderSaved();
        };
      });
    }
  }

  /* ==========================================================================
     GLOBAL DESKTOP KEYBOARD SHORTCUTS (1–4, Enter, Arrows, S, /)
     ========================================================================== */
  function handleKeyDown(e) {
    const tag = document.activeElement && document.activeElement.tagName;
    const modalOpen = !document.getElementById('modal-root').hidden;
    if (modalOpen) {
      if (e.key === 'Escape') document.getElementById('modal-cancel').click();
      return;
    }

    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      if (e.key === 'Escape') document.activeElement.blur();
      return;
    }

    if (e.key === '/' && currentView === 'catalog') {
      e.preventDefault();
      const inp = document.getElementById('catalog-search');
      if (inp) inp.focus();
      return;
    }

    const numKey = ['1', '2', '3', '4'].indexOf(e.key);
    const letterKey = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
    const optIdx = numKey !== -1 ? numKey : letterKey;

    if (currentView === 'study') {
      if (optIdx !== -1 && studyState.selectedLabel === null) {
        e.preventDefault();
        const label = LABELS[optIdx];
        const btn = document.querySelector(`#study-options [data-opt="${label}"]`);
        handleStudyAnswer(label, btn);
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        if (studyState.index < studyState.list.length - 1) {
          e.preventDefault();
          moveStudy(studyState.index + 1, 'next');
        }
      } else if (e.key === 'ArrowLeft') {
        if (studyState.index > 0) {
          e.preventDefault();
          moveStudy(studyState.index - 1, 'prev');
        }
      } else if (e.key.toLowerCase() === 's') {
        const starBtn = document.getElementById('study-star');
        if (starBtn) starBtn.click();
      }
    } else if (currentView === 'exam' && examState.phase === 'active') {
      if (optIdx !== -1) {
        e.preventDefault();
        examState.items[examState.index].chosenLabel = LABELS[optIdx];
        examState.animDir = 'none';
        renderExam();
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (examState.index < examState.items.length - 1) {
          examState.index++;
          examState.animDir = 'next';
          renderExam();
        }
      } else if (e.key === 'ArrowLeft') {
        if (examState.index > 0) {
          e.preventDefault();
          examState.index--;
          examState.animDir = 'prev';
          renderExam();
        }
      }
    } else if (currentView === 'blitz' && blitzState.phase === 'playing') {
      const answered = blitzState.chosenLabel !== null || blitzState.timedOut;
      if (optIdx !== -1 && !answered) {
        e.preventDefault();
        const label = LABELS[optIdx];
        const btn = document.querySelector(`#blitz-options [data-bopt="${label}"]`);
        handleBlitzAnswer(label, btn, false);
      } else if (e.key === 'Enter' && answered) {
        e.preventDefault();
        if (blitzState.lives > 0) loadNextBlitzQuestion();
        else endBlitz();
      }
    } else if (currentView === 'mistakes' && mistakesState.tab === 'quiz' && store.mistakes.length > 0) {
      if (optIdx !== -1 && mistakesState.chosenLabel === null) {
        e.preventDefault();
        const btn = document.querySelector(`#m-options [data-mopt="${LABELS[optIdx]}"]`);
        if (btn) btn.click();
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        const nextBtn = document.getElementById('m-next');
        if (nextBtn && !nextBtn.disabled) nextBtn.click();
      } else if (e.key === 'ArrowLeft') {
        const prevBtn = document.getElementById('m-prev');
        if (prevBtn && !prevBtn.disabled) prevBtn.click();
      }
    } else if (currentView === 'saved' && savedState.tab === 'quiz' && store.starred.length > 0) {
      if (optIdx !== -1 && savedState.chosenLabel === null) {
        e.preventDefault();
        const btn = document.querySelector(`#s-options [data-sopt="${LABELS[optIdx]}"]`);
        if (btn) btn.click();
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        const nextBtn = document.getElementById('s-next');
        if (nextBtn && !nextBtn.disabled) nextBtn.click();
      } else if (e.key === 'ArrowLeft') {
        const prevBtn = document.getElementById('s-prev');
        if (prevBtn && !prevBtn.disabled) prevBtn.click();
      }
    }
  }

  /* ---- Bootstrap ---- */
  function init() {
    applyTheme(store.theme);
    updateGlobalBadges();

    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
    });

    document.getElementById('theme-toggle').addEventListener('click', () => {
      applyTheme(store.theme === 'dark' ? 'light' : 'dark');
    });

    document.addEventListener('keydown', handleKeyDown);

    navigate('dashboard');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
