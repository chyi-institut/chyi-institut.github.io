// Clean Electronic Journal & Multi-Teacher Cabinet Controller.
// Automatically persists to FastAPI+SQLite (/api/*), Google Apps Script (cloudApiUrl), or safe local storage.
(function () {
  const DB_KEY = 'chyi_journal_db_v2';
  const SESSION_KEY = 'chyi_journal_session_v2';
  const CLOUD_URL_KEY = 'chyi_journal_cloud_url_v1';

  const DISTRICTS = [
    { key: 'oktyabr', ky: 'Октябрь (Бишкек)', ru: 'Октябрьский (Бишкек)', shortKy: 'Октябрь', shortRu: 'Октябрьский' },
    { key: 'birinchi_may', ky: 'Биринчи май (Бишкек)', ru: 'Первомайский (Бишкек)', shortKy: 'Биринчи май', shortRu: 'Первомайский' },
    { key: 'sverdlov', ky: 'Свердлов (Бишкек)', ru: 'Свердловский (Бишкек)', shortKy: 'Свердлов', shortRu: 'Свердловский' },
    { key: 'lenin', ky: 'Ленин (Бишкек)', ru: 'Ленинский (Бишкек)', shortKy: 'Ленин', shortRu: 'Ленинский' },
    { key: 'alamudun', ky: 'Аламедин', ru: 'Аламудунский', shortKy: 'Аламедин', shortRu: 'Аламудунский' },
    { key: 'jaiyl', ky: 'Жайыл', ru: 'Жайылский', shortKy: 'Жайыл', shortRu: 'Жайылский' },
    { key: 'kemin', ky: 'Кемин', ru: 'Кеминский', shortKy: 'Кемин', shortRu: 'Кеминский' },
    { key: 'moscow', ky: 'Москва', ru: 'Московский', shortKy: 'Москва', shortRu: 'Московский' },
    { key: 'sokuluk', ky: 'Сокулук', ru: 'Сокулукский', shortKy: 'Сокулук', shortRu: 'Сокулукский' },
    { key: 'chui_tokmok', ky: 'Чүй-Токмок', ru: 'Чуй-Токмок', shortKy: 'Чүй-Токмок', shortRu: 'Чуй-Токмок' },
    { key: 'ysyk_ata', ky: 'Ысык-Ата', ru: 'Ысык-Атинский', shortKy: 'Ысык-Ата', shortRu: 'Ысык-Атинский' },
    { key: 'panfilov', ky: 'Панфилов', ru: 'Панфиловский', shortKy: 'Панфилов', shortRu: 'Панфиловский' },
  ];

  const JT = {
    navJournal: { ky: 'Электрондук журнал', ru: 'Электронный журнал' },
    heroTitle: { ky: 'Электрондук журнал', ru: 'Электронный журнал' },
    loginTab: { ky: 'Кирүү', ru: 'Вход' },
    enrollTab: { ky: 'Угуучу', ru: 'Слушатель' },
    registerTab: { ky: 'Каттоо', ru: 'Регистрация' },
    loginLabel: { ky: 'Логин', ru: 'Логин' },
    pinLabel: { ky: 'Сыр сөз', ru: 'Пароль' },
    loginButton: { ky: 'Кирүү', ru: 'Войти' },
    courseSelectLabel: { ky: 'Курс', ru: 'Курс' },
    fullNameLabel: { ky: 'Ф.И.О.', ru: 'Ф.И.О.' },
    districtLabel: { ky: 'Район / Шаар', ru: 'Район / Город' },
    schoolLabel: { ky: 'Мектеп', ru: 'Школа' },
    enrollButton: { ky: 'Катталуу', ru: 'Записаться' },
    enrollOk: { ky: 'Катталдыңыз ✓', ru: 'Вы записаны ✓' },
    enrollDuplicate: { ky: 'Бул курска мурунтан катталгансыз ✓', ru: 'Вы уже записаны на этот курс ✓' },
    noOpenCourses: { ky: 'Ачык курстар жок', ru: 'Нет открытых курсов' },
    roleTitleLabel: { ky: 'Кызматы', ru: 'Должность' },
    accountRoleLabel: { ky: 'Ролу', ru: 'Роль' },
    roleTeacher: { ky: 'Мугалим', ru: 'Преподаватель' },
    roleAdmin: { ky: 'Администратор', ru: 'Администратор' },
    newUsernameLabel: { ky: 'Логин', ru: 'Логин' },
    newPinLabel: { ky: 'Сыр сөз', ru: 'Пароль' },
    registerButton: { ky: 'Каттоо', ru: 'Зарегистрироваться' },
    copyEnrollLink: { ky: 'Угуучу шилтемеси', ru: 'Ссылка для слушателей' },
    linkCopied: { ky: 'Шилтеме көчүрүлдү ✓', ru: 'Ссылка скопирована ✓' },
    cloudSetupBtn: { ky: 'Сервер', ru: 'Сервер' },
    adminPanelBtn: { ky: 'Баары', ru: 'Все' },
    logoutBtn: { ky: 'Чыгуу', ru: 'Выйти' },
    adminPanelTitle: { ky: 'Мугалимдердин журналдары', ru: 'Журналы преподавателей' },
    importXlsxBtn: { ky: 'Excel жүктөө', ru: 'Загрузить Excel' },
    closeBtn: { ky: 'Жабуу', ru: 'Закрыть' },
    returnOwnCabinet: { ky: 'Кабинетиме кайтуу', ru: 'В свой кабинет' },
    secAttendance: { ky: 'Жоктоо', ru: 'Посещаемость' },
    secWorkload: { ky: 'Жүктөм', ru: 'Нагрузка' },
    secExam: { ky: 'Экзамен', ru: 'Экзамен' },
    secReport: { ky: 'Отчёт', ru: 'Отчёт' },
    savedNow: { ky: 'Сакталды ✓', ru: 'Сохранено ✓' },
    invalidCreds: { ky: 'Логин же сыр сөз туура эмес', ru: 'Неверный логин или пароль' },
    userExists: { ky: 'Мындай логин бар', ru: 'Логин уже занят' },
    addCourseBtn: { ky: '+ Курс', ru: '+ Курс' },
    courseActive: { ky: 'Ачык', ru: 'Открыт' },
    courseDone: { ky: 'Аяктады', ru: 'Завершён' },
    finishCourseBtn: { ky: 'Курсту аяктоо', ru: 'Завершить курс' },
    reopenCourseBtn: { ky: 'Кайра ачуу', ru: 'Открыть снова' },
    cloudDialogTitle: { ky: 'Google Sheets URL', ru: 'URL Google Sheets' },
    saveAndSyncBtn: { ky: 'Сактоо', ru: 'Сохранить' },
    disableCloudBtn: { ky: 'Өчүрүү', ru: 'Отключить' },
  };

  const memFallback = new Map();
  function safeGet(k) { try { return localStorage.getItem(k); } catch { return memFallback.get(k) ?? null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch { memFallback.set(k, String(v)); } }
  function safeRemove(k) { try { localStorage.removeItem(k); } catch { memFallback.delete(k); } }

  const getLang = () => window.CHYI?.lang?.() || 'ky';
  const jt = (k) => (JT[k]?.[getLang()] || JT[k]?.ky || '');
  const sha256 = (t) => (window.CHYI?.sha256Hex ? window.CHYI.sha256Hex(t) : String(t));

  function numOrEmpty(val) {
    if (val === null || val === undefined || String(val).trim() === '') return '';
    const n = Number(String(val).replace(',', '.'));
    return Number.isFinite(n) ? n : '';
  }
  function numOrZero(val) { const n = numOrEmpty(val); return n === '' ? 0 : n; }

  function districtName(key, short = false) {
    const found = DISTRICTS.find((d) => d.key === key);
    if (!found) return key || '—';
    const l = getLang();
    if (short) return l === 'ru' ? found.shortRu : found.shortKy;
    return l === 'ru' ? found.ru : found.ky;
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null) continue;
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else if (k === 'dataset') Object.assign(node.dataset, v);
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else node.setAttribute(k, v);
    }
    for (const child of Array.isArray(children) ? children : [children]) {
      if (child !== undefined && child !== null) node.append(child);
    }
    return node;
  }

  function createEmptyCourse(idx, curatorName) {
    const start = new Date(Date.UTC(2026, 11, 14));
    const dates = [];
    for (let i = 0; i < 10; i += 1) dates.push(new Date(start.getTime() + i * 86400000).toISOString().slice(0, 10));
    return {
      id: `c_${idx}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      tabName: `${idx} курс`,
      courseTitle: '',
      curator: curatorName || '',
      cityYear: 'Бишкек - 2026',
      startDate: dates[0],
      endDate: dates[dates.length - 1],
      status: 'active',
      districtsPlan: {},
      districtsDone: {},
      workload: { lecturePlan: 30, lectureDone: 0, practicalPlan: 42, practicalDone: 0, leadershipPlan: 8, leadershipDone: 0, consultationPlan: 12 },
      dates,
      listeners: [],
      disciplines: Array.from({ length: 4 }, (_, i) => ({ id: `disc_${i + 1}`, date: '', topic: '', lecHours: '', prHours: '', teacher: curatorName || '', signed: '' })),
      hoursGrid: [{ id: 'hg_1', teacher: curatorName || '', lec: '', pr: '', mon: '' }],
      deputyName: 'А.Сатинди',
    };
  }

  function seedDatabase() {
    const seeded = {
      users: {
        bekturganov: {
          username: 'bekturganov',
          fullName: 'Бектурганов Ж.',
          position: 'Куратор',
          role: 'teacher',
          pinHash: sha256('1234'),
          updatedAt: new Date().toISOString(),
          courses: Array.from({ length: 10 }, (_, i) => createEmptyCourse(i + 1, 'Бектурганов Ж.')),
        },
        satindi: {
          username: 'satindi',
          fullName: 'А.Сатинди',
          position: 'Орун басар',
          role: 'admin',
          pinHash: sha256('0000'),
          updatedAt: new Date().toISOString(),
          courses: [createEmptyCourse(1, 'А.Сатинди')],
        },
      },
    };
    safeSet(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }

  let db = (() => {
    try {
      const raw = safeGet(DB_KEY);
      if (!raw) return seedDatabase();
      const p = JSON.parse(raw);
      return p?.users ? p : seedDatabase();
    } catch { return seedDatabase(); }
  })();

  let hasLocalApi = false;
  let apiBase = '';
  let currentUserKey = safeGet(SESSION_KEY) || '';
  if (currentUserKey && !db.users[currentUserKey]) currentUserKey = '';
  let inspectingUserKey = '';
  let activeCourseIdx = 0;
  let activeSection = 'attendance';
  let saveTimer = null;
  let pushTimer = null;

  const getCloudUrl = () => safeGet(CLOUD_URL_KEY) || window.CHYI_JOURNAL_CONFIG?.cloudApiUrl || '';
  const setCloudUrl = (url) => { if (url) safeSet(CLOUD_URL_KEY, url.trim()); else safeRemove(CLOUD_URL_KEY); };

  function saveDb() { safeSet(DB_KEY, JSON.stringify(db)); }
  function targetUser() { return db.users[inspectingUserKey || currentUserKey] || null; }
  function activeCourse() {
    const u = targetUser();
    if (!u) return null;
    if (!Array.isArray(u.courses) || !u.courses.length) u.courses = [createEmptyCourse(1, u.fullName)];
    if (activeCourseIdx >= u.courses.length) activeCourseIdx = 0;
    return u.courses[activeCourseIdx];
  }

  // --- District Count Auto-Sync from Registered Listeners ---
  function syncDistrictCounts(course) {
    const counts = {};
    for (const s of course.listeners || []) {
      if (s.district) counts[s.district] = (counts[s.district] || 0) + 1;
    }
    if (Object.keys(counts).length > 0) {
      course.districtsDone = counts;
    }
  }

  function evalGrade(stu) {
    const ts = numOrEmpty(stu.testScore);
    const ls = numOrEmpty(stu.lessonScore);
    let score = numOrEmpty(stu.totalScore);
    if (score === '') {
      if (ts !== '' && ls !== '') score = Math.round(((ts + ls) / 2) * 10) / 10;
      else if (ts !== '') score = ts;
      else if (ls !== '') score = ls;
    }
    if (score === '') return { score: '', label: '—', level: 'empty' };
    if (score >= 85) return { score, label: getLang() === 'ru' ? 'отлично (эң жакшы)' : 'эң жакшы', level: 'excellent' };
    if (score >= 70) return { score, label: getLang() === 'ru' ? 'хорошо (жакшы)' : 'жакшы', level: 'good' };
    if (score >= 50) return { score, label: getLang() === 'ru' ? 'удовл. (канаат.)' : 'канаат.', level: 'satisfactory' };
    return { score, label: getLang() === 'ru' ? 'неуд. (начар)' : 'начар', level: 'poor' };
  }

  function computeStats(course) {
    syncDistrictCounts(course);
    let distPlanTotal = 0;
    let distDoneTotal = 0;
    for (const d of DISTRICTS) {
      distPlanTotal += numOrZero(course.districtsPlan?.[d.key]);
      distDoneTotal += numOrZero(course.districtsDone?.[d.key]);
    }
    const listenerCount = (course.listeners || []).length;
    const effectiveTotal = Math.max(distDoneTotal, listenerCount);
    const w = course.workload || {};
    const consDone = Math.round((effectiveTotal / 2) * 10) / 10;
    const wlPlanTotal = numOrZero(w.lecturePlan) + numOrZero(w.practicalPlan) + numOrZero(w.leadershipPlan) + numOrZero(w.consultationPlan);
    const wlDoneTotal = numOrZero(w.lectureDone) + numOrZero(w.practicalDone) + numOrZero(w.leadershipDone) + consDone;
    let discLecSum = 0;
    let discPrSum = 0;
    for (const r of course.disciplines || []) { discLecSum += numOrZero(r.lecHours); discPrSum += numOrZero(r.prHours); }
    let gridLecSum = 0; let gridPrSum = 0; let gridMonSum = 0;
    for (const r of course.hoursGrid || []) { gridLecSum += numOrZero(r.lec); gridPrSum += numOrZero(r.pr); gridMonSum += numOrZero(r.mon); }
    return {
      distPlanTotal,
      distDoneTotal: effectiveTotal,
      consDone,
      wlPlanTotal,
      wlDoneTotal,
      discLecSum,
      discPrSum,
      gridLecSum,
      gridPrSum,
      gridMonSum,
      gridAllSum: gridLecSum + gridPrSum + gridMonSum,
    };
  }

  // --- Server & Cloud Backend API Adapter ---
  async function detectBackend() {
    hasLocalApi = false;
    apiBase = '';
    const cfgServer = (window.CHYI_JOURNAL_CONFIG?.serverUrl || '').trim().replace(/\/$/, '');
    const cloudVal = getCloudUrl();
    if (cfgServer) apiBase = cfgServer;
    else if (cloudVal && !cloudVal.includes('script.google.com')) apiBase = cloudVal.replace(/\/$/, '');

    const healthUrl = apiBase
      ? `${apiBase}/api/health`
      : (location.protocol.startsWith('http') && !location.hostname.endsWith('.github.io') ? '/api/health' : '');
    if (!healthUrl) return;
    try {
      const res = await fetch(healthUrl, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.ok) hasLocalApi = true;
      }
    } catch { hasLocalApi = false; }
  }

  async function apiSaveTeacher(user) {
    if (!user) return;
    if (hasLocalApi) {
      const res = await fetch(`${apiBase}/api/save-teacher`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacher: user }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.courses) user.courses = data.courses;
      }
      return;
    }
    const url = getCloudUrl();
    if (url && url.includes('script.google.com')) {
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'saveTeacher', teacher: user }),
      });
    }
  }

  async function apiFetchPublicCourses() {
    if (hasLocalApi) {
      const res = await fetch(`${apiBase}/api/public-courses`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.courses) return data.courses;
      }
    }
    const url = getCloudUrl();
    if (url && url.includes('script.google.com')) {
      const res = await fetch(`${url}?action=publicCourses`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.courses) return data.courses;
      }
    }
    const localList = [];
    for (const u of Object.values(db.users || {})) {
      for (const c of u.courses || []) {
        if ((c.status || 'active') !== 'completed') {
          localList.push({
            teacherUsername: u.username,
            curatorName: c.curator || u.fullName,
            courseId: c.id,
            tabName: c.tabName,
            courseTitle: c.courseTitle || '',
          });
        }
      }
    }
    return localList;
  }

  async function apiRegisterListener(payload) {
    if (hasLocalApi) {
      const res = await fetch(`${apiBase}/api/register-listener`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || 'Ката');
      return data;
    }
    const url = getCloudUrl();
    if (url && url.includes('script.google.com')) {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'registerListener', ...payload }),
      });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || 'Ката');
      return data;
    }
    // Local fallback
    const u = db.users[payload.teacherUsername];
    const c = u?.courses?.find((item) => item.id === payload.courseId);
    if (!c) throw new Error('Курс табылган жок');
    if (c.status === 'completed') throw new Error('Бул курс аяктаган');
    c.listeners = c.listeners || [];
    const dup = c.listeners.find((s) => s.name.trim().toLowerCase() === payload.fullName.trim().toLowerCase() && s.school.trim().toLowerCase() === payload.school.trim().toLowerCase());
    if (dup) return { ok: true, alreadyRegistered: true };
    c.listeners.push({
      id: `stu_${Date.now()}_${c.listeners.length + 1}`,
      name: payload.fullName.trim(),
      district: payload.district,
      school: payload.school.trim(),
      registeredAt: new Date().toISOString(),
      marks: new Array((c.dates || []).length).fill(''),
      testScore: '',
      lessonScore: '',
      totalScore: '',
    });
    syncDistrictCounts(c);
    saveDb();
    return { ok: true };
  }

  async function apiPullAllTeachers() {
    if (hasLocalApi) {
      const res = await fetch(`${apiBase}/api/teachers`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.users) { db.users = data.users; saveDb(); return true; }
      }
    }
    const url = getCloudUrl();
    if (url && url.includes('script.google.com')) {
      const res = await fetch(`${url}?action=listTeachers`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.users) {
          for (const [k, u] of Object.entries(data.users)) db.users[k] = u;
          saveDb();
          return true;
        }
      }
    }
    return false;
  }

  function touchSave(immediate = false) {
    const u = targetUser();
    if (u) u.updatedAt = new Date().toISOString();
    saveDb();
    const ind = document.querySelector('#save-indicator');
    if (ind) {
      ind.textContent = jt('savedNow');
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { if (ind) ind.textContent = ''; }, 1800);
    }
    updateLiveCalcs();
    clearTimeout(pushTimer);
    if (immediate) apiSaveTeacher(u).catch(() => {});
    else pushTimer = setTimeout(() => apiSaveTeacher(u).catch(() => {}), 350);
  }

  function updateLiveCalcs() {
    const c = activeCourse();
    if (!c) return;
    const st = computeStats(c);
    const set = (name, val) => {
      for (const n of document.querySelectorAll(`[data-calc="${name}"]`)) n.textContent = String(val);
    };
    set('dist-plan-total', st.distPlanTotal);
    set('dist-done-total', st.distDoneTotal);
    set('cons-done', st.consDone);
    set('wl-plan-total', st.wlPlanTotal);
    set('wl-done-total', st.wlDoneTotal);
    set('disc-lec-sum', st.discLecSum);
    set('disc-pr-sum', st.discPrSum);
    set('grid-lec-sum', st.gridLecSum);
    set('grid-pr-sum', st.gridPrSum);
    set('grid-mon-sum', st.gridMonSum);
    set('grid-all-sum', st.gridAllSum);

    (c.hoursGrid || []).forEach((r, i) => set(`grid-row-total-${i}`, numOrZero(r.lec) + numOrZero(r.pr) + numOrZero(r.mon)));
    (c.listeners || []).forEach((s, i) => {
      const g = evalGrade(s);
      for (const inp of document.querySelectorAll(`[data-calc-placeholder="stu-total-${i}"]`)) {
        inp.placeholder = g.score === '' ? 'авто' : String(g.score);
      }
      for (const pill of document.querySelectorAll(`[data-calc="stu-level-${i}"]`)) {
        pill.textContent = g.label;
        pill.dataset.level = g.level;
      }
      const pCount = (s.marks || []).filter((m) => m === '+' || m === '1').length;
      set(`stu-present-${i}`, `${pCount} / ${(c.dates || []).length}`);
    });
  }

  // --- Render Course Tabs & Compact Meta Strip ---
  function renderCourseTabs() {
    const u = targetUser();
    const bar = document.querySelector('#course-tabs-bar');
    if (!u || !bar) return;
    const nodes = u.courses.map((c, idx) => {
      const cnt = (c.listeners || []).length;
      const lbl = c.courseTitle ? `${c.tabName} · ${c.courseTitle.slice(0, 18)}` : c.tabName;
      return el('button', {
        type: 'button',
        className: 'j-course-tab',
        role: 'tab',
        'aria-selected': String(idx === activeCourseIdx),
        onClick: () => { activeCourseIdx = idx; renderWorkspace(); },
      }, [
        cnt > 0 ? el('span', { className: 'j-tab-dot', 'aria-hidden': 'true' }) : null,
        el('span', { textContent: cnt > 0 ? `${lbl} (${cnt})` : lbl }),
      ]);
    });
    nodes.push(el('button', {
      type: 'button',
      className: 'button secondary compact',
      textContent: jt('addCourseBtn'),
      onClick: () => {
        u.courses.push(createEmptyCourse(u.courses.length + 1, u.fullName));
        activeCourseIdx = u.courses.length - 1;
        touchSave(true);
        renderWorkspace();
      },
    }));
    bar.replaceChildren(...nodes);
  }

  function renderCourseMetaBar() {
    const host = document.querySelector('#course-meta-bar');
    const c = activeCourse();
    if (!host || !c) return;
    const l = getLang();
    const titles = [];
    for (const d of window.CHYI_DEPARTMENTS || []) {
      for (const item of d.courses || []) titles.push(item.name?.[l] || item.title?.[l]);
    }
    const dl = el('datalist', { id: 'official-courses-list' }, titles.filter(Boolean).map((t) => el('option', { value: t })));
    const isDone = c.status === 'completed';

    host.replaceChildren(
      el('label', { className: 'j-field j-meta-grow' }, [
        el('span', { textContent: l === 'ru' ? 'Курс' : 'Курстун аталышы' }),
        el('input', {
          value: c.courseTitle || '',
          list: 'official-courses-list',
          placeholder: l === 'ru' ? 'Название курса' : 'Курстун аталышы',
          onInput: (e) => { c.courseTitle = e.target.value; touchSave(); renderCourseTabs(); },
        }),
      ]),
      dl,
      el('div', { className: 'j-meta-dates' }, [
        el('label', { className: 'j-field' }, [
          el('span', { textContent: l === 'ru' ? 'Начало' : 'Башталышы' }),
          el('input', { type: 'date', value: c.startDate || '', onChange: (e) => { c.startDate = e.target.value; touchSave(true); } }),
        ]),
        el('label', { className: 'j-field' }, [
          el('span', { textContent: l === 'ru' ? 'Конец' : 'Аякташы' }),
          el('input', { type: 'date', value: c.endDate || '', onChange: (e) => { c.endDate = e.target.value; touchSave(true); } }),
        ]),
        el('button', {
          type: 'button',
          className: 'button secondary compact',
          title: l === 'ru' ? 'Обновить дни по датам' : 'Күндөрдү жаңыртуу',
          textContent: l === 'ru' ? 'Даты →' : 'Күндөр →',
          onClick: () => {
            if (!c.startDate || !c.endDate) return;
            const s = new Date(`${c.startDate}T00:00:00Z`);
            const e = new Date(`${c.endDate}T00:00:00Z`);
            if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return;
            const nd = [];
            let cur = s;
            while (cur <= e && nd.length < 20) {
              nd.push(cur.toISOString().slice(0, 10));
              cur = new Date(cur.getTime() + 86400000);
            }
            c.dates = nd;
            for (const stu of c.listeners || []) {
              while (stu.marks.length < nd.length) stu.marks.push('');
              stu.marks = stu.marks.slice(0, nd.length);
            }
            touchSave(true);
            renderSection();
          },
        }),
      ]),
      el('span', { className: 'j-status-pill', dataset: { status: isDone ? 'completed' : 'active' }, textContent: isDone ? jt('courseDone') : jt('courseActive') }),
    );
  }

  // --- 4 Clean Sections ---
  function renderAttendanceSection(c) {
    const l = getLang();
    const panel = el('section', { className: 'j-panel' });
    const dates = c.dates || [];

    const head = el('div', { className: 'j-panel-head' }, [
      el('h3', { textContent: `${l === 'ru' ? 'Учёт слушателей' : 'Угуучуларды жоктоо'} (${(c.listeners || []).length})` }),
      el('div', { className: 'j-panel-actions' }, [
        el('button', {
          type: 'button',
          className: 'button secondary compact',
          textContent: l === 'ru' ? '+ День' : '+ Күн',
          onClick: () => {
            const last = dates[dates.length - 1];
            let nextIso = '';
            if (last && /^\d{4}-\d{2}-\d{2}$/.test(last)) {
              nextIso = new Date(new Date(`${last}T00:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10);
            }
            dates.push(nextIso);
            for (const s of c.listeners) s.marks.push('');
            touchSave(true);
            renderSection();
          },
        }),
      ]),
    ]);

    if (!c.listeners || c.listeners.length === 0) {
      panel.append(head, el('div', {
        className: 'j-empty-state',
        textContent: l === 'ru'
          ? 'Слушатели ещё не записались. Отправьте им «Ссылку для слушателей» — они сами укажут Ф.И.О., район и школу.'
          : 'Угуучулар азырынча каттала элек. «Угуучу шилтемеси» баскычын басып шилтемени жөнөтүңүз — алар Ф.И.О., район жана мектебин өздөрү толтурат.',
      }));
      return panel;
    }

    const cyc = ['', '+', 'ж', 'с'];
    const table = el('table', { className: 'j-table' });
    table.append(el('thead', {}, [
      el('tr', {}, [
        el('th', { className: 'j-sticky-col', textContent: '№' }),
        el('th', { className: 'j-sticky-name', textContent: 'А.А.А. / Ф.И.О.' }),
        el('th', { textContent: l === 'ru' ? 'Район' : 'Район' }),
        el('th', { textContent: l === 'ru' ? 'Школа' : 'Мектеп' }),
        ...dates.map((dt, di) => el('th', {}, [
          el('div', { className: 'j-date-head' }, [
            el('input', { type: 'date', value: /^\d{4}-\d{2}-\d{2}$/.test(dt) ? dt : '', onChange: (e) => { dates[di] = e.target.value; touchSave(true); } }),
            el('div', { style: 'display:flex;gap:.2rem;' }, [
              el('button', {
                type: 'button',
                className: 'j-mini-btn',
                textContent: '+',
                title: l === 'ru' ? 'Отметить всех +' : 'Баарын +',
                onClick: () => {
                  for (const s of c.listeners) s.marks[di] = '+';
                  touchSave(true);
                  renderSection();
                },
              }),
              dates.length > 1 ? el('button', {
                type: 'button',
                className: 'j-mini-btn',
                textContent: '×',
                onClick: () => {
                  dates.splice(di, 1);
                  for (const s of c.listeners) s.marks.splice(di, 1);
                  touchSave(true);
                  renderSection();
                },
              }) : null,
            ]),
          ]),
        ])),
        el('th', { textContent: l === 'ru' ? 'Посещено' : 'Катышты' }),
        el('th', {}),
      ]),
    ]));

    const tbody = el('tbody', {}, c.listeners.map((stu, idx) => el('tr', {}, [
      el('td', { className: 'j-sticky-col', style: 'text-align:center;font-weight:700;', textContent: String(idx + 1) }),
      el('td', { className: 'j-sticky-name', style: 'font-weight:620;', textContent: stu.name || '' }),
      el('td', { textContent: districtName(stu.district, true) }),
      el('td', { textContent: stu.school || '—' }),
      ...dates.map((_, di) => {
        const cur = stu.marks?.[di] || '';
        const btn = el('button', {
          type: 'button',
          className: 'j-att-btn',
          dataset: { mark: cur },
          textContent: cur || '·',
          onClick: () => {
            const next = cyc[(cyc.indexOf(stu.marks?.[di] || '') + 1) % cyc.length];
            stu.marks[di] = next;
            btn.dataset.mark = next;
            btn.textContent = next || '·';
            touchSave();
          },
        });
        return el('td', { className: 'j-att-cell' }, [btn]);
      }),
      el('td', { style: 'text-align:center;font-weight:680;white-space:nowrap;', dataset: { calc: `stu-present-${idx}` } }),
      el('td', { style: 'text-align:center;' }, [
        el('button', {
          type: 'button',
          className: 'j-mini-btn',
          textContent: '×',
          onClick: () => {
            c.listeners.splice(idx, 1);
            syncDistrictCounts(c);
            touchSave(true);
            renderWorkspace();
          },
        }),
      ]),
    ])));

    table.append(tbody);
    panel.append(head, el('div', { className: 'j-table-wrap' }, [table]));
    return panel;
  }

  function renderWorkloadSection(c) {
    const l = getLang();
    const user = targetUser();
    const wrap = el('div');

    // 1. Workload Plan & Execution
    const w = c.workload || {};
    const mk = (f) => el('input', {
      type: 'number', min: '0', step: '0.5', className: 'j-cell-input is-num', value: w[f] ?? 0,
      onInput: (e) => { w[f] = e.target.value === '' ? 0 : Number(e.target.value); touchSave(); },
    });

    const p1 = el('section', { className: 'j-panel' }, [
      el('div', { className: 'j-panel-head' }, [
        el('h3', { textContent: l === 'ru' ? 'Учебная нагрузка' : 'Окуу жүктөмү' }),
        el('button', {
          type: 'button',
          className: 'button secondary compact',
          textContent: l === 'ru' ? 'Перенести часы из тем' : 'Сааттарды темалардан алуу',
          onClick: () => {
            const st = computeStats(c);
            w.lectureDone = st.discLecSum;
            w.practicalDone = st.discPrSum;
            const map = new Map();
            for (const d of c.disciplines || []) {
              const tName = String(d.teacher || '').trim() || c.curator || user.fullName;
              if (!d.topic && !d.lecHours && !d.prHours) continue;
              const prev = map.get(tName) || { teacher: tName, lec: 0, pr: 0, mon: 0 };
              prev.lec += numOrZero(d.lecHours);
              prev.pr += numOrZero(d.prHours);
              map.set(tName, prev);
            }
            if (map.size > 0) c.hoursGrid = [...map.values()].map((x, i) => ({ id: `hg_${i + 1}`, ...x }));
            touchSave(true);
            renderSection();
          },
        }),
      ]),
      el('div', { className: 'j-table-wrap' }, [
        el('table', { className: 'j-table' }, [
          el('thead', {}, [el('tr', {}, [
            el('th', { textContent: '№' }),
            el('th', { textContent: l === 'ru' ? 'Вид занятий' : 'Сабактын түрү' }),
            el('th', { textContent: 'План' }),
            el('th', { textContent: l === 'ru' ? 'Выполнено' : 'Аткарылышы' }),
          ])]),
          el('tbody', {}, [
            el('tr', {}, [el('td', { style: 'text-align:center', textContent: '1' }), el('td', { textContent: 'Дарс / Лекция' }), el('td', {}, [mk('lecturePlan')]), el('td', {}, [mk('lectureDone')])]),
            el('tr', {}, [el('td', { style: 'text-align:center', textContent: '2' }), el('td', { textContent: 'Практикалык сабак' }), el('td', {}, [mk('practicalPlan')]), el('td', {}, [mk('practicalDone')])]),
            el('tr', {}, [el('td', { style: 'text-align:center', textContent: '3' }), el('td', { textContent: 'Курсту жетектөө' }), el('td', {}, [mk('leadershipPlan')]), el('td', {}, [mk('leadershipDone')])]),
            el('tr', {}, [el('td', { style: 'text-align:center', textContent: '4' }), el('td', { textContent: 'Консультация (2 угуучуга — 1 саат)' }), el('td', {}, [mk('consultationPlan')]), el('td', { style: 'text-align:center;font-weight:750', dataset: { calc: 'cons-done' } })]),
          ]),
          el('tfoot', {}, [el('tr', { className: 'is-total' }, [
            el('td', { colspan: '2', textContent: 'Жалпы / Итого' }),
            el('td', { style: 'text-align:center', dataset: { calc: 'wl-plan-total' } }),
            el('td', { style: 'text-align:center', dataset: { calc: 'wl-done-total' } }),
          ])]),
        ]),
      ]),
    ]);

    // 2. Disciplines Log
    const p2 = el('section', { className: 'j-panel' }, [
      el('div', { className: 'j-panel-head' }, [
        el('h3', { textContent: l === 'ru' ? 'Проведённые занятия' : 'Сабактардын мазмуну' }),
        el('button', {
          type: 'button',
          className: 'button primary compact',
          textContent: l === 'ru' ? '+ Тема' : '+ Сап',
          onClick: () => {
            c.disciplines.push({ id: `disc_${Date.now()}`, date: '', topic: '', lecHours: '', prHours: '', teacher: c.curator || user.fullName, signed: '' });
            touchSave(true);
            renderSection();
          },
        }),
      ]),
      el('div', { className: 'j-table-wrap' }, [
        el('table', { className: 'j-table' }, [
          el('thead', {}, [el('tr', {}, [
            el('th', { textContent: '№' }),
            el('th', { textContent: l === 'ru' ? 'Дата' : 'Күнү' }),
            el('th', { style: 'min-width:14rem;', textContent: l === 'ru' ? 'Тема' : 'Тема' }),
            el('th', { textContent: 'Лек' }),
            el('th', { textContent: 'Пр.' }),
            el('th', { textContent: l === 'ru' ? 'Преподаватель' : 'Окутуучу' }),
            el('th', { textContent: l === 'ru' ? 'Подпись' : 'Колу' }),
            el('th', {}),
          ])]),
          el('tbody', {}, (c.disciplines || []).map((r, i) => {
            const signInp = el('input', { className: 'j-cell-input', value: r.signed || '', onInput: (e) => { r.signed = e.target.value; touchSave(); } });
            return el('tr', {}, [
              el('td', { style: 'text-align:center;font-weight:700;', textContent: String(i + 1) }),
              el('td', {}, [el('input', { type: 'date', className: 'j-cell-input', value: /^\d{4}-\d{2}-\d{2}$/.test(r.date) ? r.date : '', onChange: (e) => { r.date = e.target.value; touchSave(true); } })]),
              el('td', {}, [el('input', { className: 'j-cell-input', value: r.topic || '', onInput: (e) => { r.topic = e.target.value; touchSave(); } })]),
              el('td', {}, [el('input', { type: 'number', min: '0', step: '0.5', className: 'j-cell-input is-num', value: r.lecHours ?? '', onInput: (e) => { r.lecHours = e.target.value === '' ? '' : Number(e.target.value); touchSave(); } })]),
              el('td', {}, [el('input', { type: 'number', min: '0', step: '0.5', className: 'j-cell-input is-num', value: r.prHours ?? '', onInput: (e) => { r.prHours = e.target.value === '' ? '' : Number(e.target.value); touchSave(); } })]),
              el('td', {}, [el('input', { className: 'j-cell-input', value: r.teacher || '', onInput: (e) => { r.teacher = e.target.value; touchSave(); } })]),
              el('td', {}, [el('div', { style: 'display:flex;gap:.2rem;align-items:center;' }, [
                signInp,
                el('button', { type: 'button', className: 'j-mini-btn', textContent: '✓', onClick: () => { r.signed = `${r.teacher || c.curator || user.fullName} ✓`; signInp.value = r.signed; touchSave(true); } }),
              ])]),
              el('td', {}, [c.disciplines.length > 1 ? el('button', { type: 'button', className: 'j-mini-btn', textContent: '×', onClick: () => { c.disciplines.splice(i, 1); touchSave(true); renderSection(); } }) : null]),
            ]);
          })),
          el('tfoot', {}, [el('tr', { className: 'is-total' }, [
            el('td', { colspan: '3', textContent: 'Жалпы саат' }),
            el('td', { style: 'text-align:center', dataset: { calc: 'disc-lec-sum' } }),
            el('td', { style: 'text-align:center', dataset: { calc: 'disc-pr-sum' } }),
            el('td', { colspan: '3' }),
          ])]),
        ]),
      ]),
    ]);

    // 3. Instructor Hours Grid
    const p3 = el('section', { className: 'j-panel' }, [
      el('div', { className: 'j-panel-head' }, [
        el('h3', { textContent: l === 'ru' ? 'Сетка часов' : 'Сааттардын сеткасы' }),
        el('button', {
          type: 'button',
          className: 'button secondary compact',
          textContent: l === 'ru' ? '+ Строка' : '+ Сап',
          onClick: () => { c.hoursGrid.push({ id: `hg_${Date.now()}`, teacher: '', lec: '', pr: '', mon: '' }); touchSave(true); renderSection(); },
        }),
      ]),
      el('div', { className: 'j-table-wrap' }, [
        el('table', { className: 'j-table' }, [
          el('thead', {}, [el('tr', {}, [
            el('th', { textContent: '№' }),
            el('th', { textContent: l === 'ru' ? 'Преподаватель' : 'Окутуучу' }),
            el('th', { textContent: 'Лек.' }),
            el('th', { textContent: 'Практ.' }),
            el('th', { textContent: 'Монит.' }),
            el('th', { textContent: 'Жалпы' }),
            el('th', {}),
          ])]),
          el('tbody', {}, (c.hoursGrid || []).map((r, i) => el('tr', {}, [
            el('td', { style: 'text-align:center;font-weight:700;', textContent: String(i + 1) }),
            el('td', {}, [el('input', { className: 'j-cell-input', value: r.teacher || '', onInput: (e) => { r.teacher = e.target.value; touchSave(); } })]),
            el('td', {}, [el('input', { type: 'number', min: '0', step: '0.5', className: 'j-cell-input is-num', value: r.lec ?? '', onInput: (e) => { r.lec = e.target.value === '' ? '' : Number(e.target.value); touchSave(); } })]),
            el('td', {}, [el('input', { type: 'number', min: '0', step: '0.5', className: 'j-cell-input is-num', value: r.pr ?? '', onInput: (e) => { r.pr = e.target.value === '' ? '' : Number(e.target.value); touchSave(); } })]),
            el('td', {}, [el('input', { type: 'number', min: '0', step: '0.5', className: 'j-cell-input is-num', value: r.mon ?? '', onInput: (e) => { r.mon = e.target.value === '' ? '' : Number(e.target.value); touchSave(); } })]),
            el('td', { style: 'text-align:center;font-weight:750;', dataset: { calc: `grid-row-total-${i}` } }),
            el('td', {}, [c.hoursGrid.length > 1 ? el('button', { type: 'button', className: 'j-mini-btn', textContent: '×', onClick: () => { c.hoursGrid.splice(i, 1); touchSave(true); renderSection(); } }) : null]),
          ]))),
          el('tfoot', {}, [el('tr', { className: 'is-total' }, [
            el('td', { colspan: '2', textContent: 'Жалпы:' }),
            el('td', { style: 'text-align:center', dataset: { calc: 'grid-lec-sum' } }),
            el('td', { style: 'text-align:center', dataset: { calc: 'grid-pr-sum' } }),
            el('td', { style: 'text-align:center', dataset: { calc: 'grid-mon-sum' } }),
            el('td', { style: 'text-align:center', dataset: { calc: 'grid-all-sum' } }),
            el('td', {}),
          ])]),
        ]),
      ]),
    ]);

    wrap.append(p1, p2, p3);
    return wrap;
  }

  function renderExamSection(c) {
    const l = getLang();
    const isDone = c.status === 'completed';
    const panel = el('section', { className: 'j-panel' });

    const head = el('div', { className: 'j-panel-head' }, [
      el('h3', { textContent: l === 'ru' ? 'Экзамен и итоговая аттестация' : 'Экзамен / Жыйынтыктоочу баракча' }),
      el('button', {
        type: 'button',
        className: isDone ? 'button secondary compact' : 'button primary compact',
        textContent: isDone ? jt('reopenCourseBtn') : jt('finishCourseBtn'),
        onClick: () => {
          c.status = isDone ? 'active' : 'completed';
          touchSave(true);
          renderWorkspace();
        },
      }),
    ]);

    if (!c.listeners || c.listeners.length === 0) {
      panel.append(head, el('div', {
        className: 'j-empty-state',
        textContent: l === 'ru' ? 'Список слушателей пуст.' : 'Угуучулар каттала элек.',
      }));
      return panel;
    }

    const table = el('table', { className: 'j-table' }, [
      el('thead', {}, [el('tr', {}, [
        el('th', { textContent: '№' }),
        el('th', { style: 'min-width:13rem;', textContent: 'А.А.А. / Ф.И.О.' }),
        el('th', { textContent: l === 'ru' ? 'Школа' : 'Мектеп' }),
        el('th', { textContent: l === 'ru' ? 'Тестирование' : 'Тест' }),
        el('th', { textContent: l === 'ru' ? 'Конспект' : 'Конспект' }),
        el('th', { textContent: l === 'ru' ? 'Итого' : 'Жалпы балл' }),
        el('th', { textContent: l === 'ru' ? 'Уровень' : 'Деңгээли' }),
      ])]),
      el('tbody', {}, c.listeners.map((stu, i) => {
        const g = evalGrade(stu);
        return el('tr', {}, [
          el('td', { style: 'text-align:center;font-weight:700;', textContent: String(i + 1) }),
          el('td', { style: 'font-weight:620;', textContent: stu.name || '' }),
          el('td', { textContent: stu.school || '—' }),
          el('td', {}, [el('input', { type: 'number', min: '0', max: '100', className: 'j-cell-input is-num', value: stu.testScore ?? '', placeholder: '0–100', onInput: (e) => { stu.testScore = e.target.value === '' ? '' : Number(e.target.value); touchSave(); } })]),
          el('td', {}, [el('input', { type: 'number', min: '0', max: '100', className: 'j-cell-input is-num', value: stu.lessonScore ?? '', placeholder: '0–100', onInput: (e) => { stu.lessonScore = e.target.value === '' ? '' : Number(e.target.value); touchSave(); } })]),
          el('td', {}, [el('input', { type: 'number', min: '0', max: '100', step: '0.5', className: 'j-cell-input is-num', dataset: { calcPlaceholder: `stu-total-${i}` }, value: stu.totalScore ?? '', placeholder: g.score === '' ? 'авто' : String(g.score), onInput: (e) => { stu.totalScore = e.target.value === '' ? '' : Number(e.target.value); touchSave(); } })]),
          el('td', { style: 'text-align:center;' }, [el('span', { className: 'j-grade-pill', dataset: { calc: `stu-level-${i}`, level: g.level }, textContent: g.label })]),
        ]);
      })),
    ]);

    panel.append(head, el('div', { className: 'j-table-wrap' }, [table]));
    return panel;
  }

  function renderReportSection(c) {
    const l = getLang();
    const st = computeStats(c);
    const wrap = el('div');

    // Districts Summary Table
    const dTable = el('table', { className: 'j-table j-dist-table' }, [
      el('thead', {}, [
        el('tr', {}, [
          el('th', { rowspan: '2', textContent: 'Аймак' }),
          el('th', { colspan: '4', textContent: 'Бишкек ш.' }),
          el('th', { colspan: '8', textContent: 'Чүй облусу' }),
          el('th', { rowspan: '2', textContent: 'Итого' }),
        ]),
        el('tr', {}, DISTRICTS.map((d) => el('th', { textContent: l === 'ru' ? d.shortRu : d.shortKy }))),
      ]),
      el('tbody', {}, [
        el('tr', {}, [
          el('th', { textContent: 'План' }),
          ...DISTRICTS.map((d) => el('td', {}, [el('input', { type: 'number', min: '0', className: 'j-cell-input is-num', value: c.districtsPlan?.[d.key] ?? '', placeholder: '0', onInput: (e) => { c.districtsPlan[d.key] = e.target.value === '' ? '' : Number(e.target.value); touchSave(); } })])),
          el('td', { className: 'is-total', dataset: { calc: 'dist-plan-total' }, style: 'text-align:center;font-weight:750' }),
        ]),
        el('tr', {}, [
          el('th', { textContent: l === 'ru' ? 'Факт' : 'Аткарылышы' }),
          ...DISTRICTS.map((d) => el('td', { style: 'text-align:center;font-weight:700', textContent: String(c.districtsDone?.[d.key] ?? 0) })),
          el('td', { className: 'is-total', dataset: { calc: 'dist-done-total' }, style: 'text-align:center;font-weight:750' }),
        ]),
      ]),
    ]);

    const pDist = el('section', { className: 'j-panel no-print' }, [
      el('div', { className: 'j-panel-head' }, [
        el('h3', { textContent: l === 'ru' ? 'Сводка по районам' : 'Аймактар боюнча жыйынтык' }),
        el('div', { className: 'j-panel-actions' }, [
          el('button', { type: 'button', className: 'button secondary compact', textContent: 'Excel (.xlsx)', onClick: () => downloadUserXlsx(targetUser()) }),
          el('button', { type: 'button', className: 'button primary compact', textContent: 'PDF', onClick: () => window.print() }),
        ]),
      ]),
      el('div', { className: 'j-table-wrap' }, [dTable]),
    ]);

    // Printable Sheet
    const fmtDate = (d) => (window.CHYI_XLSX?.formatDisplayDate?.(d) || d || '—');
    const pPrint = el('section', { className: 'j-panel' }, [
      el('div', { className: 'j-print-sheet' }, [
        el('div', { className: 'j-print-block' }, [
          el('h4', { textContent: `Чүй облустук билим берүү институту · ${c.tabName}` }),
          el('p', { style: 'text-align:center;', textContent: `${c.courseTitle || '—'} · Куратор: ${c.curator || '—'} (${fmtDate(c.startDate)} – ${fmtDate(c.endDate)})` }),
        ]),
        el('div', { className: 'j-print-block' }, [
          el('h4', { textContent: 'Угуучулар жана жыйынтык ведомосту' }),
          el('table', { className: 'j-print-table' }, [
            el('thead', {}, [el('tr', {}, [
              el('th', { textContent: '№' }),
              el('th', { textContent: 'Ф.И.О.' }),
              el('th', { textContent: 'Район' }),
              el('th', { textContent: 'Мектеп' }),
              el('th', { textContent: 'Катышты' }),
              el('th', { textContent: 'Тест' }),
              el('th', { textContent: 'Жалпы' }),
              el('th', { textContent: 'Деңгээли' }),
            ])]),
            el('tbody', {}, (c.listeners || []).map((s, i) => {
              const g = evalGrade(s);
              return el('tr', {}, [
                el('td', { style: 'text-align:center', textContent: String(i + 1) }),
                el('td', { textContent: s.name || '' }),
                el('td', { textContent: districtName(s.district, true) }),
                el('td', { textContent: s.school || '' }),
                el('td', { style: 'text-align:center', textContent: String((s.marks || []).filter((m) => m === '+').length) }),
                el('td', { style: 'text-align:center', textContent: String(s.testScore ?? '') }),
                el('td', { style: 'text-align:center;font-weight:700', textContent: String(g.score) }),
                el('td', { style: 'text-align:center', textContent: g.label }),
              ]);
            })),
          ]),
        ]),
        el('div', { className: 'j-print-block' }, [
          el('h4', { textContent: `Окуу жүктөмү: План ${st.wlPlanTotal} / Аткарылышы ${st.wlDoneTotal} саат (Консультация: ${st.consDone})` }),
          el('div', { className: 'j-signoff-box' }, [
            el('strong', { textContent: 'Директордун окуу-методикалык иштер боюнча орун басары' }),
            el('strong', { textContent: `___________________   ${c.deputyName || 'А.Сатинди'}` }),
          ]),
        ]),
      ]),
    ]);

    wrap.append(pDist, pPrint);
    return wrap;
  }

  function renderSection() {
    const host = document.querySelector('#section-content');
    const c = activeCourse();
    if (!host || !c) return;
    for (const b of document.querySelectorAll('#section-nav .j-section-btn')) {
      b.setAttribute('aria-selected', String(b.dataset.section === activeSection));
    }
    let node;
    if (activeSection === 'attendance') node = renderAttendanceSection(c);
    else if (activeSection === 'workload') node = renderWorkloadSection(c);
    else if (activeSection === 'exam') node = renderExamSection(c);
    else node = renderReportSection(c);
    host.replaceChildren(node);
    updateLiveCalcs();
  }

  function renderAdminCards() {
    const grid = document.querySelector('#admin-teacher-cards');
    if (!grid) return;
    const l = getLang();
    grid.replaceChildren(...Object.values(db.users || {}).map((u) => {
      const listenersSum = (u.courses || []).reduce((acc, c) => acc + (c.listeners || []).length, 0);
      const hoursSum = (u.courses || []).reduce((acc, c) => acc + computeStats(c).wlDoneTotal, 0);
      return el('article', { className: 'j-teacher-card' }, [
        el('h4', { textContent: u.fullName }),
        el('p', { textContent: `${u.position || ''} (${u.username})` }),
        el('p', { textContent: l === 'ru' ? `Курсов: ${u.courses.length} · Слушателей: ${listenersSum} · Часов: ${hoursSum}` : `Курстар: ${u.courses.length} · Угуучу: ${listenersSum} · Саат: ${hoursSum}` }),
        el('div', { className: 'j-panel-actions' }, [
          el('button', {
            type: 'button',
            className: 'button primary compact',
            textContent: l === 'ru' ? 'Открыть' : 'Ачуу',
            onClick: () => {
              inspectingUserKey = u.username === currentUserKey ? '' : u.username;
              activeCourseIdx = 0;
              document.querySelector('#admin-overview-panel').hidden = true;
              renderWorkspace();
            },
          }),
          el('button', { type: 'button', className: 'button secondary compact', textContent: 'Excel', onClick: () => downloadUserXlsx(u) }),
        ]),
      ]);
    }));
  }

  function renderWorkspace() {
    const auth = document.querySelector('#auth-view');
    const ws = document.querySelector('#workspace-view');
    const logged = db.users[currentUserKey] || null;
    if (!logged) {
      if (auth) auth.hidden = false;
      if (ws) ws.hidden = true;
      refreshEnrollmentCourses();
      return;
    }
    if (auth) auth.hidden = true;
    if (ws) ws.hidden = false;

    const shown = targetUser();
    const initials = (shown.fullName || 'М').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    document.querySelector('#teacher-avatar').textContent = initials;
    document.querySelector('#teacher-display-name').textContent = shown.fullName;
    document.querySelector('#teacher-display-meta').textContent = `${shown.position || ''} · ${(shown.courses || []).length} курс`;

    const isAdmin = logged.role === 'admin';
    document.querySelector('#admin-panel-btn').hidden = !isAdmin;
    document.querySelector('#cloud-settings-btn').hidden = !isAdmin;

    const ban = document.querySelector('#inspecting-banner');
    const btxt = document.querySelector('#inspecting-text');
    if (inspectingUserKey && inspectingUserKey !== currentUserKey) {
      ban.hidden = false;
      btxt.textContent = `${shown.fullName} · `;
    } else ban.hidden = true;

    renderCourseTabs();
    renderCourseMetaBar();
    renderSection();
  }

  function downloadUserXlsx(user) {
    if (!window.CHYI_XLSX || !user) return;
    const blob = window.CHYI_XLSX.buildWorkbookXlsx(user.courses || [], user.fullName);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(user.fullName || user.username).replace(/[^\p{L}\p{N}._-]+/gu, '_')}.xlsx`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  // --- Listener Self-Registration Dropdown Refresh ---
  async function refreshEnrollmentCourses() {
    const selectCourse = document.querySelector('#enroll-course');
    const selectDist = document.querySelector('#enroll-district');
    if (!selectCourse || !selectDist) return;

    const l = getLang();
    const curDist = selectDist.value;
    selectDist.replaceChildren(
      el('option', { value: '', textContent: l === 'ru' ? 'Выберите район' : 'Тандаңыз' }),
      ...DISTRICTS.map((d) => el('option', { value: d.key, textContent: l === 'ru' ? d.ru : d.ky })),
    );
    if (curDist) selectDist.value = curDist;

    const courses = await apiFetchPublicCourses();
    const preCourseId = new URLSearchParams(location.search).get('course') || '';
    if (!courses.length) {
      selectCourse.replaceChildren(el('option', { value: '', textContent: jt('noOpenCourses') }));
      return;
    }
    const matched = courses.find((item) => preCourseId && (preCourseId === item.courseId || preCourseId === `${item.teacherUsername}::${item.courseId}`));
    selectCourse.replaceChildren(...courses.map((item) => {
      const val = `${item.teacherUsername}::${item.courseId}`;
      const titlePart = item.courseTitle ? ` — ${item.courseTitle}` : '';
      return el('option', {
        value: val,
        textContent: `${item.tabName} (${item.curatorName})${titlePart}`,
      });
    }));
    if (matched) {
      selectCourse.value = `${matched.teacherUsername}::${matched.courseId}`;
    }
  }

  function applyJournalLanguage() {
    for (const node of document.querySelectorAll('[data-j]')) {
      const v = jt(node.dataset.j);
      if (v) node.textContent = v;
    }
    renderWorkspace();
  }

  function initEvents() {
    const tabLogin = document.querySelector('#tab-login-btn');
    const tabEnroll = document.querySelector('#tab-enroll-btn');
    const tabReg = document.querySelector('#tab-register-btn');
    const loginForm = document.querySelector('#login-form');
    const enrollForm = document.querySelector('#enroll-form');
    const regForm = document.querySelector('#register-form');

    function showAuthTab(mode) {
      tabLogin.setAttribute('aria-selected', String(mode === 'login'));
      tabEnroll.setAttribute('aria-selected', String(mode === 'enroll'));
      tabReg.setAttribute('aria-selected', String(mode === 'register'));
      loginForm.hidden = mode !== 'login';
      enrollForm.hidden = mode !== 'enroll';
      regForm.hidden = mode !== 'register';
      if (mode === 'enroll') refreshEnrollmentCourses();
    }

    tabLogin?.addEventListener('click', () => showAuthTab('login'));
    tabEnroll?.addEventListener('click', () => showAuthTab('enroll'));
    tabReg?.addEventListener('click', () => showAuthTab('register'));

    if (new URLSearchParams(location.search).get('enroll') === '1') {
      showAuthTab('enroll');
    }

    function wireForm(form, fn) {
      if (!form) return;
      const run = () => { if (typeof form.reportValidity !== 'function' || form.reportValidity()) fn(); };
      form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
      form.querySelector('[data-action="submit"]')?.addEventListener('click', run);
      form.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON') {
          e.preventDefault();
          run();
        }
      });
    }

    wireForm(loginForm, async () => {
      const username = document.querySelector('#login-username').value.trim();
      const pin = document.querySelector('#login-password').value;
      const pinHash = sha256(pin);
      const statusEl = document.querySelector('#login-status');
      statusEl.className = 'j-status-msg';
      statusEl.textContent = '';

      if (hasLocalApi) {
        const res = await fetch(`${apiBase}/api/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, pinHash }),
        });
        if (!res.ok) {
          statusEl.classList.add('is-error');
          statusEl.textContent = jt('invalidCreds');
          return;
        }
        const data = await res.json();
        db.users[data.teacher.username] = data.teacher;
        saveDb();
        currentUserKey = data.teacher.username;
        inspectingUserKey = '';
        activeCourseIdx = 0;
        safeSet(SESSION_KEY, currentUserKey);
        renderWorkspace();
        return;
      }

      if (getCloudUrl()) await apiPullAllTeachers().catch(() => {});
      const keyNorm = username.toLowerCase();
      const matched = Object.values(db.users).find((u) => u.username.toLowerCase() === keyNorm || u.fullName.toLowerCase() === keyNorm);
      if (!matched || matched.pinHash !== pinHash) {
        statusEl.classList.add('is-error');
        statusEl.textContent = jt('invalidCreds');
        return;
      }
      currentUserKey = matched.username;
      inspectingUserKey = '';
      activeCourseIdx = 0;
      safeSet(SESSION_KEY, currentUserKey);
      renderWorkspace();
    });

    wireForm(enrollForm, async () => {
      const statusEl = document.querySelector('#enroll-status');
      statusEl.className = 'j-status-msg';
      const [teacherUsername, courseId] = String(document.querySelector('#enroll-course').value || '').split('::');
      const fullName = document.querySelector('#enroll-fullname').value.trim();
      const district = document.querySelector('#enroll-district').value;
      const school = document.querySelector('#enroll-school').value.trim();
      if (!teacherUsername || !courseId || !fullName || !district || !school) return;

      try {
        const res = await apiRegisterListener({ teacherUsername, courseId, fullName, district, school });
        statusEl.classList.add('is-ok');
        statusEl.textContent = res.alreadyRegistered ? jt('enrollDuplicate') : jt('enrollOk');
        document.querySelector('#enroll-fullname').value = '';
        document.querySelector('#enroll-school').value = '';
      } catch (err) {
        statusEl.classList.add('is-error');
        statusEl.textContent = err.message;
      }
    });

    wireForm(regForm, async () => {
      const fullName = document.querySelector('#reg-fullname').value.trim();
      const position = document.querySelector('#reg-position').value.trim() || 'Куратор';
      const role = document.querySelector('#reg-role').value === 'admin' ? 'admin' : 'teacher';
      const username = document.querySelector('#reg-username').value.trim().toLowerCase();
      const pinHash = sha256(document.querySelector('#reg-password').value);
      const statusEl = document.querySelector('#reg-status');
      statusEl.className = 'j-status-msg';

      if (hasLocalApi) {
        const res = await fetch(`${apiBase}/api/register-teacher`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, fullName, position, role, pinHash }),
        });
        if (!res.ok) {
          statusEl.classList.add('is-error');
          statusEl.textContent = jt('userExists');
          return;
        }
        const data = await res.json();
        db.users[data.teacher.username] = data.teacher;
        saveDb();
        currentUserKey = data.teacher.username;
        inspectingUserKey = '';
        activeCourseIdx = 0;
        safeSet(SESSION_KEY, currentUserKey);
        renderWorkspace();
        return;
      }

      if (getCloudUrl()) await apiPullAllTeachers().catch(() => {});
      if (db.users[username]) {
        statusEl.classList.add('is-error');
        statusEl.textContent = jt('userExists');
        return;
      }
      db.users[username] = {
        username,
        fullName,
        position,
        role,
        pinHash,
        updatedAt: new Date().toISOString(),
        courses: Array.from({ length: 10 }, (_, i) => createEmptyCourse(i + 1, fullName)),
      };
      saveDb();
      currentUserKey = username;
      inspectingUserKey = '';
      activeCourseIdx = 0;
      safeSet(SESSION_KEY, currentUserKey);
      apiSaveTeacher(db.users[username]).catch(() => {});
      renderWorkspace();
    });

    document.querySelector('#section-nav')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.j-section-btn');
      if (!btn) return;
      activeSection = btn.dataset.section;
      renderSection();
    });

    document.querySelector('#copy-enroll-link-btn')?.addEventListener('click', async () => {
      const u = targetUser();
      const c = activeCourse();
      if (!u || !c) return;
      const url = new URL(location.href);
      url.search = '';
      url.searchParams.set('enroll', '1');
      url.searchParams.set('course', c.id);
      try { await navigator.clipboard.writeText(url.href); } catch {}
      const ind = document.querySelector('#save-indicator');
      if (ind) {
        ind.textContent = jt('linkCopied');
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => { if (ind) ind.textContent = ''; }, 2500);
      }
    });

    document.querySelector('#export-xlsx-btn')?.addEventListener('click', () => downloadUserXlsx(targetUser()));
    document.querySelector('#print-journal-btn')?.addEventListener('click', () => {
      activeSection = 'report';
      renderSection();
      setTimeout(() => window.print(), 80);
    });

    document.querySelector('#import-xlsx-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file || !window.CHYI_XLSX) return;
      try {
        const parsed = await window.CHYI_XLSX.parseWorkbookXlsx(await file.arrayBuffer());
        const courses = parsed.map((c) => ({
          ...c,
          listeners: (c.listeners || []).filter((s) =>
            (s.name || '').trim() || s.district || (s.school || '').trim() ||
            (s.marks || []).some(Boolean) || s.testScore !== '' || s.lessonScore !== '' || s.totalScore !== ''
          ),
        }));
        const u = targetUser();
        if (!u) return;
        u.courses = courses;
        activeCourseIdx = 0;
        touchSave(true);
        renderWorkspace();
      } catch (err) {
        alert(err.message);
      }
    });

    document.querySelector('#admin-panel-btn')?.addEventListener('click', async () => {
      await apiPullAllTeachers().catch(() => {});
      renderAdminCards();
      const panel = document.querySelector('#admin-overview-panel');
      panel.hidden = !panel.hidden;
    });
    document.querySelector('#close-admin-panel-btn')?.addEventListener('click', () => {
      document.querySelector('#admin-overview-panel').hidden = true;
    });
    document.querySelector('#stop-inspecting-btn')?.addEventListener('click', () => {
      inspectingUserKey = '';
      activeCourseIdx = 0;
      renderWorkspace();
    });
    document.querySelector('#logout-btn')?.addEventListener('click', () => {
      currentUserKey = '';
      inspectingUserKey = '';
      safeRemove(SESSION_KEY);
      renderWorkspace();
    });

    document.querySelector('#cloud-settings-btn')?.addEventListener('click', () => {
      document.querySelector('#cloud-url-input').value = getCloudUrl();
      document.querySelector('#cloud-test-status').textContent = '';
      document.querySelector('#cloud-dialog')?.showModal();
    });
    document.querySelector('#cloud-save-btn')?.addEventListener('click', async () => {
      const url = document.querySelector('#cloud-url-input').value.trim();
      setCloudUrl(url);
      await detectBackend();
      if (hasLocalApi || url) await apiPullAllTeachers().catch(() => {});
      document.querySelector('#cloud-test-status').textContent = jt('savedNow');
      renderWorkspace();
    });
    document.querySelector('#cloud-clear-btn')?.addEventListener('click', () => {
      setCloudUrl('');
      document.querySelector('#cloud-url-input').value = '';
      document.querySelector('#cloud-dialog')?.close();
    });
    for (const btn of document.querySelectorAll('[data-close-dialog]')) {
      btn.addEventListener('click', () => document.getElementById(btn.dataset.closeDialog)?.close());
    }
  }

  document.addEventListener('chyi-language', applyJournalLanguage);

  (async function boot() {
    await detectBackend();
    if (hasLocalApi || getCloudUrl()) {
      await apiPullAllTeachers().catch(() => {});
    }
    initEvents();
    applyJournalLanguage();
  }());
}());
