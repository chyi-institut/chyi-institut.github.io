/* ЧОББИ · Эркин окуу студиясы (Түз, жөнөкөй жана түшүнүктүү агым) */
(function () {
  'use strict';

  const COURSE = window.CHYI_PILOT_COURSE;
  if (!COURSE || !Array.isArray(COURSE.modules)) return;

  const STORAGE_KEY = 'chyi_pilot_inclusion_v1';

  function defaultState() {
    return {
      activeModule: 0,
      slideIdx: {},
      caseChoice: {},
      quizAnswers: {},
      notes: {},
      visitedMods: {},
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
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  function isModuleDone(mod) {
    const ans = state.quizAnswers[mod.id] || {};
    return Object.keys(ans).length >= mod.miniQuiz.length;
  }

  function moduleProgressFraction(mod) {
    let pts = 0;
    if (state.visitedMods[mod.id]) pts += 0.25;
    if ((state.slideIdx[mod.id] || 0) > 0) pts += 0.25;
    if (state.caseChoice[mod.id]) pts += 0.25;
    const ans = state.quizAnswers[mod.id] || {};
    if (Object.keys(ans).length >= mod.miniQuiz.length) pts += 0.25;
    return pts;
  }

  function updateProgressUI() {
    let doneCount = 0;
    let totalFrac = 0;
    COURSE.modules.forEach(m => {
      if (isModuleDone(m)) doneCount++;
      totalFrac += moduleProgressFraction(m);
    });
    const pct = Math.round((totalFrac / COURSE.modules.length) * 100);
    const topTxt = document.getElementById('overall-progress-text');
    const mapPct = document.getElementById('map-pct');
    const mapFill = document.getElementById('map-prog-fill');
    if (topTxt) topTxt.textContent = doneCount + ' / ' + COURSE.modules.length + ' сабак бүттү';
    if (mapPct) mapPct.textContent = pct + '%';
    if (mapFill) mapFill.style.width = pct + '%';
  }

  function renderCourseMap() {
    const list = document.getElementById('map-list');
    if (!list) return;

    list.innerHTML = COURSE.modules.map((m, idx) => {
      const active = idx === state.activeModule;
      const done = isModuleDone(m);
      const badge = done ? '✓' : esc(m.roman);
      const anchors = active
        ? '<div class="map-anchors">' +
            '<a class="map-anchor" href="#sec-core">1. Кыска маңызы</a>' +
            '<a class="map-anchor" href="#sec-slides">2. Слайд-презентация</a>' +
            '<a class="map-anchor" href="#sec-case">3. Мектептеги окуя</a>' +
            '<a class="map-anchor" href="#sec-check">4. Текшерүү + Конспект</a>' +
          '</div>'
        : '';

      return '<div class="map-item-wrap">' +
        '<button type="button" class="map-item' + (active ? ' is-active' : '') + (done ? ' is-done' : '') + '" data-mod-idx="' + idx + '">' +
          '<span class="map-num">' + badge + '</span>' +
          '<span class="map-item-body">' +
            '<span class="map-item-title">' + esc(m.shortTitle) + '</span>' +
            '<span class="map-item-meta">~' + esc(m.minutes) + ' мүн · ' + m.slides.length + ' слайд' + (done ? ' · Бүттү' : '') + '</span>' +
          '</span>' +
        '</button>' +
        anchors +
      '</div>';
    }).join('');

    list.querySelectorAll('.map-item').forEach(btn => {
      btn.addEventListener('click', () => {
        selectModule(Number(btn.getAttribute('data-mod-idx')), true);
        closeMobileMap();
      });
    });

    list.querySelectorAll('.map-anchor').forEach(a => {
      a.addEventListener('click', () => closeMobileMap());
    });
  }

  function renderSlideInner(slide) {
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

  function renderLesson() {
    const paper = document.getElementById('lesson-paper');
    if (!paper) return;
    const mod = COURSE.modules[state.activeModule] || COURSE.modules[0];

    // 1. Header + Objectives
    const headHtml =
      '<div class="lesson-head">' +
        '<div class="lh-top">' +
          '<span class="lh-pill">' + esc(mod.roman) + ' модуль · 6дан ' + (mod.index + 1) + '-сабак</span>' +
          '<span class="lh-meta">~' + esc(mod.minutes) + ' мүнөт · ' + mod.slides.length + ' слайд · 1 кейс · ' + mod.miniQuiz.length + ' суроо</span>' +
        '</div>' +
        '<h1 class="lh-title">' + esc(mod.title) + '</h1>' +
        '<p class="lh-summary">' + esc(mod.summary) + '</p>' +
        '<div class="lh-objectives">' +
          '<div class="lh-obj-label">Бул сабактан эмнени үйрөнөсүз?</div>' +
          '<ul class="lh-obj-list">' +
            mod.objectives.map(o => '<li><span class="lh-obj-check">✓</span><span>' + esc(o) + '</span></li>').join('') +
          '</ul>' +
        '</div>' +
      '</div>';

    // 2. Section 1: Кыска маңызы
    const coreHtml =
      '<section class="lesson-section" id="sec-core">' +
        '<div class="sec-head"><span class="sec-num">1</span><h2 class="sec-title">Кыска маңызы</h2></div>' +
        '<p class="sec-sub">Негизги түшүнүктөр, практикалык кеңештер жана сак болуучу учурлар.</p>' +
        '<div class="concept-grid">' +
          mod.coreIdeas.map(idea =>
            '<div class="concept-card">' +
              '<h4>' + esc(idea.heading) + '</h4>' +
              '<ul class="clean-points">' + idea.points.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' +
            '</div>'
          ).join('') +
        '</div>' +
        '<div class="callouts-row">' +
          '<div class="callout is-tips"><h4>✦ Практикалык кеңештер</h4><ul>' + mod.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div>' +
          '<div class="callout is-warn"><h4>⚠ Эмнеден сак болуу керек?</h4><ul>' + mod.mistakes.map(ms => '<li>' + esc(ms) + '</li>').join('') + '</ul></div>' +
        '</div>' +
      '</section>';

    // 3. Section 2: Слайд-презентация
    const curSlide = Math.max(0, Math.min(state.slideIdx[mod.id] || 0, mod.slides.length - 1));
    const slide = mod.slides[curSlide];
    const isDarkSlide = slide.kind === 'cover';
    const savedExt = state.externalDecks[mod.id] || '';
    const dotsHtml = mod.slides.map((_, i) =>
      '<button type="button" class="deck-dot' + (i === curSlide ? ' is-active' : '') + '" data-slide-dot="' + i + '" aria-label="Слайд ' + (i + 1) + '"></button>'
    ).join('');

    const slidesHtml =
      '<section class="lesson-section" id="sec-slides">' +
        '<div class="sec-head"><span class="sec-num">2</span><h2 class="sec-title">Слайд-презентация</h2></div>' +
        '<p class="sec-sub">Көрсөтмө схемалар жана кыска слайддар. Клавиатура жебелери (← →) менен да барактай аласыз.</p>' +
        '<div class="deck-frame' + (isDeckFullscreen ? ' is-fullscreen' : '') + '" id="deck-frame">' +
          '<div class="deck-bar">' +
            '<span class="deck-bar-title">' + esc(mod.roman) + ' модуль · Презентация</span>' +
            '<div class="deck-bar-right">' +
              '<span class="deck-counter" id="deck-counter">Слайд ' + (curSlide + 1) + ' / ' + mod.slides.length + '</span>' +
              '<button type="button" class="deck-fs-btn" id="btn-deck-fs">' + (isDeckFullscreen ? '✕ Кичирейтүү' : '⛶ Толук экран') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="slide-canvas' + (isDarkSlide ? ' is-dark' : '') + '">' + renderSlideInner(slide) + '</div>' +
          '<div class="deck-controls">' +
            '<button type="button" class="deck-nav-btn" id="btn-slide-prev"' + (curSlide === 0 ? ' disabled' : '') + '>← Мурунку</button>' +
            '<div class="deck-dots">' + dotsHtml + '</div>' +
            '<button type="button" class="deck-nav-btn" id="btn-slide-next"' + (curSlide === mod.slides.length - 1 ? ' disabled' : '') + '>Кийинки →</button>' +
          '</div>' +
        '</div>' +
        '<div class="ext-deck-bar">' +
          '<span>Кошумча PDF, Google Slides же Canva презентациясын тиркөө уячасы</span>' +
          '<button type="button" class="btn-outline btn-sm" id="btn-toggle-ext">' + (savedExt ? 'Шилтемени көрүү' : 'Презентация кошуу') + '</button>' +
          '<div class="ext-deck-drawer" id="ext-deck-drawer"' + (savedExt ? '' : ' hidden') + '>' +
            '<input type="url" id="ext-deck-url" placeholder="Google Slides, Canva же PDF шилтемесин чаптаңыз..." value="' + esc(savedExt) + '" />' +
            '<button type="button" class="btn-primary btn-sm" id="btn-save-ext">Сактоо</button>' +
          '</div>' +
        '</div>' +
      '</section>';

    // 4. Section 3: Мектептеги окуя
    const c = mod.interactiveCase;
    const chosenId = state.caseChoice[mod.id] || null;
    const chosenObj = c.choices.find(ch => ch.id === chosenId) || null;
    const letters = ['А', 'Б', 'В'];

    const caseHtml =
      '<section class="lesson-section" id="sec-case">' +
        '<div class="sec-head"><span class="sec-num">3</span><h2 class="sec-title">Мектептеги окуя</h2></div>' +
        '<p class="sec-sub">' + esc(c.title) + ' — мугалим катары кайсы кадамды тандайсыз?</p>' +
        '<div class="case-box">' +
          '<div class="case-context">' + esc(c.context) + '</div>' +
          '<p class="case-scenario">' + esc(c.scenario) + '</p>' +
        '</div>' +
        '<div class="case-choices">' +
          c.choices.map((ch, i) => {
            let cls = 'case-btn';
            if (chosenId === ch.id) cls += ch.isBest ? ' is-best' : ' is-warn';
            return '<button type="button" class="' + cls + '" data-case-choice="' + esc(ch.id) + '">' +
              '<span class="case-letter">' + letters[i] + '</span>' +
              '<span>' + esc(ch.label) + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        (chosenObj
          ? '<div class="case-feedback ' + (chosenObj.isBest ? 'is-best' : 'is-warn') + '">' +
              '<h4>' + (chosenObj.isBest ? '✓ Туура педагогикалык чечим (' + esc(chosenObj.tag) + ')' : 'Талдап көрөлү (' + esc(chosenObj.tag) + ')') + '</h4>' +
              '<p>' + esc(chosenObj.feedback) + '</p>' +
              '<div class="case-golden">✦ Алтын эреже: ' + esc(c.goldenRule) + '</div>' +
            '</div>'
          : '') +
      '</section>';

    // 5. Section 4: Өзүн-өзү текшерүү + Кыска конспект + Эскерме
    const ansMap = state.quizAnswers[mod.id] || {};
    let answered = 0;
    let correct = 0;
    const quizCardsHtml = mod.miniQuiz.map((q, qIdx) => {
      const picked = ansMap[qIdx];
      const hasPicked = typeof picked === 'number';
      if (hasPicked) {
        answered++;
        if (picked === q.correct) correct++;
      }
      return '<div class="quiz-card">' +
        '<div class="quiz-q">' + (qIdx + 1) + '. ' + esc(q.q) + '</div>' +
        '<div class="quiz-opts">' +
          q.choices.map((ch, cIdx) => {
            let cls = 'quiz-opt';
            if (hasPicked) {
              if (cIdx === q.correct) cls += ' is-correct';
              else if (cIdx === picked) cls += ' is-wrong';
            }
            return '<button type="button" class="' + cls + '" data-q="' + qIdx + '" data-c="' + cIdx + '">' + esc(ch) + '</button>';
          }).join('') +
        '</div>' +
        (hasPicked ? '<div class="quiz-exp"><strong>Түшүндүрмө:</strong> ' + esc(q.exp) + '</div>' : '') +
      '</div>';
    }).join('');

    const scoreBar = answered === mod.miniQuiz.length
      ? '<div class="quiz-score-bar">' +
          '<span><strong>Жыйынтык:</strong> ' + correct + ' / ' + mod.miniQuiz.length + ' туура жооп — ' +
            (correct >= 3 ? 'эң сонун!' : 'дагы бир карап чыксаңыз бекемделет.') +
          '</span>' +
          '<button type="button" class="deck-fs-btn" id="btn-retry-quiz">Кайра текшерүү</button>' +
        '</div>'
      : '';

    const takeawayPoints = [c.goldenRule, ...mod.tips.slice(0, 3)];
    const noteVal = state.notes[mod.id] || '';
    const promptText = (mod.reflection && mod.reflection[0]) || 'Бул сабактан өз классыңыз үчүн кайсы 1 ыкманы колдоносуз?';

    const checkHtml =
      '<section class="lesson-section" id="sec-check">' +
        '<div class="sec-head"><span class="sec-num">4</span><h2 class="sec-title">Өзүн-өзү текшерүү жана кыска конспект</h2></div>' +
        '<p class="sec-sub">Экзамен эмес — жооп бергенде дароо түшүндүрмөсү чыгат.</p>' +
        scoreBar +
        '<div class="quiz-list">' + quizCardsHtml + '</div>' +
        '<div class="takeaway-card">' +
          '<div class="takeaway-head">' +
            '<div><span class="map-eyebrow">Кыска конспект</span><h4>' + esc(mod.roman) + ' модуль: Сабакта керектүү эрежелер</h4></div>' +
            '<div class="takeaway-actions">' +
              '<button type="button" class="btn-outline btn-sm" id="btn-copy-takeaway">Көчүрүү</button>' +
              '<button type="button" class="btn-outline btn-sm" id="btn-print-takeaway">Басып чыгаруу</button>' +
            '</div>' +
          '</div>' +
          '<ul class="clean-points">' + takeawayPoints.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' +
        '</div>' +
        '<div class="notes-card">' +
          '<span class="map-eyebrow">Жеке эскерме</span>' +
          '<p class="notes-prompt"><em>' + esc(promptText) + '</em></p>' +
          '<textarea class="notes-textarea" id="mod-notes" placeholder="Өзүңүз үчүн кыска жазуу калтырыңыз — автоматтык сакталат...">' + esc(noteVal) + '</textarea>' +
          '<div class="notes-status" id="notes-status">' + (noteVal ? '✓ Сакталып турат' : '') + '</div>' +
        '</div>' +
      '</section>';

    // 6. Pager
    const prevMod = COURSE.modules[mod.index - 1] || null;
    const nextMod = COURSE.modules[mod.index + 1] || null;
    const pagerHtml =
      '<div class="lesson-pager">' +
        (prevMod ? '<button type="button" class="btn-outline" id="btn-prev-mod">← ' + esc(prevMod.roman) + ': ' + esc(prevMod.shortTitle) + '</button>' : '<span></span>') +
        (nextMod
          ? '<button type="button" class="btn-primary" id="btn-next-mod">Кийинки сабакка өтүү: ' + esc(nextMod.roman) + ' · ' + esc(nextMod.shortTitle) + ' →</button>'
          : '<button type="button" class="btn-primary" id="btn-finish-cert">Бардык сабактар бүттү — Сертификат ✓</button>') +
      '</div>';

    paper.innerHTML = headHtml + coreHtml + slidesHtml + caseHtml + checkHtml + pagerHtml;
    bindLessonEvents(mod, curSlide, takeawayPoints);
  }

  function bindLessonEvents(mod, curSlide, takeawayPoints) {
    const paper = document.getElementById('lesson-paper');
    if (!paper) return;

    const prevSlide = paper.querySelector('#btn-slide-prev');
    const nextSlide = paper.querySelector('#btn-slide-next');
    if (prevSlide) prevSlide.addEventListener('click', () => changeSlide(mod, curSlide - 1));
    if (nextSlide) nextSlide.addEventListener('click', () => changeSlide(mod, curSlide + 1));

    const fsBtn = paper.querySelector('#btn-deck-fs');
    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        isDeckFullscreen = !isDeckFullscreen;
        renderLesson();
      });
    }

    paper.querySelectorAll('[data-slide-dot]').forEach(dot => {
      dot.addEventListener('click', () => changeSlide(mod, Number(dot.getAttribute('data-slide-dot'))));
    });

    const toggleExt = paper.querySelector('#btn-toggle-ext');
    const drawer = paper.querySelector('#ext-deck-drawer');
    if (toggleExt && drawer) toggleExt.addEventListener('click', () => { drawer.hidden = !drawer.hidden; });

    const saveExt = paper.querySelector('#btn-save-ext');
    if (saveExt) {
      saveExt.addEventListener('click', () => {
        const val = (paper.querySelector('#ext-deck-url').value || '').trim();
        state.externalDecks[mod.id] = val;
        saveState();
        showToast(val ? 'Презентация шилтемеси сакталды' : 'Шилтеме тазаланды');
        renderLesson();
      });
    }

    paper.querySelectorAll('[data-case-choice]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.caseChoice[mod.id] = btn.getAttribute('data-case-choice');
        saveState();
        renderAllKeepScroll();
      });
    });

    paper.querySelectorAll('.quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.getAttribute('data-q'));
        const cIdx = Number(btn.getAttribute('data-c'));
        if (!state.quizAnswers[mod.id]) state.quizAnswers[mod.id] = {};
        state.quizAnswers[mod.id][qIdx] = cIdx;
        saveState();
        renderAllKeepScroll();
      });
    });

    const retryBtn = paper.querySelector('#btn-retry-quiz');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        state.quizAnswers[mod.id] = {};
        saveState();
        renderAllKeepScroll();
      });
    }

    const copyBtn = paper.querySelector('#btn-copy-takeaway');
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

    const printBtn = paper.querySelector('#btn-print-takeaway');
    if (printBtn) printBtn.addEventListener('click', () => window.print());

    const ta = paper.querySelector('#mod-notes');
    const st = paper.querySelector('#notes-status');
    if (ta) {
      ta.addEventListener('input', () => {
        state.notes[mod.id] = ta.value;
        saveState();
        if (st) st.textContent = '✓ Сакталды';
      });
    }

    const pMod = paper.querySelector('#btn-prev-mod');
    const nMod = paper.querySelector('#btn-next-mod');
    const fCert = paper.querySelector('#btn-finish-cert');
    if (pMod) pMod.addEventListener('click', () => selectModule(mod.index - 1, true));
    if (nMod) nMod.addEventListener('click', () => selectModule(mod.index + 1, true));
    if (fCert) fCert.addEventListener('click', openCertModal);
  }

  function changeSlide(mod, nextIdx) {
    if (nextIdx < 0 || nextIdx >= mod.slides.length) return;
    state.slideIdx[mod.id] = nextIdx;
    saveState();
    renderAllKeepScroll();
  }

  function renderAllKeepScroll() {
    const y = window.scrollY;
    renderCourseMap();
    renderLesson();
    updateProgressUI();
    window.scrollTo(0, y);
  }

  function selectModule(idx, scrollTop) {
    if (idx < 0 || idx >= COURSE.modules.length) return;
    isDeckFullscreen = false;
    state.activeModule = idx;
    state.visitedMods[COURSE.modules[idx].id] = true;
    saveState();
    renderCourseMap();
    renderLesson();
    updateProgressUI();
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openMobileMap() {
    const map = document.getElementById('course-map');
    const bg = document.getElementById('map-backdrop');
    if (map) map.classList.add('is-open');
    if (bg) bg.hidden = false;
  }

  function closeMobileMap() {
    const map = document.getElementById('course-map');
    const bg = document.getElementById('map-backdrop');
    if (map) map.classList.remove('is-open');
    if (bg) bg.hidden = true;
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
    const box = document.getElementById('cert-status-box');
    const nIn = document.getElementById('cert-name');
    const sIn = document.getElementById('cert-school');
    const msg = document.getElementById('cert-saved-msg');
    if (!modal) return;
    const done = COURSE.modules.filter(isModuleDone).length;
    if (box) box.textContent = 'Учурдагы жыйынтык: ' + done + ' / ' + COURSE.modules.length + ' сабак аяктады.';
    if (nIn) nIn.value = state.certProfile.name || '';
    if (sIn) sIn.value = state.certProfile.school || '';
    if (msg) msg.hidden = true;
    modal.hidden = false;
  }

  function init() {
    state.visitedMods[COURSE.modules[state.activeModule].id] = true;
    saveState();
    renderCourseMap();
    renderLesson();
    updateProgressUI();

    const gBtn = document.getElementById('btn-glossary');
    if (gBtn) gBtn.addEventListener('click', openGlossaryModal);

    const cBtn = document.getElementById('btn-cert');
    if (cBtn) cBtn.addEventListener('click', openCertModal);

    const openMap = document.getElementById('btn-open-map');
    const closeMap = document.getElementById('btn-close-map');
    const mapBg = document.getElementById('map-backdrop');
    if (openMap) openMap.addEventListener('click', openMobileMap);
    if (closeMap) closeMap.addEventListener('click', closeMobileMap);
    if (mapBg) mapBg.addEventListener('click', closeMobileMap);

    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = document.getElementById(btn.getAttribute('data-close'));
        if (m) m.hidden = true;
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(bg => {
      bg.addEventListener('click', e => { if (e.target === bg) bg.hidden = true; });
    });

    const form = document.getElementById('cert-form');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        state.certProfile = {
          name: (document.getElementById('cert-name').value || '').trim(),
          school: (document.getElementById('cert-school').value || '').trim()
        };
        saveState();
        const msg = document.getElementById('cert-saved-msg');
        if (msg) {
          msg.textContent = state.certProfile.name ? '✓ Сакталды: ' + state.certProfile.name : '✓ Сакталды';
          msg.hidden = false;
        }
        showToast('Маалымат сакталды');
      });
    }

    const resetBtn = document.getElementById('btn-reset-progress');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state = defaultState();
        state.visitedMods[COURSE.modules[0].id] = true;
        saveState();
        renderCourseMap();
        renderLesson();
        updateProgressUI();
        showToast('Прогресс тазаланды');
      });
    }

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isDeckFullscreen) {
        isDeckFullscreen = false;
        renderAllKeepScroll();
        return;
      }
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const mod = COURSE.modules[state.activeModule];
      const cur = state.slideIdx[mod.id] || 0;
      if (e.key === 'ArrowRight') changeSlide(mod, cur + 1);
      if (e.key === 'ArrowLeft') changeSlide(mod, cur - 1);
    });
  }

  init();
})();
