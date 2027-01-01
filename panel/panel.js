// Separate Admin Panel for ЧОББИ (no hardcoded credentials; server-side auth via AdminSite.gs)
(function () {
  var API_KEY = 'chyi_admin_api_url';
  var TOKEN_KEY = 'chyi_admin_token';
  var DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbwO-IPPgI-Oe0hm0iKqtNMy3YR-lqx3Jtpuiguzwa2tas_iVEEZDXW3HYyOw0a1udWfgQ/exec'; // Optionally set deployed AdminSite.gs URL after first deploy

  var state = {
    lang: 'ky',
    section: 'reports',
    token: '',
    login: '',
    apiUrl: '',
    news: [],
    events: [],
    courses: [],
    normative: [],
    contact: [],
    media: [],
    teachers: [],
    teacherFilter: 'all',
    teacherCourse: '',
    teacherQuery: '',
    newsQuery: '',
    normSubject: '',
    reportData: null,
    reportLoading: false,
    reportError: '',
    reportNotDeployed: false,
    reportFilters: { dateFrom: '', dateTo: '', district: '', course: '' },
    reportTimer: null
  };

  var T = {
    ky: {
      brandSub: 'Чүй облустук билим берүү институту',
      loginTitle: 'Админ панель',
      loginDesc: 'Сайттын мазмунун, отчётторду жана электрондук журналды башкаруу үчүн кириңиз.',
      tabAdmin: '🛡️ Админ',
      tabTeacher: '👨‍🏫 Мугалим',
      teacherLoginDesc: 'Институттун окутуучулары үчүн электрондук журналга кирүү. Аккаунтту администрация ачып берет.',
      teacherLoginBtn: 'Журналга кирүү',
      loginLabel: 'Логин',
      passLabel: 'Сыр сөз',
      apiSetupSummary: '⚙ Сервер дареги (Apps Script Web App URL)',
      apiUrlLabel: 'Web App URL',
      apiUrlHint: 'Бир жолу жазылат жана ушул браузерде сакталат.',
      loginBtn: 'Кирүү',
      checkServerBtn: 'Туташууну текшерүү',
      firstSetupTitle: 'Биринчи жолу орнотуу',
      firstSetupDesc: 'Администратордун логинин жана сыр сөзүн түзүңүз. Бул орнотуу бир гана жолу жасалат.',
      newPassLabel: 'Жаңы сыр сөз (кеминде 8 белги)',
      confirmPassLabel: 'Жаңы сыр сөздү кайталаңыз',
      firstSetupBtn: 'Сактоо жана кирүү',
      changePassBtn: '🔑 Сыр сөздү өзгөртүү',
      openSite: 'Сайтты ачуу ↗',
      panelLabel: 'Админ панель',
      navDashboard: 'Сайттын абалы',
      navNews: 'Жарыялар',
      navEvents: 'Иш-чаралар',
      navCourses: 'Курстар',
      navNormative: 'Документтер',
      navTeachers: 'Угуучу мугалимдер',
      navJournal: 'Электрондук журнал',
      navReports: 'Башкы такта',
      navContact: 'Байланыш',
      navMedia: 'Медиа',
      viewPublicSite: '🌐 Сайтты көрүү ↗',
      openContentSheet: '📄 «Сайт мазмуну» таблицасы ↗',
      settingsBtn: '⚙ Туташтыруу / Сыр сөз',
      logoutBtn: '🚪 Чыгуу',
      refreshBtn: '↻ Жаңыртуу',
      cancelBtn: 'Жокко чыгаруу',
      saveBtn: 'Сактоо',
      synced: '● Синхрондолду',
      demoMode: '● Демо / Локалдык текшерүү',
      published: 'Жарыяланган',
      hidden: 'Жашырылган',
      addNews: '+ Жаңы жарыя',
      addEvent: '+ Жаңы иш-чара',
      addNorm: '+ Жаңы документ',
      edit: 'Өзгөртүү',
      del: 'Өчүрүү',
      hide: 'Жашыруу',
      show: 'Көрсөтүү',
      approve: '✓ Бөгөттөн чыгаруу',
      disable: '✕ Бөгөттөө',
      statusPending: 'Ачык',
      statusApproved: 'Ачык',
      statusDisabled: 'Өчүрүлгөн',
      all: 'Баары',
      searchPlaceholder: 'Аты, ПИН, район же мектеп боюнча издөө…',
      savedOk: 'Сакталды ✓ Сайтта дароо жаңырат.',
      deletedOk: 'Өчүрүлдү ✓',
      statusUpdated: 'Угуучу мугалимдин кирүү абалы жаңыртылды ✓'
    },
    ru: {
      brandSub: 'Чуйский областной институт образования',
      loginTitle: 'Админ-панель',
      loginDesc: 'Войдите для управления контентом сайта, отчётами и электронным журналом.',
      tabAdmin: '🛡️ Админ',
      tabTeacher: '👨‍🏫 Учитель',
      teacherLoginDesc: 'Вход в электронный журнал для преподавателей института. Аккаунт создаёт администрация.',
      teacherLoginBtn: 'Войти в журнал',
      loginLabel: 'Логин',
      passLabel: 'Пароль',
      apiSetupSummary: '⚙ Адрес сервера (Apps Script Web App URL)',
      apiUrlLabel: 'Web App URL',
      apiUrlHint: 'Вводится один раз и сохраняется в этом браузере.',
      loginBtn: 'Войти',
      checkServerBtn: 'Проверить подключение',
      firstSetupTitle: 'Первоначальная настройка',
      firstSetupDesc: 'Создайте логин и пароль администратора. Эта настройка выполняется только один раз.',
      newPassLabel: 'Новый пароль (минимум 8 символов)',
      confirmPassLabel: 'Повторите новый пароль',
      firstSetupBtn: 'Сохранить и войти',
      changePassBtn: '🔑 Изменить пароль',
      openSite: 'Открыть сайт ↗',
      panelLabel: 'Админ-панель',
      navDashboard: 'Состояние сайта',
      navNews: 'Объявления',
      navEvents: 'Мероприятия',
      navCourses: 'Курсы',
      navNormative: 'Документы',
      navTeachers: 'Слушатели-учителя',
      navJournal: 'Электронный журнал',
      navReports: 'Главная панель',
      navContact: 'Контакты',
      navMedia: 'Медиа',
      viewPublicSite: '🌐 Открыть сайт ↗',
      openContentSheet: '📄 Таблица «Сайт мазмуну» ↗',
      settingsBtn: '⚙ Подключение / Пароль',
      logoutBtn: '🚪 Выйти',
      refreshBtn: '↻ Обновить',
      cancelBtn: 'Отмена',
      saveBtn: 'Сохранить',
      synced: '● Синхронизировано',
      demoMode: '● Демо / Локальный тест',
      published: 'Опубликовано',
      hidden: 'Скрыто',
      addNews: '+ Новое объявление',
      addEvent: '+ Новое мероприятие',
      addNorm: '+ Новый документ',
      edit: 'Изменить',
      del: 'Удалить',
      hide: 'Скрыть',
      show: 'Показать',
      approve: '✓ Разблокировать',
      disable: '✕ Заблокировать',
      statusPending: 'Открыт',
      statusApproved: 'Открыт',
      statusDisabled: 'Отключён',
      all: 'Все',
      searchPlaceholder: 'Поиск по ФИО, ПИН, району или школе…',
      savedOk: 'Сохранено ✓ Сразу отобразится на сайте.',
      deletedOk: 'Удалено ✓',
      statusUpdated: 'Статус доступа слушателя-учителя обновлён ✓'
    }
  };

  function tr(key) {
    return (T[state.lang] && T[state.lang][key]) || (T.ky[key]) || key;
  }

  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 3200);
  }

  function applyLang() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-t]').forEach(function (el) {
      var k = el.getAttribute('data-t');
      if (T[state.lang] && T[state.lang][k]) el.textContent = T[state.lang][k];
    });
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.classList.toggle('is-active', b.dataset.lang === state.lang);
    });
    if (!$('app-view').hidden) renderSection();
  }

  function getSavedApiUrl() {
    try {
      return localStorage.getItem(API_KEY) || DEFAULT_API_URL;
    } catch (e) {
      return DEFAULT_API_URL;
    }
  }

  function apiCall(action, payload) {
    // Support local headless testing mock
    if (window.__CHYI_PANEL_MOCK__) {
      return Promise.resolve(window.__CHYI_PANEL_MOCK__(action, payload || {}));
    }
    var url = state.apiUrl || getSavedApiUrl();
    if (!url) {
      return Promise.reject(new Error(
        state.lang === 'ru'
          ? 'Сначала укажите Web App URL в разделе «Сервер дареги».'
          : 'Адегенде «Сервер дареги» бөлүмүнө Apps Script Web App URL дарегин жазыңыз.'
      ));
    }
    var body = Object.assign({ action: action, token: state.token }, payload || {});
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body)
    })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        if (data && data.code === 'UNAUTHORIZED') {
          logout(true);
          throw new Error(data.error || 'Unauthorized');
        }
        if (!data || !data.ok) {
          var apiErr = new Error((data && data.error) || 'Сервер катасы');
          apiErr.code = (data && data.code) || '';
          throw apiErr;
        }
        return data;
      });
  }

  function loadAllData() {
    $('sync-status').textContent = state.lang === 'ru' ? '↻ Загрузка…' : '↻ Жүктөлүүдө…';
    return Promise.all([
      apiCall('admin_list_all'),
      apiCall('admin_list_teachers').catch(function () { return { ok: true, teachers: [] }; })
    ]).then(function (res) {
      var all = res[0];
      var tch = res[1];
      state.news = all.news || [];
      state.events = all.events || [];
      state.courses = all.courses || [];
      state.normative = all.normative || [];
      state.contact = all.contact || [];
      state.media = Array.isArray(all.media) ? all.media : [];
      state.teachers = tch.teachers || [];
      updateBadges();
      $('sync-status').textContent = window.__CHYI_PANEL_MOCK__ ? tr('demoMode') : tr('synced');
      $('sync-status').classList.toggle('is-warn', !!window.__CHYI_PANEL_MOCK__);
      renderSection();
    }).catch(function (err) {
      $('sync-status').textContent = '⚠ ' + err.message;
      $('sync-status').classList.add('is-warn');
      toast(err.message);
    });
  }

  function updateBadges() {
    $('badge-news').textContent = String(state.news.length);
    $('badge-events').textContent = String(state.events.length);
    $('badge-normative').textContent = String(state.normative.length);
    var totalCourses = (window.CHYI_DEPARTMENTS || []).reduce(function (s, d) { return s + d.courses.length; }, 0) || 21;
    $('badge-courses').textContent = String(totalCourses);
    var bm = $('badge-media');
    if (bm) bm.textContent = String(state.media.length);
    var bp = $('badge-pending');
    if (bp) { bp.textContent = '0'; bp.hidden = true; }
  }

  function switchSection(sec) {
    state.section = sec;
    document.querySelectorAll('.nav-item').forEach(function (b) {
      b.classList.toggle('is-active', b.dataset.section === sec);
    });
    var titleKey = {
      dashboard: 'navDashboard', news: 'navNews', events: 'navEvents',
      courses: 'navCourses', normative: 'navNormative', teachers: 'navTeachers', reports: 'navReports', contact: 'navContact', media: 'navMedia', journal: 'navJournal'
    }[sec] || 'navReports';
    $('section-heading').textContent = tr(titleKey);
    $('sidebar').classList.remove('is-open');
    if (sec === 'journal') {
      startJournalAutoRefresh();
      if (!state.journalData && !state.journalLoading) loadJournal(false);
    } else {
      stopJournalAutoRefresh();
    }
    if (sec === 'reports' && !state.journalData && !state.journalLoading) loadJournal(false);
    if (sec === 'reports') {
      startReportAutoRefresh();
      if (!state.reportData && !state.reportLoading) loadReport(false);
    } else {
      stopReportAutoRefresh();
    }
    renderSection();
  }

  function renderSection() {
    var root = $('content-area');
    if (state.section === 'reports' && state.token && !$('app-view').hidden) {
      if (!state.reportTimer) startReportAutoRefresh();
      if (!state.journalData && !state.journalLoading && !state.journalError) loadJournal(false);
      if (!state.reportData && !state.reportLoading && !state.reportNotDeployed && !state.reportError) { loadReport(false); return; }
    }
    root.classList.toggle('is-reports', state.section === 'reports');
    if (state.section === 'dashboard') renderDashboard(root);
    else if (state.section === 'news') renderNews(root);
    else if (state.section === 'events') renderEvents(root);
    else if (state.section === 'courses') renderCourses(root);
    else if (state.section === 'normative') renderNormative(root);
    else if (state.section === 'teachers') renderTeachers(root);
    else if (state.section === 'reports') renderReports(root);
    else if (state.section === 'contact') renderContact(root);
    else if (state.section === 'media') renderMedia(root);
    else if (state.section === 'journal') renderJournal(root);
  }

  function renderDashboard(root) {
    var activeNews = state.news.filter(function (x) { return x.active !== false; }).length;
    var activeEvents = state.events.filter(function (x) { return x.active !== false; }).length;
    var disabledTeachers = state.teachers.filter(function (t) { return t.status === 'Өчүрүлгөн'; }).length;
    var activeTeachers = state.teachers.length - disabledTeachers;
    var hiddenCourses = state.courses.filter(function (c) { return c.visible === false; }).length;

    root.innerHTML =
      '<div class="kpi-grid">' +
        '<div class="kpi-card" data-go="news"><div class="kpi-label">📰 ' + esc(tr('navNews')) + '</div><div class="kpi-value">' + activeNews + '</div><div class="kpi-sub">Жалпы: ' + state.news.length + '</div></div>' +
        '<div class="kpi-card" data-go="events"><div class="kpi-label">📅 ' + esc(tr('navEvents')) + '</div><div class="kpi-value">' + activeEvents + '</div><div class="kpi-sub">Жалпы: ' + state.events.length + '</div></div>' +
        '<div class="kpi-card" data-go="teachers"><div class="kpi-label">👩‍🏫 ' + esc(L('Угуучу мугалимдер', 'Слушатели-учителя')) + '</div><div class="kpi-value" style="color:#138a55">' + activeTeachers + '</div><div class="kpi-sub">' + esc(L('Жалпы: ', 'Всего: ')) + state.teachers.length + (disabledTeachers ? esc(L(' · Өчүрүлгөн: ', ' · Отключены: ')) + disabledTeachers : '') + '</div></div>' +
        '<div class="kpi-card" data-go="courses"><div class="kpi-label">🎓 ' + esc(tr('navCourses')) + '</div><div class="kpi-value">' + (21 - hiddenCourses) + '</div><div class="kpi-sub">Жашырылган: ' + hiddenCourses + '</div></div>' +
        '<div class="kpi-card" data-go="normative"><div class="kpi-label">📚 ' + esc(tr('navNormative')) + '</div><div class="kpi-value">' + state.normative.length + '</div><div class="kpi-sub">Кошумча документтер</div></div>' +
      '</div>' +
      '<div class="panel-card">' +
        '<h3 style="margin:0 0 14px;font-weight:800">Ыкчам аракеттер</h3>' +
        '<div class="quick-grid">' +
          '<button type="button" class="btn btn-yellow" id="qa-news">' + esc(tr('addNews')) + '</button>' +
          '<button type="button" class="btn btn-violet" id="qa-event">' + esc(tr('addEvent')) + '</button>' +
          '<button type="button" class="btn btn-outline" id="qa-norm">' + esc(tr('addNorm')) + '</button>' +
          '<button type="button" class="btn btn-outline" id="qa-teachers">👩‍🏫 ' + esc(L('Угуучу мугалимдер', 'Слушатели-учителя')) + ' (' + state.teachers.length + ')</button>' +
        '</div>' +
      '</div>';

    root.querySelectorAll('[data-go]').forEach(function (c) {
      c.addEventListener('click', function () { switchSection(c.dataset.go); });
    });
    $('qa-news').onclick = function () { switchSection('news'); openNewsModal(); };
    $('qa-event').onclick = function () { switchSection('events'); openEventModal(); };
    $('qa-norm').onclick = function () { switchSection('normative'); openNormModal(); };
    $('qa-teachers').onclick = function () { switchSection('teachers'); };
  }


  /* ==================== MEDIA: images & video links ==================== */
  var mediaUploadBusy = 0;

  function driveImageUrl(u, size) {
    var s = String(u || '').trim();
    var m = /(?:drive\.google\.com\/(?:file\/d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=|thumbnail\?(?:[^#]*&)?id=)|docs\.google\.com\/(?:uc|file\/d\/)\??(?:[^#]*&)?id=)([a-zA-Z0-9_-]{10,})/.exec(s);
    if (!m) m = /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/.exec(s);
    if (m) return 'https://lh3.googleusercontent.com/d/' + m[1] + '=w' + (size || 1600);
    return s;
  }

  function safeHttp(u) {
    var s = String(u || '').trim();
    if (!s) return '';
    try {
      var p = new URL(s, location.href);
      return /^https?:$/.test(p.protocol) ? p.href : '';
    } catch (e) { return ''; }
  }

  function parseVideoLink(raw) {
    var s = safeHttp(raw);
    if (!s) return null;
    var u;
    try { u = new URL(s); } catch (e) { return null; }
    var host = u.hostname.replace(/^(www|m|mobile)\./, '').toLowerCase();
    var path = u.pathname;
    var m;
    if (host === 'youtu.be') {
      m = /^\/([A-Za-z0-9_-]{11})/.exec(path);
      if (m) return { provider: 'youtube', id: m[1], label: 'YouTube' };
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      m = /^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})/.exec(path);
      var v = u.searchParams.get('v');
      if (!m && v && /^[A-Za-z0-9_-]{11}$/.test(v)) m = [null, v];
      if (m) return { provider: 'youtube', id: m[1], label: 'YouTube' };
    }
    if (host === 'instagram.com' || host === 'instagr.am') {
      m = /^\/(?:[A-Za-z0-9_.]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/.exec(path);
      if (m) return { provider: 'instagram', id: m[2], kind: m[1] === 'reels' ? 'reel' : m[1], label: 'Instagram' };
    }
    if (host === 'tiktok.com') {
      m = /\/video\/(\d+)/.exec(path) || /^\/(?:embed(?:\/v2)?|v)\/(\d+)/.exec(path);
      if (m) return { provider: 'tiktok', id: m[1], label: 'TikTok' };
      if (host === 'tiktok.com' && /^\/t\//.test(path)) return { provider: 'tiktok', id: '', label: 'TikTok' };
    }
    if (host === 'vm.tiktok.com' || host === 'vt.tiktok.com') return { provider: 'tiktok', id: '', label: 'TikTok' };
    if (host === 'facebook.com' || host === 'fb.watch' || host === 'fb.com' || host === 'web.facebook.com') {
      return { provider: 'facebook', id: s, label: 'Facebook' };
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      m = /\/(?:video\/)?(\d+)/.exec(path);
      if (m) return { provider: 'vimeo', id: m[1], label: 'Vimeo' };
    }
    return { provider: 'link', id: '', label: '' };
  }

  function videoHintHtml(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    var info = parseVideoLink(s);
    if (!info) return '<span class="vh-bad">⚠ ' + esc(L('Шилтеме туура эмес (https:// менен башталышы керек).', 'Неверная ссылка (должна начинаться с https://).')) + '</span>';
    if (info.provider === 'link' || (info.provider === 'tiktok' && !info.id)) {
      return '<span class="vh-warn">↗ ' + esc(L('Бул шилтеме таанылган жок — сайтта «Видеону көрүү ↗» шилтемеси катары чыгат.', 'Ссылка не распознана — на сайте появится ссылка «Смотреть видео ↗».')) + '</span>';
    }
    return '<span class="vh-ok">✓ ' + esc(info.label) + ' · ' + esc(L('сайтта видео ойноткуч болуп чыгат', 'на сайте появится видеоплеер')) + '</span>';
  }

  function imageFieldHtml(name, value, label) {
    var v = String(value || '');
    return '<div class="media-field" data-image-field="' + esc(name) + '">' +
      '<span class="media-label">' + esc(label || L('Сүрөт', 'Изображение')) + '</span>' +
      '<div class="media-preview"' + (v ? '' : ' hidden') + '><img src="' + esc(driveImageUrl(v, 400)) + '" alt=""></div>' +
      '<div class="media-actions">' +
        '<label class="btn btn-outline btn-sm media-upload-btn">📁 ' + esc(L('Сүрөт жүктөө', 'Загрузить изображение')) +
          '<input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" class="media-file" hidden></label>' +
        '<button type="button" class="btn btn-outline btn-sm media-clear"' + (v ? '' : ' hidden') + '>✕ ' + esc(L('Сүрөттү алып салуу', 'Убрать изображение')) + '</button>' +
      '</div>' +
      '<label class="field"><span>' + esc(L('же сүрөт шилтемеси (URL)', 'или ссылка на изображение (URL)')) + '</span>' +
        '<input name="' + esc(name) + '" type="url" class="media-url" value="' + esc(v) + '" placeholder="https://..."></label>' +
      '<p class="hint media-status">' + esc(L('JPG, PNG же WEBP. Сүрөт өзү кичирейтилип, Google Drive\'дагы «ЧОББИ — Сайт сүрөттөрү» папкасына сакталат.', 'JPG, PNG или WEBP. Изображение уменьшается и сохраняется в папку «ЧОББИ — Сайт сүрөттөрү» на Google Drive.')) + '</p>' +
    '</div>';
  }

  function videoFieldHtml(name, value, required) {
    var v = String(value || '');
    return '<div class="media-field video-field">' +
      '<label class="field"><span>🎬 ' + esc(required ? L('Видео шилтеме *', 'Ссылка на видео *') : L('Видео шилтеме (милдеттүү эмес)', 'Ссылка на видео (необязательно)')) + '</span>' +
        '<input name="' + esc(name) + '" type="url" class="video-url" value="' + esc(v) + '" placeholder="https://youtu.be/... же Instagram, TikTok, Facebook, Vimeo"></label>' +
      '<p class="hint video-detect">' + (v ? videoHintHtml(v) : esc(L('YouTube, Instagram, TikTok, Facebook, Vimeo. Видео файл жүктөлбөйт — шилтеме гана коюлат.', 'YouTube, Instagram, TikTok, Facebook, Vimeo. Видеофайл не загружается — добавляется только ссылка.'))) + '</p>' +
    '</div>';
  }

  function compressImageFile(file) {
    return new Promise(function (resolve, reject) {
      var typeOk = /^image\/(jpeg|jpg|png|webp)$/i.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name || '');
      if (!typeOk) { reject(new Error(L('JPG, PNG же WEBP сүрөт тандаңыз.', 'Выберите изображение JPG, PNG или WEBP.'))); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var max = 1600;
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          var scale = Math.min(1, max / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
          var canvas = document.createElement('canvas');
          canvas.width = cw; canvas.height = ch;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, 0, 0, cw, ch);
          var dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          URL.revokeObjectURL(url);
          resolve(dataUrl);
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error(L('Сүрөттү окуу мүмкүн болгон жок.', 'Не удалось прочитать изображение.'))); };
      img.src = url;
    });
  }

  function uploadErrorText(err) {
    var msg = String(err && err.message || err || '');
    if (/Unknown action/i.test(msg)) {
      return L('Сервер али жаңыртыла элек: сүрөт жүктөө сервер жаңыртылгандан кийин иштейт. Азырынча сүрөт шилтемесин (URL) койсоңуз болот.', 'Сервер ещё не обновлён: загрузка изображений заработает после обновления сервера. Пока можно указать ссылку (URL) на изображение.');
    }
    return L('Сүрөт жүктөлгөн жок: ', 'Изображение не загружено: ') + msg;
  }

  function setImagePreview(field, url) {
    var prev = field.querySelector('.media-preview');
    var img = prev.querySelector('img');
    var clear = field.querySelector('.media-clear');
    if (url) {
      img.src = driveImageUrl(url, 400);
      prev.hidden = false;
      clear.hidden = false;
    } else {
      img.removeAttribute('src');
      prev.hidden = true;
      clear.hidden = true;
    }
  }

  function bindMediaFields(root) {
    root = root || $('modal-body');
    root.querySelectorAll('[data-image-field]').forEach(function (field) {
      if (field.dataset.bound) return;
      field.dataset.bound = '1';
      var input = field.querySelector('.media-url');
      var fileInput = field.querySelector('.media-file');
      var status = field.querySelector('.media-status');
      var prevImg = field.querySelector('.media-preview img');
      prevImg.onerror = function () { field.querySelector('.media-preview').classList.add('is-broken'); };
      prevImg.onload = function () { field.querySelector('.media-preview').classList.remove('is-broken'); };
      input.addEventListener('input', function () { setImagePreview(field, input.value.trim()); });
      field.querySelector('.media-clear').onclick = function () {
        input.value = '';
        setImagePreview(field, '');
        status.textContent = L('Сүрөт алынып салынды. Сактоону унутпаңыз.', 'Изображение убрано. Не забудьте сохранить.');
      };
      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        fileInput.value = '';
        if (!file) return;
        status.textContent = L('Сүрөт даярдалууда…', 'Подготовка изображения…');
        mediaUploadBusy++;
        compressImageFile(file).then(function (dataUrl) {
          status.textContent = L('Сүрөт жүктөлүүдө…', 'Загрузка изображения…');
          field.querySelector('.media-preview').hidden = false;
          field.querySelector('.media-preview img').src = dataUrl;
          return apiCall('admin_upload_image', { name: file.name || 'image.jpg', mimeType: 'image/jpeg', data: dataUrl.split(',')[1] });
        }).then(function (res) {
          if (!res || !res.url) throw new Error(L('Сервер сүрөттүн дарегин кайтарган жок.', 'Сервер не вернул адрес изображения.'));
          input.value = res.url;
          setImagePreview(field, res.url);
          status.textContent = L('✓ Сүрөт жүктөлдү. Эми «Сактоо» баскычын басыңыз.', '✓ Изображение загружено. Теперь нажмите «Сохранить».');
        }).catch(function (err) {
          status.textContent = '⚠ ' + uploadErrorText(err);
          setImagePreview(field, input.value.trim());
        }).then(function () { mediaUploadBusy = Math.max(0, mediaUploadBusy - 1); });
      });
    });
    root.querySelectorAll('.video-url').forEach(function (inp) {
      if (inp.dataset.bound) return;
      inp.dataset.bound = '1';
      inp.addEventListener('input', function () {
        var out = inp.closest('.video-field').querySelector('.video-detect');
        out.innerHTML = inp.value.trim() ? videoHintHtml(inp.value) : '';
      });
    });
  }

  function checkMediaBeforeSave(fd, videoNames) {
    if (mediaUploadBusy > 0) throw new Error(L('Сүрөт жүктөлүп жатат, бир аз күтө туруңуз.', 'Изображение загружается, подождите немного.'));
    (videoNames || []).forEach(function (n) {
      var v = String(fd.get(n) || '').trim();
      if (v && !safeHttp(v)) throw new Error(L('Видео шилтемеси туура эмес (https:// менен башталышы керек).', 'Неверная ссылка на видео (должна начинаться с https://).'));
    });
  }

  function cleanImageValue(v) {
    var s = String(v || '').trim();
    if (s && !safeHttp(s)) throw new Error(L('Сүрөт шилтемеси туура эмес (https:// менен башталышы керек).', 'Неверная ссылка на изображение (должна начинаться с https://).'));
    return s;
  }

  /* ==================== NEWS ==================== */
  function renderNews(root) {
    var q = state.newsQuery.toLowerCase();
    var items = state.news.filter(function (x) {
      if (!q) return true;
      return (x.title_ky + ' ' + x.title_ru + ' ' + x.text_ky).toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });

    root.innerHTML =
      '<div class="panel-card">' +
        '<div class="toolbar">' +
          '<div class="toolbar-filters"><input id="news-q" type="search" placeholder="Жарыя издөө…" value="' + esc(state.newsQuery) + '"></div>' +
          '<button type="button" class="btn btn-yellow" id="btn-add-news">' + esc(tr('addNews')) + '</button>' +
        '</div>' +
        '<div class="item-list" id="news-list">' +
          (items.length ? items.map(function (it) {
            var active = it.active !== false;
            return '<div class="item-row' + (active ? '' : ' is-hidden') + '">' +
              (it.image_url ? '<img class="item-thumb" src="' + esc(driveImageUrl(it.image_url, 400)) + '" alt="">' : '') +
              '<div class="item-main">' +
                '<div class="item-head">' +
                  '<span class="pill ' + (active ? 'pill-ok' : 'pill-muted') + '">' + esc(active ? tr('published') : tr('hidden')) + '</span>' +
                  '<span class="item-meta">' + esc(it.date || '') + (it.source_ky ? ' · ' + esc(it.source_ky) : '') + '</span>' +
                  (it.video_url ? '<span class="pill pill-media">🎬 ' + esc(L('Видео', 'Видео')) + '</span>' : '') +
                '</div>' +
                '<h4 class="item-title">' + esc(it.title_ky || it.title_ru) + '</h4>' +
                '<p class="item-desc">' + esc(it.text_ky || it.text_ru) + '</p>' +
              '</div>' +
              '<div class="item-actions">' +
                '<button type="button" class="btn btn-outline btn-sm" data-act="toggle" data-id="' + esc(it.id) + '">' + esc(active ? tr('hide') : tr('show')) + '</button>' +
                '<button type="button" class="btn btn-outline btn-sm" data-act="edit" data-id="' + esc(it.id) + '">' + esc(tr('edit')) + '</button>' +
                '<button type="button" class="btn btn-danger btn-sm" data-act="del" data-id="' + esc(it.id) + '">' + esc(tr('del')) + '</button>' +
              '</div>' +
            '</div>';
          }).join('') : '<div class="empty-state">Азырынча жаңы жарыя жок. «+ Жаңы жарыя» баскычын басып кошуңуз — сайттын «Жаңылыктар» бөлүмүндө дароо чыгат.</div>') +
        '</div>' +
      '</div>';

    $('news-q').oninput = function (e) { state.newsQuery = e.target.value; renderNews(root); };
    $('btn-add-news').onclick = function () { openNewsModal(); };
    root.querySelectorAll('[data-act]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.dataset.id;
        var it = state.news.find(function (x) { return x.id === id; });
        if (!it) return;
        if (btn.dataset.act === 'edit') openNewsModal(it);
        else if (btn.dataset.act === 'toggle') {
          var updated = Object.assign({}, it, { active: it.active === false });
          apiCall('admin_save_item', { section: 'news', item: updated }).then(function () {
            it.active = updated.active;
            toast(tr('savedOk'));
            renderNews(root);
          }).catch(function (e) { toast(e.message); });
        } else if (btn.dataset.act === 'del') {
          apiCall('admin_delete_item', { section: 'news', id: id }).then(function () {
            state.news = state.news.filter(function (x) { return x.id !== id; });
            updateBadges();
            toast(tr('deletedOk'));
            renderNews(root);
          }).catch(function (e) { toast(e.message); });
        }
      };
    });
  }

  function openNewsModal(item) {
    var it = item || { date: new Date().toISOString().slice(0, 10), active: true };
    openModal(item ? 'Жарыяны өзгөртүү' : 'Жаңы жарыя кошуу',
      '<div class="field-grid-2">' +
        '<label class="field"><span>Дата</span><input name="date" type="date" value="' + esc(it.date || '') + '" required></label>' +
        '<label class="field"><span>Булак (милдеттүү эмес)</span><input name="source_ky" value="' + esc(it.source_ky || 'ЧОББИ') + '"></label>' +
      '</div>' +
      '<label class="field"><span>Аталышы (кыргызча) *</span><input name="title_ky" value="' + esc(it.title_ky || '') + '" required></label>' +
      '<label class="field"><span>Заголовок (на русском, необязательно)</span><input name="title_ru" value="' + esc(it.title_ru || '') + '"></label>' +
      '<label class="field"><span>Текст (кыргызча) *</span><textarea name="text_ky" rows="3" required>' + esc(it.text_ky || '') + '</textarea></label>' +
      '<label class="field"><span>Текст (на русском)</span><textarea name="text_ru" rows="2">' + esc(it.text_ru || '') + '</textarea></label>' +
      imageFieldHtml('image_url', it.image_url, L('Сүрөт', 'Изображение')) +
      videoFieldHtml('video_url', it.video_url) +
      '<label class="field"><span>Толук макала шилтемеси (URL)</span><input name="link_url" type="url" value="' + esc(it.link_url || '') + '" placeholder="https://..."></label>' +
      '<label class="check-field"><input type="checkbox" name="active"' + (it.active !== false ? ' checked' : '') + '> Сайтта жарыялоо</label>',
      function (fd) {
        checkMediaBeforeSave(fd, ['video_url']);
        var payload = {
          id: it.id || '',
          active: fd.get('active') === 'on',
          date: fd.get('date'),
          title_ky: fd.get('title_ky').trim(),
          title_ru: fd.get('title_ru').trim(),
          text_ky: fd.get('text_ky').trim(),
          text_ru: fd.get('text_ru').trim(),
          image_url: cleanImageValue(fd.get('image_url')),
          video_url: String(fd.get('video_url') || '').trim(),
          link_url: fd.get('link_url').trim(),
          source_ky: fd.get('source_ky').trim(),
          source_ru: fd.get('source_ky').trim()
        };
        return apiCall('admin_save_item', { section: 'news', item: payload }).then(function (r) {
          payload.id = r.id || payload.id;
          var idx = state.news.findIndex(function (x) { return x.id === payload.id; });
          if (idx >= 0) state.news[idx] = payload; else state.news.unshift(payload);
          updateBadges();
          toast(tr('savedOk'));
          renderSection();
        });
      }
    );
  }

  /* ==================== EVENTS ==================== */
  function renderEvents(root) {
    var items = state.events.slice().sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')); });
    root.innerHTML =
      '<div class="panel-card">' +
        '<div class="toolbar">' +
          '<div class="toolbar-filters"><span class="hint">Бул тизме сайттын «Курстардын план-графиги» бөлүмүндө көрсөтүлөт.</span></div>' +
          '<button type="button" class="btn btn-yellow" id="btn-add-event">' + esc(tr('addEvent')) + '</button>' +
        '</div>' +
        '<div class="item-list">' +
          (items.length ? items.map(function (ev) {
            var active = ev.active !== false;
            return '<div class="item-row' + (active ? '' : ' is-hidden') + '">' +
              (ev.image_url ? '<img class="item-thumb" src="' + esc(driveImageUrl(ev.image_url, 400)) + '" alt="">' : '') +
              '<div class="item-main">' +
                '<div class="item-head">' +
                  '<span class="pill ' + (active ? 'pill-ok' : 'pill-muted') + '">' + esc(ev.date || 'Дата жок') + '</span>' +
                  (ev.video_url ? '<span class="pill pill-media">🎬 Видео</span>' : '') +
                  (ev.place_ky ? '<span class="item-meta">📍 ' + esc(ev.place_ky) + '</span>' : '') +
                '</div>' +
                '<h4 class="item-title">' + esc(ev.title_ky || ev.title_ru) + '</h4>' +
                (ev.link_url ? '<div class="item-meta">🔗 ' + esc(ev.link_url) + '</div>' : '') +
              '</div>' +
              '<div class="item-actions">' +
                '<button type="button" class="btn btn-outline btn-sm" data-ev="edit" data-id="' + esc(ev.id) + '">' + esc(tr('edit')) + '</button>' +
                '<button type="button" class="btn btn-danger btn-sm" data-ev="del" data-id="' + esc(ev.id) + '">' + esc(tr('del')) + '</button>' +
              '</div>' +
            '</div>';
          }).join('') : '<div class="empty-state">Азырынча иш-чара кошула элек. Кошпосоңуз, сайттагы учурдагы план-график калат.</div>') +
        '</div>' +
      '</div>';

    $('btn-add-event').onclick = function () { openEventModal(); };
    root.querySelectorAll('[data-ev]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.dataset.id;
        var ev = state.events.find(function (x) { return x.id === id; });
        if (!ev) return;
        if (btn.dataset.ev === 'edit') openEventModal(ev);
        else {
          apiCall('admin_delete_item', { section: 'events', id: id }).then(function () {
            state.events = state.events.filter(function (x) { return x.id !== id; });
            updateBadges();
            toast(tr('deletedOk'));
            renderEvents(root);
          }).catch(function (e) { toast(e.message); });
        }
      };
    });
  }

  function openEventModal(ev) {
    var it = ev || { date: new Date().toISOString().slice(0, 10), active: true };
    openModal(ev ? 'Иш-чараны өзгөртүү' : 'Жаңы иш-чара кошуу',
      '<div class="field-grid-2">' +
        '<label class="field"><span>Дата *</span><input name="date" type="date" value="' + esc(it.date || '') + '" required></label>' +
        '<label class="field"><span>Өтүүчү жайы</span><input name="place_ky" value="' + esc(it.place_ky || '') + '" placeholder="ЧОББИ / Онлайн"></label>' +
      '</div>' +
      '<label class="field"><span>Иш-чаранын аталышы (кыргызча) *</span><input name="title_ky" value="' + esc(it.title_ky || '') + '" required></label>' +
      '<label class="field"><span>Название (на русском)</span><input name="title_ru" value="' + esc(it.title_ru || '') + '"></label>' +
      '<label class="field"><span>Шилтеме (милдеттүү эмес)</span><input name="link_url" type="url" value="' + esc(it.link_url || '') + '" placeholder="https://..."></label>' +
      imageFieldHtml('image_url', it.image_url, L('Сүрөт', 'Изображение')) +
      videoFieldHtml('video_url', it.video_url) +
      '<label class="check-field"><input type="checkbox" name="active"' + (it.active !== false ? ' checked' : '') + '> Сайтта көрсөтүү</label>',
      function (fd) {
        checkMediaBeforeSave(fd, ['video_url']);
        var payload = {
          id: it.id || '',
          active: fd.get('active') === 'on',
          date: fd.get('date'),
          title_ky: fd.get('title_ky').trim(),
          title_ru: fd.get('title_ru').trim(),
          place_ky: fd.get('place_ky').trim(),
          place_ru: fd.get('place_ky').trim(),
          link_url: fd.get('link_url').trim(),
          image_url: cleanImageValue(fd.get('image_url')),
          video_url: String(fd.get('video_url') || '').trim()
        };
        return apiCall('admin_save_item', { section: 'events', item: payload }).then(function (r) {
          payload.id = r.id || payload.id;
          var idx = state.events.findIndex(function (x) { return x.id === payload.id; });
          if (idx >= 0) state.events[idx] = payload; else state.events.push(payload);
          updateBadges();
          toast(tr('savedOk'));
          renderSection();
        });
      }
    );
  }

  /* ==================== MEDIA (Галерея) ==================== */
  function mediaThumb(m) {
    if (m.type === 'video') {
      var info = parseVideoLink(m.url);
      if (m.image) return driveImageUrl(m.image, 400);
      if (info && info.provider === 'youtube') return 'https://i.ytimg.com/vi/' + info.id + '/hqdefault.jpg';
      return '';
    }
    return driveImageUrl(m.url || m.image, 400);
  }

  function renderMedia(root) {
    var items = state.media.slice().sort(function (a, b) {
      var ao = a.order === '' || a.order == null ? Infinity : Number(a.order);
      var bo = b.order === '' || b.order == null ? Infinity : Number(b.order);
      if (isNaN(ao)) ao = Infinity;
      if (isNaN(bo)) bo = Infinity;
      if (ao !== bo) return ao - bo;
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
    root.innerHTML =
      '<div class="panel-card">' +
        '<div class="toolbar">' +
          '<div class="toolbar-filters"><span class="hint">' + esc(L('Сүрөттөр жана видео шилтемелер сайттын «Медиа / Галерея» бөлүмүндө көрсөтүлөт. Бул жерде эч нерсе жок болсо, ал бөлүм сайтта көрүнбөйт.', 'Изображения и ссылки на видео показываются в разделе «Медиа / Галерея» на сайте. Если здесь пусто, раздел на сайте не отображается.')) + '</span></div>' +
          '<div class="toolbar-actions">' +
            '<button type="button" class="btn btn-yellow" id="btn-add-media-image">🖼 ' + esc(L('+ Сүрөт кошуу', '+ Добавить изображение')) + '</button>' +
            '<button type="button" class="btn btn-violet" id="btn-add-media-video">🎬 ' + esc(L('+ Видео кошуу', '+ Добавить видео')) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="media-admin-grid">' +
          (items.length ? items.map(function (m) {
            var vis = m.visible !== false;
            var th = mediaThumb(m);
            var info = m.type === 'video' ? parseVideoLink(m.url) : null;
            return '<div class="media-admin-card' + (vis ? '' : ' is-hidden') + '">' +
              '<div class="media-admin-thumb' + (m.type === 'video' ? ' is-video' : '') + '">' +
                (th ? '<img src="' + esc(th) + '" alt="" loading="lazy">' : '<span class="media-admin-ph">' + (m.type === 'video' ? '🎬' : '🖼') + '</span>') +
                (m.type === 'video' ? '<span class="media-play-badge">▶</span>' : '') +
              '</div>' +
              '<div class="media-admin-body">' +
                '<div class="item-head">' +
                  '<span class="pill pill-media">' + (m.type === 'video' ? '🎬 ' + esc((info && info.label) || L('Видео', 'Видео')) : '🖼 ' + esc(L('Сүрөт', 'Фото'))) + '</span>' +
                  '<span class="pill ' + (vis ? 'pill-ok' : 'pill-muted') + '">' + esc(vis ? tr('published') : tr('hidden')) + '</span>' +
                  (m.order !== '' && m.order != null ? '<span class="item-meta">№ ' + esc(m.order) + '</span>' : '') +
                '</div>' +
                '<h4 class="item-title">' + esc(m.title_ky || m.title_ru || L('(аталышы жок)', '(без названия)')) + '</h4>' +
                '<div class="item-meta media-admin-url">' + esc(m.type === 'video' ? m.url : (m.url || m.image)) + '</div>' +
              '</div>' +
              '<div class="item-actions">' +
                '<button type="button" class="btn btn-outline btn-sm" data-mact="toggle" data-id="' + esc(m.id) + '">' + esc(vis ? tr('hide') : tr('show')) + '</button>' +
                '<button type="button" class="btn btn-outline btn-sm" data-mact="edit" data-id="' + esc(m.id) + '">' + esc(tr('edit')) + '</button>' +
                '<button type="button" class="btn btn-danger btn-sm" data-mact="del" data-id="' + esc(m.id) + '">' + esc(tr('del')) + '</button>' +
              '</div>' +
            '</div>';
          }).join('') : '<div class="empty-state">' + esc(L('Азырынча медиа жок. «+ Сүрөт кошуу» же «+ Видео кошуу» баскычын басыңыз.', 'Медиа пока нет. Нажмите «+ Добавить изображение» или «+ Добавить видео».')) + '</div>') +
        '</div>' +
      '</div>';

    $('btn-add-media-image').onclick = function () { openMediaModal(null, 'image'); };
    $('btn-add-media-video').onclick = function () { openMediaModal(null, 'video'); };
    root.querySelectorAll('[data-mact]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.dataset.id;
        var m = state.media.find(function (x) { return x.id === id; });
        if (!m) return;
        if (btn.dataset.mact === 'edit') openMediaModal(m);
        else if (btn.dataset.mact === 'toggle') {
          var updated = Object.assign({}, m, { visible: m.visible === false });
          apiCall('admin_save_item', { section: 'media', item: updated }).then(function () {
            m.visible = updated.visible;
            toast(tr('savedOk'));
            renderMedia(root);
          }).catch(function (e) { toast(mediaSaveError(e)); });
        } else if (btn.dataset.mact === 'del') {
          if (!confirm(L('Бул медианы өчүрөсүзбү?', 'Удалить этот медиафайл?'))) return;
          apiCall('admin_delete_item', { section: 'media', id: id }).then(function () {
            state.media = state.media.filter(function (x) { return x.id !== id; });
            updateBadges();
            toast(tr('deletedOk'));
            renderMedia(root);
          }).catch(function (e) { toast(mediaSaveError(e)); });
        }
      };
    });
  }

  function mediaSaveError(e) {
    var msg = String(e && e.message || e);
    if (/Белгисиз бөлүм|Unknown action/i.test(msg)) {
      return L('Сервер али жаңыртыла элек: «Медиа» бөлүмү сервер жаңыртылгандан кийин иштейт.', 'Сервер ещё не обновлён: раздел «Медиа» заработает после обновления сервера.');
    }
    return msg;
  }

  function openMediaModal(item, defaultType) {
    var it = item || { type: defaultType || 'image', date: new Date().toISOString().slice(0, 10), visible: true, order: '' };
    var type = it.type === 'video' ? 'video' : 'image';
    var imgVal = type === 'image' ? (it.url || it.image || '') : '';
    openModal(item ? L('Медианы өзгөртүү', 'Изменить медиа') : (type === 'video' ? L('Видео кошуу', 'Добавить видео') : L('Сүрөт кошуу', 'Добавить изображение')),
      '<div class="media-type-switch" role="radiogroup">' +
        '<label class="media-type-opt"><input type="radio" name="type" value="image"' + (type === 'image' ? ' checked' : '') + '> 🖼 ' + esc(L('Сүрөт', 'Изображение')) + '</label>' +
        '<label class="media-type-opt"><input type="radio" name="type" value="video"' + (type === 'video' ? ' checked' : '') + '> 🎬 ' + esc(L('Видео (шилтеме)', 'Видео (ссылка)')) + '</label>' +
      '</div>' +
      '<div data-media-part="image"' + (type === 'image' ? '' : ' hidden') + '>' +
        imageFieldHtml('image_src', imgVal, L('Сүрөт', 'Изображение')) +
      '</div>' +
      '<div data-media-part="video"' + (type === 'video' ? '' : ' hidden') + '>' +
        videoFieldHtml('video_link', type === 'video' ? it.url : '', true) +
        imageFieldHtml('poster_src', type === 'video' ? (it.image || '') : '', L('Видеонун мукаба сүрөтү (милдеттүү эмес)', 'Обложка видео (необязательно)')) +
      '</div>' +
      '<label class="field"><span>' + esc(L('Аталышы (кыргызча)', 'Название (на кыргызском)')) + '</span><input name="title_ky" value="' + esc(it.title_ky || '') + '"></label>' +
      '<label class="field"><span>' + esc(L('Аталышы (орусча, милдеттүү эмес)', 'Название (на русском, необязательно)')) + '</span><input name="title_ru" value="' + esc(it.title_ru || '') + '"></label>' +
      '<div class="field-grid-2">' +
        '<label class="field"><span>' + esc(L('Дата', 'Дата')) + '</span><input name="date" type="date" value="' + esc(it.date || '') + '"></label>' +
        '<label class="field"><span>' + esc(L('Ирети (1, 2, 3…)', 'Порядок (1, 2, 3…)')) + '</span><input name="order" type="number" min="0" step="1" value="' + esc(it.order == null ? '' : it.order) + '"></label>' +
      '</div>' +
      '<label class="check-field"><input type="checkbox" name="visible"' + (it.visible !== false ? ' checked' : '') + '> ' + esc(L('Сайтта көрсөтүү', 'Показывать на сайте')) + '</label>',
      function (fd) {
        var t = fd.get('type') === 'video' ? 'video' : 'image';
        checkMediaBeforeSave(fd, ['video_link']);
        var payload = {
          id: it.id || '',
          type: t,
          title_ky: String(fd.get('title_ky') || '').trim(),
          title_ru: String(fd.get('title_ru') || '').trim(),
          date: fd.get('date') || '',
          order: String(fd.get('order') || '').trim(),
          visible: fd.get('visible') === 'on',
          url: '',
          image: ''
        };
        if (t === 'image') {
          payload.url = cleanImageValue(fd.get('image_src'));
          payload.image = payload.url;
          if (!payload.url) throw new Error(L('Сүрөт жүктөңүз же сүрөт шилтемесин жазыңыз.', 'Загрузите изображение или укажите ссылку.'));
        } else {
          payload.url = String(fd.get('video_link') || '').trim();
          payload.image = cleanImageValue(fd.get('poster_src'));
          if (!payload.url) throw new Error(L('Видео шилтемесин жазыңыз.', 'Укажите ссылку на видео.'));
        }
        return apiCall('admin_save_item', { section: 'media', item: payload }).then(function (r) {
          payload.id = r.id || payload.id;
          var idx = state.media.findIndex(function (x) { return x.id === payload.id; });
          if (idx >= 0) state.media[idx] = payload; else state.media.push(payload);
          updateBadges();
          toast(tr('savedOk'));
          renderSection();
        }).catch(function (e) { throw new Error(mediaSaveError(e)); });
      }
    );
    var body = $('modal-body');
    body.querySelectorAll('input[name="type"]').forEach(function (r) {
      r.addEventListener('change', function () {
        body.querySelector('[data-media-part="image"]').hidden = r.value !== 'image';
        body.querySelector('[data-media-part="video"]').hidden = r.value !== 'video';
      });
    });
  }

  /* ==================== COURSES ==================== */
  function renderCourses(root) {
    var ovById = {};
    state.courses.forEach(function (c) { ovById[c.course_id] = c; });
    var depts = window.CHYI_DEPARTMENTS || [];

    root.innerHTML = depts.map(function (dept) {
      return '<div class="panel-card">' +
        '<h3 style="margin:0 0 12px;font-weight:800;color:var(--violet)">' + esc(dept.title[state.lang] || dept.title.ky) + '</h3>' +
        '<div class="item-list">' +
          dept.courses.map(function (c) {
            var ov = ovById[c.id] || {};
            var visible = ov.visible !== false;
            var title = ov.title_ky || c.title.ky;
            var lead = ov.lead_ky || (c.lead && c.lead.ky) || '';
            return '<div class="item-row' + (visible ? '' : ' is-hidden') + '">' +
              '<div class="item-main">' +
                '<div class="item-head">' +
                  '<span class="pill ' + (visible ? 'pill-ok' : 'pill-danger') + '">' + esc(visible ? tr('published') : tr('hidden')) + '</span>' +
                  '<h4 class="item-title">' + esc(title) + '</h4>' +
                '</div>' +
                '<p class="item-desc">' + esc(lead) + '</p>' +
              '</div>' +
              '<div class="item-actions">' +
                '<button type="button" class="btn btn-outline btn-sm" data-cact="toggle" data-cid="' + esc(c.id) + '" data-dept="' + esc(dept.id) + '">' + esc(visible ? tr('hide') : tr('show')) + '</button>' +
                '<button type="button" class="btn btn-outline btn-sm" data-cact="edit" data-cid="' + esc(c.id) + '" data-dept="' + esc(dept.id) + '">' + esc(tr('edit')) + '</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';
    }).join('');

    root.querySelectorAll('[data-cact]').forEach(function (btn) {
      btn.onclick = function () {
        var cid = btn.dataset.cid;
        var deptId = btn.dataset.dept;
        var dept = depts.find(function (d) { return d.id === deptId; });
        var base = dept && dept.courses.find(function (c) { return c.id === cid; });
        if (!base) return;
        var ov = ovById[cid] || {
          course_id: cid, visible: true, department: deptId,
          title_ky: base.title.ky, title_ru: base.title.ru,
          lead_ky: (base.lead && base.lead.ky) || '', lead_ru: (base.lead && base.lead.ru) || '',
          href: base.href || ''
        };
        if (btn.dataset.cact === 'toggle') {
          var next = Object.assign({}, ov, { visible: ov.visible === false });
          apiCall('admin_save_item', { section: 'courses', item: next }).then(function () {
            var idx = state.courses.findIndex(function (x) { return x.course_id === cid; });
            if (idx >= 0) state.courses[idx] = next; else state.courses.push(next);
            toast(tr('savedOk'));
            renderCourses(root);
          }).catch(function (e) { toast(e.message); });
        } else {
          openModal('Курсту өзгөртүү',
            '<label class="field"><span>Аталышы (кыргызча)</span><input name="title_ky" value="' + esc(ov.title_ky || base.title.ky) + '" required></label>' +
            '<label class="field"><span>Название (на русском)</span><input name="title_ru" value="' + esc(ov.title_ru || base.title.ru) + '"></label>' +
            '<label class="field"><span>Кыскача сүрөттөмө (кыргызча)</span><textarea name="lead_ky" rows="2">' + esc(ov.lead_ky || (base.lead && base.lead.ky) || '') + '</textarea></label>' +
            '<label class="field"><span>Краткое описание (на русском)</span><textarea name="lead_ru" rows="2">' + esc(ov.lead_ru || (base.lead && base.lead.ru) || '') + '</textarea></label>' +
            '<label class="field"><span>Курс шилтемеси</span><input name="href" type="url" value="' + esc(ov.href || base.href || '') + '"></label>' +
            '<label class="check-field"><input type="checkbox" name="visible"' + (ov.visible !== false ? ' checked' : '') + '> Сайтта көрсөтүү</label>',
            function (fd) {
              var payload = {
                course_id: cid,
                visible: fd.get('visible') === 'on',
                department: deptId,
                title_ky: fd.get('title_ky').trim(),
                title_ru: fd.get('title_ru').trim(),
                lead_ky: fd.get('lead_ky').trim(),
                lead_ru: fd.get('lead_ru').trim(),
                href: fd.get('href').trim()
              };
              return apiCall('admin_save_item', { section: 'courses', item: payload }).then(function () {
                var idx = state.courses.findIndex(function (x) { return x.course_id === cid; });
                if (idx >= 0) state.courses[idx] = payload; else state.courses.push(payload);
                toast(tr('savedOk'));
                renderSection();
              });
            }
          );
        }
      };
    });
  }

  /* ==================== NORMATIVE ==================== */
  function renderNormative(root) {
    var items = state.normative;
    root.innerHTML =
      '<div class="panel-card">' +
        '<div class="toolbar">' +
          '<div class="toolbar-filters"><span class="hint">Кошулган документтер «Ченемдик база» бетиндеги документтерге автоматтык түрдө кошулат.</span></div>' +
          '<button type="button" class="btn btn-yellow" id="btn-add-norm">' + esc(tr('addNorm')) + '</button>' +
        '</div>' +
        '<div class="item-list">' +
          (items.length ? items.map(function (d) {
            return '<div class="item-row">' +
              '<div class="item-main">' +
                '<div class="item-head">' +
                  '<span class="pill pill-muted">' + esc(d.subject || 'Жалпы') + '</span>' +
                  '<span class="item-meta">' + esc(d.type || '') + (d.date ? ' · ' + esc(d.date) : '') + '</span>' +
                '</div>' +
                '<h4 class="item-title">' + esc(d.title) + '</h4>' +
                (d.url ? '<div class="item-meta">🔗 ' + esc(d.url) + '</div>' : '') +
              '</div>' +
              '<div class="item-actions">' +
                '<button type="button" class="btn btn-outline btn-sm" data-nact="edit" data-id="' + esc(d.id) + '">' + esc(tr('edit')) + '</button>' +
                '<button type="button" class="btn btn-danger btn-sm" data-nact="del" data-id="' + esc(d.id) + '">' + esc(tr('del')) + '</button>' +
              '</div>' +
            '</div>';
          }).join('') : '<div class="empty-state">Азырынча жаңы ченемдик документ кошула элек.</div>') +
        '</div>' +
      '</div>';

    $('btn-add-norm').onclick = function () { openNormModal(); };
    root.querySelectorAll('[data-nact]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.dataset.id;
        var d = state.normative.find(function (x) { return x.id === id; });
        if (!d) return;
        if (btn.dataset.nact === 'edit') openNormModal(d);
        else {
          apiCall('admin_delete_item', { section: 'normative', id: id }).then(function () {
            state.normative = state.normative.filter(function (x) { return x.id !== id; });
            updateBadges();
            toast(tr('deletedOk'));
            renderNormative(root);
          }).catch(function (e) { toast(e.message); });
        }
      };
    });
  }

  function openNormModal(doc) {
    var d = doc || { active: true, language: 'Кыргызча', type: 'Буйрук', subject: 'Жалпы билим берүү' };
    openModal(doc ? 'Документти өзгөртүү' : 'Жаңы ченемдик документ',
      '<label class="field"><span>Документтин аталышы *</span><input name="title" value="' + esc(d.title || '') + '" required></label>' +
      '<div class="field-grid-2">' +
        '<label class="field"><span>Папка / Багыт</span><input name="subject" value="' + esc(d.subject || 'Жалпы билим берүү') + '"></label>' +
        '<label class="field"><span>Документтин түрү</span><input name="type" value="' + esc(d.type || 'Буйрук') + '" placeholder="Мыйзам, Токтом, Буйрук, Стандарт"></label>' +
      '</div>' +
      '<div class="field-grid-2">' +
        '<label class="field"><span>Датасы</span><input name="date" type="date" value="' + esc(d.date || '') + '"></label>' +
        '<label class="field"><span>Номери</span><input name="number" value="' + esc(d.number || '') + '" placeholder="№ 123/1"></label>' +
      '</div>' +
      '<label class="field"><span>Шилтеме (PDF / Google Drive / cbd.minjust.gov.kg) *</span><input name="url" type="url" value="' + esc(d.url || '') + '" required placeholder="https://..."></label>' +
      '<label class="field"><span>Кыскача эскертме</span><textarea name="note" rows="2">' + esc(d.note || '') + '</textarea></label>' +
      '<label class="check-field"><input type="checkbox" name="active"' + (d.active !== false ? ' checked' : '') + '> Сайтта көрсөтүү</label>',
      function (fd) {
        var payload = {
          id: d.id || '',
          active: fd.get('active') === 'on',
          title: fd.get('title').trim(),
          subject: fd.get('subject').trim() || 'Жалпы билим берүү',
          type: fd.get('type').trim() || 'Документ',
          date: fd.get('date'),
          number: fd.get('number').trim(),
          language: d.language || 'Кыргызча',
          url: fd.get('url').trim(),
          note: fd.get('note').trim()
        };
        return apiCall('admin_save_item', { section: 'normative', item: payload }).then(function (r) {
          payload.id = r.id || payload.id;
          var idx = state.normative.findIndex(function (x) { return x.id === payload.id; });
          if (idx >= 0) state.normative[idx] = payload; else state.normative.unshift(payload);
          updateBadges();
          toast(tr('savedOk'));
          renderSection();
        });
      }
    );
  }

  /* ==================== TEACHERS (ALL 20 SHEETS) ==================== */
  function renderTeachers(root) {
    var coursesUniq = Array.from(new Set(state.teachers.map(function (t) { return t.courseName; }))).sort();
    var counts = {
      all: state.teachers.length,
      active: state.teachers.filter(function (t) { return t.status !== 'Өчүрүлгөн'; }).length,
      disabled: state.teachers.filter(function (t) { return t.status === 'Өчүрүлгөн'; }).length
    };
    if (state.teacherFilter === 'pending') state.teacherFilter = 'all';
    var filtered = state.teachers.filter(function (t) {
      if (state.teacherFilter === 'approved' && t.status === 'Өчүрүлгөн') return false;
      if (state.teacherFilter === 'disabled' && t.status !== 'Өчүрүлгөн') return false;
      if (state.teacherCourse && t.courseName !== state.teacherCourse) return false;
      if (state.teacherQuery) {
        var q = state.teacherQuery.toLowerCase();
        var hay = [t.name, t.school, t.district, t.pin, t.courseName, t.gender].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    root.innerHTML =
      '<div class="panel-card">' +
        '<div class="toolbar">' +
          '<div class="chips">' +
            '<button type="button" class="chip' + (state.teacherFilter === 'all' ? ' is-active' : '') + '" data-tf="all">' + esc(tr('all')) + ' (' + counts.all + ')</button>' +
            '<button type="button" class="chip' + (state.teacherFilter === 'approved' ? ' is-active' : '') + '" data-tf="approved">✅ ' + esc(L('Ачык', 'Активные')) + ' (' + counts.active + ')</button>' +
            '<button type="button" class="chip' + (state.teacherFilter === 'disabled' ? ' is-active' : '') + '" data-tf="disabled">✕ ' + esc(L('Өчүрүлгөн', 'Отключённые')) + ' (' + counts.disabled + ')</button>' +
          '</div>' +
          '<input type="search" class="search-inp" id="t-q" value="' + esc(state.teacherQuery) + '" placeholder="' + esc(tr('searchPlaceholder')) + '">' +
          '<select class="select-inp" id="t-course"><option value="">' + esc(L('Бардык курстар', 'Все курсы')) + '</option>' +
            coursesUniq.map(function (c) { return '<option value="' + esc(c) + '"' + (state.teacherCourse === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') +
          '</select>' +
        '</div>' +
        '<p class="hint" style="margin:0 0 12px">' + esc(L('Угуучу мугалимдер бир жолу катталып, ПИН менен дароо эркин кирип окуй алышат. Керек учурда гана аккаунтту бөгөттөөгө же кайра ачууга болот.', 'Слушатели-учителя регистрируются один раз и сразу заходят по ПИН без ожидания. При необходимости можно заблокировать или снова открыть доступ.')) + '</p>' +
        (filtered.length ? '<div class="table-wrap"><table class="data-table"><thead><tr>' +
          '<th>' + esc(L('Аты-жөнү', 'ФИО')) + '</th>' +
          '<th>' + esc(L('Статусу', 'Статус')) + '</th>' +
          '<th>' + esc(L('Район / Мектеп', 'Район / Школа')) + '</th>' +
          '<th>' + esc(L('Курс', 'Курс')) + '</th>' +
          '<th>' + esc(L('Жынысы', 'Пол')) + '</th>' +
          '<th>' + esc(L('Модулдар', 'Модули')) + '</th>' +
          '<th>' + esc(L('Кирүү абалы', 'Доступ')) + '</th>' +
          '<th>' + esc(L('Аракет', 'Действие')) + '</th>' +
        '</tr></thead><tbody>' +
          filtered.map(function (t, i) {
            var isBlocked = t.status === 'Өчүрүлгөн';
            var pillCls = isBlocked ? 'pill-danger' : 'pill-ok';
            var pillText = isBlocked ? tr('statusDisabled') : tr('statusApproved');
            return '<tr>' +
              '<td><strong>' + esc(t.name) + '</strong><br><span class="hint">' + esc(t.registeredAt || '') + '</span></td>' +
              '<td><span class="pill pill-role">' + esc(L('Угуучу мугалим', 'Слушатель-учитель')) + '</span></td>' +
              '<td>' + esc(t.district || '—') + '<br><span class="hint">' + esc(t.school || '') + '</span></td>' +
              '<td>' + esc(t.courseName) + '</td>' +
              '<td>' + esc(t.gender ? (t.gender === 'f' ? L('Аял', 'Жен.') : t.gender === 'm' ? L('Эркек', 'Муж.') : t.gender) : '—') + '</td>' +
              '<td>' + esc(t.completedModules || '0/6') + (t.avgScore ? ' · ' + esc(t.avgScore) : '') + '</td>' +
              '<td><span class="pill ' + pillCls + '">' + esc(pillText) + '</span></td>' +
              '<td><div class="item-actions">' +
                (isBlocked
                  ? '<button type="button" class="btn btn-ok btn-sm" data-tset="Уруксат берилди" data-idx="' + i + '">' + esc(tr('approve')) + '</button>'
                  : '<button type="button" class="btn btn-danger btn-sm" data-tset="Өчүрүлгөн" data-idx="' + i + '">' + esc(tr('disable')) + '</button>') +
              '</div></td>' +
            '</tr>';
          }).join('') +
        '</tbody></table></div>' : '<div class="empty-state">' + esc(L('Бул чыпка боюнча угуучу мугалим табылган жок.', 'По этому фильтру слушатели-учителя не найдены.')) + '</div>') +
      '</div>';

    root.querySelectorAll('[data-tf]').forEach(function (b) {
      b.onclick = function () { state.teacherFilter = b.dataset.tf; renderTeachers(root); };
    });
    $('t-q').oninput = function (e) { state.teacherQuery = e.target.value; renderTeachers(root); };
    $('t-course').onchange = function (e) { state.teacherCourse = e.target.value; renderTeachers(root); };
    root.querySelectorAll('[data-tset]').forEach(function (btn) {
      btn.onclick = function () {
        var t = filtered[Number(btn.dataset.idx)];
        var newStatus = btn.dataset.tset;
        btn.disabled = true;
        apiCall('admin_set_teacher_status', {
          spreadsheetId: t.spreadsheetId,
          rowIndex: t.rowIndex,
          pin: t.pin,
          status: newStatus
        }).then(function () {
          t.status = newStatus;
          updateBadges();
          toast(tr('statusUpdated'));
          renderTeachers(root);
        }).catch(function (e) {
          btn.disabled = false;
          toast(e.message);
        });
      };
    });
  }


  /* ==================== REPORTS (ОТЧЁТТОР) ==================== */
  function startReportAutoRefresh() {
    stopReportAutoRefresh();
    state.reportTimer = setInterval(function () {
      if (state.section === 'reports' && !$('app-view').hidden && !document.hidden && !state.reportLoading && !state.reportNotDeployed) {
        loadReport(false, true);
      }
    }, 60000);
  }

  function stopReportAutoRefresh() {
    if (state.reportTimer) {
      clearInterval(state.reportTimer);
      state.reportTimer = null;
    }
  }

  function loadReport(forceRefresh, silent) {
    state.reportLoading = true;
    state.reportError = '';
    if (!silent && state.section === 'reports') renderSection();

    var f = state.reportFilters;
    return apiCall('admin_reports', {
      refresh: !!forceRefresh,
      dateFrom: f.dateFrom || '',
      dateTo: f.dateTo || '',
      district: f.district || '',
      course: f.course || ''
    }).then(function (res) {
      state.reportData = res;
      state.reportNotDeployed = false;
      state.reportError = '';
    }).catch(function (err) {
      var msg = String((err && err.message) || err || '');
      if (/unknown action/i.test(msg) && /admin_reports/i.test(msg)) {
        state.reportNotDeployed = true;
        state.reportError = '';
      } else {
        state.reportError = msg;
      }
    }).finally(function () {
      state.reportLoading = false;
      if (state.section === 'reports') renderSection();
    });
  }

  function reportStatusLabel(st) {
    if (st === 'certified') return L('Сертификат алды', 'Получил(а) сертификат');
    if (st === 'no_cert') return L('Сертификат ала алган жок', 'Не получил(а) сертификат');
    return L('Окуп жатат', 'Обучается');
  }

  function reportStatusBadgeClass(st) {
    if (st === 'certified') return 'r-badge r-badge-cert';
    if (st === 'no_cert') return 'r-badge r-badge-nocert';
    return 'r-badge r-badge-study';
  }

  function openReportDrillModal(title, list) {
    var rowsHtml = list.length
      ? list.map(function (t, idx) {
          return '<tr>' +
            '<td>' + (idx + 1) + '</td>' +
            '<td><strong>' + esc(t.name || '—') + '</strong></td>' +
            '<td><span class="pill ugu-teacher">' + esc(L('Угуучу мугалим', 'Слушатель-учитель')) + '</span></td>' +
            '<td>' + esc(t.district || '—') + '</td>' +
            '<td>' + esc(t.school || '—') + '</td>' +
            '<td>' + esc(t.course || '—') + '</td>' +
            '<td>' + esc(t.gender ? reportGenderLabel(t.gender) : '—') + '</td>' +
            '<td class="num">' + esc(t.completedModules || '0/6') + (t.avgScore ? ' · ' + esc(t.avgScore) : '') + '</td>' +
            '<td><span class="' + reportStatusBadgeClass(t.status) + '">' + esc(reportStatusLabel(t.status)) + '</span></td>' +
          '</tr>';
        }).join('')
      : '<tr><td colspan="9" style="text-align:center;padding:18px;color:#6a6484">' + esc(L('Угуучу мугалимдер табылган жок.', 'Слушатели-учителя не найдены.')) + '</td></tr>';

    var bodyHtml =
      '<p class="drill-summary">' + esc(L('Жалпы жазуулар: ', 'Всего записей: ')) + '<strong>' + list.length + '</strong></p>' +
      '<div class="report-table-wrap drill-table-wrap">' +
        '<table class="report-table">' +
          '<thead><tr>' +
            '<th>№</th>' +
            '<th>' + esc(L('Аты-жөнү', 'ФИО')) + '</th>' +
            '<th>' + esc(L('Статусу', 'Статус')) + '</th>' +
            '<th>' + esc(L('Район', 'Район')) + '</th>' +
            '<th>' + esc(L('Мектеп', 'Школа')) + '</th>' +
            '<th>' + esc(L('Предмет / Курс', 'Предмет / Курс')) + '</th>' +
            '<th>' + esc(L('Жынысы', 'Пол')) + '</th>' +
            '<th class="num">' + esc(L('Прогресс', 'Прогресс')) + '</th>' +
            '<th>' + esc(L('Абалы', 'Статус')) + '</th>' +
          '</tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
      '</div>';

    openModal(title, bodyHtml, null);
    var saveBtn = $('modal-save');
    if (saveBtn) saveBtn.hidden = true;
    var cancelBtn = $('modal-cancel');
    if (cancelBtn) cancelBtn.textContent = L('Жабуу', 'Закрыть');
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }


  function reportGenderLabel(g) {
    if (g === 'f') return L('Аял', 'Жен.');
    if (g === 'm') return L('Эркек', 'Муж.');
    return '—';
  }

  function reportSubjectIcon(name) {
    var n = String(name || '').toLowerCase();
    var rules = [
      [/12 жыл|он эки/, '🏫'],
      [/аскер/, '🎖'],
      [/бала бакча|тарбиячы/, '🧸'],
      [/башталгыч/, '🧒'],
      [/инклюзив/, '♿'],
      [/китепкана/, '📚'],
      [/дене тарбия/, '🏃'],
      [/сүрөт|технолог/, '🎨'],
      [/музыка/, '🎵'],
      [/информатика/, '💻'],
      [/математика/, '➗'],
      [/химия/, '🧪'],
      [/биология/, '🧬'],
      [/география/, '🌍'],
      [/физика/, '⚛️'],
      [/тарых/, '📖'],
      [/адам жана коом|коом/, '🤝'],
      [/дин/, '🕌'],
      [/тил|адабият/, '🗣']
    ];
    for (var i = 0; i < rules.length; i++) if (rules[i][0].test(n)) return rules[i][1];
    return '📘';
  }

  var REPORT_DISTRICT_ICONS = ['🏙️', '🌄', '⛰️', '🌾', '🏞️', '🏡', '🌻', '🏔️', '🏘️', '🌆', '📍'];

  function reportBigCard(cls, icon, label, value, subs) {
    return '<div class="ais-card ' + cls + '">' +
      '<div class="ais-card-top"><span class="ais-ico">' + icon + '</span><span class="ais-label">' + esc(label) + '</span></div>' +
      '<div class="ais-num">' + esc(value) + '</div>' +
      '<div class="ais-total">' + esc(L('ЖАЛПЫ', 'ВСЕГО')) + '</div>' +
      '<div class="ais-subs" style="grid-template-columns:repeat(' + subs.length + ',minmax(0,1fr))">' +
        subs.map(function (s) {
          return '<div class="ais-sub ' + s.tone + '"><span class="ais-sub-label">' + (s.icon ? s.icon + ' ' : '') + esc(s.label) + '</span><strong>' + esc(s.value) + '</strong></div>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  function reportMiniCard(attrs, icon, name, value, certified, studying) {
    return '<button type="button" class="ais-mini" ' + attrs + ' title="' + esc(L('Угуучу мугалимдерди көрүү үчүн басыңыз', 'Нажмите, чтобы увидеть список слушателей-учителей')) + '">' +
      '<span class="ais-mini-top"><span class="ais-mini-ico">' + icon + '</span><span class="ais-mini-name">' + esc(name) + '</span></span>' +
      '<span class="ais-mini-num">' + esc(value) + '</span>' +
      '<span class="ais-total">' + esc(L('ЖАЛПЫ', 'ВСЕГО')) + '</span>' +
      '<span class="ais-mini-line">✅ ' + certified + ' ' + esc(L('сертификат', 'сертификат')) + ' · 📘 ' + studying + ' ' + esc(L('окууда', 'обучаются')) + '</span>' +
    '</button>';
  }

  function renderReportDashboard(d) {
    var su = (d.summary && d.summary.uniqueTeachers) || { total: 0, studying: 0, certified: 0, no_cert: 0, pending: 0 };
    var se = (d.summary && d.summary.enrollments) || { total: 0, studying: 0, certified: 0, no_cert: 0, pending: 0 };
    var det = d.details || null;
    var f = state.reportFilters;
    var dash = '—';

    var g = det && det.gender ? det.gender : null;
    var genderKnown = !!(g && (Number(g.female) + Number(g.male)) > 0);
    var femaleVal = genderKnown ? g.female : dash;
    var maleVal = genderKnown ? g.male : dash;

    var approvedVal = det && det.approved != null ? det.approved : dash;
    var monthVal = det && det.certifiedThisMonth != null ? det.certifiedThisMonth : dash;
    var pctVal = det ? (se.total ? Math.round((se.certified / se.total) * 100) + '%' : '0%') : dash;
    var disabledVal = det && det.noCertDisabled != null ? det.noCertDisabled : dash;
    var expiredVal = det && det.noCertExpired != null ? det.noCertExpired : dash;

    var periodBits = [];
    if (f.dateFrom || f.dateTo) periodBits.push(L('Мезгил: ', 'Период: ') + (f.dateFrom || '…') + ' — ' + (f.dateTo || '…'));
    else periodBits.push(L('Бардык мезгил', 'Весь период'));
    if (f.district) periodBits.push(f.district);
    if (f.course) periodBits.push(f.course);
    periodBits.push(L('Жаңыртылды: ', 'Обновлено: ') + (d.generatedAt || dash));

    var districtCards = (d.byDistrict || []).map(function (r, i) {
      var val = r.uniqueTotal != null ? r.uniqueTotal : r.total;
      return reportMiniCard('data-drill-district="' + esc(r.district) + '"', REPORT_DISTRICT_ICONS[i % REPORT_DISTRICT_ICONS.length], r.district, val, r.certified || 0, (r.studying || 0) + (r.pending || 0));
    }).join('');

    var subjectCards = (d.byCourse || []).map(function (c) {
      return reportMiniCard('data-drill-course="' + esc(c.course) + '"', reportSubjectIcon(c.course), c.course, c.total || 0, c.certified || 0, (c.studying || 0) + (c.pending || 0));
    }).join('');

    return '<div class="ais-dash">' +
      '<div class="ais-title-wrap">' +
        '<h2 class="ais-title">' + esc(L('Чүй облустук билим берүү институту — курстардын отчёту', 'Чуйский областной институт образования — отчёт по курсам')) + '</h2>' +
        '<p class="ais-period">' + esc(periodBits.join(' · ')) + '</p>' +
      '</div>' +
      '<div class="ais-big-grid">' +
        reportBigCard('ais-registered', '👩‍🏫', L('Катталган угуучу мугалимдер', 'Зарегистрированные слушатели-учителя'), su.total, [
          { icon: '👩', label: L('аялдар', 'женщины'), value: femaleVal, tone: 'tone-beige' },
          { icon: '👨', label: L('эркектер', 'мужчины'), value: maleVal, tone: 'tone-blue' }
        ]) +
        reportBigCard('ais-studying', '📘', L('Окуп жатат', 'Обучаются'), (se.studying || 0) + (se.pending || 0), [
          { icon: '📖', label: L('Учурда активдүү', 'Активные'), value: (se.studying || 0) + (se.pending || 0), tone: 'tone-green' },
          { icon: '📋', label: L('Жалпы жазылуу', 'Всего записей'), value: se.total || 0, tone: 'tone-beige' }
        ]) +
        reportBigCard('ais-cert', '🎓', L('Сертификат алды', 'Получили сертификат'), se.certified, [
          { icon: '📅', label: L('Ушул айда', 'В этом месяце'), value: monthVal, tone: 'tone-green' },
          { icon: '📊', label: L('Катталгандардан', 'От зарегистрированных'), value: pctVal, tone: 'tone-grey' }
        ]) +
        reportBigCard('ais-nocert', '📕', L('Сертификат ала алган жок', 'Не получили сертификат'), se.no_cert, [
          { icon: '⛔', label: L('Өчүрүлгөн', 'Отключены'), value: disabledVal, tone: 'tone-grey' },
          { icon: '⌛', label: L('Мөөнөтү өткөн', 'Срок истёк'), value: expiredVal, tone: 'tone-beige' }
        ]) +
      '</div>' +
      (g && !genderKnown && su.total > 0
        ? '<p class="ais-gender-note">' + esc(L('Жынысы аныкталган жок: ПИН таблицада ачык сакталбайт (хэштелген түрдө), ошондуктан аял/эркек саны «—».', 'Пол не определён: ПИН не хранится в таблице в открытом виде (только хэш), поэтому число женщин/мужчин — «—».')) + '</p>'
        : '') +
      '<h3 class="ais-section-title">' + esc(L('Райондор боюнча', 'По районам')) + '</h3>' +
      '<div class="ais-mini-grid">' + districtCards + '</div>' +
      '<h3 class="ais-section-title">' + esc(L('Предметтер боюнча', 'По предметам')) + '</h3>' +
      '<div class="ais-mini-grid">' + subjectCards + '</div>' +
    '</div>';
  }


  /* ==================== PLAN-SCHEDULE (ПЛАН-ГРАФИК) ==================== */
  var PLAN_DISTRICT_LABELS = {
    alamudun: ['Аламүдүн', 'Аламудун'], sokuluk: ['Сокулук', 'Сокулук'], panfilov: ['Панфилов', 'Панфилов'],
    'ysyk-ata': ['Ысык-Ата', 'Ысык-Ата'], moscow: ['Москва', 'Москва'], jaiyl: ['Жайыл', 'Жайыл'],
    kemin: ['Кемин', 'Кемин'], chui: ['Чүй району + Токмок шаары', 'Чуйский район + г. Токмок']
  };
  var REPORT_TO_PLAN_DISTRICT = {
    'Аламүдүн': 'alamudun', 'Сокулук': 'sokuluk', 'Панфилов': 'panfilov', 'Ысык-Ата': 'ysyk-ata',
    'Москва': 'moscow', 'Жайыл': 'jaiyl', 'Кемин': 'kemin', 'Чүй району': 'chui', 'Токмок шаары': 'chui'
  };

  function planData() {
    return (typeof districtTraining !== 'undefined' && districtTraining && Array.isArray(districtTraining.subjects)) ? districtTraining : null;
  }
  function scheduleData() {
    return (typeof CHYI_COURSE_SCHEDULE !== 'undefined' && Array.isArray(CHYI_COURSE_SCHEDULE)) ? CHYI_COURSE_SCHEDULE : [];
  }

  function planSubjectForCourse(name) {
    var n = String(name || '').toLowerCase();
    var rules = [
      [/12 жыл|он эки/, ''],
      [/аскер|допризыв/, 'pre-military'],
      [/бала бакча|тарбиячы|дошкол/, 'preschool'],
      [/башталгыч|начальн/, 'primary'],
      [/инклюзив/, 'inclusion'],
      [/китепкана|библиотек/, 'libraries'],
      [/дене тарбия|физическ/, 'pe'],
      [/сүрөт|изобразит|технолог/, 'arts'],
      [/музыка/, 'music'],
      [/информатика/, 'computer-science'],
      [/математика/, 'math'],
      [/химия/, 'chemistry'],
      [/биология/, 'biology'],
      [/география/, 'geography'],
      [/физика/, 'physics'],
      [/диндер|религи/, 'religion'],
      [/адам жана коом|человек и общество/, 'society'],
      [/тарых|истори/, 'history'],
      [/кыргыз/, 'kyrgyz'],
      [/орус|русск/, 'russian'],
      [/англис|англий/, 'english']
    ];
    for (var i = 0; i < rules.length; i++) if (rules[i][0].test(n)) return rules[i][1];
    return '';
  }

  function pctOf(fact, plan) {
    if (!plan) return null;
    return Math.round((fact / plan) * 100);
  }
  function pctText(p) { return p == null ? '—' : p + '%'; }
  function pctTone(p) {
    if (p == null) return 'plan-none';
    if (p < 30) return 'plan-low';
    if (p < 70) return 'plan-mid';
    return 'plan-high';
  }
  function planBar(p, label) {
    var w = p == null ? 0 : Math.max(0, Math.min(100, p));
    return '<div class="plan-bar" title="' + esc(label || '') + '"><span class="plan-bar-fill ' + pctTone(p) + '" style="width:' + w + '%"></span></div>';
  }

  function buildPlanModel(d) {
    var plan = planData();
    if (!plan) return null;
    var f = state.reportFilters;
    var order = plan.districtOrder || [];
    var subjects = plan.subjects || [];

    // course name -> subject id
    var courseNames = {};
    (d.courses || []).forEach(function (c) { courseNames[c.name] = true; });
    (d.byCourse || []).forEach(function (c) { courseNames[c.course] = true; });
    var courseToSubject = {};
    Object.keys(courseNames).forEach(function (cn) { courseToSubject[cn] = planSubjectForCourse(cn); });

    var filterPlanDistrict = f.district ? (REPORT_TO_PLAN_DISTRICT[f.district] || '') : '';
    var filterSubject = f.course ? (courseToSubject[f.course] || planSubjectForCourse(f.course)) : '';
    var filterCourseUnplanned = !!f.course && !filterSubject;
    var filterDistrictUnplanned = !!f.district && !filterPlanDistrict;

    function subjIdx(id) { for (var i = 0; i < subjects.length; i++) if (subjects[i].id === id) return i; return -1; }
    function plannedFor(districtId, subjectId) {
      var di = order.indexOf(districtId);
      if (di < 0) return 0;
      var sum = 0;
      subjects.forEach(function (s) {
        if (subjectId && s.id !== subjectId) return;
        sum += Number(s.planned[di]) || 0;
      });
      return sum;
    }

    // facts from matrix (enrollments = seats)
    var fact = {}; // planDistrict -> subjectId -> {reg, cert}
    var unplannedDistricts = {}; // report district not in plan
    var unplannedCourses = {}; // course not in plan
    var matrixRows = (d.matrix && d.matrix.rows) || [];
    var certByCourseDistrict = {};
    (d.teachers || []).forEach(function (t) {
      if (t.status !== 'certified') return;
      var key = t.district + '||' + t.course;
      certByCourseDistrict[key] = (certByCourseDistrict[key] || 0) + 1;
    });

    matrixRows.forEach(function (mr) {
      var pd = REPORT_TO_PLAN_DISTRICT[mr.district] || '';
      Object.keys(mr.counts || {}).forEach(function (cn) {
        var reg = Number(mr.counts[cn]) || 0;
        if (!reg) return;
        var sid = courseToSubject[cn] || '';
        var cert = certByCourseDistrict[mr.district + '||' + cn] || 0;
        if (!pd) {
          var u = unplannedDistricts[mr.district] || (unplannedDistricts[mr.district] = { reg: 0, cert: 0 });
          if ((!f.course || cn === f.course)) { u.reg += reg; u.cert += cert; }
        }
        if (!sid) {
          var uc = unplannedCourses[cn] || (unplannedCourses[cn] = { reg: 0, cert: 0 });
          if (!f.district || mr.district === f.district) { uc.reg += reg; uc.cert += cert; }
        }
        if (pd && sid) {
          if (!fact[pd]) fact[pd] = {};
          var cell = fact[pd][sid] || (fact[pd][sid] = { reg: 0, cert: 0 });
          cell.reg += reg;
          cell.cert += cert;
        }
      });
    });

    var districts = order.filter(function (id) { return !f.district || id === filterPlanDistrict; }).map(function (id) {
      var reg = 0, cert = 0;
      subjects.forEach(function (s) {
        if (filterSubject && s.id !== filterSubject) return;
        var c = fact[id] && fact[id][s.id];
        if (c) { reg += c.reg; cert += c.cert; }
      });
      var planned = filterCourseUnplanned ? 0 : plannedFor(id, filterSubject);
      return { id: id, label: L(PLAN_DISTRICT_LABELS[id] ? PLAN_DISTRICT_LABELS[id][0] : id, PLAN_DISTRICT_LABELS[id] ? PLAN_DISTRICT_LABELS[id][1] : id), planned: planned, reg: reg, cert: cert };
    });

    var subjectRows = subjects.filter(function (s) { return !f.course || s.id === filterSubject; }).map(function (s) {
      var reg = 0, cert = 0;
      order.forEach(function (id) {
        if (f.district && id !== filterPlanDistrict) return;
        var c = fact[id] && fact[id][s.id];
        if (c) { reg += c.reg; cert += c.cert; }
      });
      var planned = 0;
      order.forEach(function (id, i) {
        if (f.district && id !== filterPlanDistrict) return;
        planned += Number(s.planned[i]) || 0;
      });
      if (filterDistrictUnplanned) planned = 0;
      return { id: s.id, label: state.lang === 'ru' ? (s.ru || s.ky) : s.ky, planned: planned, reg: reg, cert: cert };
    });

    var totals = { planned: 0, reg: 0, cert: 0 };
    districts.forEach(function (r) { totals.planned += r.planned; totals.reg += r.reg; totals.cert += r.cert; });

    var matrixDistricts = districts;
    var matrixSubjects = subjects.filter(function (s) { return !f.course || s.id === filterSubject; });

    return {
      districts: districts, subjects: subjectRows, totals: totals,
      matrixDistricts: matrixDistricts, matrixSubjects: matrixSubjects, fact: fact,
      unplannedDistricts: unplannedDistricts, unplannedCourses: unplannedCourses,
      courseToSubject: courseToSubject, filterSubject: filterSubject,
      filterDistrictUnplanned: filterDistrictUnplanned, filterCourseUnplanned: filterCourseUnplanned
    };
  }

  function planFactCell(pd, sid, model) {
    var c = model.fact[pd] && model.fact[pd][sid];
    return c || { reg: 0, cert: 0 };
  }

  function renderPlanSection(d) {
    var model = buildPlanModel(d);
    if (!model) {
      return '<div class="report-card"><p class="hint">' + esc(L('План-график маалыматы жүктөлгөн жок (district-training.js).', 'Данные плана не загружены (district-training.js).')) + '</p></div>';
    }
    var t = model.totals;
    var regPct = pctOf(t.reg, t.planned);
    var certPct = pctOf(t.cert, t.planned);
    var f = state.reportFilters;

    function bigPlanCard(icon, label, value, sub, barPct, barLabel) {
      return '<div class="ais-card plan-card">' +
        '<div class="ais-card-top"><span class="ais-ico">' + icon + '</span><span class="ais-label">' + esc(label) + '</span></div>' +
        '<div class="ais-num">' + esc(value) + '</div>' +
        '<div class="ais-total">' + esc(sub) + '</div>' +
        (barPct !== undefined ? planBar(barPct, barLabel) : '') +
      '</div>';
    }

    var notes = [];
    notes.push(L('План: 2026–2027-окуу жылынын расмий план-графиги. План орундар менен эсептелет, ошондуктан «Катталды» — курс жазууларынын саны.', 'План: официальный план-график 2026–2027 учебного года. План считается в местах, поэтому «Зарегистрировано» — число записей на курсы.'));
    notes.push(L('Планда Чүй району менен Токмок шаары чогуу берилген.', 'В плане Чуйский район и город Токмок указаны вместе.'));
    if (f.dateFrom || f.dateTo) notes.push(L('Күн чыпкасы тандалды: факт тандалган мезгил боюнча, план болсо жылдык.', 'Выбран фильтр по датам: факт — за выбранный период, план — годовой.'));
    if (model.filterDistrictUnplanned) notes.push(L('Тандалган район план-графикте жок.', 'Выбранного района нет в плане.'));
    if (model.filterCourseUnplanned) notes.push(L('Тандалган курс план-графикте жок.', 'Выбранного курса нет в плане.'));

    var distRows = model.districts.map(function (r) {
      var rp = pctOf(r.reg, r.planned);
      var cp = pctOf(r.cert, r.planned);
      return '<tr><td><strong>' + esc(r.label) + '</strong></td>' +
        '<td class="num">' + r.planned + '</td><td class="num">' + r.reg + '</td><td class="num">' + r.cert + '</td>' +
        '<td class="num"><span class="plan-pct ' + pctTone(rp) + '">' + pctText(rp) + '</span></td>' +
        '<td class="num">' + pctText(cp) + '</td>' +
        '<td class="plan-bar-cell">' + planBar(rp, L('Катталды / план', 'Зарегистрировано / план')) + '</td></tr>';
    }).join('');
    var unplannedDistRows = Object.keys(model.unplannedDistricts).filter(function (dn) {
      return !f.district || dn === f.district;
    }).map(function (dn) {
      var u = model.unplannedDistricts[dn];
      return '<tr class="plan-unplanned"><td>' + esc(dn) + ' <span class="plan-tag">' + esc(L('планда жок', 'нет в плане')) + '</span></td>' +
        '<td class="num">—</td><td class="num">' + u.reg + '</td><td class="num">' + u.cert + '</td><td class="num">—</td><td class="num">—</td><td></td></tr>';
    }).join('');

    var subjRows = model.subjects.map(function (r) {
      var rp = pctOf(r.reg, r.planned);
      var cp = pctOf(r.cert, r.planned);
      return '<tr><td><span class="plan-subj-ico">' + reportSubjectIcon(r.label) + '</span> <strong>' + esc(r.label) + '</strong></td>' +
        '<td class="num">' + r.planned + '</td><td class="num">' + r.reg + '</td><td class="num">' + r.cert + '</td>' +
        '<td class="num"><span class="plan-pct ' + pctTone(rp) + '">' + pctText(rp) + '</span></td>' +
        '<td class="num">' + pctText(cp) + '</td>' +
        '<td class="plan-bar-cell">' + planBar(rp, L('Катталды / план', 'Зарегистрировано / план')) + '</td></tr>';
    }).join('');
    var unplannedCourseRows = Object.keys(model.unplannedCourses).filter(function (cn) {
      return !f.course || cn === f.course;
    }).map(function (cn) {
      var u = model.unplannedCourses[cn];
      return '<tr class="plan-unplanned"><td>' + esc(cn) + ' <span class="plan-tag">' + esc(L('планда жок', 'нет в плане')) + '</span></td>' +
        '<td class="num">—</td><td class="num">' + u.reg + '</td><td class="num">' + u.cert + '</td><td class="num">—</td><td class="num">—</td><td></td></tr>';
    }).join('');

    var headCols = model.matrixSubjects.map(function (s) {
      return '<th class="mat-col">' + esc(state.lang === 'ru' ? (s.ru || s.ky) : s.ky) + '</th>';
    }).join('');
    var colTotals = {};
    model.matrixSubjects.forEach(function (s) { colTotals[s.id] = { reg: 0, plan: 0 }; });
    var mRows = model.matrixDistricts.map(function (dr) {
      var rowReg = 0, rowPlan = 0;
      var cells = model.matrixSubjects.map(function (s) {
        var c = planFactCell(dr.id, s.id, model);
        var di = (planData().districtOrder || []).indexOf(dr.id);
        var planned = Number(s.planned[di]) || 0;
        colTotals[s.id].reg += c.reg; colTotals[s.id].plan += planned;
        rowReg += c.reg; rowPlan += planned;
        var p = pctOf(c.reg, planned);
        return '<td class="mat-cell plan-cell ' + pctTone(p) + '" title="' + esc(L('Сертификат: ', 'Сертификат: ') + c.cert) + '">' + c.reg + '/' + planned + '</td>';
      }).join('');
      return '<tr><td>' + esc(dr.label) + '</td>' + cells + '<td class="num plan-cell ' + pctTone(pctOf(rowReg, rowPlan)) + '"><strong>' + rowReg + '/' + rowPlan + '</strong></td></tr>';
    }).join('');
    var foot = model.matrixSubjects.map(function (s) {
      return '<td class="mat-cell"><strong>' + colTotals[s.id].reg + '/' + colTotals[s.id].plan + '</strong></td>';
    }).join('');

    var tableHead = '<thead><tr><th>' + esc(L('Район', 'Район')) + '</th>' +
      '<th class="num">' + esc(L('План', 'План')) + '</th><th class="num">' + esc(L('Катталды', 'Зарег.')) + '</th>' +
      '<th class="num">' + esc(L('Сертификат', 'Сертификат')) + '</th><th class="num">' + esc(L('Катталуу %', 'Регистрация %')) + '</th>' +
      '<th class="num">' + esc(L('Сертификат %', 'Сертификат %')) + '</th><th>' + esc(L('Аткаруу', 'Выполнение')) + '</th></tr></thead>';

    return '<div class="plan-stack">' +
      '<h3 class="ais-section-title">' + esc(L('План-график: план жана аткаруу', 'План-график: план и выполнение')) + '</h3>' +
      '<div class="ais-big-grid">' +
        bigPlanCard('📋', L('Пландалган орундар', 'Мест по плану'), t.planned, L('ЖАЛПЫ', 'ВСЕГО')) +
        bigPlanCard('📝', L('Катталды', 'Зарегистрировано'), t.reg, L('ПЛАНДАН ', 'ОТ ПЛАНА ') + pctText(regPct), regPct) +
        bigPlanCard('🎓', L('Сертификат алды', 'Получили сертификат'), t.cert, L('ПЛАНДАН ', 'ОТ ПЛАНА ') + pctText(certPct), certPct) +
        bigPlanCard('📈', L('Аткаруу %', 'Выполнение %'), pctText(regPct), L('КАТТАЛДЫ / ПЛАН · СЕРТИФИКАТ ', 'ЗАРЕГ. / ПЛАН · СЕРТИФИКАТ ') + pctText(certPct), regPct) +
      '</div>' +
      '<p class="plan-note">' + esc(notes.join(' ')) + '</p>' +

      '<div class="report-card"><div class="report-card-head"><h3>' + esc(L('Райондор боюнча план жана аткаруу', 'План и выполнение по районам')) + '</h3>' +
        '<span class="report-card-hint">' + esc(L('Түсү: кызыл < 30%, сары < 70%, жашыл ≥ 70% (катталды / план)', 'Цвет: красный < 30%, жёлтый < 70%, зелёный ≥ 70% (зарегистрировано / план)')) + '</span></div>' +
        '<div class="report-table-wrap"><table class="report-table plan-table">' + tableHead + '<tbody>' + distRows + unplannedDistRows + '</tbody>' +
        '<tfoot><tr><td>' + esc(L('Жалпысы', 'Итого')) + '</td><td class="num">' + t.planned + '</td><td class="num">' + t.reg + '</td><td class="num">' + t.cert + '</td>' +
        '<td class="num">' + pctText(regPct) + '</td><td class="num">' + pctText(certPct) + '</td><td class="plan-bar-cell">' + planBar(regPct) + '</td></tr></tfoot></table></div></div>' +

      '<div class="report-card"><div class="report-card-head"><h3>' + esc(L('Предметтер боюнча план жана аткаруу', 'План и выполнение по предметам')) + '</h3></div>' +
        '<div class="report-table-wrap"><table class="report-table plan-table"><thead><tr><th>' + esc(L('Предмет / Курс', 'Предмет / Курс')) + '</th>' +
        '<th class="num">' + esc(L('План', 'План')) + '</th><th class="num">' + esc(L('Катталды', 'Зарег.')) + '</th>' +
        '<th class="num">' + esc(L('Сертификат', 'Сертификат')) + '</th><th class="num">' + esc(L('Катталуу %', 'Регистрация %')) + '</th>' +
        '<th class="num">' + esc(L('Сертификат %', 'Сертификат %')) + '</th><th>' + esc(L('Аткаруу', 'Выполнение')) + '</th></tr></thead>' +
        '<tbody>' + subjRows + unplannedCourseRows + '</tbody>' +
        '<tfoot><tr><td>' + esc(L('Жалпысы', 'Итого')) + '</td><td class="num">' + t.planned + '</td><td class="num">' + t.reg + '</td><td class="num">' + t.cert + '</td>' +
        '<td class="num">' + pctText(regPct) + '</td><td class="num">' + pctText(certPct) + '</td><td class="plan-bar-cell">' + planBar(regPct) + '</td></tr></tfoot></table></div></div>' +

      '<div class="report-card"><div class="report-card-head"><h3>' + esc(L('Район × Предмет: факт / план', 'Район × Предмет: факт / план')) + '</h3>' +
        '<span class="report-card-hint">' + esc(L('Уячада: катталды / план', 'В ячейке: зарегистрировано / план')) + '</span></div>' +
        '<div class="report-table-wrap"><table class="report-table matrix-table plan-matrix"><thead><tr><th>' + esc(L('Район', 'Район')) + '</th>' + headCols +
        '<th class="num">' + esc(L('Жалпы', 'Итого')) + '</th></tr></thead><tbody>' + mRows + '</tbody>' +
        '<tfoot><tr><td>' + esc(L('Жалпысы', 'Итого')) + '</td>' + foot + '<td class="num">' + t.reg + '/' + t.planned + '</td></tr></tfoot></table></div></div>' +

      renderCourseCalendar(model) +
    '</div>';
  }

  function todayIsoBishkek() {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bishkek', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (e) {
      var d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
  }

  function formatScheduleDate(iso) {
    var parts = String(iso).split('-').map(Number);
    var kyM = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
    var ruM = kyM;
    if (state.lang === 'ru') {
      try { return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]))); } catch (e) {}
    }
    return parts[2] + '-' + kyM[parts[1] - 1] + ', ' + parts[0];
  }

  function renderCourseCalendar(model) {
    var rows = scheduleData();
    if (!rows.length) return '';
    var plan = planData();
    var subjects = (plan && plan.subjects) || [];
    var today = todayIsoBishkek();
    var f = state.reportFilters;
    var items = rows.filter(function (r) {
      return !model.filterSubject || r[1] === model.filterSubject;
    }).map(function (r) {
      var s = null;
      subjects.forEach(function (x) { if (x.id === r[1]) s = x; });
      var label = s ? (state.lang === 'ru' ? (s.ru || s.ky) : s.ky) : r[1];
      var status = r[0] < today ? 'past' : (r[0] === today ? 'now' : 'future');
      var sr = null;
      model.subjects.forEach(function (x) { if (x.id === r[1]) sr = x; });
      return { date: r[0], id: r[1], label: label, status: status, fact: sr };
    });
    var html = items.map(function (it) {
      var badge = it.status === 'past' ? L('Өттү', 'Прошёл') : it.status === 'now' ? L('Жүрүп жатат', 'Идёт') : L('Алдыда', 'Впереди');
      var factLine = it.fact ? (L('Катталды: ', 'Зарег.: ') + it.fact.reg + ' / ' + L('план: ', 'план: ') + it.fact.planned + ' · ' + L('сертификат: ', 'сертификат: ') + it.fact.cert) : '';
      return '<li class="cal-item cal-' + it.status + '">' +
        '<span class="cal-dot" aria-hidden="true"></span>' +
        '<div class="cal-body">' +
          '<div class="cal-top"><span class="cal-ico">' + reportSubjectIcon(it.label) + '</span><strong>' + esc(it.label) + '</strong>' +
          '<span class="cal-badge cal-badge-' + it.status + '">' + esc(badge) + '</span></div>' +
          '<div class="cal-date">📅 ' + esc(formatScheduleDate(it.date)) + '</div>' +
          (factLine ? '<div class="cal-fact">' + esc(factLine) + '</div>' : '') +
        '</div></li>';
    }).join('');
    return '<div class="report-card"><div class="report-card-head"><h3>' + esc(L('Курстардын календары', 'Календарь курсов')) + '</h3>' +
      '<span class="report-card-hint">' + esc(L('Көрсөтүлгөн даталар убактылуу жана кийин такталат.', 'Указанные даты предварительные и будут уточнены.')) + '</span></div>' +
      '<ol class="cal-list">' + html + '</ol></div>';
  }

  function exportReportCsv() {
    var d = state.reportData;
    if (!d) return;
    var lines = [];
    lines.push([L('ЧОББИ — Отчёт', 'ЧОИО — Отчёт'), d.generatedAt || ''].map(csvCell).join(','));
    lines.push('');

    // Section 1: By District
    lines.push([L('РАЙОНДОР БОЮНЧА ОТЧЁТ', 'ОТЧЁТ ПО РАЙОНАМ')].map(csvCell).join(','));
    lines.push([
      L('Район', 'Район'),
      L('Жеке угуучу мугалимдер', 'Уникальных слушателей-учителей'),
      L('Курс жазуулары', 'Записей на курсы'),
      L('Окуп жатат', 'Обучаются'),
      L('Сертификат алды', 'Получили сертификат'),
      L('Сертификат ала алган жок', 'Не получили сертификат'),
      L('Аялдар', 'Женщины'),
      L('Эркектер', 'Мужчины')
    ].map(csvCell).join(','));
    function gcell(g, k) { return g && (Number(g.female) + Number(g.male)) > 0 ? g[k] : '—'; }
    (d.byDistrict || []).forEach(function (r) {
      lines.push([r.district, r.uniqueTotal, r.total, (r.studying || 0) + (r.pending || 0), r.certified, r.no_cert, gcell(r.gender, 'female'), gcell(r.gender, 'male')].map(csvCell).join(','));
    });
    var su = (d.summary && d.summary.uniqueTeachers) || {};
    var se = (d.summary && d.summary.enrollments) || {};
    var sg = d.details && d.details.gender;
    lines.push([L('ЖАЛПЫСЫ', 'ИТОГО'), su.total || 0, se.total || 0, (se.studying || 0) + (se.pending || 0), se.certified || 0, se.no_cert || 0, gcell(sg, 'female'), gcell(sg, 'male')].map(csvCell).join(','));
    lines.push('');

    // Section 2: By Subject
    lines.push([L('ПРЕДМЕТТЕР БОЮНЧА ОТЧЁТ', 'ОТЧЁТ ПО ПРЕДМЕТАМ')].map(csvCell).join(','));
    lines.push([
      L('Предмет / Курс', 'Предмет / Курс'),
      L('Бөлүм', 'Отдел'),
      L('Катталды', 'Зарегистрировано'),
      L('Окуп жатат', 'Обучаются'),
      L('Сертификат алды', 'Получили сертификат'),
      L('Сертификат ала алган жок', 'Не получили сертификат'),
      L('Аялдар', 'Женщины'),
      L('Эркектер', 'Мужчины')
    ].map(csvCell).join(','));
    (d.byCourse || []).forEach(function (c) {
      lines.push([c.course, c.department, c.total, (c.studying || 0) + (c.pending || 0), c.certified, c.no_cert, gcell(c.gender, 'female'), gcell(c.gender, 'male')].map(csvCell).join(','));
    });
    lines.push('');

    // Section 3: Teacher list (no PINs)
    lines.push([L('УГУУЧУ МУГАЛИМДЕР ТИЗМЕСИ', 'СПИСОК СЛУШАТЕЛЕЙ-УЧИТЕЛЕЙ')].map(csvCell).join(','));
    lines.push([
      L('Аты-жөнү', 'ФИО'),
      L('Статусу', 'Статус'),
      L('Район', 'Район'),
      L('Мектеп', 'Школа'),
      L('Предмет / Курс', 'Предмет / Курс'),
      L('Катталган күнү', 'Дата регистрации'),
      L('Бүткөн модулдар', 'Пройдено модулей'),
      L('Орточо %', 'Средний %'),
      L('Абалы', 'Статус'),
      L('Жынысы', 'Пол')
    ].map(csvCell).join(','));
    (d.teachers || []).forEach(function (t) {
      lines.push([t.name, L('Угуучу мугалим', 'Слушатель-учитель'), t.district, t.school, t.course, t.registeredAt, t.completedModules, t.avgScore, reportStatusLabel(t.status), t.gender ? reportGenderLabel(t.gender) : '—'].map(csvCell).join(','));
    });

    var pm = buildPlanModel(d);
    if (pm) {
      lines.push('');
      lines.push([L('ПЛАН-ГРАФИК: РАЙОНДОР БОЮНЧА ПЛАН ЖАНА АТКАРУУ', 'ПЛАН-ГРАФИК: ПЛАН И ВЫПОЛНЕНИЕ ПО РАЙОНАМ')].map(csvCell).join(','));
      lines.push([L('Район', 'Район'), L('План (орун)', 'План (мест)'), L('Катталды', 'Зарегистрировано'), L('Сертификат алды', 'Получили сертификат'), L('Катталуу %', 'Регистрация %'), L('Сертификат %', 'Сертификат %')].map(csvCell).join(','));
      pm.districts.forEach(function (r) {
        lines.push([r.label, r.planned, r.reg, r.cert, pctText(pctOf(r.reg, r.planned)), pctText(pctOf(r.cert, r.planned))].map(csvCell).join(','));
      });
      Object.keys(pm.unplannedDistricts).forEach(function (dn) {
        var u = pm.unplannedDistricts[dn];
        lines.push([dn + ' (' + L('планда жок', 'нет в плане') + ')', '—', u.reg, u.cert, '—', '—'].map(csvCell).join(','));
      });
      lines.push([L('ЖАЛПЫСЫ', 'ИТОГО'), pm.totals.planned, pm.totals.reg, pm.totals.cert, pctText(pctOf(pm.totals.reg, pm.totals.planned)), pctText(pctOf(pm.totals.cert, pm.totals.planned))].map(csvCell).join(','));
      lines.push('');
      lines.push([L('ПЛАН-ГРАФИК: ПРЕДМЕТТЕР БОЮНЧА ПЛАН ЖАНА АТКАРУУ', 'ПЛАН-ГРАФИК: ПЛАН И ВЫПОЛНЕНИЕ ПО ПРЕДМЕТАМ')].map(csvCell).join(','));
      lines.push([L('Предмет / Курс', 'Предмет / Курс'), L('План (орун)', 'План (мест)'), L('Катталды', 'Зарегистрировано'), L('Сертификат алды', 'Получили сертификат'), L('Катталуу %', 'Регистрация %'), L('Сертификат %', 'Сертификат %')].map(csvCell).join(','));
      pm.subjects.forEach(function (r) {
        lines.push([r.label, r.planned, r.reg, r.cert, pctText(pctOf(r.reg, r.planned)), pctText(pctOf(r.cert, r.planned))].map(csvCell).join(','));
      });
      Object.keys(pm.unplannedCourses).forEach(function (cn) {
        var u = pm.unplannedCourses[cn];
        lines.push([cn + ' (' + L('планда жок', 'нет в плане') + ')', '—', u.reg, u.cert, '—', '—'].map(csvCell).join(','));
      });
      lines.push('');
      var sched = scheduleData();
      if (sched.length) {
        var plan = planData();
        lines.push([L('КУРСТАРДЫН КАЛЕНДАРЫ (даталар убактылуу)', 'КАЛЕНДАРЬ КУРСОВ (даты предварительные)')].map(csvCell).join(','));
        lines.push([L('Дата', 'Дата'), L('Предмет / Курс', 'Предмет / Курс')].map(csvCell).join(','));
        sched.forEach(function (r) {
          var s = null;
          ((plan && plan.subjects) || []).forEach(function (x) { if (x.id === r[1]) s = x; });
          lines.push([r[0], s ? (state.lang === 'ru' ? (s.ru || s.ky) : s.ky) : r[1]].map(csvCell).join(','));
        });
      }
    }

    var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    var stamp = (d.generatedAt || new Date().toISOString().slice(0, 10)).replace(/[^0-9]/g, '').slice(0, 8);
    a.href = url;
    a.download = 'chyi-otchet-' + stamp + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast(L('Отчёт Excel (CSV) форматында жүктөлдү ✓', 'Отчёт скачан в формате Excel (CSV) ✓'));
  }

  function renderReports(root) {
    if (state.reportNotDeployed) {
      root.innerHTML =
        '<div class="report-server-banner">' +
          '<div style="font-size:2rem">⏳</div>' +
          '<h3>' + esc(L('Сервер али жаңыртыла элек', 'Сервер ещё не обновлён')) + '</h3>' +
          '<p>' + esc(L(
            '«Отчёттор» бөлүмү иштеши үчүн Google Apps Script серверине жаңы AdminSite.gs кодун жарыялоо керек. Жаңыртылгандан кийин төмөнкү баскычты басыңыз.',
            'Для работы раздела «Отчёты» нужно обновить развёртывание AdminSite.gs в Google Apps Script. После обновления нажмите кнопку ниже.'
          )) + '</p>' +
          '<button type="button" class="btn btn-violet" id="rpt-retry-btn">' + esc(L('↻ Кайра текшерүү', '↻ Проверить снова')) + '</button>' +
        '</div>';
      $('rpt-retry-btn').onclick = function () { loadReport(true); };
      return;
    }

    if (state.reportLoading && !state.reportData) {
      root.innerHTML = '<div class="empty-state">' + esc(L('↻ Отчёттор курстардын базаларынан эсептелип жатат…', '↻ Формируем отчёты из баз курсов…')) + '</div>';
      return;
    }

    if (state.reportError && !state.reportData) {
      root.innerHTML =
        '<div class="report-server-banner">' +
          '<h3>' + esc(L('Отчётту жүктөөдө ката кетти', 'Ошибка загрузки отчёта')) + '</h3>' +
          '<p>' + esc(state.reportError) + '</p>' +
          '<button type="button" class="btn btn-violet" id="rpt-retry-btn">' + esc(L('↻ Кайра аракет кылуу', '↻ Повторить')) + '</button>' +
        '</div>';
      $('rpt-retry-btn').onclick = function () { loadReport(true); };
      return;
    }

    var d = state.reportData;
    if (!d) {
      root.innerHTML = '<div class="empty-state">' + esc(L('Маалымат жок.', 'Нет данных.')) + '</div>';
      return;
    }

    var su = (d.summary && d.summary.uniqueTeachers) || { total: 0, studying: 0, certified: 0, no_cert: 0, pending: 0 };
    var se = (d.summary && d.summary.enrollments) || { total: 0, studying: 0, certified: 0, no_cert: 0, pending: 0 };
    var certPct = se.total ? Math.round((se.certified / se.total) * 100) : 0;
    var f = state.reportFilters;
    var hasFilter = !!(f.dateFrom || f.dateTo || f.district || f.course);

    var distOptions = '<option value="">' + esc(L('Бардык райондор', 'Все районы')) + '</option>' +
      (d.districts || []).map(function (dn) {
        return '<option value="' + esc(dn) + '"' + (f.district === dn ? ' selected' : '') + '>' + esc(dn) + '</option>';
      }).join('');

    var courseOptions = '<option value="">' + esc(L('Бардык предметтер', 'Все предметы')) + '</option>' +
      (d.courses || []).map(function (c) {
        return '<option value="' + esc(c.name) + '"' + (f.course === c.name ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }).join('');

    // Bar chart max
    var byDistrict = d.byDistrict || [];
    var maxDist = 1;
    byDistrict.forEach(function (r) { if (r.total > maxDist) maxDist = r.total; });

    var barRowsHtml = byDistrict.map(function (r) {
      var rStudy = (r.studying || 0) + (r.pending || 0);
      var wCert = (r.certified / maxDist) * 100;
      var wStudy = (rStudy / maxDist) * 100;
      var wNo = (r.no_cert / maxDist) * 100;
      return '<div class="report-bar-row" data-drill-district="' + esc(r.district) + '" title="' + esc(L('Угуучу мугалимдерди көрүү үчүн басыңыз', 'Нажмите, чтобы увидеть список слушателей-учителей')) + '">' +
        '<span class="report-bar-name">' + esc(r.district) + '</span>' +
        '<div class="report-bar-track">' +
          (wCert > 0 ? '<span class="report-bar-seg seg-cert" style="width:' + wCert.toFixed(1) + '%" title="' + esc(L('Сертификат алды: ', 'Сертификат: ')) + r.certified + '"></span>' : '') +
          (wStudy > 0 ? '<span class="report-bar-seg seg-study" style="width:' + wStudy.toFixed(1) + '%" title="' + esc(L('Окуп жатат: ', 'Обучаются: ')) + rStudy + '"></span>' : '') +
          (wNo > 0 ? '<span class="report-bar-seg seg-nocert" style="width:' + wNo.toFixed(1) + '%" title="' + esc(L('Ала алган жок: ', 'Без сертификата: ')) + r.no_cert + '"></span>' : '') +
        '</div>' +
        '<span class="report-bar-total">' + r.total + '</span>' +
      '</div>';
    }).join('');

    // District table rows
    var distRowsHtml = byDistrict.map(function (r) {
      var pct = r.total ? Math.round((r.certified / r.total) * 100) + '%' : '—';
      var countText = r.uniqueTotal !== r.total
        ? '<strong>' + r.uniqueTotal + '</strong> <span style="color:#6a6484;font-size:0.78rem">(' + r.total + ')</span>'
        : '<strong>' + r.total + '</strong>';
      return '<tr class="is-clickable" data-drill-district="' + esc(r.district) + '">' +
        '<td><strong>' + esc(r.district) + '</strong></td>' +
        '<td class="num">' + countText + '</td>' +
        '<td class="num">' + (r.studying ? '<span class="r-badge r-badge-study">' + r.studying + '</span>' : '0') + '</td>' +
        '<td class="num">' + (r.certified ? '<span class="r-badge r-badge-cert">' + r.certified + '</span>' : '0') + '</td>' +
        '<td class="num">' + (r.no_cert ? '<span class="r-badge r-badge-nocert">' + r.no_cert + '</span>' : '0') + '</td>' +
        '<td class="num">' + (r.pending ? '<span class="r-badge r-badge-pending">' + r.pending + '</span>' : '0') + '</td>' +
        '<td class="num">' + pct + '</td>' +
      '</tr>';
    }).join('');

    // Subject table rows
    var byCourse = d.byCourse || [];
    var courseRowsHtml = byCourse.map(function (c) {
      var pct = c.total ? Math.round((c.certified / c.total) * 100) + '%' : '—';
      return '<tr class="is-clickable" data-drill-course="' + esc(c.course) + '">' +
        '<td><strong>' + esc(c.course) + '</strong></td>' +
        '<td style="color:#6a6484">' + esc(c.department || '') + '</td>' +
        '<td class="num"><strong>' + c.total + '</strong></td>' +
        '<td class="num">' + (c.studying ? '<span class="r-badge r-badge-study">' + c.studying + '</span>' : '0') + '</td>' +
        '<td class="num">' + (c.certified ? '<span class="r-badge r-badge-cert">' + c.certified + '</span>' : '0') + '</td>' +
        '<td class="num">' + (c.no_cert ? '<span class="r-badge r-badge-nocert">' + c.no_cert + '</span>' : '0') + '</td>' +
        '<td class="num">' + (c.pending ? '<span class="r-badge r-badge-pending">' + c.pending + '</span>' : '0') + '</td>' +
        '<td class="num">' + pct + '</td>' +
      '</tr>';
    }).join('');

    // Matrix: show courses with >0 enrollments (or first 8 if everything is 0)
    var activeMatrixCourses = byCourse.filter(function (c) { return c.total > 0; }).map(function (c) { return c.course; });
    if (!activeMatrixCourses.length) activeMatrixCourses = byCourse.slice(0, 8).map(function (c) { return c.course; });

    var matrixColTotals = {};
    activeMatrixCourses.forEach(function (cn) { matrixColTotals[cn] = 0; });

    var matrixRowsHtml = (d.matrix && d.matrix.rows ? d.matrix.rows : []).map(function (mr) {
      var cells = activeMatrixCourses.map(function (cn) {
        var v = (mr.counts && mr.counts[cn]) || 0;
        matrixColTotals[cn] += v;
        if (v > 0) {
          return '<td class="mat-cell mat-hit" data-drill-district="' + esc(mr.district) + '" data-drill-course="' + esc(cn) + '">' + v + '</td>';
        }
        return '<td class="mat-cell mat-zero">·</td>';
      }).join('');
      return '<tr>' +
        '<td>' + esc(mr.district) + '</td>' +
        cells +
        '<td class="num"><strong>' + mr.total + '</strong></td>' +
      '</tr>';
    }).join('');

    var matrixHeadCols = activeMatrixCourses.map(function (cn) {
      return '<th class="mat-col">' + esc(cn) + '</th>';
    }).join('');

    var matrixFootCols = activeMatrixCourses.map(function (cn) {
      return '<td class="mat-cell">' + (matrixColTotals[cn] || 0) + '</td>';
    }).join('');

    var ruleText = (d.rules && d.rules[state.lang]) || (d.rules && d.rules.ky) || '';

    root.innerHTML =
      '<div class="report-stack">' +
        // Top action bar
        '<div class="report-head-bar">' +
          '<div class="report-meta">' +
            '<span class="report-live-dot">' + esc(L('Синхрондук отчёт', 'Живой отчёт')) + '</span>' +
            '<span>' + esc(L('Жаңыртылды: ', 'Обновлено: ')) + '<strong>' + esc(d.generatedAt || '—') + '</strong>' +
              (state.reportLoading ? ' · ' + esc(L('жаңыртылууда…', 'обновление…')) : '') + '</span>' +
            '<span>· ' + esc(L('Ар 60 сек автоматтык жаңырат', 'Автообновление каждые 60 сек')) + '</span>' +
          '</div>' +
          '<div class="report-actions">' +
            '<button type="button" class="btn btn-outline btn-sm" id="rpt-refresh-btn"' + (state.reportLoading ? ' disabled' : '') + '>' + esc(L('↻ Жаңыртуу', '↻ Обновить')) + '</button>' +
            '<button type="button" class="btn btn-ok btn-sm" id="rpt-csv-btn">' + esc(L('📥 Excel\u2019ге жүктөө', '📥 Скачать в Excel')) + '</button>' +
            '<button type="button" class="btn btn-violet btn-sm" id="rpt-print-btn">' + esc(L('🖨 Басып чыгаруу', '🖨 Печать')) + '</button>' +
          '</div>' +
        '</div>' +

        // Filters
        '<div class="report-filters">' +
          '<label><span>' + esc(L('Башталыш күнү', 'Дата с')) + '</span><input type="date" id="rpt-from" value="' + esc(f.dateFrom) + '"></label>' +
          '<label><span>' + esc(L('Аяктоо күнү', 'Дата по')) + '</span><input type="date" id="rpt-to" value="' + esc(f.dateTo) + '"></label>' +
          '<label><span>' + esc(L('Район', 'Район')) + '</span><select id="rpt-district">' + distOptions + '</select></label>' +
          '<label><span>' + esc(L('Предмет / Курс', 'Предмет / Курс')) + '</span><select id="rpt-course">' + courseOptions + '</select></label>' +
          '<div class="report-filter-btns">' +
            '<button type="button" class="btn btn-yellow btn-sm" id="rpt-apply-btn">' + esc(L('Көрсөтүү', 'Применить')) + '</button>' +
            (hasFilter ? '<button type="button" class="btn btn-outline btn-sm" id="rpt-reset-btn">' + esc(L('Тазалоо', 'Сбросить')) + '</button>' : '') +
          '</div>' +
        '</div>' +

        // AIS-style dashboard (cards)
        renderReportDashboard(d) +

        // Plan-schedule: plan vs fact
        renderPlanSection(d) +

        // Journal fill monitoring (compact)
        journalFillWidgetHtml() +

        // Bar Chart by District
        '<div class="report-card">' +
          '<div class="report-card-head">' +
            '<h3>' + esc(L('Райондор боюнча диаграмма', 'Диаграмма по районам')) + '</h3>' +
            '<span class="report-card-hint">' + esc(L('Районду басып угуучу мугалимдердин тизмесин көрүңүз', 'Нажмите на район для списка слушателей-учителей')) + '</span>' +
          '</div>' +
          '<div class="report-legend">' +
            '<span class="report-legend-item"><i class="report-legend-swatch seg-cert"></i>' + esc(L('Сертификат алды', 'Сертификат')) + '</span>' +
            '<span class="report-legend-item"><i class="report-legend-swatch seg-study"></i>' + esc(L('Окуп жатат', 'Обучаются')) + '</span>' +
            '<span class="report-legend-item"><i class="report-legend-swatch seg-nocert"></i>' + esc(L('Ала алган жок', 'Без сертификата')) + '</span>' +
          '</div>' +
          '<div class="report-bars">' + barRowsHtml + '</div>' +
        '</div>' +

        // Table 1: By District
        '<div class="report-card">' +
          '<div class="report-card-head">' +
            '<h3>' + esc(L('Райондор боюнча отчёт', 'Отчёт по районам')) + '</h3>' +
            '<span class="report-card-hint">' + esc(L('Жеке угуучу мугалимдер (кашаада курс жазуулары)', 'Уникальных слушателей-учителей (в скобках — записей на курсы)')) + '</span>' +
          '</div>' +
          '<div class="report-table-wrap">' +
            '<table class="report-table">' +
              '<thead><tr>' +
                '<th>' + esc(L('Район', 'Район')) + '</th>' +
                '<th class="num">' + esc(L('Катталды', 'Зарег.')) + '</th>' +
                '<th class="num">' + esc(L('Окуп жатат', 'Обучаются')) + '</th>' +
                '<th class="num">' + esc(L('Сертификат алды', 'Сертификат')) + '</th>' +
                '<th class="num">' + esc(L('Ала алган жок', 'Не получили')) + '</th>' +
                '<th class="num">' + esc(L('Сертификат %', 'Сертификат %')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + distRowsHtml + '</tbody>' +
              '<tfoot><tr>' +
                '<td>' + esc(L('Жалпысы', 'Итого')) + '</td>' +
                '<td class="num">' + su.total + (su.total !== se.total ? ' (' + se.total + ')' : '') + '</td>' +
                '<td class="num">' + ((se.studying || 0) + (se.pending || 0)) + '</td>' +
                '<td class="num">' + se.certified + '</td>' +
                '<td class="num">' + se.no_cert + '</td>' +
                '<td class="num">' + certPct + '%</td>' +
              '</tr></tfoot>' +
            '</table>' +
          '</div>' +
        '</div>' +

        // Table 2: By Subject
        '<div class="report-card">' +
          '<div class="report-card-head">' +
            '<h3>' + esc(L('Предметтер (курстар) боюнча отчёт', 'Отчёт по предметам (курсам)')) + '</h3>' +
            '<span class="report-card-hint">' + esc(L('Сапты басып ошол предметтин угуучу мугалимдерин көрүңүз', 'Нажмите на строку для списка слушателей-учителей')) + '</span>' +
          '</div>' +
          '<div class="report-table-wrap">' +
            '<table class="report-table">' +
              '<thead><tr>' +
                '<th>' + esc(L('Предмет / Курс', 'Предмет / Курс')) + '</th>' +
                '<th>' + esc(L('Бөлүм', 'Отдел')) + '</th>' +
                '<th class="num">' + esc(L('Катталды', 'Зарег.')) + '</th>' +
                '<th class="num">' + esc(L('Окуп жатат', 'Обучаются')) + '</th>' +
                '<th class="num">' + esc(L('Сертификат алды', 'Сертификат')) + '</th>' +
                '<th class="num">' + esc(L('Ала алган жок', 'Не получили')) + '</th>' +
                '<th class="num">%</th>' +
              '</tr></thead>' +
              '<tbody>' + courseRowsHtml + '</tbody>' +
              '<tfoot><tr>' +
                '<td colspan="2">' + esc(L('Жалпысы', 'Итого')) + '</td>' +
                '<td class="num">' + se.total + '</td>' +
                '<td class="num">' + ((se.studying || 0) + (se.pending || 0)) + '</td>' +
                '<td class="num">' + se.certified + '</td>' +
                '<td class="num">' + se.no_cert + '</td>' +
                '<td class="num">' + certPct + '%</td>' +
              '</tr></tfoot>' +
            '</table>' +
          '</div>' +
        '</div>' +

        // Table 3: District x Subject Matrix
        '<div class="report-card">' +
          '<div class="report-card-head">' +
            '<h3>' + esc(L('Район × Предмет матрицасы', 'Матрица: Район × Предмет')) + '</h3>' +
            '<span class="report-card-hint">' + esc(L('Санды басып ошол район жана предмет боюнча тизмени ачыңыз', 'Нажмите на число для списка слушателей-учителей')) + '</span>' +
          '</div>' +
          '<div class="report-table-wrap">' +
            '<table class="report-table matrix-table">' +
              '<thead><tr>' +
                '<th>' + esc(L('Район', 'Район')) + '</th>' +
                matrixHeadCols +
                '<th class="num">' + esc(L('Жалпы', 'Итого')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + matrixRowsHtml + '</tbody>' +
              '<tfoot><tr>' +
                '<td>' + esc(L('Жалпысы', 'Итого')) + '</td>' +
                matrixFootCols +
                '<td class="num">' + se.total + '</td>' +
              '</tr></tfoot>' +
            '</table>' +
          '</div>' +
        '</div>' +

        // Status rules note
        (ruleText ? '<div class="report-note"><strong>' + esc(L('Абалдарды эсептөө эрежеси: ', 'Правило расчёта статусов: ')) + '</strong>' + esc(ruleText) + '</div>' : '') +
      '</div>';

    // Bind buttons & filters
    $('rpt-refresh-btn').onclick = function () { loadReport(true); };
    root.querySelectorAll('.jf-widget [data-jview], .jf-widget [data-jfill]').forEach(function (b) {
      b.onclick = function () {
        var key = b.getAttribute('data-jfill');
        state.journalGroup = key || '';
        state.journalView = key ? 'groups' : 'fill';
        state.journalTab = 'attendance';
        state.journalFocusDay = null;
        switchSection('journal');
      };
    });
    $('rpt-csv-btn').onclick = function () { exportReportCsv(); };
    $('rpt-print-btn').onclick = function () { window.print(); };
    $('rpt-apply-btn').onclick = function () {
      state.reportFilters.dateFrom = $('rpt-from').value;
      state.reportFilters.dateTo = $('rpt-to').value;
      state.reportFilters.district = $('rpt-district').value;
      state.reportFilters.course = $('rpt-course').value;
      loadReport(false);
    };
    if ($('rpt-reset-btn')) {
      $('rpt-reset-btn').onclick = function () {
        state.reportFilters = { dateFrom: '', dateTo: '', district: '', course: '' };
        loadReport(false);
      };
    }

    // Bind drill-down clicks (bars, district rows, course rows, matrix cells)
    root.querySelectorAll('[data-drill-district], [data-drill-course]').forEach(function (el) {
      el.onclick = function () {
        var dd = el.getAttribute('data-drill-district') || '';
        var dc = el.getAttribute('data-drill-course') || '';
        var list = (d.teachers || []).filter(function (t) {
          if (dd && t.district !== dd) return false;
          if (dc && t.course !== dc) return false;
          return true;
        });
        var title = dd && dc ? (dd + ' · ' + dc) : (dd || dc);
        openReportDrillModal(title, list);
      };
    });
  }

  /* ==================== CONTACT ==================== */
  function renderContact(root) {
    var byKey = {};
    state.contact.forEach(function (c) { byKey[c.key] = c; });
    function val(k, lang) { return (byKey[k] && byKey[k]['value_' + lang]) || ''; }

    root.innerHTML =
      '<div class="panel-card">' +
        '<form id="contact-form" class="form-stack">' +
          '<div class="field-grid-2">' +
            '<label class="field"><span>Дарек (кыргызча)</span><input name="address_ky" value="' + esc(val('address', 'ky')) + '" placeholder="Бишкек ш., Тыныстанов көч. ..."></label>' +
            '<label class="field"><span>Адрес (на русском)</span><input name="address_ru" value="' + esc(val('address', 'ru')) + '"></label>' +
          '</div>' +
          '<div class="field-grid-2">' +
            '<label class="field"><span>Телефон</span><input name="phone_ky" value="' + esc(val('phone', 'ky')) + '" placeholder="+996 (312) ..."></label>' +
            '<label class="field"><span>Email</span><input name="email_ky" type="email" value="' + esc(val('email', 'ky')) + '" placeholder="chobbi@edu.gov.kg"></label>' +
          '</div>' +
          '<div class="field-grid-2">' +
            '<label class="field"><span>Иш убактысы (кыргызча)</span><input name="hours_ky" value="' + esc(val('hours', 'ky')) + '" placeholder="Дш–Жм, 09:00–17:30"></label>' +
            '<label class="field"><span>Часы работы (на русском)</span><input name="hours_ru" value="' + esc(val('hours', 'ru')) + '" placeholder="Пн–Пт, 09:00–17:30"></label>' +
          '</div>' +
          '<div><button type="submit" class="btn btn-yellow">' + esc(tr('saveBtn')) + '</button></div>' +
        '</form>' +
      '</div>';

    $('contact-form').onsubmit = function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var items = {
        address: { ky: fd.get('address_ky').trim(), ru: fd.get('address_ru').trim() },
        phone: { ky: fd.get('phone_ky').trim(), ru: fd.get('phone_ky').trim() },
        email: { ky: fd.get('email_ky').trim(), ru: fd.get('email_ky').trim() },
        hours: { ky: fd.get('hours_ky').trim(), ru: fd.get('hours_ru').trim() }
      };
      apiCall('admin_save_contact', { items: items }).then(function () {
        state.contact = Object.keys(items).map(function (k) { return { key: k, value_ky: items[k].ky, value_ru: items[k].ru }; });
        toast(tr('savedOk'));
      }).catch(function (err) { toast(err.message); });
    };
  }

  /* ==================== MODAL & SETTINGS ==================== */
  var currentModalSubmit = null;
  function openModal(title, bodyHtml, onSubmit) {
    if ($('modal-save')) $('modal-save').hidden = !onSubmit;
    if ($('modal-cancel')) $('modal-cancel').textContent = tr('cancelBtn');
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = bodyHtml;
    mediaUploadBusy = 0;
    bindMediaFields($('modal-body'));
    currentModalSubmit = onSubmit;
    $('editor-modal').showModal();
  }

  $('modal-close').onclick = $('modal-cancel').onclick = function () {
    $('editor-modal').close();
  };
  $('editor-form').onsubmit = function (e) {
    e.preventDefault();
    if (!currentModalSubmit) return;
    var btn = $('modal-save');
    btn.disabled = true;
    Promise.resolve(currentModalSubmit(new FormData(e.target)))
      .then(function () { $('editor-modal').close(); })
      .catch(function (err) { toast(err.message || 'Ката кетти'); })
      .finally(function () { btn.disabled = false; });
  };

  $('open-settings-btn').onclick = function () {
    openModal('Туташтыруу жана сыр сөз',
      '<label class="field"><span>Apps Script Web App URL</span><input name="api_url" type="url" value="' + esc(state.apiUrl) + '" placeholder="https://script.google.com/macros/s/.../exec"></label>' +
      '<hr style="border:0;border-top:1px solid var(--border);margin:4px 0">' +
      '<p class="hint" style="margin:0">Сыр сөздү өзгөртүү (милдеттүү эмес):</p>' +
      '<label class="field"><span>Учурдагы сыр сөз</span><input name="cur_pass" type="password"></label>' +
      '<label class="field"><span>Жаңы сыр сөз (кеминде 8 белги)</span><input name="new_pass" type="password" minlength="8"></label>',
      function (fd) {
        var newUrl = fd.get('api_url').trim();
        if (newUrl) {
          state.apiUrl = newUrl;
          try { localStorage.setItem(API_KEY, newUrl); } catch (e) {}
        }
        var cur = fd.get('cur_pass');
        var np = fd.get('new_pass');
        if ((cur || np) && (!cur || !np)) {
          throw new Error('Учурдагы жана жаңы сыр сөздү тең жазыңыз.');
        }
        if (np && np.length < 8) {
          throw new Error('Жаңы сыр сөз кеминде 8 белгиден турушу керек.');
        }
        if (cur && np) {
          return apiCall('admin_change_password', { currentPassword: cur, newPassword: np }).then(function () {
            toast('Сыр сөз жаңыртылды ✓');
          });
        }
        toast('Жөндөөлөр сакталды ✓');
      }
    );
  };

  $('change-pass-btn').onclick = function () {
    var ru = state.lang === 'ru';
    openModal(ru ? 'Изменить пароль' : 'Сыр сөздү өзгөртүү',
      '<label class="field"><span>' + (ru ? 'Текущий пароль' : 'Учурдагы сыр сөз') + '</span><input name="cur_pass" type="password" autocomplete="current-password" required></label>' +
      '<label class="field"><span>' + esc(tr('newPassLabel')) + '</span><input name="new_pass" type="password" autocomplete="new-password" minlength="8" required></label>' +
      '<label class="field"><span>' + esc(tr('confirmPassLabel')) + '</span><input name="confirm_pass" type="password" autocomplete="new-password" minlength="8" required></label>',
      function (fd) {
        var cur = String(fd.get('cur_pass') || '');
        var np = String(fd.get('new_pass') || '');
        if (!cur) throw new Error(ru ? 'Введите текущий пароль.' : 'Учурдагы сыр сөздү жазыңыз.');
        if (!np.trim() || np.length < 8) throw new Error(ru ? 'Новый пароль должен содержать минимум 8 символов.' : 'Жаңы сыр сөз кеминде 8 белгиден турушу керек.');
        if (np !== String(fd.get('confirm_pass') || '')) throw new Error(ru ? 'Пароли не совпадают.' : 'Сыр сөздөр бири-бирине дал келбейт.');
        return apiCall('admin_change_password', { currentPassword: cur, newPassword: np }).then(function () {
          toast(ru ? 'Пароль изменён ✓' : 'Сыр сөз жаңыртылды ✓');
        });
      }
    );
  };


  /* ==================== FIRST-TIME SETUP ==================== */
  var setupCheckId = 0;
  var setupSubmitting = false;
  var setupTimer = null;

  function L(ky, ru) { return state.lang === 'ru' ? ru : ky; }

  function setServerStatus(msg) {
    var el = $('server-check-status');
    el.textContent = msg || '';
    el.hidden = !msg;
  }

  var activeLoginTab = 'admin';
  var isFirstSetupRequired = false;

  function applyLoginTab() {
    var isTeacher = activeLoginTab === 'teacher';
    document.querySelectorAll('[data-login-tab]').forEach(function (b) {
      var on = b.dataset.loginTab === activeLoginTab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    if ($('teacher-login-form')) $('teacher-login-form').hidden = !isTeacher;
    if ($('first-setup-form')) $('first-setup-form').hidden = isTeacher || !isFirstSetupRequired;
    if ($('login-form')) $('login-form').hidden = isTeacher || isFirstSetupRequired;
    if ($('admin-login-desc')) $('admin-login-desc').hidden = isTeacher || isFirstSetupRequired;
    if ($('api-setup-box')) $('api-setup-box').hidden = isTeacher;
    if ($('server-check-status') && isTeacher) $('server-check-status').hidden = true;
  }

  function switchLoginTab(tab) {
    activeLoginTab = tab === 'teacher' ? 'teacher' : 'admin';
    applyLoginTab();
  }

  document.querySelectorAll('[data-login-tab]').forEach(function (b) {
    b.onclick = function () { switchLoginTab(b.dataset.loginTab); };
  });

  function showFirstSetup(show) {
    isFirstSetupRequired = !!show;
    applyLoginTab();
  }

  function sha256HexAsync(text) {
    var str = String(text || '');
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (buf) {
        return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      });
    }
    return Promise.resolve(str);
  }

  function journalCloudUrl() {
    try {
      var saved = localStorage.getItem('chyi_journal_cloud_url_v1');
      if (saved) return saved;
    } catch (e) {}
    return (window.CHYI_JOURNAL_CONFIG && window.CHYI_JOURNAL_CONFIG.cloudApiUrl) || '';
  }

  function journalBlockError(u) {
    if (!u) return '';
    if (u.blocked === true || u.blocked === 'true') return L('Бул аккаунт администратор тарабынан бөгөттөлгөн.', 'Этот аккаунт заблокирован администратором.');
    if (u.role === 'admin' && u.adminApproval === 'pending') return L('Администратор аккаунту админ панелде бекитилүүнү күтүп жатат.', 'Аккаунт администратора ожидает подтверждения в админ-панели.');
    if (u.role === 'admin' && u.adminApproval === 'rejected') return L('Администратор аккаунтуна берилген арыз четке кагылды.', 'Заявка на аккаунт администратора отклонена.');
    return '';
  }

  if ($('teacher-login-form')) {
    $('teacher-login-form').onsubmit = function (e) {
      e.preventDefault();
      var errEl = $('teacher-error');
      errEl.hidden = true;
      var username = $('teacher-user').value.trim();
      var password = $('teacher-pass').value;
      if (!username || !password) {
        errEl.textContent = L('Логин жана сыр сөздү жазыңыз.', 'Введите логин и пароль.');
        errEl.hidden = false;
        return;
      }
      var btn = $('teacher-submit');
      btn.disabled = true;
      sha256HexAsync(password).then(function (pinHash) {
        var fetchTeachers;
        if (window.__CHYI_PANEL_MOCK__ && typeof window.__CHYI_PANEL_MOCK__ === 'function') {
          fetchTeachers = Promise.resolve(window.__CHYI_PANEL_MOCK__('journal_list_teachers', { username: username, pinHash: pinHash }));
        } else {
          var url = journalCloudUrl();
          if (!url) return Promise.reject(new Error(L('Журнал серверинин дареги коюлган эмес.', 'Не задан адрес сервера журнала.')));
          var full = url + (url.indexOf('?') !== -1 ? '&' : '?') + 'action=listTeachers&_=' + Date.now();
          fetchTeachers = fetch(full, { cache: 'no-store', redirect: 'follow' }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          });
        }
        return fetchTeachers.then(function (data) {
          var usersMap = (data && data.users) || {};
          var keyNorm = username.toLowerCase();
          var matched = null;
          Object.keys(usersMap).forEach(function (k) {
            var u = usersMap[k];
            if (!u) return;
            if (String(u.username || k).toLowerCase() === keyNorm || String(u.fullName || '').toLowerCase() === keyNorm) {
              matched = u;
            }
          });
          if (!matched || matched.pinHash !== pinHash) {
            throw new Error(L('Логин же сыр сөз туура эмес.', 'Неверный логин или пароль.'));
          }
          var blockMsg = journalBlockError(matched);
          if (blockMsg) throw new Error(blockMsg);
          try {
            var dbRaw = localStorage.getItem('chyi_journal_db_v2');
            var dbObj = dbRaw ? JSON.parse(dbRaw) : { version: 2, users: {} };
            if (!dbObj || typeof dbObj !== 'object') dbObj = { version: 2, users: {} };
            if (!dbObj.users || typeof dbObj.users !== 'object') dbObj.users = {};
            Object.keys(usersMap).forEach(function (k) { dbObj.users[k] = usersMap[k]; });
            localStorage.setItem('chyi_journal_epoch', '20261231jr2');
            localStorage.setItem('chyi_journal_db_v2', JSON.stringify(dbObj));
            localStorage.setItem('chyi_journal_session_v2', matched.username);
          } catch (err) {}
          $('teacher-pass').value = '';
          location.href = 'journal.html';
        });
      }).catch(function (err) {
        errEl.textContent = (err && err.message) || L('Журналга кирүү ишке ашкан жок.', 'Не удалось войти в журнал.');
        errEl.hidden = false;
      }).finally(function () {
        btn.disabled = false;
      });
    };
  }

  function checkFirstSetup(explicit) {
    var input = $('login-api-url').value.trim();
    var url = input || state.apiUrl || getSavedApiUrl();
    if ((!url && !window.__CHYI_PANEL_MOCK__) || setupSubmitting) return Promise.resolve();
    if (input) {
      if (!/^https?:\/\/.+/.test(input)) {
        if (explicit) setServerStatus(L('Apps Script Web App URL дарегин туура жазыңыз.', 'Введите правильный адрес Apps Script Web App URL.'));
        return Promise.resolve();
      }
      state.apiUrl = input;
      try { localStorage.setItem(API_KEY, input); } catch (e) {}
    }
    var id = ++setupCheckId;
    setServerStatus(L('Сервер текшерилүүдө…', 'Проверка сервера…'));
    return apiCall('admin_setup_status').then(function (res) {
      if (id !== setupCheckId) return;
      setServerStatus('');
      showFirstSetup(!!(res && res.ok && res.setupRequired));
    }).catch(function (err) {
      if (id !== setupCheckId) return;
      if (explicit) setServerStatus(err.message || L('Серверге туташуу мүмкүн болгон жок.', 'Не удалось подключиться к серверу.'));
      else setServerStatus('');
    });
  }

  $('check-server-btn').onclick = function () { checkFirstSetup(true); };
  $('login-api-url').addEventListener('input', function () {
    clearTimeout(setupTimer);
    setupTimer = setTimeout(function () { checkFirstSetup(false); }, 500);
  });
  $('login-api-url').addEventListener('change', function () {
    clearTimeout(setupTimer);
    checkFirstSetup(false);
  });
  $('login-api-url').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      clearTimeout(setupTimer);
      checkFirstSetup(true);
    }
  });

  $('first-setup-form').onsubmit = function (e) {
    e.preventDefault();
    if (setupSubmitting) return;
    var errEl = $('first-setup-error');
    errEl.hidden = true;
    var login = $('first-setup-user').value.trim();
    var pass = $('first-setup-pass').value;
    var confirm = $('first-setup-confirm').value;
    var problem = '';
    if (!login) problem = L('Логинди жазыңыз.', 'Введите логин.');
    else if (!pass.trim() || pass.length < 8) problem = L('Сыр сөз кеминде 8 белгиден турушу керек.', 'Пароль должен содержать минимум 8 символов.');
    else if (pass !== confirm) problem = L('Сыр сөздөр бири-бирине дал келбейт.', 'Пароли не совпадают.');
    if (problem) {
      errEl.textContent = problem;
      errEl.hidden = false;
      return;
    }
    var currentUrl = $('login-api-url').value.trim();
    if (currentUrl && currentUrl !== state.apiUrl) {
      errEl.textContent = L('Сервер дареги өзгөрдү. Алгач «Туташууну текшерүү» баскычын басыңыз.', 'Адрес сервера изменён. Сначала нажмите «Проверить подключение».');
      errEl.hidden = false;
      return;
    }
    setupSubmitting = true;
    ++setupCheckId;
    var btn = $('first-setup-submit');
    btn.disabled = true;
    var created = false;
    apiCall('setup_admin', { login: login, password: pass, confirmPassword: confirm })
      .then(function () {
        created = true;
        $('first-setup-pass').value = '';
        $('first-setup-confirm').value = '';
        $('login-user').value = login.toLowerCase();
        showFirstSetup(false);
        return apiCall('admin_login', { login: login, password: pass });
      })
      .then(function (res) {
        state.token = res.token;
        state.login = res.login || login;
        try { sessionStorage.setItem(TOKEN_KEY, state.token); } catch (e) {}
        setupSubmitting = false;
        showApp();
      })
      .catch(function (err) {
        setupSubmitting = false;
        var msg = err.message || L('Орнотуу ишке ашкан жок.', 'Не удалось выполнить настройку.');
        if (created) {
          $('login-error').textContent = L('Админ сакталды. Логин жана сыр сөз менен кириңиз.', 'Администратор сохранён. Войдите с логином и паролем.');
          $('login-error').hidden = false;
        } else {
          errEl.textContent = msg;
          errEl.hidden = false;
          if (err.code === 'ALREADY_SETUP') {
            showFirstSetup(false);
            $('login-error').textContent = msg;
            $('login-error').hidden = false;
          }
        }
      })
      .finally(function () {
        setupSubmitting = false;
        btn.disabled = false;
      });
  };

  /* ==================== AUTH & INIT ==================== */
  function showApp() {
    $('login-view').hidden = true;
    $('app-view').hidden = false;
    loadAllData();
    if (state.section === 'reports') {
      state.reportError = '';
      startReportAutoRefresh();
      if (!state.reportData && !state.reportLoading) loadReport(false);
    }
  }

  function logout(silent) {
    state.journalNewAcc = null;
    stopReportAutoRefresh();
    state.reportTimer = null;
    state.reportData = null;
    state.reportNotDeployed = false;
    if (state.token && !silent) apiCall('admin_logout').catch(function () {});
    state.token = '';
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) {}
    $('app-view').hidden = true;
    $('login-view').hidden = false;
    checkFirstSetup(false);
  }

  $('toggle-pass').onclick = function () {
    var inp = $('login-pass');
    inp.type = inp.type === 'password' ? 'text' : 'password';
  };

  $('login-form').onsubmit = function (e) {
    e.preventDefault();
    var errEl = $('login-error');
    errEl.hidden = true;
    var urlInput = $('login-api-url').value.trim();
    if (urlInput) {
      state.apiUrl = urlInput;
      try { localStorage.setItem(API_KEY, urlInput); } catch (e) {}
    }
    var btn = $('login-submit');
    btn.disabled = true;
    apiCall('admin_login', {
      login: $('login-user').value.trim(),
      password: $('login-pass').value
    }).then(function (res) {
      state.token = res.token;
      state.login = res.login || 'admin';
      try { sessionStorage.setItem(TOKEN_KEY, state.token); } catch (e) {}
      $('login-pass').value = '';
      showApp();
    }).catch(function (err) {
      errEl.textContent = err.message || 'Кирүү ишке ашкан жок.';
      errEl.hidden = false;
      checkFirstSetup(false);
    }).finally(function () {
      btn.disabled = false;
    });
  };

  $('logout-btn').onclick = function () { logout(false); };
  $('refresh-all-btn').onclick = function () { loadAllData(); if (state.section === 'reports') loadReport(true); if (state.section === 'journal') loadJournal(true); };
  $('open-sidebar').onclick = function () { $('sidebar').classList.add('is-open'); };
  $('close-sidebar').onclick = function () { $('sidebar').classList.remove('is-open'); };

  document.querySelectorAll('.nav-item').forEach(function (b) {
    b.onclick = function () { switchSection(b.dataset.section); };
  });
  document.querySelectorAll('.lang-btn').forEach(function (b) {
    b.onclick = function () { state.lang = b.dataset.lang; applyLang(); };
  });

  // Boot
  state.apiUrl = getSavedApiUrl();
  $('login-api-url').value = state.apiUrl;
  if (!state.apiUrl && !window.__CHYI_PANEL_MOCK__) {
    $('api-setup-box').open = true;
  }
  try { state.token = sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}
  applyLang();

  var urlTab = '';
  try { urlTab = new URLSearchParams(location.search).get('tab') || ''; } catch (e) {}
  if (urlTab === 'teacher') switchLoginTab('teacher');
  else applyLoginTab();
  if (!state.token && !window.__CHYI_PANEL_AUTOLOGIN__) checkFirstSetup(false);

  if (state.token || (window.__CHYI_PANEL_MOCK__ && window.__CHYI_PANEL_AUTOLOGIN__)) {
    if (!state.token) state.token = 'mock-token';
    showApp();
  }

  /* ==================== ELECTRONIC JOURNAL (ЭЛЕКТРОНДУК ЖУРНАЛ) ==================== */
  state.journalData = null;
  state.journalLoading = false;
  state.journalError = '';
  state.journalTimer = null;
  state.journalGroup = '';
  state.journalTab = 'listeners';
  state.journalView = 'groups';
  state.journalFilters = { course: '', district: '', from: '', to: '', teacher: '' };
  state.journalFocusDay = null;
  state.journalBusy = false;

  function startJournalAutoRefresh() {
    stopJournalAutoRefresh();
    state.journalTimer = setInterval(function () {
      if (state.section !== 'journal' || $('app-view').hidden || document.hidden || state.journalLoading || state.journalBusy) return;
      var ae = document.activeElement;
      if (ae && /^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName) && $('content-area').contains(ae)) return;
      if ($('editor-modal') && $('editor-modal').open) return;
      if (state.journalView === 'accounts' && state.journalNewAcc && (state.journalNewAcc.open || state.journalNewAcc.created)) return;
      loadJournal(false, true);
    }, 60000);
  }
  function stopJournalAutoRefresh() {
    if (state.journalTimer) { clearInterval(state.journalTimer); state.journalTimer = null; }
  }

  function loadJournal(manual, silent) {
    if (state.journalLoading) return Promise.resolve();
    state.journalLoading = true;
    if (!silent && state.section === 'journal') renderJournal($('content-area'));
    return apiCall('admin_journal_data').then(function (d) {
      state.journalData = d;
      state.journalError = '';
    }).catch(function (err) {
      state.journalError = /Unknown action/.test(err.message || '')
        ? L('Сервердеги AdminSite.gs жаңыртыла элек: журнал бөлүмү үчүн аны кайра жарыялоо керек.', 'AdminSite.gs на сервере не обновлён: для раздела журнала его нужно переопубликовать.')
        : (err.message || 'Ката');
      if (manual) toast(state.journalError);
    }).then(function () {
      state.journalLoading = false;
      if (state.section === 'journal') renderJournal($('content-area'));
      else if (state.section === 'reports') renderSection();
    });
  }

  function journalUpdate(payload, okMsg) {
    state.journalBusy = true;
    return apiCall('admin_journal_update', payload).then(function (d) {
      state.journalData = d;
      state.journalError = '';
      toast(okMsg || L('Сакталды ✓', 'Сохранено ✓'));
      return d;
    }).catch(function (err) {
      toast(err.message || 'Ката');
      throw err;
    }).then(function (d) {
      state.journalBusy = false;
      if (state.section === 'journal') renderJournal($('content-area'));
      return d;
    }, function (err) {
      state.journalBusy = false;
      throw err;
    });
  }

  function jDateOnly(v) { return String(v || '').slice(0, 10); }
  function jFmtDate(v) {
    var d = jDateOnly(v);
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
    return m ? m[3] + '.' + m[2] + '.' + m[1] : (d || '—');
  }
  function jGenderText(g) { return g === 'Аял' ? L('Аял', 'Жен.') : g === 'Эркек' ? L('Эркек', 'Муж.') : '—'; }

  function journalFilteredGroups() {
    var d = state.journalData;
    var f = state.journalFilters;
    return ((d && d.groups) || []).filter(function (g) {
      if (f.course && g.key !== f.course) return false;
      if (f.teacher && g.teacherUsername !== f.teacher) return false;
      if (f.district && !(g.listeners || []).some(function (s) { return s.district === f.district || s.districtKey === f.district; })) return false;
      if (f.from || f.to) {
        var dates = (g.dates || []).filter(Boolean);
        var start = g.startDate || dates[0] || '';
        var end = g.endDate || dates[dates.length - 1] || start;
        if (f.from && end && end < f.from) return false;
        if (f.to && start && start > f.to) return false;
      }
      return true;
    });
  }
  function journalFilteredListeners(g) {
    var f = state.journalFilters;
    return (g.listeners || []).filter(function (s) {
      if (f.district && s.district !== f.district && s.districtKey !== f.district) return false;
      var r = jDateOnly(s.registeredAt);
      if (f.from && r && r < f.from) return false;
      if (f.to && r && r > f.to) return false;
      return true;
    });
  }

  function journalStats(groups) {
    var st = { groups: groups.length, listeners: 0, female: 0, male: 0, removed: 0, plus: 0, marked: 0, gradeSum: 0, gradeN: 0, accounts: {} };
    groups.forEach(function (g) {
      st.accounts[g.teacherUsername] = 1;
      journalFilteredListeners(g).forEach(function (s) {
        if (s.status === 'removed') { st.removed++; return; }
        st.listeners++;
        if (s.gender === 'Аял') st.female++;
        if (s.gender === 'Эркек') st.male++;
        st.plus += s.present || 0;
        st.marked += (s.present || 0) + (s.absent || 0) + (s.excused || 0);
        if (s.totalScore !== '' && s.totalScore != null && isFinite(Number(s.totalScore))) { st.gradeSum += Number(s.totalScore); st.gradeN++; }
      });
    });
    st.avgAtt = st.marked ? Math.round(st.plus / st.marked * 100) : null;
    st.avgGrade = st.gradeN ? Math.round(st.gradeSum / st.gradeN * 10) / 10 : null;
    return st;
  }

  function journalAccountBadge(st) {
    if (st === 'blocked') return '<span class="pill pill-danger">' + esc(L('Бөгөттөлгөн', 'Заблокирован')) + '</span>';
    if (st === 'pending') return '<span class="pill pill-warn">' + esc(L('Бекитүүнү күтүүдө', 'Ожидает подтверждения')) + '</span>';
    if (st === 'rejected') return '<span class="pill pill-danger">' + esc(L('Четке кагылган', 'Отклонён')) + '</span>';
    return '<span class="pill pill-ok">' + esc(L('Активдүү', 'Активен')) + '</span>';
  }

  function renderJournal(root) {
    var d = state.journalData;
    if (!d && !state.journalLoading && !state.journalError) { loadJournal(false); }
    var head =
      '<div class="jp-toolbar no-print">' +
        '<div class="jp-tabs">' +
          '<button type="button" class="btn btn-sm ' + (state.journalView === 'groups' ? 'btn-yellow' : 'btn-outline') + '" data-jview="groups">📚 ' + esc(L('Курстар / топтор', 'Курсы / группы')) + '</button>' +
          '<button type="button" class="btn btn-sm ' + (state.journalView === 'accounts' ? 'btn-yellow' : 'btn-outline') + '" data-jview="accounts">👤 ' + esc(L('Журнал аккаунттары', 'Аккаунты журнала')) + '</button>' +
          '<button type="button" class="btn btn-sm ' + (state.journalView === 'fill' ? 'btn-yellow' : 'btn-outline') + '" data-jview="fill">📈 ' + esc(L('Толтурулушу', 'Заполняемость')) + '</button>' +
        '</div>' +
        '<div class="jp-actions">' +
          '<button type="button" class="btn btn-outline btn-sm" id="jp-refresh">↻ ' + esc(L('Жаңыртуу', 'Обновить')) + '</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="jp-csv">⬇ CSV</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="jp-print">🖨 ' + esc(L('Басып чыгаруу', 'Печать')) + '</button>' +
          '<a class="btn btn-outline btn-sm" href="journal.html" target="_blank" rel="noopener">' + esc(L('Окутуучу журналын ачуу ↗', 'Открыть журнал преподавателя ↗')) + '</a>' +
        '</div>' +
      '</div>';
    var body = '';
    if (state.journalError && !d) {
      body = '<div class="panel-card"><p class="form-error">' + esc(state.journalError) + '</p></div>';
    } else if (!d) {
      body = '<div class="panel-card"><p class="hint">' + esc(L('Журнал жүктөлүүдө…', 'Журнал загружается…')) + '</p></div>';
    } else if (state.journalView === 'accounts') {
      body = journalAccountsHtml(d);
    } else if (state.journalView === 'fill') {
      body = journalFillHtml(d);
    } else if (state.journalGroup) {
      body = journalGroupHtml(d);
    } else {
      body = journalOverviewHtml(d);
    }
    root.innerHTML = '<div class="ais-dash journal-panel">' +
      '<div class="ais-title-wrap"><h2 class="ais-title">📒 ' + esc(L('Электрондук журнал', 'Электронный журнал')) + '</h2>' +
      '<p class="ais-period">' + esc(L('journal.html менен бир база: өзгөртүүлөр эки тарапка тең синхрондолот.', 'Одна база с journal.html: изменения синхронизируются в обе стороны.')) +
      (d && d.generatedAt ? ' · ' + esc(L('Жаңыртылды: ', 'Обновлено: ')) + esc(new Date(d.generatedAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })) : '') +
      (state.journalLoading ? ' · ' + esc(L('жаңыртылууда…', 'обновляется…')) : '') + '</p></div>' +
      (state.journalError && d ? '<p class="form-error">' + esc(state.journalError) + '</p>' : '') +
      head + body + '</div>';
    bindJournal(root);
  }

  function journalFiltersHtml(d) {
    var f = state.journalFilters;
    var groups = (d.groups || []);
    var districts = [];
    groups.forEach(function (g) { (g.listeners || []).forEach(function (s) { if (s.district && districts.indexOf(s.district) === -1) districts.push(s.district); }); });
    districts.sort();
    return '<div class="jp-filters no-print">' +
      '<label class="field"><span>' + esc(L('Курс / топ', 'Курс / группа')) + '</span><select id="jp-f-course"><option value="">' + esc(L('Баары', 'Все')) + '</option>' +
        groups.map(function (g) { return '<option value="' + esc(g.key) + '"' + (f.course === g.key ? ' selected' : '') + '>' + esc(g.teacherName + ' · ' + g.tabName + (g.courseTitle ? ' — ' + g.courseTitle : '')) + '</option>'; }).join('') +
      '</select></label>' +
      '<label class="field"><span>' + esc(L('Район', 'Район')) + '</span><select id="jp-f-district"><option value="">' + esc(L('Баары', 'Все')) + '</option>' +
        districts.map(function (x) { return '<option value="' + esc(x) + '"' + (f.district === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') +
      '</select></label>' +
      '<label class="field"><span>' + esc(L('Окутуучу (институт)', 'Преподаватель (институт)')) + '</span><select id="jp-f-teacher"><option value="">' + esc(L('Баары', 'Все')) + '</option>' +
        (function () { var seen = {}; return groups.filter(function (g) { if (seen[g.teacherUsername]) return false; seen[g.teacherUsername] = 1; return true; }).map(function (g) { return '<option value="' + esc(g.teacherUsername) + '"' + (f.teacher === g.teacherUsername ? ' selected' : '') + '>' + esc(g.accountName || g.teacherName) + '</option>'; }).join(''); })() +
      '</select></label>' +
      '<label class="field"><span>' + esc(L('Башталышы', 'С даты')) + '</span><input type="date" id="jp-f-from" value="' + esc(f.from) + '"></label>' +
      '<label class="field"><span>' + esc(L('Аягы', 'По дату')) + '</span><input type="date" id="jp-f-to" value="' + esc(f.to) + '"></label>' +
      '<button type="button" class="btn btn-outline btn-sm" id="jp-f-clear">' + esc(L('Тазалоо', 'Сбросить')) + '</button>' +
    '</div>';
  }

  function journalOverviewHtml(d) {
    var groups = journalFilteredGroups();
    var st = journalStats(groups);
    var accounts = d.accounts || [];
    var teachers = accounts.filter(function (a) { return a.role !== 'admin'; }).length;
    var admins = accounts.filter(function (a) { return a.role === 'admin'; }).length;
    var pendingAdmins = accounts.filter(function (a) { return a.status === 'pending'; }).length;
    var cards = '<div class="ais-big-grid jp-cards">' +
      reportBigCard('ais-c1', '📚', L('Курстар / топтор', 'Курсы / группы'), st.groups, [
        { label: L('ачык', 'открыто'), value: groups.filter(function (g) { return g.status !== 'completed'; }).length, tone: 'tone-lav' },
        { label: L('аяктаган', 'завершено'), value: groups.filter(function (g) { return g.status === 'completed'; }).length, tone: 'tone-beige' }]) +
      reportBigCard('ais-c2', '🧑‍🎓', L('Угуучу мугалимдер', 'Слушатели-учителя'), st.listeners, [
        { icon: '👩', label: L('аял', 'жен.'), value: st.female || '—', tone: 'tone-beige' },
        { icon: '👨', label: L('эркек', 'муж.'), value: st.male || '—', tone: 'tone-lav' },
        { label: L('чыгарылган', 'исключено'), value: st.removed, tone: 'tone-beige' }]) +
      reportBigCard('ais-c3', '👩‍🏫', L('Окутуучулар (институт)', 'Преподаватели (институт)'), accounts.length, [
        { label: L('мугалим', 'учителя'), value: teachers, tone: 'tone-lav' },
        { label: L('админ', 'админы'), value: admins, tone: 'tone-beige' },
        { label: L('күтүүдө', 'ожидают'), value: pendingAdmins, tone: 'tone-beige' }]) +
      reportBigCard('ais-c4', '✅', L('Орточо катышуу', 'Средняя посещаемость'), st.avgAtt == null ? '—' : st.avgAtt + '%', [
        { label: L('белгилер', 'отметок'), value: st.marked, tone: 'tone-lav' }]) +
      reportBigCard('ais-c5', '📝', L('Орточо баа', 'Средний балл'), st.avgGrade == null ? '—' : st.avgGrade, [
        { label: L('баа коюлган', 'с оценкой'), value: st.gradeN, tone: 'tone-beige' }]) +
    '</div>';
    var empty = !(d.accounts || []).length;
    var rows = groups.length ? groups.map(function (g, i) {
      var gs = journalStats([g]);
      return '<tr>' +
        '<td>' + (i + 1) + '</td>' +
        '<td><strong>' + esc(g.tabName) + '</strong>' + (g.courseTitle ? '<div class="item-meta">' + esc(g.courseTitle) + '</div>' : '') + '</td>' +
        '<td>' + esc(g.subject || '—') + '</td>' +
        '<td>' + esc(g.teacherName) + '<div class="item-meta">' + esc(g.teacherUsername) + '</div></td>' +
        '<td>' + esc(jFmtDate(g.startDate)) + ' – ' + esc(jFmtDate(g.endDate)) + '</td>' +
        '<td class="num">' + gs.listeners + '</td>' +
        '<td class="num">' + (gs.avgAtt == null ? '—' : gs.avgAtt + '%') + '</td>' +
        '<td class="num">' + (gs.avgGrade == null ? '—' : gs.avgGrade) + '</td>' +
        '<td>' + (g.status === 'completed' ? '<span class="pill pill-ok">' + esc(L('Аяктады', 'Завершён')) + '</span>' : '<span class="pill pill-warn">' + esc(L('Ачык', 'Открыт')) + '</span>') + '</td>' +
        '<td class="no-print"><button type="button" class="btn btn-outline btn-sm" data-jopen="' + esc(g.key) + '">' + esc(L('Ачуу', 'Открыть')) + '</button></td>' +
      '</tr>';
    }).join('') : '<tr><td colspan="10" class="jp-empty">' + esc(empty
      ? L('Журналда азырынча эч нерсе жок: мугалимди «Журнал аккаунттары» бөлүмүнөн кошуңуз.', 'В журнале пока ничего нет: добавьте учителя в разделе «Аккаунты журнала».')
      : L('Бул чыпка боюнча курс табылган жок.', 'По этому фильтру курсы не найдены.')) + '</td></tr>';
    return cards + journalFiltersHtml(d) +
      (pendingAdmins ? '<p class="jp-note no-print">⏳ ' + esc(L('Бекитүүнү күткөн администратор аккаунттары: ', 'Аккаунты администраторов, ожидающие подтверждения: ')) + pendingAdmins + ' — <button type="button" class="link-btn" data-jview="accounts">' + esc(L('аккаунттарга өтүү', 'перейти к аккаунтам')) + '</button></p>' : '') +
      '<div class="report-card"><div class="report-card-head"><h3>' + esc(L('Курстар / топтор', 'Курсы / группы')) + '</h3></div>' +
      '<div class="report-table-wrap"><table class="report-table jp-table"><thead><tr>' +
        '<th>№</th><th>' + esc(L('Курс', 'Курс')) + '</th><th>' + esc(L('Предмет', 'Предмет')) + '</th><th>' + esc(L('Окутуучу (институт)', 'Преподаватель (институт)')) + '</th>' +
        '<th>' + esc(L('Мөөнөтү', 'Сроки')) + '</th><th class="num">' + esc(L('Угуучу мугалимдер', 'Слушатели-учителя')) + '</th><th class="num">' + esc(L('Катышуу', 'Посещ.')) + '</th>' +
        '<th class="num">' + esc(L('Орт. баа', 'Ср. балл')) + '</th><th>' + esc(L('Абалы', 'Статус')) + '</th><th class="no-print"></th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }


  function journalLockPolicy() {
    var p = state.journalData && state.journalData.lockPolicy;
    return p || { autoLockPast: true };
  }
  function journalUntilActive(until) {
    if (until === undefined || until === null || String(until).trim() === '') return true;
    var t = new Date(until).getTime();
    if (isNaN(t)) return true;
    return t > Date.now();
  }
  function journalOpenEntry(g, date) {
    var list = Array.isArray(g && g.openDates) ? g.openDates : [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (typeof item === 'string' || typeof item === 'number') { if (jIsoDate(item) === date) return { until: '' }; }
      else if (item && jIsoDate(item.date) === date) return { until: item.until || '' };
    }
    return null;
  }
  function journalDateLocked(g, date) {
    var d = jIsoDate(date);
    if (!d || !g) return false;
    var closed = (Array.isArray(g.closedDates) ? g.closedDates : []).map(jIsoDate);
    if (closed.indexOf(d) >= 0) return true;
    var op = journalOpenEntry(g, d);
    if (op && journalUntilActive(op.until)) return false;
    var today = bishkekToday();
    if (g.allPastOpen && journalUntilActive(g.allPastOpenUntil) && d < today) return false;
    if (journalLockPolicy().autoLockPast !== false) return d < today;
    return false;
  }
  function journalGradesLocked(g) {
    if (!g) return false;
    if (g.gradesClosed) return true;
    if (g.gradesOpen && journalUntilActive(g.gradesOpenUntil)) return false;
    if (journalLockPolicy().autoLockPast === false) return false;
    var end = jIsoDate(g.endDate);
    var ds = (g.dates || []).map(jIsoDate).filter(Boolean).sort();
    var last = end || (ds.length ? ds[ds.length - 1] : '');
    return !!last && last < bishkekToday();
  }
  function journalOpenPastCount(g) {
    var today = bishkekToday();
    var n = 0;
    (g.dates || []).forEach(function (d) {
      var iso = jIsoDate(d);
      if (iso && iso < today && !journalDateLocked(g, iso)) n++;
    });
    return n;
  }
  function journalUntilInput() {
    return '<label class="jl-until no-print"><span>' + esc(L('… чейин ачык', '… открыт до')) + '</span><input type="datetime-local" id="jp-lock-until"></label>';
  }
  function journalUntilValue() {
    var el = document.getElementById('jp-lock-until');
    return el && el.value ? el.value : '';
  }

  function journalGroupHtml(d) {
    var g = (d.groups || []).filter(function (x) { return x.key === state.journalGroup; })[0];
    if (!g) { state.journalGroup = ''; return journalOverviewHtml(d); }
    var list = journalFilteredListeners(g);
    var gs = journalStats([g]);
    var tab = state.journalTab;
    var tabs = '<div class="jp-tabs no-print">' +
      [['listeners', L('Угуучу мугалимдер', 'Слушатели-учителя')], ['attendance', L('Катышуу', 'Посещаемость')], ['grades', L('Баалар', 'Оценки')]].map(function (t) {
        return '<button type="button" class="btn btn-sm ' + (tab === t[0] ? 'btn-yellow' : 'btn-outline') + '" data-jtab="' + t[0] + '">' + esc(t[1]) + '</button>';
      }).join('') + '</div>';
    var content = '';
    if (tab === 'attendance') {
      var dates = g.dates || [];
      content = '<div class="report-table-wrap"><table class="report-table jp-table jp-att"><thead><tr><th>№</th><th>' + esc(L('Ф.И.О.', 'Ф.И.О.')) + '</th>' +
        dates.map(function (dt, di) {
          var locked = journalDateLocked(g, dt);
          return '<th class="jp-day' + (state.journalFocusDay === di ? ' jp-focus-day' : '') + (locked ? ' is-locked' : '') + '"' + (state.journalFocusDay === di ? ' id="jp-focus-day"' : '') + '>' +
            '<span>' + esc(jFmtDate(dt).slice(0, 5)) + '</span>' +
            '<button type="button" class="jl-toggle no-print" data-jlock="' + di + '" data-locked="' + (locked ? '1' : '0') + '" title="' + esc(locked ? L('Ачуу', 'Открыть') : L('Жабуу', 'Закрыть')) + '">' + (locked ? '🔒 ' + esc(L('Жабык', 'Закрыт')) : '✅ ' + esc(L('Ачык', 'Открыт'))) + '</button></th>';
        }).join('') +
        '<th class="num">+</th><th class="num">' + esc(L('Катышуу', 'Посещ.')) + '</th></tr></thead><tbody>' +
        (list.length ? list.map(function (s, i) {
          return '<tr' + (s.status === 'removed' ? ' class="jp-removed"' : '') + '><td>' + (i + 1) + '</td><td><strong>' + esc(s.name) + '</strong></td>' +
            dates.map(function (_dt, di) {
              var v = (s.marks || [])[di] || '';
              return '<td class="jp-mark' + (state.journalFocusDay === di ? ' jp-focus-day' : '') + '"><select class="jp-mark-sel" data-kind="' + esc(v) + '" data-user="' + esc(g.teacherUsername) + '" data-course="' + esc(g.courseId) + '" data-listener="' + esc(s.id) + '" data-day="' + di + '">' +
                ['', '+', 'ж', 'с'].map(function (m) { return '<option value="' + m + '"' + (v === m ? ' selected' : '') + '>' + (m || '·') + '</option>'; }).join('') + '</select></td>';
            }).join('') +
            '<td class="num">' + (s.present || 0) + '</td><td class="num">' + (s.attendancePct === '' ? '—' : s.attendancePct + '%') + '</td></tr>';
        }).join('') : '<tr><td colspan="' + (dates.length + 4) + '" class="jp-empty">' + esc(L('Угуучу мугалимдер жок.', 'Слушателей-учителей нет.')) + '</td></tr>') +
        '</tbody></table></div><p class="hint no-print">+ ' + esc(L('катышты', 'был')) + ' · ж ' + esc(L('жок', 'нет')) + ' · с ' + esc(L('себептүү', 'уваж.')) + '</p>';
    } else if (tab === 'grades') {
      content = '<div class="report-table-wrap"><table class="report-table jp-table"><thead><tr><th>№</th><th>' + esc(L('Ф.И.О.', 'Ф.И.О.')) + '</th><th>' + esc(L('Тест', 'Тест')) + '</th><th>' + esc(L('Конспект', 'Конспект')) + '</th><th>' + esc(L('Жалпы балл', 'Общий балл')) + '</th><th>' + esc(L('Деңгээли', 'Уровень')) + '</th><th class="no-print"></th></tr></thead><tbody>' +
        (list.length ? list.map(function (s, i) {
          var attrs = ' data-user="' + esc(g.teacherUsername) + '" data-course="' + esc(g.courseId) + '" data-listener="' + esc(s.id) + '"';
          var inp = function (k) { return '<input type="number" min="0" max="100" step="0.1" class="jp-grade" data-field="' + k + '"' + attrs + ' value="' + esc(s[k] === '' || s[k] == null ? '' : s[k]) + '">'; };
          return '<tr' + (s.status === 'removed' ? ' class="jp-removed"' : '') + '><td>' + (i + 1) + '</td><td><strong>' + esc(s.name) + '</strong></td>' +
            '<td>' + inp('testScore') + '</td><td>' + inp('lessonScore') + '</td><td>' + inp('totalScore') + '</td><td>' + esc(s.level || '—') + '</td>' +
            '<td class="no-print"><button type="button" class="btn btn-ok btn-sm" data-jsavegrade="' + esc(s.id) + '"' + attrs + '>' + esc(L('Сактоо', 'Сохранить')) + '</button></td></tr>';
        }).join('') : '<tr><td colspan="7" class="jp-empty">' + esc(L('Угуучу мугалимдер жок.', 'Слушателей-учителей нет.')) + '</td></tr>') +
        '</tbody></table></div><p class="hint no-print">' + esc(L('«Жалпы балл» бош болсо, тест менен конспекттин орточосу алынат.', 'Если «Общий балл» пуст, берётся среднее теста и конспекта.')) + '</p>';
    } else {
      content = '<div class="report-table-wrap"><table class="report-table jp-table"><thead><tr><th>№</th><th>' + esc(L('Ф.И.О.', 'Ф.И.О.')) + '</th><th>' + esc(L('Мектеп', 'Школа')) + '</th><th>' + esc(L('Район', 'Район')) + '</th><th>' + esc(L('Жынысы', 'Пол')) + '</th><th>' + esc(L('Катталган', 'Записан')) + '</th><th class="num">' + esc(L('Катышуу', 'Посещ.')) + '</th><th class="num">' + esc(L('Балл', 'Балл')) + '</th><th>' + esc(L('Абалы', 'Статус')) + '</th><th class="no-print">' + esc(L('Аракет', 'Действие')) + '</th></tr></thead><tbody>' +
        (list.length ? list.map(function (s, i) {
          var attrs = ' data-user="' + esc(g.teacherUsername) + '" data-course="' + esc(g.courseId) + '" data-listener="' + esc(s.id) + '"';
          return '<tr' + (s.status === 'removed' ? ' class="jp-removed"' : '') + '><td>' + (i + 1) + '</td><td><strong>' + esc(s.name) + '</strong>' + (s.phone ? '<div class="item-meta">' + esc(s.phone) + '</div>' : '') + '</td>' +
            '<td>' + esc(s.school || '—') + '</td><td>' + esc(s.district || '—') + '</td><td>' + esc(jGenderText(s.gender)) + '</td><td>' + esc(jFmtDate(s.registeredAt)) + '</td>' +
            '<td class="num">' + (s.attendancePct === '' ? '—' : s.attendancePct + '%') + '</td><td class="num">' + (s.totalScore === '' ? '—' : esc(s.totalScore)) + '</td>' +
            '<td>' + (s.status === 'removed' ? '<span class="pill pill-danger">' + esc(L('Чыгарылган', 'Исключён')) + '</span>' : '<span class="pill pill-ok">' + esc(L('Катталган', 'Записан')) + '</span>') + '</td>' +
            '<td class="no-print"><div class="item-actions"><button type="button" class="btn btn-outline btn-sm" data-jedit' + attrs + '>✎</button>' +
            (s.status === 'removed'
              ? '<button type="button" class="btn btn-ok btn-sm" data-jrestore' + attrs + '>' + esc(L('Кайтаруу', 'Вернуть')) + '</button>'
              : '<button type="button" class="btn btn-danger btn-sm" data-jremove' + attrs + '>' + esc(L('Чыгаруу', 'Исключить')) + '</button>') +
            '</div></td></tr>';
        }).join('') : '<tr><td colspan="10" class="jp-empty">' + esc(L('Бул курста азырынча угуучу мугалим жок.', 'В этом курсе пока нет слушателей-учителей.')) + '</td></tr>') +
        '</tbody></table></div>';
    }
    var lockBar = '<div class="jl-bar no-print">' +
      '<button type="button" class="btn btn-outline btn-sm" id="jp-open-past">🔓 ' + esc(L('Бардык өткөн күндөрдү ачуу', 'Открыть все прошедшие дни')) + '</button>' +
      '<button type="button" class="btn btn-outline btn-sm" id="jp-close-all">🔒 ' + esc(L('Баарын жабуу', 'Закрыть все')) + '</button>' +
      journalUntilInput() +
      '<button type="button" class="btn btn-outline btn-sm" id="jp-grades-lock">' + (journalGradesLocked(g) ? '🔒 ' + esc(L('Бааларды ачуу', 'Открыть оценки')) : '🔓 ' + esc(L('Бааларды жабуу', 'Закрыть оценки'))) + '</button>' +
      '<span class="item-meta">' + esc(L('ачык күндөр: ', 'открытые дни: ')) + journalOpenPastCount(g) + (g.allPastOpen ? ' · ' + esc(L('бардык өткөн күндөр ачык', 'все прошедшие дни открыты')) : '') + '</span>' +
    '</div>';
    return '<div class="jp-group-head">' +
        '<button type="button" class="btn btn-outline btn-sm no-print" id="jp-back">← ' + esc(L('Курстарга кайтуу', 'К курсам')) + '</button>' +
        '<div><h3 class="jp-group-title">' + esc(g.tabName + (g.courseTitle ? ' — ' + g.courseTitle : '')) + '</h3>' +
        '<p class="item-meta">' + esc([g.subject, g.teacherName, jFmtDate(g.startDate) + ' – ' + jFmtDate(g.endDate)].filter(Boolean).join(' · ')) + '</p></div>' +
        '<button type="button" class="btn btn-yellow btn-sm no-print" id="jp-add">＋ ' + esc(L('Угуучу мугалим кошуу', 'Добавить слушателя-учителя')) + '</button>' +
      '</div>' +
      '<div class="jp-group-stats">' +
        '<span>🧑‍🎓 ' + esc(L('Угуучу мугалимдер', 'Слушатели-учителя')) + ': <strong>' + gs.listeners + '</strong></span>' +
        '<span>✅ ' + esc(L('Катышуу', 'Посещаемость')) + ': <strong>' + (gs.avgAtt == null ? '—' : gs.avgAtt + '%') + '</strong></span>' +
        '<span>📝 ' + esc(L('Орт. баа', 'Ср. балл')) + ': <strong>' + (gs.avgGrade == null ? '—' : gs.avgGrade) + '</strong></span>' +
      '</div>' +
      journalFiltersHtml(d) + lockBar + tabs +
      '<div class="report-card">' + content + '</div>';
  }

  function journalNewAccount() {
    if (!state.journalNewAcc) state.journalNewAcc = { open: false, busy: false, error: '', created: null, copied: false, fullName: '', username: '', password: '', role: 'teacher', subjectId: '' };
    return state.journalNewAcc;
  }

  function journalNewAccountHtml(d) {
    var n = journalNewAccount();
    if (n.created) {
      var c = n.created;
      return '<div class="report-card jp-newacc jp-created no-print" id="jp-created" role="status">' +
        '<div class="report-card-head"><h3>✓ ' + esc(L('Аккаунт ачылды', 'Аккаунт создан')) + '</h3></div>' +
        '<p>' + esc(c.fullName) + ' · ' + esc(c.role === 'admin' ? L('Администратор', 'Администратор') : L('Окутуучу (институт)', 'Преподаватель (институт)')) + '</p>' +
        '<dl class="jp-creds"><div><dt>' + esc(L('Логин', 'Логин')) + '</dt><dd>' + esc(c.username) + '</dd></div>' +
        (c.password ? '<div><dt>' + esc(L('Сыр сөз', 'Пароль')) + '</dt><dd>' + esc(c.password) + '</dd></div>' : '') + '</dl>' +
        '<p class="hint">' + esc(n.copied
          ? L('Кирүү маалыматтары көчүрүлдү. Сыр сөз кайра көрсөтүлбөйт.', 'Данные для входа скопированы. Пароль больше не будет показан.')
          : L('Сыр сөз ушул жерде бир гана жолу көрсөтүлөт. Мугалимге берүү үчүн бир жолу көчүрүп алсаңыз болот.', 'Пароль показывается здесь только один раз. Его можно один раз скопировать, чтобы передать учителю.')) + '</p>' +
        '<div class="jp-newacc-actions">' +
          (n.copied ? '' : '<button type="button" class="btn btn-yellow btn-sm" id="jp-copy-creds">📋 ' + esc(L('Кирүү маалыматтарын көчүрүү', 'Скопировать данные для входа')) + '</button>') +
          '<button type="button" class="btn btn-outline btn-sm" id="jp-close-creds">' + esc(L('Жабуу', 'Закрыть')) + '</button>' +
        '</div>' +
        '<p class="form-error" id="jp-copy-error" role="alert"></p></div>';
    }
    if (!n.open) return '<div class="jp-newacc-open no-print"><button type="button" class="btn btn-yellow" id="jp-newacc-open">＋ ' + esc(L('Жаңы окутуучу', 'Новый преподаватель')) + '</button></div>';

    var subjects = d.subjects || {};
    if (!d.subjects) {
      subjects = { history:'Тарых', kyrgyz:'Кыргыз тили жана адабияты', russian:'Орус тили жана адабияты', foreign:'Чет тили', math:'Математика', informatics:'Информатика', physics:'Физика', chemistry:'Химия', biology:'Биология', geography:'География', primary:'Башталгыч класстар', preschool:'Бала бакча тарбиячылары', pe:'Дене тарбия', art:'Сүрөт искусство жана технология', music:'Музыка', military:'Аскерге чейинки даярдык', inclusive:'Инклюзивдик билим берүү', library:'Китепкана башчылары', admin:'Мектеп жетекчилери / Администрация', other:'Санариптештирүү / Башка' };
    }
    var opts = '<option value="">' + esc(L('— Тандалган жок —', '— Не выбрано —')) + '</option>' + Object.keys(subjects).filter(function (k) { return k !== 'all'; }).map(function (k) {
      return '<option value="' + esc(k) + '"' + (n.subjectId === k ? ' selected' : '') + '>' + esc(subjects[k]) + '</option>';
    }).join('');
    return '<div class="report-card jp-newacc no-print">' +
      '<div class="report-card-head"><h3>＋ ' + esc(L('Жаңы окутуучу', 'Новый преподаватель')) + '</h3><span class="report-card-hint">' + esc(L('Аккаунт дароо активдүү болот.', 'Аккаунт сразу будет активен.')) + '</span></div>' +
      '<form id="jp-newacc-form" class="jp-newacc-form" autocomplete="off">' +
        '<label class="field"><span>' + esc(L('Ф.И.О.', 'Ф.И.О.')) + '</span><input name="fullName" id="jp-na-fullname" required maxlength="160" value="' + esc(n.fullName) + '"></label>' +
        '<label class="field"><span>' + esc(L('Логин', 'Логин')) + '</span><input name="username" id="jp-na-username" required minlength="3" maxlength="32" pattern="[A-Za-z0-9._\-]+" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="asanova" value="' + esc(n.username) + '"><small class="hint">' + esc(L('Латын тамгалары, сандар, _, . же - (3–32 белги)', 'Латинские буквы, цифры, _, . или - (3–32 символа)')) + '</small></label>' +
        '<div class="field jp-na-pass"><label for="jp-na-password">' + esc(L('Сыр сөз (кеминде 4 белги)', 'Пароль (минимум 4 символа)')) + '</label><div class="jp-na-passrow"><span class="jp-na-passinput"><input type="password" name="password" id="jp-na-password" required minlength="4" maxlength="128" autocomplete="new-password" value="' + esc(n.password) + '"></span>' +
          '<button type="button" class="btn btn-outline btn-sm" id="jp-na-generate">' + esc(L('Автоматтык түзүү', 'Сгенерировать')) + '</button></div></div>' +
        '<label class="field"><span>' + esc(L('Ролу', 'Роль')) + '</span><select name="role" id="jp-na-role"><option value="teacher"' + (n.role !== 'admin' ? ' selected' : '') + '>' + esc(L('Окутуучу (институт)', 'Преподаватель (институт)')) + '</option><option value="admin"' + (n.role === 'admin' ? ' selected' : '') + '>' + esc(L('Администратор', 'Администратор')) + '</option></select></label>' +
        '<label class="field"><span>' + esc(L('Предмет / багыт (милдеттүү эмес)', 'Предмет / направление (необязательно)')) + '</span><select name="subjectId" id="jp-na-subject">' + opts + '</select></label>' +
        '<p class="form-error jp-na-error" id="jp-na-error" role="alert">' + esc(n.error || '') + '</p>' +
        '<div class="jp-newacc-actions jp-na-full"><button type="submit" class="btn btn-yellow" id="jp-na-submit"' + (n.busy ? ' disabled' : '') + '>' + esc(n.busy ? L('Ачылууда…', 'Создание…') : L('Аккаунт ачуу', 'Создать аккаунт')) + '</button>' +
          '<button type="button" class="btn btn-outline" id="jp-na-cancel"' + (n.busy ? ' disabled' : '') + '>' + esc(L('Баш тартуу', 'Отмена')) + '</button></div>' +
      '</form></div>';
  }

  function journalGeneratePassword() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    var out = '';
    var limit = 256 - (256 % chars.length);
    while (out.length < 10) {
      var a = new Uint8Array(16);
      if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(a);
      else for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
      for (var j = 0; j < a.length && out.length < 10; j++) if (a[j] < limit) out += chars.charAt(a[j] % chars.length);
    }
    return out;
  }

  function bindJournalNewAccount(root) {
    var n = journalNewAccount();
    var redraw = function () { if (state.section === 'journal') renderJournal($('content-area')); };
    var open = root.querySelector('#jp-newacc-open');
    if (open) open.onclick = function () {
      n.open = true; n.error = ''; redraw();
      var f = $('jp-na-fullname'); if (f) f.focus();
    };
    var closeC = root.querySelector('#jp-close-creds');
    if (closeC) closeC.onclick = function () { state.journalNewAcc = null; redraw(); };
    var copy = root.querySelector('#jp-copy-creds');
    if (copy) copy.onclick = function () {
      if (!n.created || n.copied || n.copying) return;
      var c = n.created;
      var url = new URL('../journal.html', location.href).href;
      var text = L('Электрондук журнал', 'Электронный журнал') + ': ' + url + '\n' +
        L('Логин', 'Логин') + ': ' + c.username + '\n' + L('Сыр сөз', 'Пароль') + ': ' + c.password;
      n.copying = true;
      var fallback = function () {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        if (!ok) throw new Error('copy failed');
      };
      var p;
      if (navigator.clipboard && window.isSecureContext) p = navigator.clipboard.writeText(text).catch(function () { fallback(); });
      else p = new Promise(function (resolve) { fallback(); resolve(); });
      p.then(function () {
        n.copying = false;
        if (state.journalNewAcc !== n) return;
        n.copied = true; c.password = '';
        toast(L('Көчүрүлдү ✓', 'Скопировано ✓'));
        redraw();
      }).catch(function () {
        n.copying = false;
        var e = $('jp-copy-error');
        if (e) e.textContent = L('Көчүрүү мүмкүн болгон жок. Маалыматты кол менен жазып алыңыз.', 'Не удалось скопировать. Запишите данные вручную.');
      });
    };
    var form = root.querySelector('#jp-newacc-form');
    if (!form) return;
    var capture = function () {
      ['fullName', 'username', 'password', 'role', 'subjectId'].forEach(function (k) {
        var el = form.elements.namedItem(k);
        if (el) n[k] = el.value;
      });
    };
    form.addEventListener('input', capture);
    form.addEventListener('change', capture);
    var showErr = function (msg) {
      n.error = msg;
      var e = $('jp-na-error');
      if (e) e.textContent = msg;
    };
    root.querySelector('#jp-na-generate').onclick = function () {
      var pw = form.elements.namedItem('password');
      pw.value = journalGeneratePassword();
      capture();
      if (pw.type === 'password') {
        var eye = pw.parentNode && pw.parentNode.querySelector('.pw-eye');
        if (eye) eye.click(); else pw.type = 'text';
      }
    };
    root.querySelector('#jp-na-cancel').onclick = function () {
      if (n.busy) return;
      state.journalNewAcc = null; redraw();
    };
    form.onsubmit = function (ev) {
      ev.preventDefault();
      if (n.busy) return;
      capture();
      var fullName = n.fullName.trim();
      var username = n.username.trim().toLowerCase();
      var password = n.password;
      if (!fullName) { showErr(L('Ф.И.О. жазыңыз', 'Укажите Ф.И.О.')); return; }
      if (!/^[a-z0-9_.-]{3,32}$/.test(username)) { showErr(L('Логин 3–32 белгиден турушу керек: латын тамгалары, сандар, _, . же -', 'Логин должен содержать 3–32 символа: латинские буквы, цифры, _, . или -')); return; }
      var exists = ((state.journalData && state.journalData.accounts) || []).some(function (a) { return String(a.username || '').toLowerCase() === username; });
      if (exists) { showErr(L('Бул логин мурунтан эле бар', 'Такой логин уже существует')); return; }
      if (password.length < 4) { showErr(L('Сыр сөз кеминде 4 белгиден турушу керек', 'Пароль должен содержать минимум 4 символа')); return; }
      n.busy = true; n.error = ''; state.journalBusy = true;
      var submit = root.querySelector('#jp-na-submit');
      var cancel = root.querySelector('#jp-na-cancel');
      if (submit) { submit.disabled = true; submit.textContent = L('Ачылууда…', 'Создание…'); }
      if (cancel) cancel.disabled = true;
      var role = n.role === 'admin' ? 'admin' : 'teacher';
      apiCall('admin_journal_update', { op: 'create_account', fullName: fullName, username: username, password: password, role: role, subjectId: n.subjectId })
        .then(function (d) {
          state.journalData = d; state.journalError = '';
          if (state.journalNewAcc === n) {
            n.created = { username: username, fullName: fullName, role: role, password: password };
            n.password = ''; n.open = false; n.copied = false;
          }
          toast(L('Аккаунт ачылды ✓', 'Аккаунт создан ✓'));
        }).catch(function (err) {
          n.error = /Журнал аккаунту табылган жок|Unknown action/.test(err.message || '')
            ? L('Сервердеги AdminSite.gs жаңыртыла элек: аны кайра жарыялоо керек.', 'AdminSite.gs на сервере не обновлён: его нужно переопубликовать.')
            : (err.message || 'Ката');
        }).then(function () {
          n.busy = false; state.journalBusy = false;
          redraw();
          var created = $('jp-created');
          if (created) created.scrollIntoView({ block: 'nearest' });
        });
    };
  }

  function journalAccountsHtml(d) {
    var accounts = d.accounts || [];
    var rows = accounts.length ? accounts.map(function (a, i) {
      var u = ' data-user="' + esc(a.username) + '"';
      var btns = '';
      if (a.status === 'pending') btns += '<button type="button" class="btn btn-ok btn-sm" data-jacc="approve"' + u + '>' + esc(L('Бекитүү', 'Подтвердить')) + '</button>' +
        '<button type="button" class="btn btn-danger btn-sm" data-jacc="reject"' + u + '>' + esc(L('Четке кагуу', 'Отклонить')) + '</button>';
      if (a.status === 'rejected') btns += '<button type="button" class="btn btn-ok btn-sm" data-jacc="approve"' + u + '>' + esc(L('Бекитүү', 'Подтвердить')) + '</button>';
      if (a.status === 'blocked') btns += '<button type="button" class="btn btn-ok btn-sm" data-jacc="unblock"' + u + '>' + esc(L('Бөгөттөн чыгаруу', 'Разблокировать')) + '</button>';
      else btns += '<button type="button" class="btn btn-danger btn-sm" data-jacc="block"' + u + '>' + esc(L('Бөгөттөө', 'Заблокировать')) + '</button>';
      btns += '<button type="button" class="btn btn-outline btn-sm" data-jacc="resetPassword"' + u + '>🔑 ' + esc(L('Сыр сөз', 'Пароль')) + '</button>';
      return '<tr><td>' + (i + 1) + '</td><td><strong>' + esc(a.fullName || a.username) + '</strong><div class="item-meta">' + esc(a.username) + (a.position ? ' · ' + esc(a.position) : '') + '</div></td>' +
        '<td>' + esc(a.role === 'admin' ? L('Администратор', 'Администратор') : L('Окутуучу (институт)', 'Преподаватель (институт)')) + '</td>' +
        '<td>' + esc(a.subject || '—') + '</td><td class="num">' + a.courses + '</td><td class="num">' + a.listeners + '</td>' +
        '<td>' + journalAccountBadge(a.status) + '</td><td class="no-print"><div class="item-actions">' + btns + '</div></td></tr>';
    }).join('') : '<tr><td colspan="8" class="jp-empty">' + esc(L('Журналда азырынча аккаунт жок.', 'В журнале пока нет аккаунтов.')) + '</td></tr>';
    return journalNewAccountHtml(d) + '<div class="report-card"><div class="report-card-head"><h3>' + esc(L('Журнал аккаунттары', 'Аккаунты журнала')) + '</h3>' +
      '<span class="report-card-hint">' + esc(L('Админ панелден ачылган аккаунттар дароо иштейт. Мурда ачылган, бекитүүнү күтүп жаткан аккаунттар ушул жерден бекитилет.', 'Аккаунты, созданные в админ-панели, работают сразу. Ранее созданные аккаунты, ожидающие подтверждения, подтверждаются здесь.')) + '</span></div>' +
      '<div class="report-table-wrap"><table class="report-table jp-table"><thead><tr><th>№</th><th>' + esc(L('Аты-жөнү / логин', 'ФИО / логин')) + '</th><th>' + esc(L('Ролу', 'Роль')) + '</th><th>' + esc(L('Предмет', 'Предмет')) + '</th>' +
      '<th class="num">' + esc(L('Курстар', 'Курсы')) + '</th><th class="num">' + esc(L('Угуучу мугалимдер', 'Слушатели-учителя')) + '</th><th>' + esc(L('Абалы', 'Статус')) + '</th><th class="no-print">' + esc(L('Аракет', 'Действие')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }

  function journalListenerForm(d, g, s) {
    var districts = d.districts || {};
    var opts = '<option value="">—</option>' + Object.keys(districts).map(function (k) {
      return '<option value="' + esc(k) + '"' + (s && (s.districtKey === k || s.district === districts[k]) ? ' selected' : '') + '>' + esc(districts[k]) + '</option>';
    }).join('');
    return '<label class="field"><span>' + esc(L('Ф.И.О.', 'Ф.И.О.')) + '</span><input name="name" required maxlength="160" value="' + esc(s ? s.name : '') + '"></label>' +
      '<label class="field"><span>' + esc(L('Район', 'Район')) + '</span><select name="district">' + opts + '</select></label>' +
      '<label class="field"><span>' + esc(L('Мектеп', 'Школа')) + '</span><input name="school" maxlength="180" value="' + esc(s ? s.school : '') + '"></label>' +
      '<label class="field"><span>' + esc(L('Жынысы', 'Пол')) + '</span><select name="gender"><option value="">—</option><option value="Аял"' + (s && s.gender === 'Аял' ? ' selected' : '') + '>' + esc(L('Аял', 'Женский')) + '</option><option value="Эркек"' + (s && s.gender === 'Эркек' ? ' selected' : '') + '>' + esc(L('Эркек', 'Мужской')) + '</option></select></label>' +
      '<label class="field"><span>' + esc(L('Телефон', 'Телефон')) + '</span><input name="phone" maxlength="40" value="' + esc(s ? s.phone : '') + '"></label>';
  }

  function journalFindGroup(key) {
    return ((state.journalData && state.journalData.groups) || []).filter(function (x) { return x.key === key; })[0];
  }

  function bindJournal(root) {
    var d = state.journalData;
    bindJournalNewAccount(root);
    root.querySelectorAll('[data-jview]').forEach(function (b) {
      b.onclick = function () {
        state.journalView = b.getAttribute('data-jview'); state.journalGroup = '';
        if (b.getAttribute('data-jgowidget') && state.section !== 'journal') switchSection('journal');
        else renderJournal(root);
      };
    });
    root.querySelectorAll('[data-jopen]').forEach(function (b) {
      b.onclick = function () { state.journalGroup = b.getAttribute('data-jopen'); state.journalTab = 'listeners'; renderJournal(root); };
    });
    root.querySelectorAll('[data-jfill]').forEach(function (b) {
      b.onclick = function () {
        state.journalView = 'groups';
        state.journalGroup = b.getAttribute('data-jfill');
        state.journalTab = b.getAttribute('data-jfilltab') || 'attendance';
        var day = b.getAttribute('data-jfillday');
        state.journalFocusDay = day === null || day === '' ? null : Number(day);
        if (state.section !== 'journal') { switchSection('journal'); } else { renderJournal(root); }
        setTimeout(function () {
          var el = document.getElementById('jp-focus-day');
          if (el) { el.scrollIntoView({ block: 'center', inline: 'center' }); }
        }, 60);
      };
    });
    root.querySelectorAll('[data-jlock]').forEach(function (b) {
      b.onclick = function () {
        var g = journalFindGroup(state.journalGroup);
        if (!g) return;
        var di = Number(b.getAttribute('data-jlock'));
        var locked = b.getAttribute('data-locked') === '1';
        journalUpdate({ op: 'setDateLock', username: g.teacherUsername, courseId: g.courseId, date: (g.dates || [])[di], locked: !locked, until: locked ? journalUntilValue() : '' },
          locked ? L('Күн ачылды ✓', 'День открыт ✓') : L('Күн жабылды ✓', 'День закрыт ✓')).catch(function () {});
      };
    });
    var openPast = root.querySelector('#jp-open-past');
    if (openPast) openPast.onclick = function () {
      var g = journalFindGroup(state.journalGroup);
      if (!g) return;
      journalUpdate({ op: 'openPast', username: g.teacherUsername, courseId: g.courseId, until: journalUntilValue() }, L('Өткөн күндөр ачылды ✓', 'Прошедшие дни открыты ✓')).catch(function () {});
    };
    var closeAll = root.querySelector('#jp-close-all');
    if (closeAll) closeAll.onclick = function () {
      var g = journalFindGroup(state.journalGroup);
      if (!g) return;
      if (!confirm(L('Бул топтун бардык күндөрү жана баалары жабылсынбы?', 'Закрыть все дни и оценки этой группы?'))) return;
      journalUpdate({ op: 'closeAll', username: g.teacherUsername, courseId: g.courseId }, L('Баары жабылды ✓', 'Всё закрыто ✓')).catch(function () {});
    };
    var gradesLock = root.querySelector('#jp-grades-lock');
    if (gradesLock) gradesLock.onclick = function () {
      var g = journalFindGroup(state.journalGroup);
      if (!g) return;
      var locked = journalGradesLocked(g);
      journalUpdate({ op: 'setGradesLock', username: g.teacherUsername, courseId: g.courseId, locked: !locked, until: locked ? journalUntilValue() : '' },
        locked ? L('Баалар ачылды ✓', 'Оценки открыты ✓') : L('Баалар жабылды ✓', 'Оценки закрыты ✓')).catch(function () {});
    };
    root.querySelectorAll('[data-jopen-date]').forEach(function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var g = journalFindGroup(b.getAttribute('data-jopen-date'));
        if (!g) return;
        var di = Number(b.getAttribute('data-jopen-day'));
        journalUpdate({ op: 'setDateLock', username: g.teacherUsername, courseId: g.courseId, date: (g.dates || [])[di], locked: false }, L('Күн ачылды ✓', 'День открыт ✓')).catch(function () {});
      };
    });
    var auto = root.querySelector('#jp-autolock');
    if (auto) auto.onchange = function () {
      journalUpdate({ op: 'setLockPolicy', autoLockPast: auto.checked }, auto.checked ? L('Автоматтык жабуу күйгүзүлдү ✓', 'Автозакрытие включено ✓') : L('Автоматтык жабуу өчүрүлдү ✓', 'Автозакрытие выключено ✓')).catch(function () {});
    };
    root.querySelectorAll('[data-jtab]').forEach(function (b) {
      b.onclick = function () { state.journalTab = b.getAttribute('data-jtab'); state.journalFocusDay = null; renderJournal(root); };
    });
    var back = root.querySelector('#jp-back');
    if (back) back.onclick = function () { state.journalGroup = ''; renderJournal(root); };
    var rf = root.querySelector('#jp-refresh');
    if (rf) rf.onclick = function () { loadJournal(true); };
    var pr = root.querySelector('#jp-print');
    if (pr) pr.onclick = function () { window.print(); };
    var csv = root.querySelector('#jp-csv');
    if (csv) csv.onclick = exportJournalCsv;
    [['#jp-f-teacher', 'teacher'], ['#jp-f-course', 'course'], ['#jp-f-district', 'district'], ['#jp-f-from', 'from'], ['#jp-f-to', 'to']].forEach(function (pair) {
      var el = root.querySelector(pair[0]);
      if (el) el.onchange = function () { state.journalFilters[pair[1]] = el.value; renderJournal(root); };
    });
    var clr = root.querySelector('#jp-f-clear');
    if (clr) clr.onclick = function () { state.journalFilters = { course: '', district: '', from: '', to: '', teacher: '' }; renderJournal(root); };

    root.querySelectorAll('.jp-mark-sel').forEach(function (sel) {
      sel.onchange = function () {
        journalUpdate({ op: 'mark', username: sel.dataset.user, courseId: sel.dataset.course, listenerId: sel.dataset.listener, dayIndex: Number(sel.dataset.day), mark: sel.value }).catch(function () {});
      };
    });
    root.querySelectorAll('[data-jsavegrade]').forEach(function (b) {
      b.onclick = function () {
        var payload = { op: 'grade', username: b.dataset.user, courseId: b.dataset.course, listenerId: b.dataset.listener };
        root.querySelectorAll('.jp-grade').forEach(function (inp) {
          if (inp.dataset.listener === b.dataset.listener && inp.dataset.course === b.dataset.course) payload[inp.dataset.field] = inp.value;
        });
        journalUpdate(payload).catch(function () {});
      };
    });
    root.querySelectorAll('[data-jremove]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm(L('Угуучу мугалимди курстан чыгарасызбы? Ал «Чыгарылган» деп белгиленет, маалыматы өчпөйт.', 'Исключить слушателя-учителя из курса? Он будет отмечен как «Исключён», данные не удаляются.'))) return;
        journalUpdate({ op: 'removeListener', username: b.dataset.user, courseId: b.dataset.course, listenerId: b.dataset.listener }).catch(function () {});
      };
    });
    root.querySelectorAll('[data-jrestore]').forEach(function (b) {
      b.onclick = function () { journalUpdate({ op: 'restoreListener', username: b.dataset.user, courseId: b.dataset.course, listenerId: b.dataset.listener }).catch(function () {}); };
    });
    function openListenerModal(s) {
      var g = journalFindGroup(state.journalGroup);
      if (!g || !d) return;
      openModal(s ? L('Угуучу мугалимди түзөтүү', 'Редактировать слушателя-учителя') : L('Угуучу мугалим кошуу', 'Добавить слушателя-учителя'), journalListenerForm(d, g, s), function (fd) {
        return journalUpdate({
          op: s ? 'editListener' : 'addListener', username: g.teacherUsername, courseId: g.courseId, listenerId: s ? s.id : '',
          name: fd.get('name'), district: fd.get('district'), school: fd.get('school'), gender: fd.get('gender'), phone: fd.get('phone')
        });
      });
    }
    root.querySelectorAll('[data-jedit]').forEach(function (b) {
      b.onclick = function () {
        var g = journalFindGroup(b.dataset.user + '::' + b.dataset.course);
        var s = g && (g.listeners || []).filter(function (x) { return x.id === b.dataset.listener; })[0];
        if (s) openListenerModal(s);
      };
    });
    var add = root.querySelector('#jp-add');
    if (add) add.onclick = function () { openListenerModal(null); };

    root.querySelectorAll('[data-jacc]').forEach(function (b) {
      b.onclick = function () {
        var op = b.getAttribute('data-jacc');
        var username = b.dataset.user;
        if (op === 'resetPassword') {
          openModal(L('Сыр сөздү жаңыртуу', 'Сброс пароля') + ': ' + username,
            '<label class="field"><span>' + esc(L('Жаңы сыр сөз (кеминде 4 белги)', 'Новый пароль (минимум 4 символа)')) + '</span><input name="password" type="password" minlength="4" required autocomplete="new-password"></label>',
            function (fd) { return journalUpdate({ op: 'resetPassword', username: username, password: String(fd.get('password') || '') }, L('Сыр сөз жаңыртылды ✓', 'Пароль обновлён ✓')); });
          return;
        }
        if (op === 'block' && !confirm(L('Бул аккаунтту бөгөттөйсүзбү? Ал журналга кире албай калат.', 'Заблокировать этот аккаунт? Он не сможет войти в журнал.'))) return;
        journalUpdate({ op: op, username: username }).catch(function () {});
      };
    });
  }

  function exportJournalCsv() {
    var d = state.journalData;
    if (!d) return;
    var lines = [];
    lines.push([L('ЧОББИ — Электрондук журнал', 'ЧОИО — Электронный журнал'), d.generatedAt || ''].map(csvCell).join(','));
    if (state.journalView === 'accounts') {
      lines.push([L('Аты-жөнү', 'ФИО'), L('Логин', 'Логин'), L('Ролу', 'Роль'), L('Предмет', 'Предмет'), L('Курстар', 'Курсы'), L('Угуучу мугалимдер', 'Слушатели-учителя'), L('Абалы', 'Статус')].map(csvCell).join(','));
      (d.accounts || []).forEach(function (a) { lines.push([a.fullName, a.username, a.role === 'admin' ? L('Администратор', 'Администратор') : L('Окутуучу (институт)', 'Преподаватель (институт)'), a.subject, a.courses, a.listeners, a.status].map(csvCell).join(',')); });
    } else if (state.journalView === 'fill') {
      lines.push([L('Курс', 'Курс'), L('Окутуучу (институт)', 'Преподаватель (институт)'), L('Логин', 'Логин'), L('Район', 'Район'), L('Өткөн күндөр', 'Прошедшие дни'), L('Толтурулган күндөр', 'Заполненные дни'),
        L('Толтурулбаган күндөр', 'Незаполненные дни'), L('Толтурулбаган даталар', 'Незаполненные даты'), L('Баасы бар угуучу мугалимдер', 'Слушатели-учителя с оценкой'), L('Активдүү угуучу мугалимдер', 'Активные слушатели-учителя'),
        L('Баасы жок угуучу мугалимдер', 'Слушатели-учителя без оценки'), L('Толтуруу %', 'Заполнение %'), L('Акыркы жаңыртуу', 'Последнее обновление'), L('Абалы', 'Статус')].map(csvCell).join(','));
      journalFillRows().forEach(function (r) {
        lines.push([r.course, r.teacher, r.username, r.district, r.past, r.filledDays, r.past - r.filledDays, r.missingDates.map(jFmtDate).join('; '),
          r.graded, r.active, r.gradesDue ? r.missingGrades.join('; ') : '', r.pct == null ? '' : r.pct, r.lastText, journalFillStatusLabel(r.status)].map(csvCell).join(','));
      });
    } else {
      var groups = state.journalGroup ? (d.groups || []).filter(function (g) { return g.key === state.journalGroup; }) : journalFilteredGroups();
      lines.push([L('Окутуучу (институт)', 'Преподаватель (институт)'), L('Предмет', 'Предмет'), L('Курс', 'Курс'), L('Ф.И.О.', 'Ф.И.О.'), L('Статусу', 'Статус'), L('Мектеп', 'Школа'), L('Район', 'Район'), L('Жынысы', 'Пол'), L('Катталган', 'Записан'),
        L('Катышуу %', 'Посещаемость %'), L('Тест', 'Тест'), L('Конспект', 'Конспект'), L('Жалпы балл', 'Общий балл'), L('Деңгээли', 'Уровень'), L('Абалы', 'Статус')].map(csvCell).join(','));
      groups.forEach(function (g) {
        journalFilteredListeners(g).forEach(function (s) {
          lines.push([g.teacherName, g.subject, g.tabName + (g.courseTitle ? ' — ' + g.courseTitle : ''), s.name, L('Угуучу мугалим', 'Слушатель-учитель'), s.school, s.district, s.gender, jFmtDate(s.registeredAt),
            s.attendancePct, s.testScore, s.lessonScore, s.totalScore, s.level, s.status === 'removed' ? L('Чыгарылган', 'Исключён') : L('Катталган', 'Записан')].map(csvCell).join(','));
        });
      });
    }
    var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'chyi-elektronduk-zhurnal.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }


  /* ==================== JOURNAL FILL MONITORING (ТОЛТУРУЛУШУ) ==================== */
  function bishkekToday() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bishkek', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { return new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10); }
  }
  function jIsoDate(v) {
    var t = String(v || '').trim();
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
    if (m) return m[1] + '-' + m[2] + '-' + m[3];
    m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t);
    if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    return '';
  }
  function jDateTimeText(v) {
    if (!v) return '';
    var d = new Date(v);
    if (isNaN(d.getTime())) return jFmtDate(v);
    try {
      return new Intl.DateTimeFormat('ru-RU', { timeZone: 'Asia/Bishkek', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(d).replace(',', '');
    } catch (e) { return d.toISOString().slice(0, 16).replace('T', ' '); }
  }
  function jHasGrade(s) {
    return [s.testScore, s.lessonScore, s.totalScore].some(function (v) { return v !== '' && v !== null && v !== undefined; });
  }

  function journalFillOf(g, today) {
    var dates = g.dates || [];
    var active = (g.listeners || []).filter(function (s) { return s.status !== 'removed'; });
    var pastIdx = [];
    dates.forEach(function (dt, di) { var iso = jIsoDate(dt); if (iso && iso <= today) pastIdx.push(di); });
    var filledDays = 0, missing = [], latestMark = '';
    pastIdx.forEach(function (di) {
      var marked = active.filter(function (s) { return String((s.marks || [])[di] || '').trim() !== ''; }).length;
      if (active.length && marked * 2 >= active.length) filledDays++;
      else missing.push({ di: di, date: jIsoDate(dates[di]), marked: marked, active: active.length });
    });
    dates.forEach(function (dt, di) {
      var iso = jIsoDate(dt);
      if (iso && (g.listeners || []).some(function (s) { return String((s.marks || [])[di] || '').trim() !== ''; }) && iso > latestMark) latestMark = iso;
    });
    var isoDates = dates.map(jIsoDate).filter(Boolean).sort();
    var lastDate = jIsoDate(g.endDate) || isoDates[isoDates.length - 1] || '';
    var gradesDue = !!lastDate && (lastDate < today || g.status === 'completed');
    var graded = active.filter(jHasGrade).length;
    var missingGrades = gradesDue ? active.filter(function (s) { return !jHasGrade(s); }).map(function (s) { return s.name; }) : [];
    var parts = [];
    if (pastIdx.length) parts.push(filledDays / pastIdx.length);
    if (gradesDue && active.length) parts.push(graded / active.length);
    var pct = parts.length ? Math.round(parts.reduce(function (a, b) { return a + b; }, 0) / parts.length * 100) : null;
    var status;
    if (!pastIdx.length) status = 'notstarted';
    else if (pct != null && pct >= 90 && !missing.length && !missingGrades.length) status = 'full';
    else if (!pct) status = 'none';
    else status = 'partial';
    var counts = {};
    (g.listeners || []).forEach(function (s) { if (s.district) counts[s.district] = (counts[s.district] || 0) + 1; });
    var district = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).join(', ');
    var last = g.updatedAt || '';
    var lastDerived = false;
    if (!last && latestMark) { last = latestMark; lastDerived = true; }
    return {
      key: g.key, course: g.tabName + (g.courseTitle ? ' — ' + g.courseTitle : ''), subject: g.subject,
      teacher: g.accountName || g.teacherName, username: g.teacherUsername, district: district,
      past: pastIdx.length, filledDays: filledDays, missing: missing, missingDates: missing.map(function (m) { return m.date; }),
      active: active.length, graded: graded, gradesDue: gradesDue, missingGrades: missingGrades, lastDate: lastDate,
      pct: pct, status: status, attention: status === 'none' || status === 'partial',
      last: last, lastDerived: lastDerived, lastText: last ? (lastDerived ? jFmtDate(last) : jDateTimeText(last)) : ''
    };
  }

  function journalFillRows() {
    var today = bishkekToday();
    return journalFilteredGroups().map(function (g) { return journalFillOf(g, today); }).sort(function (a, b) {
      var ap = a.pct == null ? 101 : a.pct, bp = b.pct == null ? 101 : b.pct;
      return ap - bp || (b.missing.length - a.missing.length);
    });
  }

  function journalFillStatusLabel(st) {
    if (st === 'full') return L('Толук толтурулган', 'Полностью заполнен');
    if (st === 'partial') return L('Жарым-жартылай', 'Частично');
    if (st === 'none') return L('Толтурулган эмес', 'Не заполнен');
    return L('Курс али башталган жок', 'Курс ещё не начался');
  }
  function journalFillBadge(st) {
    var cls = st === 'full' ? 'pill-ok' : st === 'partial' ? 'pill-warn' : st === 'none' ? 'pill-danger' : 'pill-muted';
    return '<span class="pill ' + cls + '">' + esc(journalFillStatusLabel(st)) + '</span>';
  }
  function journalFillTone(p) { return p == null ? 'jf-none' : p < 50 ? 'jf-low' : p < 90 ? 'jf-mid' : 'jf-high'; }
  function journalFillBar(p) {
    var w = p == null ? 0 : Math.max(0, Math.min(100, p));
    return '<div class="jf-cell"><div class="jf-bar"><span class="jf-fill ' + journalFillTone(p) + '" style="width:' + w + '%"></span></div><strong>' + (p == null ? '—' : p + '%') + '</strong></div>';
  }

  function journalFillSummary(rows) {
    var past = 0, filled = 0, attention = 0, last = '', derived = false, started = 0;
    rows.forEach(function (r) {
      past += r.past; filled += r.filledDays;
      if (r.attention) attention++;
      if (r.past) started++;
      if (r.last && (!last || new Date(r.last) > new Date(last))) { last = r.last; derived = r.lastDerived; }
    });
    return { past: past, filled: filled, unfilled: past - filled, pct: past ? Math.round(filled / past * 100) : null, attention: attention, started: started, last: last, derived: derived };
  }

  function journalFillCardsHtml(sum) {
    return '<div class="ais-big-grid jp-cards">' +
      reportBigCard('ais-c1', '📈', L('Толтурулган күндөр', 'Заполненные дни'), sum.pct == null ? '—' : sum.pct + '%', [
        { label: L('толтурулган', 'заполнено'), value: sum.filled, tone: 'tone-lav' },
        { label: L('өткөн күндөр', 'прошедшие дни'), value: sum.past, tone: 'tone-beige' }]) +
      reportBigCard('ais-c2', '📭', L('Толтурулбаган күндөр', 'Незаполненные дни'), sum.unfilled, [
        { label: L('өткөн күндөрдөн', 'из прошедших дней'), value: sum.past, tone: 'tone-beige' }]) +
      reportBigCard('ais-c3', '🕒', L('Акыркы жаңыртуу', 'Последнее обновление'), sum.last ? jFmtDate(sum.last) : '—', [
        { label: L('убакыт', 'время'), value: sum.last && !sum.derived ? jDateTimeText(sum.last).slice(-5) : '—', tone: 'tone-lav' },
        { label: L('булак', 'источник'), value: sum.last ? (sum.derived ? L('белги датасы', 'дата отметки') : L('журнал', 'журнал')) : '—', tone: 'tone-beige' }]) +
      reportBigCard('ais-c4', '⚠️', L('Көңүл буруу керек', 'Требуют внимания'), sum.attention, [
        { label: L('башталган топтор', 'начавшиеся группы'), value: sum.started, tone: 'tone-beige' }]) +
    '</div>';
  }

  function journalFillHtml(d) {
    var rows = journalFillRows();
    var sum = journalFillSummary(rows);
    var anyDerived = rows.some(function (r) { return r.lastDerived; });
    var table = rows.length ? rows.map(function (r, i) {
      return '<tr>' +
        '<td>' + (i + 1) + '</td>' +
        '<td><button type="button" class="link-btn jf-link" data-jfill="' + esc(r.key) + '" data-jfilltab="attendance"><strong>' + esc(r.course) + '</strong></button><div class="item-meta">' + esc(r.subject || '') + '</div></td>' +
        '<td>' + esc(r.teacher) + '<div class="item-meta">' + esc(r.username) + '</div></td>' +
        '<td>' + esc(r.district || '—') + '</td>' +
        '<td class="num">' + r.past + '</td>' +
        '<td class="num">' + r.filledDays + ' / ' + r.past + '</td>' +
        '<td>' + journalFillBar(r.pct) + '</td>' +
        '<td class="num">' + (r.gradesDue ? r.graded + ' / ' + r.active : (r.graded + ' / ' + r.active + ' <span class="item-meta">' + esc(L('(курс бүтө элек)', '(курс не завершён)')) + '</span>')) + '</td>' +
        '<td>' + esc(r.lastText || '—') + (r.lastDerived ? ' *' : '') + '</td>' +
        '<td>' + journalFillBadge(r.status) + '<div class="item-meta">🔓 ' + esc(L('ачык күндөр: ', 'открытые дни: ')) + journalOpenPastCount(journalFindGroup(r.key) || {}) + '</div></td>' +
      '</tr>';
    }).join('') : '<tr><td colspan="10" class="jp-empty">' + esc((d.groups || []).length ? L('Бул чыпка боюнча топ табылган жок.', 'По этому фильтру группы не найдены.') : L('Журналда азырынча курс / топ жок.', 'В журнале пока нет курсов / групп.')) + '</td></tr>';

    var problems = rows.filter(function (r) { return r.attention; });
    var list = problems.length ? problems.map(function (r) {
      var dates = r.missing.map(function (m) {
        var grp = journalFindGroup(r.key) || {};
        var locked = journalDateLocked(grp, m.date);
        return '<span class="jf-date-wrap"><button type="button" class="jf-date" data-jfill="' + esc(r.key) + '" data-jfilltab="attendance" data-jfillday="' + m.di + '" title="' + esc(L('Катышуу таблицасын ачуу', 'Открыть таблицу посещаемости')) + '">' +
          (locked ? '🔒 ' : '🔓 ') + esc(jFmtDate(m.date)) + ' <small>' + m.marked + '/' + m.active + '</small></button>' +
          (locked ? '<button type="button" class="btn btn-outline btn-sm no-print" data-jopen-date="' + esc(r.key) + '" data-jopen-day="' + m.di + '">' + esc(L('Ачуу', 'Открыть')) + '</button>' : '<span class="pill pill-ok">' + esc(L('ачык', 'открыт')) + '</span>') +
          '</span>';
      }).join('');
      var grades = r.missingGrades.length
        ? '<div class="jf-missing-grades"><button type="button" class="link-btn jf-link" data-jfill="' + esc(r.key) + '" data-jfilltab="grades">📝 ' + esc(L('Баасы жок угуучу мугалимдер', 'Слушатели-учителя без оценки')) + ' (' + r.missingGrades.length + '):</button> ' + esc(r.missingGrades.join(', ')) + '</div>'
        : '';
      return '<li class="jf-problem">' +
        '<div class="jf-problem-head"><button type="button" class="link-btn jf-link" data-jfill="' + esc(r.key) + '" data-jfilltab="attendance"><strong>' + esc(r.course) + '</strong></button>' +
        '<span class="item-meta">' + esc(r.teacher) + (r.district ? ' · ' + esc(r.district) : '') + '</span>' + journalFillBadge(r.status) + journalFillBar(r.pct) + '</div>' +
        (dates ? '<div class="jf-dates"><span>' + esc(L('Толтурулбаган күндөр', 'Незаполненные дни')) + ':</span> ' + dates + '</div>' : '') +
        grades +
      '</li>';
    }).join('') : '<li class="jp-empty">' + esc(rows.length ? L('Толтурулбай калган топ жок ✓', 'Незаполненных групп нет ✓') : L('Маалымат жок.', 'Нет данных.')) + '</li>';

    var policyOn = journalLockPolicy().autoLockPast !== false;
    var policy = '<div class="report-card jl-policy no-print"><label class="jl-policy-label"><input type="checkbox" id="jp-autolock"' + (policyOn ? ' checked' : '') + '> <strong>' + esc(L('Өткөн күндөрдү автоматтык жабуу', 'Автоматически закрывать прошедшие дни')) + '</strong></label>' +
      '<span class="item-meta">' + esc(policyOn ? L('Күйүк: өткөн күндөр окутуучуга жабык, администрация ача алат.', 'Включено: прошедшие дни закрыты для преподавателя, администрация может открыть.') : L('Өчүк: өткөн күндөр ачык, администрация өзүнчө жаба алат.', 'Выключено: прошедшие дни открыты, администрация может закрыть отдельно.')) + '</span></div>';
    return policy + journalFillCardsHtml(sum) + journalFiltersHtml(d) +
      '<div class="report-card"><div class="report-card-head"><h3>' + esc(L('Топтор / мугалимдер боюнча толтурулушу', 'Заполняемость по группам / учителям')) + '</h3>' +
        '<span class="report-card-hint">' + esc(L('Бүгүн: ', 'Сегодня: ')) + esc(jFmtDate(bishkekToday())) + ' (' + esc(L('Бишкек убактысы', 'время Бишкека')) + ')</span></div>' +
        '<div class="report-table-wrap"><table class="report-table jp-table jf-table"><thead><tr><th>№</th><th>' + esc(L('Курс', 'Курс')) + '</th><th>' + esc(L('Окутуучу (институт)', 'Преподаватель (институт)')) + '</th><th>' + esc(L('Район', 'Район')) + '</th>' +
        '<th class="num">' + esc(L('Өткөн күндөр', 'Прошедшие дни')) + '</th><th class="num">' + esc(L('Толтурулган күндөр', 'Заполненные дни')) + '</th><th>' + esc(L('Толтуруу %', 'Заполнение %')) + '</th>' +
        '<th class="num">' + esc(L('Баалар', 'Оценки')) + '</th><th>' + esc(L('Акыркы жаңыртуу', 'Последнее обновление')) + '</th><th>' + esc(L('Абалы', 'Статус')) + '</th></tr></thead><tbody>' + table + '</tbody></table></div>' +
        '<p class="hint jf-rules">' + esc(L('Эреже: өткөн күн — датасы бүгүндөн кеч эмес күн. Ал күндө активдүү угуучу мугалимдердин жарымында же андан көбүндө белги (+, ж, с) болсо, күн толтурулган деп эсептелет. Толтуруу % — толтурулган күндөрдүн үлүшү; курстун акыркы күнү өткөндөн кийин же курс аяктаганда баасы бар угуучу мугалимдердин үлүшү да кошулуп, орточосу алынат. «Толук толтурулган» — 90% жана андан жогору, толтурулбаган күн жана баа жок.',
          'Правило: прошедший день — день с датой не позже сегодняшней. День считается заполненным, если отметка (+, ж, с) есть у половины или более активных слушателей-учителей. Заполнение % — доля заполненных дней; после последнего дня курса или когда курс завершён учитывается и доля слушателей-учителей с оценкой (среднее). «Полностью заполнен» — 90% и выше, без незаполненных дней и оценок.')) +
        (anyDerived ? ' * ' + esc(L('Жаңыртуу убактысы жок болгондуктан, акыркы толтурулган белгинин датасы алынды.', 'Времени обновления нет, поэтому взята дата последней заполненной отметки.')) : '') + '</p>' +
      '</div>' +
      '<div class="report-card"><div class="report-card-head"><h3>⚠️ ' + esc(L('Толтурулбай калгандар', 'Не заполнено')) + '</h3>' +
        '<span class="report-card-hint">' + esc(L('Эң начарынан баштап. Датаны бассаңыз, ошол күндүн «Катышуу» таблицасы ачылат.', 'Начиная с худших. Нажмите на дату, чтобы открыть «Посещаемость» за этот день.')) + '</span></div>' +
        '<ul class="jf-problems">' + list + '</ul></div>';
  }

  function journalFillWidgetHtml() {
    var d = state.journalData;
    var title = '<div class="report-card-head"><h3>📒 ' + esc(L('Электрондук журналдын толтурулушу', 'Заполняемость электронного журнала')) + '</h3>' +
      '<button type="button" class="btn btn-outline btn-sm no-print" data-jview="fill" data-jgowidget="1">' + esc(L('Толук көрүү →', 'Подробнее →')) + '</button></div>';
    if (!d) {
      return '<div class="report-card jf-widget">' + title + '<p class="hint">' + esc(state.journalError || L('Журнал жүктөлүүдө…', 'Журнал загружается…')) + '</p></div>';
    }
    var today = bishkekToday();
    var rows = (d.groups || []).map(function (g) { return journalFillOf(g, today); }).sort(function (a, b) {
      var ap = a.pct == null ? 101 : a.pct, bp = b.pct == null ? 101 : b.pct;
      return ap - bp;
    });
    var sum = journalFillSummary(rows);
    if (!rows.length) {
      return '<div class="report-card jf-widget">' + title + '<p class="hint">' + esc(L('Журналда азырынча курс / топ жок.', 'В журнале пока нет курсов / групп.')) + '</p></div>';
    }
    var worst = rows.filter(function (r) { return r.attention; }).slice(0, 5);
    return '<div class="report-card jf-widget">' + title +
      '<div class="jf-widget-stats">' +
        '<span>📈 ' + esc(L('Толтурулган күндөр', 'Заполненные дни')) + ': <strong>' + (sum.pct == null ? '—' : sum.pct + '%') + '</strong></span>' +
        '<span>📭 ' + esc(L('Толтурулбаган күндөр', 'Незаполненные дни')) + ': <strong>' + sum.unfilled + '</strong></span>' +
        '<span>🕒 ' + esc(L('Акыркы жаңыртуу', 'Последнее обновление')) + ': <strong>' + esc(sum.last ? (sum.derived ? jFmtDate(sum.last) : jDateTimeText(sum.last)) : '—') + '</strong></span>' +
        '<span>⚠️ ' + esc(L('Көңүл буруу керек', 'Требуют внимания')) + ': <strong>' + sum.attention + '</strong></span>' +
      '</div>' +
      (worst.length ? '<ul class="jf-widget-list">' + worst.map(function (r) {
        return '<li><button type="button" class="link-btn jf-link" data-jfill="' + esc(r.key) + '" data-jfilltab="attendance"><span>' + esc(r.course) + ' · ' + esc(r.teacher) + '</span></button>' + journalFillBar(r.pct) + journalFillBadge(r.status) + '</li>';
      }).join('') + '</ul>' : '<p class="hint">' + esc(L('Толтурулбай калган топ жок ✓', 'Незаполненных групп нет ✓')) + '</p>') +
    '</div>';
  }

})();

/* Show/hide toggle (eye) for every password field, including ones added later */
(function () {
  var EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
  function enhance(input) {
    if (input.dataset.eye) return;
    input.dataset.eye = '1';
    var wrap = document.createElement('span');
    wrap.className = 'pw-wrap';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pw-eye';
    btn.innerHTML = EYE;
    btn.setAttribute('aria-label', 'Сыр сөздү көрсөтүү');
    btn.title = 'Көрсөтүү';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.innerHTML = show ? EYE_OFF : EYE;
      btn.title = show ? 'Жашыруу' : 'Көрсөтүү';
      btn.setAttribute('aria-label', show ? 'Сыр сөздү жашыруу' : 'Сыр сөздү көрсөтүү');
      input.focus();
    });
    wrap.appendChild(btn);
  }
  function scan(root) {
    (root.querySelectorAll ? root : document).querySelectorAll('input[type="password"]').forEach(enhance);
  }
  function start() {
    scan(document);
    new MutationObserver(function (muts) {
      muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches && n.matches('input[type="password"]')) enhance(n); else scan(n); } }); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
