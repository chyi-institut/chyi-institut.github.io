/* ЧОББИ · 4-аялдамалуу жандуу сабак (Бай редакциялык дизайн) */
(function () {
  'use strict';

  const COURSE = window.CHYI_PILOT_COURSE;
  if (!COURSE || !Array.isArray(COURSE.modules)) return;

  const STORAGE_KEY = 'chyi_pilot_inclusion_v1';
  const STOPS = ['core', 'slides', 'case', 'check'];

  // Distinct jewel-tone palette & crisp inline SVG icon per module
  const MODULE_THEMES = [
    {
      accent: '#147A5E',
      soft: '#E6F5F0',
      grad: 'linear-gradient(90deg, #0F6B52, #28A682)',
      icon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>'
    },
    {
      accent: '#0E7490',
      soft: '#E6F5F9',
      grad: 'linear-gradient(90deg, #0E7490, #22B8CF)',
      icon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>'
    },
    {
      accent: '#2B548A',
      soft: '#EAF1FA',
      grad: 'linear-gradient(90deg, #2B548A, #4B83C3)',
      icon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg>'
    },
    {
      accent: '#B97816',
      soft: '#FBF3E1',
      grad: 'linear-gradient(90deg, #B97816, #E5A93B)',
      icon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>'
    },
    {
      accent: '#C44D29',
      soft: '#FCEEE9',
      grad: 'linear-gradient(90deg, #C44D29, #E57A54)',
      icon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
    },
    {
      accent: '#6B3FA0',
      soft: '#F2ECFA',
      grad: 'linear-gradient(90deg, #6B3FA0, #9B6BD1)',
      icon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>'
    }
  ];

  function defaultState() {
    return {
      activeModule: 0,
      activeStop: 'core',
      slideIdx: {},
      caseChoice: {},
      quizAnswers: {},
      notes: {},
      visitedStops: {},
      externalDecks: {},
      certProfile: { name: '', school: '' }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return Object.assign(defaultState(), JSON.parse(raw));
    } catch (e) {
      return defaultState();
    }
  }

  let state = loadState();
  let isDeckFullscreen = false;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  function markStopVisited(modId, stop) {
    if (!state.visitedStops[modId]) state.visitedStops[modId] = {};
    state.visitedStops[modId][stop] = true;
    saveState();
  }

  function isStopDone(mod, stop) {
    const id = mod.id;
    if (stop === 'core') return !!(state.visitedStops[id] && state.visitedStops[id].core);
    if (stop === 'slides') {
      const idx = state.slideIdx[id] || 0;
      return !!(state.visitedStops[id] && state.visitedStops[id].slides && idx >= Math.min(1, mod.slides.length - 1));
    }
    if (stop === 'case') return Boolean(state.caseChoice[id]);
    if (stop === 'check') {
      const ans = state.quizAnswers[id] || {};
      return Object.keys(ans).length >= mod.miniQuiz.length;
    }
    return false;
  }

  function moduleDoneStops(mod) {
    return STOPS.filter(s => isStopDone(mod, s)).length;
  }

  function isModuleComplete(mod) {
    return moduleDoneStops(mod) >= 3 && isStopDone(mod, 'check');
  }

  function updateProgressUI() {
    let completedModules = 0;
    let totalStopsDone = 0;
    let anySlidesDone = false;
    let anyCaseDone = false;
    const totalStops = COURSE.modules.length * STOPS.length;

    COURSE.modules.forEach(m => {
      totalStopsDone += moduleDoneStops(m);
      if (isModuleComplete(m)) completedModules++;
      if (isStopDone(m, 'slides')) anySlidesDone = true;
      if (isStopDone(m, 'case')) anyCaseDone = true;
    });

    const pct = Math.round((totalStopsDone / totalStops) * 100);
    const bar = document.getElementById('journey-bar-fill');
    const pctEl = document.getElementById('journey-pct');
    const overallText = document.getElementById('overall-progress-text');
    const ringFill = document.getElementById('hero-ring-fill');
    const ringPct = document.getElementById('hero-ring-pct');

    if (bar) bar.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct + '%';
    if (overallText) overallText.textContent = completedModules + ' / ' + COURSE.modules.length + ' сабак бүттү';
    if (ringPct) ringPct.textContent = pct + '%';
    if (ringFill) {
      const circ = 182.2;
      ringFill.style.strokeDashoffset = String(circ - (circ * pct) / 100);
    }

    const startBtn = document.getElementById('btn-start-now');
    if (startBtn) {
      startBtn.textContent = totalStopsDone > 1 ? 'Окууну улантуу →' : '1-сабактан баштоо →';
    }

    renderBadges(totalStopsDone >= 1, anySlidesDone, anyCaseDone, completedModules === COURSE.modules.length);
  }

  function renderBadges(step1, slidesOk, caseOk, allDone) {
    const strip = document.getElementById('badges-strip');
    if (!strip) return;
    const badges = [
      { earned: step1, ico: '✦', title: 'Алгачкы кадам', sub: 'Окууну баштадыңыз' },
      { earned: slidesOk, ico: '❖', title: 'Слайд устаты', sub: 'Презентацияны барактадыңыз' },
      { earned: caseOk, ico: '★', title: 'Кейс чебери', sub: 'Мектеп окуясын талдадыңыз' },
      { earned: allDone, ico: '♛', title: 'Курс бүтүрүүчүсү', sub: 'Бардык 6 сабак аяктады' }
    ];
    strip.innerHTML = badges.map(b =>
      '<div class="badge-tile' + (b.earned ? ' is-earned' : '') + '">' +
        '<span class="badge-ico" aria-hidden="true">' + b.ico + '</span>' +
        '<div><strong>' + esc(b.title) + '</strong><span>' + esc(b.sub) + '</span></div>' +
      '</div>'
    ).join('');
  }

  function renderHeroAndFooter() {
    const titleEl = document.getElementById('hero-title');
    const leadEl = document.getElementById('hero-lead');
    const legalEl = document.getElementById('footer-legal');
    if (titleEl) titleEl.textContent = COURSE.subjectTitle;
    if (leadEl) leadEl.textContent = COURSE.subjectLead;
    if (legalEl) legalEl.textContent = COURSE.legalBasis;
  }

  function renderJourneyRail() {
    const rail = document.getElementById('journey-rail');
    if (!rail) return;

    rail.innerHTML = COURSE.modules.map((m, idx) => {
      const t = MODULE_THEMES[idx % MODULE_THEMES.length];
      const active = idx === state.activeModule;
      const doneCount = moduleDoneStops(m);
      const complete = isModuleComplete(m);
      const miniPct = Math.round((doneCount / STOPS.length) * 100);
      const statusLabel = complete ? '✓ Бүттү' : (doneCount > 0 ? doneCount + '/4' : 'Ачык');
      return '<button type="button" role="tab" aria-selected="' + active + '" class="journey-chip' + (active ? ' is-active' : '') + '" data-mod-idx="' + idx + '" style="--m-accent:' + t.accent + ';--m-soft:' + t.soft + ';--m-grad:' + t.grad + '">' +
        '<div class="jc-top">' +
          '<span class="jc-icon-badge" aria-hidden="true">' + t.icon + '</span>' +
          '<span class="jc-roman">' + esc(m.roman) + '</span>' +
        '</div>' +
        '<div class="jc-title">' + esc(m.shortTitle) + '</div>' +
        '<div class="jc-bottom">' +
          '<div class="jc-meta-row"><span>' + esc(m.minutes) + ' мүн</span><span class="jc-status">' + esc(statusLabel) + '</span></div>' +
          '<div class="jc-mini-track"><div class="jc-mini-fill" style="width:' + miniPct + '%"></div></div>' +
        '</div>' +
      '</button>';
    }).join('');

    rail.querySelectorAll('.journey-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        selectModule(Number(btn.getAttribute('data-mod-idx')), 'core', true);
      });
    });
  }

  function applyActiveModuleTheme(idx) {
    const t = MODULE_THEMES[idx % MODULE_THEMES.length];
    const ws = document.getElementById('lesson-workspace');
    if (ws) {
      ws.style.setProperty('--active-mod-accent', t.accent);
      ws.style.setProperty('--active-mod-soft', t.soft);
      ws.style.setProperty('--active-mod-grad', t.grad);
    }
  }

  function renderLessonBanner(mod) {
    const banner = document.getElementById('lesson-banner');
    if (!banner) return;
    const t = MODULE_THEMES[mod.index % MODULE_THEMES.length];
    banner.innerHTML =
      '<div class="lb-icon-box" aria-hidden="true">' + t.icon + '</div>' +
      '<div>' +
        '<div class="lb-meta">' +
          '<span class="lb-tag">' + esc(mod.roman) + ' модуль · 6дан ' + (mod.index + 1) + '-сабак</span>' +
          '<span class="lb-time">~' + esc(mod.minutes) + ' мүнөт · ' + mod.slides.length + ' слайд · 1 кейс · ' + mod.miniQuiz.length + ' суроо</span>' +
        '</div>' +
        '<h2 class="lb-title">' + esc(mod.title) + '</h2>' +
        '<p class="lb-summary">' + esc(mod.summary) + '</p>' +
      '</div>';
  }

  function renderStopNav(mod) {
    const nav = document.getElementById('stop-nav');
    if (!nav) return;
    nav.querySelectorAll('.stop-pill').forEach(pill => {
      const stop = pill.getAttribute('data-stop');
      pill.classList.toggle('is-active', stop === state.activeStop);
      pill.classList.toggle('is-done', isStopDone(mod, stop));
    });
    document.querySelectorAll('.stop-panel').forEach(panel => {
      panel.classList.toggle('is-visible', panel.getAttribute('data-panel') === state.activeStop);
    });
  }

  // STOP 1: ӨЗӨГҮ (Bento Grid)
  function renderCoreStop(mod) {
    const el = document.getElementById('panel-core');
    if (!el) return;

    const objectivesHtml = mod.objectives.map(o =>
      '<li><span class="obj-check">✓</span><span>' + esc(o) + '</span></li>'
    ).join('');

    const ideasHtml = mod.coreIdeas.map((idea, i) =>
      '<article class="idea-card">' +
        '<div class="idea-head">' +
          '<span class="idea-num">0' + (i + 1) + '</span>' +
          '<h4>' + esc(idea.heading) + '</h4>' +
        '</div>' +
        '<ul class="idea-points">' +
          idea.points.map(p => '<li>' + esc(p) + '</li>').join('') +
        '</ul>' +
      '</article>'
    ).join('');

    el.innerHTML =
      '<div class="editorial-card">' +
        '<div class="card-kicker">1-аялдама · 3 мүнөттө маңызы</div>' +
        '<h3>Сабактын өзөгү</h3>' +
        '<div class="bento-objectives">' +
          '<h4>Бул сабактан эмнени үйрөнөсүз?</h4>' +
          '<ul class="obj-list">' + objectivesHtml + '</ul>' +
        '</div>' +
        '<div class="idea-bento-grid">' + ideasHtml + '</div>' +
        '<div class="two-col-notes">' +
          '<div class="note-box is-tips">' +
            '<h4>✦ Алтын кеңештер</h4>' +
            '<ul>' + mod.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
          '</div>' +
          '<div class="note-box is-mistakes">' +
            '<h4>⚠ Эмнеден сак болуу керек?</h4>' +
            '<ul>' + mod.mistakes.map(ms => '<li>' + esc(ms) + '</li>').join('') + '</ul>' +
          '</div>' +
        '</div>' +
        '<div class="stop-footer-row">' +
          '<span class="lb-time">Өзөгүн окуп бүттүңүзбү? Эми көрсөтмө слайддарды барактаңыз.</span>' +
          '<button type="button" class="btn-primary" data-go-stop="slides">2-аялдама: Слайд-конспект →</button>' +
        '</div>' +
      '</div>';

    bindGoStopButtons(el);
  }

  // STOP 2: СЛАЙД-КОНСПЕКТ (Cinema-Grade Multi-Theme Stage)
  function getSlideTheme(kind) {
    if (kind === 'cover') return 'theme-cover';
    if (kind === 'points') return 'theme-points';
    if (kind === 'example') return 'theme-example';
    return 'theme-visual';
  }

  function renderSlideContent(slide) {
    let body = '';
    if (slide.kind === 'cover') {
      body =
        '<p class="slide-lead">' + esc(slide.lead) + '</p>' +
        '<ul class="slide-bullets">' + (slide.bullets || []).map(b => '<li>' + esc(b) + '</li>').join('') + '</ul>';
    } else if (slide.kind === 'points') {
      body =
        '<ul class="slide-bullets">' + (slide.bullets || []).map(b => '<li>' + esc(b) + '</li>').join('') + '</ul>';
    } else if (slide.kind === 'table' && slide.headers && slide.rows) {
      body =
        '<div class="slide-table-wrap"><table class="slide-table">' +
          '<thead><tr>' + slide.headers.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead>' +
          '<tbody>' + slide.rows.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody>' +
        '</table></div>' +
        (slide.note ? '<p class="slide-note">' + esc(slide.note) + '</p>' : '');
    } else if (slide.kind === 'steps' && slide.steps) {
      body =
        '<div class="slide-steps">' +
          slide.steps.map(st => {
            const tag = Array.isArray(st) ? st[0] : (st.title || '');
            const desc = Array.isArray(st) ? st[1] : (st.desc || st);
            return '<div class="slide-step-row"><span class="slide-step-tag">' + esc(tag) + '</span><span>' + esc(desc) + '</span></div>';
          }).join('') +
        '</div>' +
        (slide.note ? '<p class="slide-note">' + esc(slide.note) + '</p>' : '');
    } else if (slide.kind === 'example') {
      body =
        (slide.meta ? '<p class="slide-lead">' + esc(slide.meta) + '</p>' : '') +
        '<div class="slide-steps">' +
          (slide.steps || []).map(st =>
            '<div class="slide-step-row"><span class="slide-step-tag">' + esc(st[0]) + '</span><span>' + esc(st[1]) + '</span></div>'
          ).join('') +
        '</div>';
    }
    return '<div class="slide-kicker">' + esc(slide.kicker) + '</div>' +
      '<h3 class="slide-title">' + esc(slide.title) + '</h3>' + body;
  }

  function renderSlidesStop(mod) {
    const el = document.getElementById('panel-slides');
    if (!el) return;

    const currentIdx = Math.max(0, Math.min(state.slideIdx[mod.id] || 0, mod.slides.length - 1));
    const slide = mod.slides[currentIdx];
    const savedExtUrl = state.externalDecks[mod.id] || '';
    const dotsHtml = mod.slides.map((_, i) =>
      '<button type="button" class="deck-dot' + (i === currentIdx ? ' is-active' : '') + '" data-slide-dot="' + i + '" aria-label="Слайд ' + (i + 1) + '"></button>'
    ).join('');

    el.innerHTML =
      '<div class="deck-shell' + (isDeckFullscreen ? ' is-fullscreen' : '') + '" id="deck-shell">' +
        '<div class="deck-topbar">' +
          '<span class="deck-badge">Слайд-конспект · ' + esc(mod.roman) + ' модуль</span>' +
          '<div class="deck-top-right">' +
            '<span class="deck-counter" id="deck-counter">Слайд ' + (currentIdx + 1) + ' / ' + mod.slides.length + '</span>' +
            '<button type="button" class="deck-fs-btn" id="btn-deck-fs">' + (isDeckFullscreen ? '✕ Кичирейтүү' : '⛶ Толук экран') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="slide-stage ' + getSlideTheme(slide.kind) + '" id="slide-stage">' +
          renderSlideContent(slide) +
        '</div>' +
        '<div class="deck-controls">' +
          '<button type="button" class="deck-btn" id="btn-slide-prev"' + (currentIdx === 0 ? ' disabled' : '') + '>← Мурунку</button>' +
          '<div class="deck-dots">' + dotsHtml + '</div>' +
          '<button type="button" class="deck-btn" id="btn-slide-next"' + (currentIdx === mod.slides.length - 1 ? ' disabled' : '') + '>Кийинки →</button>' +
        '</div>' +
      '</div>' +

      '<div class="external-deck-slot">' +
        '<div class="ext-deck-info">' +
          '<strong>Тышкы презентация уячасы (PDF / Google Slides / Canva)</strong>' +
          '<p>' + esc(mod.externalDeck.note) + '</p>' +
        '</div>' +
        '<button type="button" class="btn-outline btn-sm" id="btn-toggle-ext">' + (savedExtUrl ? 'Туташтырылган шилтеме' : 'Презентация кошуу') + '</button>' +
        '<div class="ext-deck-drawer" id="ext-deck-drawer"' + (savedExtUrl ? '' : ' hidden') + '>' +
          '<div class="ext-input-row">' +
            '<input type="url" id="ext-deck-url" placeholder="Google Slides, Canva же PDF шилтемесин чаптаңыз..." value="' + esc(savedExtUrl) + '" />' +
            '<button type="button" class="btn-secondary btn-sm" id="btn-save-ext">Сактоо</button>' +
          '</div>' +
          (savedExtUrl ? '<p class="lb-time">Сакталган шилтеме: <a href="' + esc(savedExtUrl) + '" target="_blank" rel="noopener">' + esc(savedExtUrl) + '</a></p>' : '') +
        '</div>' +
      '</div>' +

      '<div class="stop-footer-row">' +
        '<button type="button" class="btn-ghost" data-go-stop="core">← 1-аялдамага кайтуу</button>' +
        '<button type="button" class="btn-primary" data-go-stop="case">3-аялдама: Мектептеги окуя →</button>' +
      '</div>';

    const prevBtn = el.querySelector('#btn-slide-prev');
    const nextBtn = el.querySelector('#btn-slide-next');
    if (prevBtn) prevBtn.addEventListener('click', () => changeSlide(mod, currentIdx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => changeSlide(mod, currentIdx + 1));

    const fsBtn = el.querySelector('#btn-deck-fs');
    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        isDeckFullscreen = !isDeckFullscreen;
        renderSlidesStop(mod);
      });
    }

    el.querySelectorAll('[data-slide-dot]').forEach(dot => {
      dot.addEventListener('click', () => changeSlide(mod, Number(dot.getAttribute('data-slide-dot'))));
    });

    const toggleExt = el.querySelector('#btn-toggle-ext');
    const drawer = el.querySelector('#ext-deck-drawer');
    if (toggleExt && drawer) toggleExt.addEventListener('click', () => { drawer.hidden = !drawer.hidden; });

    const saveExt = el.querySelector('#btn-save-ext');
    if (saveExt) {
      saveExt.addEventListener('click', () => {
        const val = (el.querySelector('#ext-deck-url').value || '').trim();
        state.externalDecks[mod.id] = val;
        saveState();
        renderSlidesStop(mod);
        showToast(val ? 'Презентация шилтемеси сакталды' : 'Шилтеме тазаланды');
      });
    }

    bindGoStopButtons(el);
  }

  function changeSlide(mod, nextIdx) {
    if (nextIdx < 0 || nextIdx >= mod.slides.length) return;
    state.slideIdx[mod.id] = nextIdx;
    markStopVisited(mod.id, 'slides');
    saveState();
    renderSlidesStop(mod);
    renderStopNav(mod);
    renderJourneyRail();
    updateProgressUI();
  }

  // STOP 3: МЕКТЕПТЕГИ ОКУЯ
  function renderCaseStop(mod) {
    const el = document.getElementById('panel-case');
    if (!el) return;

    const c = mod.interactiveCase;
    const chosenId = state.caseChoice[mod.id] || null;
    const chosenObj = c.choices.find(ch => ch.id === chosenId) || null;
    const letters = ['А', 'Б', 'В'];

    const choicesHtml = c.choices.map((ch, i) => {
      let cls = 'case-choice-btn';
      if (chosenId === ch.id) cls += ch.isBest ? ' is-selected-best' : ' is-selected-warn';
      return '<button type="button" class="' + cls + '" data-case-choice="' + esc(ch.id) + '">' +
        '<span class="case-letter">' + letters[i] + '</span>' +
        '<span>' + esc(ch.label) + '</span>' +
      '</button>';
    }).join('');

    const feedbackHtml = chosenObj
      ? '<div class="case-feedback ' + (chosenObj.isBest ? 'is-best' : 'is-warn') + '">' +
          '<h4>' + (chosenObj.isBest ? '✓ Мыкты педагогикалык чечим (' + esc(chosenObj.tag) + ')' : 'Ойлонуп көрөлү (' + esc(chosenObj.tag) + ')') + '</h4>' +
          '<p>' + esc(chosenObj.feedback) + '</p>' +
          '<div class="case-golden">✦ Алтын эреже: ' + esc(c.goldenRule) + '</div>' +
        '</div>'
      : '';

    el.innerHTML =
      '<div class="editorial-card">' +
        '<div class="card-kicker">3-аялдама · Жандуу кейс</div>' +
        '<h3>' + esc(c.title) + '</h3>' +
        '<div class="case-banner">' +
          '<span class="case-pill">Реалдуу кырдаал</span>' +
          '<div class="case-context">' + esc(c.context) + '</div>' +
          '<p class="case-scenario-text">' + esc(c.scenario) + '</p>' +
        '</div>' +
        '<p class="lb-time" style="margin-bottom:12px;">Мугалим катары кайсы кадамды тандайсыз? Бир жоопту басып, талдоосун көрүңүз:</p>' +
        '<div class="case-choices">' + choicesHtml + '</div>' +
        feedbackHtml +
        '<div class="stop-footer-row">' +
          '<button type="button" class="btn-ghost" data-go-stop="slides">← Слайддарга кайтуу</button>' +
          '<button type="button" class="btn-primary" data-go-stop="check">4-аялдама: Өзүн-өзү текшерүү →</button>' +
        '</div>' +
      '</div>';

    el.querySelectorAll('[data-case-choice]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.caseChoice[mod.id] = btn.getAttribute('data-case-choice');
        markStopVisited(mod.id, 'case');
        saveState();
        renderCaseStop(mod);
        renderStopNav(mod);
        renderJourneyRail();
        updateProgressUI();
      });
    });

    bindGoStopButtons(el);
  }

  // STOP 4: ӨЗҮН-ӨЗҮ ТЕКШЕРҮҮ + ЧӨНТӨК КОНСПЕКТ + ЭСКЕРМЕ
  function renderCheckStop(mod) {
    const el = document.getElementById('panel-check');
    if (!el) return;

    const ansMap = state.quizAnswers[mod.id] || {};
    let answeredCount = 0;
    let correctCount = 0;

    const quizHtml = mod.miniQuiz.map((q, qIdx) => {
      const picked = ansMap[qIdx];
      const hasPicked = typeof picked === 'number';
      if (hasPicked) {
        answeredCount++;
        if (picked === q.correct) correctCount++;
      }

      const optsHtml = q.choices.map((ch, cIdx) => {
        let cls = 'quiz-opt';
        if (hasPicked) {
          if (cIdx === q.correct) cls += ' is-correct';
          else if (cIdx === picked) cls += ' is-wrong';
        }
        return '<button type="button" class="' + cls + '" data-q="' + qIdx + '" data-c="' + cIdx + '">' + esc(ch) + '</button>';
      }).join('');

      return '<div class="quiz-card">' +
        '<div class="quiz-q">' + (qIdx + 1) + '. ' + esc(q.q) + '</div>' +
        '<div class="quiz-options">' + optsHtml + '</div>' +
        (hasPicked ? '<div class="quiz-exp"><strong>Түшүндүрмө:</strong> ' + esc(q.exp) + '</div>' : '') +
      '</div>';
    }).join('');

    const scoreBanner = answeredCount === mod.miniQuiz.length
      ? '<div class="quiz-score-bar">' +
          '<span><strong>Жыйынтык:</strong> ' + correctCount + ' / ' + mod.miniQuiz.length + ' туура жооп — ' +
            (correctCount >= 3 ? 'эң сонун өздөштүрдүңүз!' : 'дагы бир карап чыксаңыз бекемделет.') +
          '</span>' +
          '<button type="button" class="deck-btn" id="btn-retry-quiz">Кайра текшерүү</button>' +
        '</div>'
      : '';

    const noteVal = state.notes[mod.id] || '';
    const promptText = (mod.reflection && mod.reflection[0]) || 'Бул сабактан өз классыңыз үчүн кайсы 1 ыкманы эртең эле колдоносуз?';
    const takeawayPoints = [mod.interactiveCase.goldenRule, ...mod.tips.slice(0, 3)];

    el.innerHTML =
      '<div class="editorial-card">' +
        '<div class="card-kicker">4-аялдама · Жумшак мини-текшерүү</div>' +
        '<h3>Өзүңүздү текшерип көрүңүз</h3>' +
        '<p class="lb-time" style="margin-bottom:14px;">Бул экзамен эмес — баа коюлбайт, ар бир жооптон кийин дароо түшүндүрмө чыгат.</p>' +
        scoreBanner +
        '<div class="quiz-list">' + quizHtml + '</div>' +
      '</div>' +

      '<div class="takeaway-box" id="takeaway-box">' +
        '<div class="takeaway-head">' +
          '<div>' +
            '<span class="section-eyebrow">Чөнтөк конспект</span>' +
            '<h3>' + esc(mod.roman) + ' модуль: Сабакта керектүү эрежелер</h3>' +
          '</div>' +
          '<div class="takeaway-actions">' +
            '<button type="button" class="btn-outline btn-sm" id="btn-copy-takeaway">Көчүрүү</button>' +
            '<button type="button" class="btn-outline btn-sm" id="btn-print-takeaway">Басып чыгаруу</button>' +
          '</div>' +
        '</div>' +
        '<ul class="idea-points">' + takeawayPoints.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' +
      '</div>' +

      '<div class="notes-box">' +
        '<span class="section-eyebrow">Менин эскермем</span>' +
        '<h3>Жеке байкоо жана план</h3>' +
        '<p class="notes-prompt">Ойлонуу үчүн суроо: <em>' + esc(promptText) + '</em></p>' +
        '<textarea class="notes-textarea" id="mod-notes" placeholder="Өзүңүз үчүн кыска эскертме жазып коюңуз — браузерде автоматтык сакталат...">' + esc(noteVal) + '</textarea>' +
        '<div class="notes-status" id="notes-status">' + (noteVal ? '✓ Эскермеңиз сакталып турат' : '') + '</div>' +
      '</div>';

    el.querySelectorAll('.quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.getAttribute('data-q'));
        const cIdx = Number(btn.getAttribute('data-c'));
        if (!state.quizAnswers[mod.id]) state.quizAnswers[mod.id] = {};
        state.quizAnswers[mod.id][qIdx] = cIdx;
        markStopVisited(mod.id, 'check');
        saveState();
        renderCheckStop(mod);
        renderStopNav(mod);
        renderJourneyRail();
        updateProgressUI();
      });
    });

    const retryBtn = el.querySelector('#btn-retry-quiz');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        state.quizAnswers[mod.id] = {};
        saveState();
        renderCheckStop(mod);
        renderStopNav(mod);
        renderJourneyRail();
        updateProgressUI();
      });
    }

    const copyBtn = el.querySelector('#btn-copy-takeaway');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = mod.roman + ' модуль — ' + mod.title + '\n\n' + takeawayPoints.map(p => '• ' + p).join('\n');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => showToast('Конспект көчүрүлдү!')).catch(() => showToast('Конспект даяр'));
        } else {
          showToast('Конспект көчүрүлдү!');
        }
      });
    }

    const printBtn = el.querySelector('#btn-print-takeaway');
    if (printBtn) printBtn.addEventListener('click', () => window.print());

    const textarea = el.querySelector('#mod-notes');
    const statusEl = el.querySelector('#notes-status');
    if (textarea) {
      textarea.addEventListener('input', () => {
        state.notes[mod.id] = textarea.value;
        saveState();
        if (statusEl) statusEl.textContent = '✓ Сакталды';
      });
    }
  }

  function renderModulePager(mod) {
    const pager = document.getElementById('module-pager');
    if (!pager) return;
    const prevMod = COURSE.modules[mod.index - 1] || null;
    const nextMod = COURSE.modules[mod.index + 1] || null;

    pager.innerHTML =
      (prevMod ? '<button type="button" class="btn-outline" id="btn-prev-mod">← ' + esc(prevMod.roman) + ': ' + esc(prevMod.shortTitle) + '</button>' : '<span></span>') +
      (nextMod
        ? '<button type="button" class="btn-secondary" id="btn-next-mod">Кийинки сабак: ' + esc(nextMod.roman) + ' · ' + esc(nextMod.shortTitle) + ' →</button>'
        : '<button type="button" class="btn-primary" id="btn-finish-cert">Курс бүттү — Сертификатка өтүү ✓</button>');

    const pBtn = pager.querySelector('#btn-prev-mod');
    const nBtn = pager.querySelector('#btn-next-mod');
    const fBtn = pager.querySelector('#btn-finish-cert');
    if (pBtn) pBtn.addEventListener('click', () => selectModule(mod.index - 1, 'core', true));
    if (nBtn) nBtn.addEventListener('click', () => selectModule(mod.index + 1, 'core', true));
    if (fBtn) fBtn.addEventListener('click', openCertModal);
  }

  function bindGoStopButtons(root) {
    root.querySelectorAll('[data-go-stop]').forEach(btn => {
      btn.addEventListener('click', () => selectStop(btn.getAttribute('data-go-stop'), true));
    });
  }

  function selectStop(stop, scrollToWorkspace) {
    if (STOPS.indexOf(stop) === -1) return;
    isDeckFullscreen = false;
    const mod = COURSE.modules[state.activeModule];
    state.activeStop = stop;
    markStopVisited(mod.id, stop);
    saveState();
    renderStopNav(mod);
    renderJourneyRail();
    updateProgressUI();
    if (scrollToWorkspace) {
      const ws = document.getElementById('stop-nav');
      if (ws) ws.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function selectModule(idx, stop, scrollToWorkspace) {
    if (idx < 0 || idx >= COURSE.modules.length) return;
    isDeckFullscreen = false;
    state.activeModule = idx;
    state.activeStop = stop || 'core';
    const mod = COURSE.modules[idx];
    markStopVisited(mod.id, state.activeStop);
    saveState();
    renderAll();
    if (scrollToWorkspace) {
      const ws = document.getElementById('lesson-workspace');
      if (ws) ws.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderAll() {
    const mod = COURSE.modules[state.activeModule] || COURSE.modules[0];
    applyActiveModuleTheme(mod.index);
    renderJourneyRail();
    renderLessonBanner(mod);
    renderStopNav(mod);
    renderCoreStop(mod);
    renderSlidesStop(mod);
    renderCaseStop(mod);
    renderCheckStop(mod);
    renderModulePager(mod);
    updateProgressUI();
  }

  function openGlossaryModal() {
    const modal = document.getElementById('modal-glossary');
    const list = document.getElementById('glossary-list');
    if (!modal || !list) return;
    list.innerHTML = COURSE.glossary.map(g =>
      '<div class="glossary-item"><strong>' + esc(g.term) + '</strong><p>' + esc(g.def) + '</p></div>'
    ).join('');
    modal.hidden = false;
  }

  function openCertModal() {
    const modal = document.getElementById('modal-cert');
    const statusBox = document.getElementById('cert-status-box');
    const nameIn = document.getElementById('cert-name');
    const schoolIn = document.getElementById('cert-school');
    const msg = document.getElementById('cert-saved-msg');
    if (!modal) return;
    const doneMods = COURSE.modules.filter(isModuleComplete).length;
    if (statusBox) {
      statusBox.textContent = 'Учурдагы прогресс: ' + doneMods + ' / ' + COURSE.modules.length + ' сабак аяктады. Катталууну азыр же бардык сабактар бүткөндө толтурсаңыз болот.';
    }
    if (nameIn) nameIn.value = state.certProfile.name || '';
    if (schoolIn) schoolIn.value = state.certProfile.school || '';
    if (msg) msg.hidden = true;
    modal.hidden = false;
  }

  function initEvents() {
    document.querySelectorAll('.stop-pill').forEach(pill => {
      pill.addEventListener('click', () => selectStop(pill.getAttribute('data-stop'), false));
    });

    const gBtn = document.getElementById('btn-glossary');
    if (gBtn) gBtn.addEventListener('click', openGlossaryModal);

    const cBtn = document.getElementById('btn-cert');
    if (cBtn) cBtn.addEventListener('click', openCertModal);

    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = document.getElementById(btn.getAttribute('data-close'));
        if (m) m.hidden = true;
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(bg => {
      bg.addEventListener('click', e => { if (e.target === bg) bg.hidden = true; });
    });

    const certForm = document.getElementById('cert-form');
    if (certForm) {
      certForm.addEventListener('submit', e => {
        e.preventDefault();
        const name = (document.getElementById('cert-name').value || '').trim();
        const school = (document.getElementById('cert-school').value || '').trim();
        state.certProfile = { name, school };
        saveState();
        const msg = document.getElementById('cert-saved-msg');
        if (msg) {
          msg.textContent = name ? '✓ Маалымат сакталды: ' + name : '✓ Өзгөртүү сакталды';
          msg.hidden = false;
        }
        showToast('Каттоо маалыматы сакталды');
      });
    }

    const resetBtn = document.getElementById('btn-reset-progress');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state = defaultState();
        saveState();
        markStopVisited(COURSE.modules[0].id, 'core');
        renderAll();
        showToast('Прогресс баштапкы абалга келтирилди');
      });
    }

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isDeckFullscreen) {
        isDeckFullscreen = false;
        renderSlidesStop(COURSE.modules[state.activeModule]);
        return;
      }
      if (state.activeStop !== 'slides') return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const mod = COURSE.modules[state.activeModule];
      const idx = state.slideIdx[mod.id] || 0;
      if (e.key === 'ArrowRight') changeSlide(mod, idx + 1);
      if (e.key === 'ArrowLeft') changeSlide(mod, idx - 1);
    });
  }

  renderHeroAndFooter();
  markStopVisited(COURSE.modules[state.activeModule].id, state.activeStop);
  initEvents();
  renderAll();
})();
