// Clean Electronic Journal & Multi-Teacher Cabinet Controller (v3: responsive phone / tablet / desktop UI).
// Automatically persists to FastAPI+SQLite (/api/*), Google Apps Script (cloudApiUrl), or safe local storage.
(function () {
  const DB_KEY = 'chyi_journal_db_v2';
  const SESSION_KEY = 'chyi_journal_session_v2';
  const isLecturerHost = document.body?.dataset?.journalMode === 'lecturer';
  const isPublicEnrollHost = !isLecturerHost;
  const CLOUD_URL_KEY = 'chyi_journal_cloud_url_v1';
  // One-time reset after the journal database was cleared. Only journal keys are removed.
  const JOURNAL_EPOCH = '20261231jr2';
  const JOURNAL_EPOCH_KEY = 'chyi_journal_epoch';
  try {
    if (localStorage.getItem(JOURNAL_EPOCH_KEY) !== JOURNAL_EPOCH) {
      const isJournalData = (k) => Boolean(k) && k !== JOURNAL_EPOCH_KEY &&
        (/^(chyi|chui)[_-]journal([_-]|$)/i.test(k) || /^journal[_-]/i.test(k)) &&
        !/(lang|language|theme)/i.test(k.replace(/^(chyi|chui)[_-]/i, ''));
      for (const name of ['localStorage', 'sessionStorage']) {
        try {
          const store = window[name];
          const keys = [];
          for (let i = 0; i < store.length; i++) keys.push(store.key(i));
          keys.filter(isJournalData).forEach((k) => store.removeItem(k));
        } catch {}
      }
      localStorage.setItem(JOURNAL_EPOCH_KEY, JOURNAL_EPOCH);
    }
  } catch {}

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

  const SUBJECTS = [
    ['history', 'Тарых', 'История'],
    ['kyrgyz', 'Кыргыз тили жана адабияты', 'Кыргызский язык и литература'],
    ['russian', 'Орус тили жана адабияты', 'Русский язык и литература'],
    ['foreign', 'Чет тили', 'Иностранный язык'],
    ['math', 'Математика', 'Математика'],
    ['informatics', 'Информатика', 'Информатика'],
    ['physics', 'Физика', 'Физика'],
    ['chemistry', 'Химия', 'Химия'],
    ['biology', 'Биология', 'Биология'],
    ['geography', 'География', 'География'],
    ['primary', 'Башталгыч класстар', 'Начальные классы'],
    ['preschool', 'Бала бакча тарбиячылары', 'Воспитатели детских садов'],
    ['pe', 'Дене тарбия', 'Физическая культура'],
    ['art', 'Сүрөт искусство жана технология', 'ИЗО и технология'],
    ['music', 'Музыка', 'Музыка'],
    ['military', 'Аскерге чейинки даярдык', 'Допризывная подготовка'],
    ['inclusive', 'Инклюзивдик билим берүү', 'Инклюзивное образование'],
    ['library', 'Китепкана башчылары', 'Заведующие библиотеками'],
    ['admin', 'Мектеп жетекчилери / Администрация', 'Руководители школ / Администрация'],
    ['other', 'Санариптештирүү / Башка', 'Цифровизация / Другое'],
  ].map(([id, ky, ru]) => ({ id, ky, ru }));
  const isRealSubject = (id) => SUBJECTS.some((x) => x.id === id);

  const JT = {
    navJournal: { ky: 'Электрондук журнал', ru: 'Электронный журнал' },
    heroTitle: { ky: 'Электрондук журнал', ru: 'Электронный журнал' },
    navPanel: { ky: 'Админ панель', ru: 'Админ-панель' },
    enrollHeroTitle: { ky: 'Курска жазылуу', ru: 'Запись на курс' },
    enrollCardTitle: { ky: 'Курска жазылуу', ru: 'Запись на курс' },
    enrollCardSub: { ky: 'Угуучу мугалим катары курстун тизмесине жазылуу үчүн форманы толтуруңуз.', ru: 'Заполните форму, чтобы записаться на курс как слушатель-учитель.' },
    enrollIntroLead: { ky: 'Чүй облусунун мектептеринен келген угуучу мугалимдер үчүн институттун курстарына жазылуу.', ru: 'Запись слушателей-учителей из школ Чуйской области на курсы института.' },
    enrollStep1: { ky: 'Предметти жана ачык курсту тандаңыз', ru: 'Выберите предмет и открытый курс' },
    enrollStep2: { ky: 'Аты-жөнүңүздү, районду жана мектепти жазыңыз', ru: 'Укажите Ф.И.О., район и школу' },
    enrollStep3: { ky: '«Курска жазылуу» баскычын басыңыз — тизмеге дароо кошуласыз', ru: 'Нажмите «Записаться на курс» — вы сразу попадёте в список' },
    loginTab: { ky: 'Кирүү', ru: 'Вход' },
    enrollTab: { ky: 'Курска жазылуу', ru: 'Запись на курс' },
    loginLabel: { ky: 'Логин', ru: 'Логин' },
    pinLabel: { ky: 'Сыр сөз', ru: 'Пароль' },
    loginButton: { ky: 'Кирүү', ru: 'Войти' },
    courseSelectLabel: { ky: 'Курс', ru: 'Курс' },
    fullNameLabel: { ky: 'Ф.И.О.', ru: 'Ф.И.О.' },
    districtLabel: { ky: 'Район / Шаар', ru: 'Район / Город' },
    schoolLabel: { ky: 'Мектеп', ru: 'Школа' },
    genderLabel: { ky: 'Жынысы', ru: 'Пол' },
    genderPlaceholder: { ky: 'Жынысын тандаңыз', ru: 'Выберите пол' },
    genderFemale: { ky: 'Аял', ru: 'Женский' },
    genderMale: { ky: 'Эркек', ru: 'Мужской' },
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
    copyEnrollLink: { ky: 'Угуучу мугалим шилтемеси', ru: 'Ссылка для слушателей-учителей' },
    linkCopied: { ky: 'Шилтеме көчүрүлдү ✓', ru: 'Ссылка скопирована ✓' },
    cloudSetupBtn: { ky: 'Сервер', ru: 'Сервер' },
    adminPanelBtn: { ky: 'Баары', ru: 'Все' },
    logoutBtn: { ky: 'Чыгуу', ru: 'Выйти' },
    adminPanelTitle: { ky: 'Мугалимдердин журналдары', ru: 'Журналы преподавателей' },
    importXlsxBtn: { ky: 'Excel импорт', ru: 'Импорт Excel' },
    closeBtn: { ky: 'Жабуу', ru: 'Закрыть' },
    returnOwnCabinet: { ky: 'Өз журналыма кайтуу', ru: 'В свой журнал' },
    secAttendance: { ky: 'Жоктоо', ru: 'Посещаемость' },
    secWorkload: { ky: 'Жүктөм', ru: 'Нагрузка' },
    secExam: { ky: 'Жыйынтык', ru: 'Итоги' },
    secReport: { ky: 'Отчёт', ru: 'Отчёт' },
    savedNow: { ky: 'Сакталды ✓', ru: 'Сохранено ✓' },
    invalidCreds: { ky: 'Логин же сыр сөз туура эмес', ru: 'Неверный логин или пароль' },
    userExists: { ky: 'Мындай логин бар', ru: 'Логин уже занят' },
    addCourseBtn: { ky: '+ Жаңы курс', ru: '+ Новый курс' },
    resetLoginHint: { ky: 'Аккаунтту институттун администрациясы ачып берет.', ru: 'Аккаунт создаёт администрация института.' },
    courseActive: { ky: 'Ачык', ru: 'Открыт' },
    courseDone: { ky: 'Аяктады', ru: 'Завершён' },
    finishCourseBtn: { ky: 'Курсту аяктоо', ru: 'Завершить курс' },
    reopenCourseBtn: { ky: 'Кайра ачуу', ru: 'Открыть снова' },
    cloudDialogTitle: { ky: 'Google Sheets URL', ru: 'URL Google Sheets' },
    saveAndSyncBtn: { ky: 'Сактоо', ru: 'Сохранить' },
    disableCloudBtn: { ky: 'Өчүрүү', ru: 'Отключить' },
    secListeners: { ky: 'Угуучу мугалимдер', ru: 'Слушатели-учителя' },
    secTopics: { ky: 'Темалар', ru: 'Темы' },
    subjectLabel: { ky: 'Предмет / Багыт', ru: 'Предмет / Направление' },
    printBtn: { ky: 'Басып чыгаруу', ru: 'Печать' },
    moreBtn: { ky: 'Дагы', ru: 'Ещё' },
    importConfirm: { ky: 'Excel файлдагы курстар азыркы журналдын ордуна жүктөлөт. Улантасызбы?', ru: 'Курсы из Excel заменят текущий журнал. Продолжить?' },
    importDone: { ky: 'Excel жүктөлдү ✓', ru: 'Excel загружен ✓' },
    cloudSaving: { ky: 'Булутка сакталууда…', ru: 'Сохранение в облако…' },
    cloudSaved: { ky: 'Булутта сакталды ✓', ru: 'Облако синхронизировано ✓' },
    cloudError: { ky: 'Булутка сакталган жок — «Жаңыртуу» басыңыз', ru: 'Не сохранено в облако — нажмите «Обновить»' },
    cloudNetErr: { ky: 'Булут базасына туташкан жок. Интернетти текшерип, кайра аракет кылыңыз.', ru: 'Нет связи с облачной базой. Проверьте интернет и повторите.' },
    cloudChecking: { ky: 'Булуттан текшерилүүдө…', ru: 'Проверка в облаке…' },
    cloudRegistering: { ky: 'Булутка катталууда…', ru: 'Регистрация в облаке…' },
    cloudCoursesLoading: { ky: 'Курстар булуттан жүктөлүүдө…', ru: 'Курсы загружаются из облака…' },
    cloudCoursesFailed: { ky: 'Булутка туташкан жок — бул түзмөктөгү тизме көрсөтүлдү', ru: 'Нет связи с облаком — показан список этого устройства' },
    sending: { ky: 'Жөнөтүлүүдө…', ru: 'Отправка…' },
    syncNowBtn: { ky: 'Жаңыртуу', ru: 'Обновить' },
    syncNowDone: { ky: 'Булуттан жаңыртылды ✓', ru: 'Обновлено из облака ✓' },
    syncNowFail: { ky: 'Булутка туташкан жок', ru: 'Нет связи с облаком' },
    introLead: { ky: 'Курска катышкан угуучу мугалимдерди жоктоп, баалап, жыйынтыгын чыгара турган жөнөкөй журнал.', ru: 'Простой журнал: отмечайте посещаемость слушателей-учителей курса, ставьте баллы и подводите итоги.' },
    step1: { ky: 'Логин жана сыр сөзүңүз менен кириңиз', ru: 'Войдите с логином и паролем' },
    step2: { ky: 'Курсуңузду тандап, угуучу мугалимдерди кошуңуз', ru: 'Выберите свой курс и добавьте слушателей-учителей' },
    step3: { ky: 'Ар бир күнү ким келгенин белгилеңиз', ru: 'Каждый день отмечайте, кто присутствовал' },
    authCardTitle: { ky: 'Журналга кирүү', ru: 'Вход в журнал' },
    authCardSub: { ky: 'Төмөндөн керектүү бөлүмдү тандаңыз.', ru: 'Выберите нужный раздел ниже.' },
    guideTitle: { ky: 'Журналды кантип колдонуу керек?', ru: 'Как пользоваться журналом?' },
    wsStep1: { ky: 'Жогорудан курсту тандаңыз. Жаңы курс керек болсо «+ Жаңы курс» басыңыз.', ru: 'Выберите курс выше. Если нужен новый курс, нажмите «+ Новый курс».' },
    wsStep2: { ky: '«Угуучу мугалимдер» бөлүмүнө угуучу мугалимдерди кошуңуз.', ru: 'Добавьте слушателей-учителей в разделе «Слушатели-учителя».' },
    wsStep3: { ky: '«Жоктоо» бөлүмүндө ар бир күнү ким келгенин белгилеңиз.', ru: 'В разделе «Посещаемость» каждый день отмечайте, кто присутствовал.' },
    pickCourse: { ky: '1. Курсту тандаңыз', ru: '1. Выберите курс' },
    pickSection: { ky: '2. Эмне кыласыз?', ru: '2. Что вы хотите сделать?' },
    secAttendanceHint: { ky: 'Ким келди, ким келген жок', ru: 'Кто был, кого не было' },
    secListenersHint: { ky: 'Тизмени көрүү жана кошуу', ru: 'Посмотреть и добавить список' },
    secTopicsHint: { ky: 'Өтүлгөн сабактар', ru: 'Проведённые занятия' },
    secExamHint: { ky: 'Балл жана сертификат', ru: 'Баллы и сертификат' },
    secWorkloadHint: { ky: 'Өтүлгөн сааттар', ru: 'Проведённые часы' },
    secReportHint: { ky: 'Excel жана басып чыгаруу', ru: 'Excel и печать' },
    syncNowLocal: { ky: 'Булут туташкан эмес (журнал ушул түзмөктө гана сакталат)', ru: 'Облако не подключено (журнал хранится только на этом устройстве)' },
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

  function emptyDatabase() {
    const empty = { users: {} };
    safeSet(DB_KEY, JSON.stringify(empty));
    return empty;
  }

  let db = (() => {
    try {
      const raw = safeGet(DB_KEY);
      if (!raw) return emptyDatabase();
      const p = JSON.parse(raw);
      return p?.users ? p : emptyDatabase();
    } catch { return emptyDatabase(); }
  })();

  // Subject tagging (backward compatible): every teacher and course belongs to one subject.
  function migrateUser(u) {
    if (!u) return;
    if (!u.subjectId) {
      if (u.role === 'admin') u.subjectId = 'all';
      else if (u.username === 'bekturganov') u.subjectId = 'history';
    }
    for (const c of u.courses || []) {
      if (!c.subjectId && isRealSubject(u.subjectId)) c.subjectId = u.subjectId;
    }
  }
  function migrateSubjects() {
    for (const u of Object.values(db.users || {})) migrateUser(u);
  }
  migrateSubjects();
  let adminSubjectFilter = 'all';
  function subjectOfCourse(u, c) { return c.subjectId || (isRealSubject(u?.subjectId) ? u.subjectId : 'other'); }
  function isAdminSession() { return db.users[currentUserKey]?.role === 'admin'; }
  // Админ панелден бөгөттөлгөн же бекитиле элек администратор аккаунту кире албайт.
  function journalAccountBlockMessage(u) {
    if (!u) return '';
    const ru = getLang() === 'ru';
    if (u.blocked === true || u.blocked === 'true') return ru ? 'Этот аккаунт заблокирован администратором.' : 'Бул аккаунт администратор тарабынан бөгөттөлгөн.';
    if (u.role === 'admin' && u.adminApproval === 'pending') return ru ? 'Аккаунт администратора ожидает подтверждения в админ-панели.' : 'Администратор аккаунту админ панелде бекитилүүнү күтүп жатат.';
    if (u.role === 'admin' && u.adminApproval === 'rejected') return ru ? 'Заявка на аккаунт администратора отклонена.' : 'Администратор аккаунтуна берилген арыз четке кагылды.';
    return '';
  }
  function visibleCourses(u) {
    const list = Array.isArray(u?.courses) ? u.courses : [];
    if (isAdminSession()) return adminSubjectFilter === 'all' ? list : list.filter((c) => subjectOfCourse(u, c) === adminSubjectFilter);
    if (!isRealSubject(u?.subjectId)) return list;
    return list.filter((c) => subjectOfCourse(u, c) === u.subjectId);
  }
  function defaultNewSubject(u) {
    if (isAdminSession() && adminSubjectFilter !== 'all') return adminSubjectFilter;
    return isRealSubject(u?.subjectId) ? u.subjectId : 'other';
  }

  let hasLocalApi = false;
  let apiBase = '';
  let currentUserKey = safeGet(SESSION_KEY) || '';
  if (currentUserKey && !db.users[currentUserKey]) currentUserKey = '';
  let inspectingUserKey = '';
  let activeCourseIdx = 0;
  const SECTION_KEY = 'chyi_journal_section_v1';
  let activeSection = safeGet(SECTION_KEY) || 'attendance';
  let saveTimer = null;
  let pushTimer = null;

  const getCloudUrl = () => safeGet(CLOUD_URL_KEY) || window.CHYI_JOURNAL_CONFIG?.cloudApiUrl || '';
  const setCloudUrl = (url) => { if (url) safeSet(CLOUD_URL_KEY, url.trim()); else safeRemove(CLOUD_URL_KEY); };

  function saveDb() { safeSet(DB_KEY, JSON.stringify(db)); }
  function targetUser() { return db.users[inspectingUserKey || currentUserKey] || null; }

  let journalLockPolicy = { autoLockPast: true };
  const LOCK_TIP = () => L('Бул күн жабык. Ачуу үчүн администрацияга кайрылыңыз', 'Этот день закрыт. Чтобы открыть его, обратитесь к администрации.');
  function journalBishkekToday() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bishkek', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { return new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10); }
  }
  function journalIsoDate(v) {
    const t = String(v || '').trim();
    let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
    if (m) return m[1] + '-' + m[2] + '-' + m[3];
    m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t);
    if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    return '';
  }
  function journalUntilActive(until) {
    if (until === undefined || until === null || String(until).trim() === '') return true;
    const t = new Date(until).getTime();
    if (isNaN(t)) return true;
    return t > Date.now();
  }
  function journalDateLocked(c, date) {
    const d = journalIsoDate(date);
    if (!d || !c) return false;
    const closed = (Array.isArray(c.closedDates) ? c.closedDates : []).map(journalIsoDate);
    if (closed.includes(d)) return true;
    const list = Array.isArray(c.openDates) ? c.openDates : [];
    for (const item of list) {
      const id = (typeof item === 'string' || typeof item === 'number') ? journalIsoDate(item) : journalIsoDate(item && item.date);
      if (id === d && journalUntilActive(typeof item === 'object' && item ? item.until : '')) return false;
    }
    const today = journalBishkekToday();
    if ((c.allPastOpen === true || c.allPastOpen === 'true') && journalUntilActive(c.allPastOpenUntil) && d < today) return false;
    if (journalLockPolicy.autoLockPast !== false) return d < today;
    return false;
  }
  function journalDayLocked(c, di) { return journalDateLocked(c, c && c.dates ? c.dates[di] : ''); }
  function journalGradesLocked(c) {
    if (!c) return false;
    if (c.gradesClosed === true || c.gradesClosed === 'true') return true;
    if ((c.gradesOpen === true || c.gradesOpen === 'true') && journalUntilActive(c.gradesOpenUntil)) return false;
    if (journalLockPolicy.autoLockPast === false) return false;
    const end = journalIsoDate(c.endDate);
    const ds = (c.dates || []).map(journalIsoDate).filter(Boolean).sort();
    const last = end || (ds.length ? ds[ds.length - 1] : '');
    return !!last && last < journalBishkekToday();
  }
  function warnLocked() { toast(LOCK_TIP(), 'warn'); }
  function activeCourse() {
    const u = targetUser();
    if (!u) return null;
    if (!Array.isArray(u.courses)) u.courses = [];
    const vis = visibleCourses(u);
    if (activeCourseIdx >= vis.length) activeCourseIdx = 0;
    return vis[activeCourseIdx] || null;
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
    syncWorkloadFromTopics(course);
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

  // --- Cloud transport (Google Apps Script Web App) ---
  // IMPORTANT: Apps Script Web Apps do not answer CORS preflight (OPTIONS). Every POST therefore uses
  // 'Content-Type: text/plain;charset=utf-8' (a "simple" request, no preflight) and redirect: 'follow'.
  const DIRTY_KEY = 'chyi_journal_dirty_v1';
  const CLOUD_TIMEOUT_MS = 25000;
  const isGasUrl = (u) => Boolean(u && String(u).includes('script.google.com'));
  const isGasActive = () => !hasLocalApi && isGasUrl(getCloudUrl());
  const isCloudActive = () => hasLocalApi || isGasUrl(getCloudUrl());
  let lastServerKeys = null;
  let editEpoch = 0;
  let lastInputAt = 0;
  let pushInFlight = false;
  let pushAgain = false;
  let syncErrorState = false;
  let pollTimer = null;
  let pollBusy = false;
  const dirtyVer = {};
  const serverSig = {}; // signature of the last server copy of each teacher that we applied or pushed
  const dirtySet = (() => { try { return new Set(JSON.parse(safeGet(DIRTY_KEY) || '[]')); } catch { return new Set(); } })();
  const persistDirty = () => safeSet(DIRTY_KEY, JSON.stringify([...dirtySet]));
  const netMsg = () => jt('cloudNetErr');

  async function cloudFetch(url, init) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), CLOUD_TIMEOUT_MS) : null;
    try {
      const res = await fetch(url, Object.assign({}, init || {}, ctrl ? { signal: ctrl.signal } : {}));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (err) {
      const e = new Error(netMsg());
      e.network = true;
      throw e;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  function gasGet(action) {
    const url = getCloudUrl();
    return cloudFetch(url + (url.includes('?') ? '&' : '?') + 'action=' + encodeURIComponent(action) + '&_=' + Date.now(), { cache: 'no-store', redirect: 'follow' });
  }
  function gasPost(payload) {
    return cloudFetch(getCloudUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });
  }

  function userSig(u) {
    const copy = Object.assign({}, u);
    delete copy.updatedAt;
    delete copy.lastTeacherSaveAt;
    return JSON.stringify(copy);
  }
  function normMarks(course, s) {
    const dates = course.dates || [];
    return dates.map((_, i) => (s.marks && s.marks[i]) || '');
  }
  // Add listeners/courses that exist on the server but not locally, WITHOUT touching anything else (in place).
  function mergeNewFromServer(local, server, sentIds) {
    let added = 0;
    if (!local || !server) return added;
    local.courses = Array.isArray(local.courses) ? local.courses : [];
    const byId = new Map(local.courses.map((c) => [c.id, c]));
    for (const sc of server.courses || []) {
      const lc = byId.get(sc.id);
      if (!lc) {
        if (!sentIds || !sentIds.courses.has(sc.id)) { local.courses.push(sc); added += (sc.listeners || []).length || 1; }
        continue;
      }
      lc.listeners = Array.isArray(lc.listeners) ? lc.listeners : [];
      const have = new Set(lc.listeners.map((x) => x.id));
      for (const sl of sc.listeners || []) {
        if (have.has(sl.id)) continue;
        if (sentIds && sentIds.listeners.has(sl.id)) continue;
        lc.listeners.push(Object.assign({}, sl, { marks: normMarks(lc, sl) }));
        added += 1;
      }
      if (added) syncDistrictCounts(lc);
    }
    if (added) saveDb();
    return added;
  }
  // Apply a full list of server users. Users with unsynced local edits are only merged, never replaced.
  function applyServerUsers(serverUsers) {
    let activeChanged = false;
    for (const [rawKey, su] of Object.entries(serverUsers || {})) {
      const k = String(rawKey).toLowerCase();
      if (!su || !su.username) continue;
      migrateUser(su);
      const isActive = k === currentUserKey || k === inspectingUserKey;
      const lu = db.users[k];
      const ssig = userSig(su);
      if (lu && dirtySet.has(k)) {
        // unsynced local edits: keep them, only take what is new on the server (e.g. self-registered listeners)
        if (mergeNewFromServer(lu, su) && isActive) activeChanged = true;
        continue;
      }
      if (!lu) { db.users[k] = su; serverSig[k] = ssig; if (isActive) activeChanged = true; continue; }
      if (serverSig[k] === ssig) continue; // server copy unchanged since we last synced it
      if (serverSig[k] === undefined && userSig(lu) === ssig) { serverSig[k] = ssig; continue; }
      db.users[k] = su;
      serverSig[k] = ssig;
      if (isActive) activeChanged = true;
    }
    saveDb();
    return activeChanged;
  }

  // --- Sync status badge (next to the cabinet title) ---
  function setSyncBadge(state) {
    const ind = document.querySelector('#save-indicator');
    if (!ind) return;
    const t = new Date();
    const hhmm = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
    if (state === 'saving') { ind.dataset.state = 'saving'; ind.textContent = jt('cloudSaving'); }
    else if (state === 'cloud') { ind.dataset.state = 'saved'; ind.textContent = jt('cloudSaved') + ' ' + hhmm; }
    else if (state === 'error') { ind.dataset.state = 'error'; ind.textContent = jt('cloudError'); }
    else { ind.dataset.state = 'saved'; ind.textContent = jt('savedNow') + ' ' + hhmm; }
  }

  function applyLockedServerCopy(local, server) {
    if (!local || !server) return;
    const byId = new Map((server.courses || []).map((c) => [String(c.id), c]));
    local.courses = Array.isArray(local.courses) ? local.courses : [];
    const have = new Set(local.courses.map((c) => String(c.id)));
    local.courses = local.courses.map((c) => {
      const sc = byId.get(String(c.id));
      return sc ? sc : c;
    });
    (server.courses || []).forEach((sc) => { if (sc && !have.has(String(sc.id))) local.courses.push(sc); });
    ['openDates','closedDates','allPastOpen','allPastOpenUntil','gradesOpen','gradesOpenUntil','gradesClosed'].forEach(() => {});
    saveDb();
  }

  function markDirty(key) {
    if (!key) return;
    dirtyVer[key] = (dirtyVer[key] || 0) + 1;
    dirtySet.add(key);
    editEpoch += 1;
    persistDirty();
  }

  async function apiSaveTeacher(user) {
    if (!user) return null;
    if (hasLocalApi) {
      const res = await fetch(`${apiBase}/api/save-teacher`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacher: user }),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (data?.courses) user.courses = data.courses;
      return null;
    }
    if (isGasUrl(getCloudUrl())) {
      const data = await gasPost({ action: 'saveTeacher', teacher: user });
      if (!data?.ok) throw new Error(data?.error || 'Ката');
      if (data.lockPolicy) journalLockPolicy = data.lockPolicy;
      if (data.lockRejected) {
        const ru = getLang() === 'ru';
        toast(ru ? 'Изменения в закрытых днях не сохранены. Чтобы открыть день, обратитесь к администрации.' : 'Жабык күндөрдөгү өзгөртүүлөр сакталган жок. Ачуу үчүн администрацияга кайрылыңыз.', 'warn');
        if (data.teacher) applyLockedServerCopy(user, data.teacher);
      }
      return data.teacher || null;
    }
    return null;
  }

  // Push every dirty teacher to the cloud, one request at a time; edits made while a request is in flight are re-sent.
  async function flushPush() {
    if (!isCloudActive()) return;
    if (pushInFlight) { pushAgain = true; return; }
    pushInFlight = true;
    try {
      do {
        pushAgain = false;
        for (const key of [...dirtySet]) {
          const u = db.users[key];
          if (!u) { dirtySet.delete(key); persistDirty(); continue; }
          const ver = dirtyVer[key] || 0;
          const sentIds = { listeners: new Set(), courses: new Set() };
          for (const c of u.courses || []) { sentIds.courses.add(c.id); for (const s of c.listeners || []) sentIds.listeners.add(s.id); }
          setSyncBadge('saving');
          const saved = await apiSaveTeacher(u);
          const stillClean = (dirtyVer[key] || 0) === ver;
          if (saved) {
            serverSig[key] = userSig(saved);
            const added = mergeNewFromServer(u, saved, sentIds);
            if (stillClean) { u.updatedAt = saved.updatedAt || u.updatedAt; u.lastTeacherSaveAt = saved.lastTeacherSaveAt; }
            if (added && (key === currentUserKey || key === inspectingUserKey)) softRerender();
          }
          if (stillClean) { dirtySet.delete(key); persistDirty(); }
          else pushAgain = true;
        }
      } while (pushAgain);
      syncErrorState = false;
      setSyncBadge('cloud');
    } catch (err) {
      syncErrorState = true;
      setSyncBadge('error');
    } finally {
      pushInFlight = false;
    }
  }

  async function apiFetchPublicCourses() {
    if (hasLocalApi) {
      try {
        const res = await fetch(`${apiBase}/api/public-courses`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data?.courses) return data.courses;
        }
      } catch {}
    }
    if (isGasActive()) {
      try {
        const data = await gasGet('publicCourses');
        if (data?.courses) { lastPublicCoursesFailed = false; return data.courses; }
      } catch { lastPublicCoursesFailed = true; }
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
            subjectId: subjectOfCourse(u, c),
          });
        }
      }
    }
    return localList;
  }
  let lastPublicCoursesFailed = false;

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
    if (isGasUrl(getCloudUrl())) {
      const data = await gasPost({ action: 'registerListener', ...payload });
      if (!data?.ok) throw new Error(data?.error || 'Ката');
      return data;
    }
    // Local fallback (no cloud configured)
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

  // Pull all teachers from the backend. Returns true on success, false on failure. Never throws.
  async function apiPullAllTeachers() {
    let users = null;
    if (hasLocalApi) {
      try {
        const res = await fetch(`${apiBase}/api/teachers`, { cache: 'no-store' });
        if (res.ok) { const data = await res.json(); if (data?.users) users = data.users; }
      } catch {}
    } else if (isGasUrl(getCloudUrl())) {
      try {
        const data = await gasGet('listTeachers');
        if (data?.users) users = data.users;
        if (data?.lockPolicy) journalLockPolicy = data.lockPolicy;
      } catch {}
    }
    if (!users) return false;
    lastServerKeys = new Set(Object.keys(users).map((k) => k.toLowerCase()));
    if (applyServerUsers(users)) softRerender(true);
    return true;
  }

  // Never upload every local account automatically. Only explicit new registrations and edits are queued.
  function queueLocalOnlyUsers() {
    if (!isCloudActive()) return;
    if (dirtySet.size && db.users[currentUserKey]) flushPush();
  }

  // --- Idle detection + safe re-render ---
  // "Typing" = keyboard activity in the last 8s, or an unsent draft in the quick-add / search boxes
  // (those are the only fields whose text is not stored in the journal until Enter / Add).
  const isTyping = () => {
    const a = document.activeElement;
    const draft = a && a.closest && a.closest('#workspace-view') && (a.id === 'j-qa-title' || a.type === 'search') && String(a.value || '').trim() !== '';
    return Boolean(draft) || (Date.now() - lastInputAt < 8000);
  };
  const dialogOpen = () => Boolean(document.querySelector('dialog[open]'));
  function softRerender(force) {
    if (!db.users[currentUserKey]) return;
    if (!force && (isTyping() || dialogOpen())) return;
    if (dialogOpen()) return;
    const hadQuickAdd = document.activeElement && document.activeElement.id === 'j-qa-title';
    renderWorkspace();
    if (hadQuickAdd) setTimeout(() => document.querySelector('#j-qa-title')?.focus({ preventScroll: true }), 30);
  }

  // Periodic background pull (every 25s) while a teacher cabinet is open, online and idle.
  async function backgroundPull(manual) {
    if (!isCloudActive() || pollBusy) return false;
    if (!manual && (document.hidden || !db.users[currentUserKey] || isTyping() || dialogOpen() || pushInFlight || dirtySet.size)) return false;
    pollBusy = true;
    const epoch = editEpoch;
    try {
      const users = hasLocalApi ? null : await gasGet('listTeachers').then((d) => { if (d?.lockPolicy) journalLockPolicy = d.lockPolicy; return d?.users || null; }).catch(() => null);
      if (hasLocalApi) return await apiPullAllTeachers();
      if (!users) return false;
      if (epoch !== editEpoch) return false; // the user edited something meanwhile: skip, next tick will catch up
      lastServerKeys = new Set(Object.keys(users).map((k) => k.toLowerCase()));
      if (applyServerUsers(users)) softRerender(Boolean(manual));
      return true;
    } finally {
      pollBusy = false;
    }
  }
  function startSyncLoop() {
    if (pollTimer) return;
    pollTimer = setInterval(() => {
      if (dirtySet.size && !pushInFlight && !document.hidden) flushPush(); // retry failed pushes
      backgroundPull(false).catch(() => {});
    }, 25000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (dirtySet.size) flushPush(); backgroundPull(false).catch(() => {}); } });
    window.addEventListener('online', () => { if (dirtySet.size) flushPush(); backgroundPull(false).catch(() => {}); });
    document.addEventListener('input', () => { lastInputAt = Date.now(); }, true);
    document.addEventListener('keydown', () => { lastInputAt = Date.now(); }, true);
  }

  // ======================================================================
  // v3 · Teacher workspace — one clean UI for phone, tablet and desktop
  // ======================================================================
  const VIEW_KEY = 'chyi_journal_view_v1';
  const SECTIONS = ['attendance', 'listeners', 'topics', 'exam', 'workload', 'report'];
  const L = (ky, ru) => (getLang() === 'ru' ? ru : ky);
  const isIso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));
  const MARK_META = {
    '+': { kind: 'present', ky: 'Катышты', ru: 'Был' },
    'ж': { kind: 'absent', ky: 'Жок', ru: 'Нет' },
    'с': { kind: 'excused', ky: 'Себептүү', ru: 'Уваж.' },
  };
  const CYCLE = ['', '+', 'ж', 'с'];
  const WD = { ky: ['Жек', 'Дүй', 'Шей', 'Шар', 'Бей', 'Жума', 'Ише'], ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] };
  const mqMobile = window.matchMedia('(max-width: 767px)');
  let viewPref = safeGet(VIEW_KEY) || '';
  let activeDayIdx = -1;
  let searchQuery = '';
  let listFilter = 'all';
  let menuEl = null;
  let toastTimer = null;

  const currentView = () => (viewPref === 'cards' || viewPref === 'table' ? viewPref : (mqMobile.matches ? 'cards' : 'table'));
  const markKind = (m) => {
    const v = String(m ?? '').trim().toLowerCase();
    if (!v) return '';
    if (['+', '1', '✓', 'v'].includes(v)) return 'present';
    if (['с', 'c', 's', 'у'].includes(v)) return 'excused';
    return 'absent';
  };
  const markTitle = (m) => (MARK_META[m] ? MARK_META[m][getLang()] || MARK_META[m].ky : (m ? m : L('белгиленген жок', 'не отмечено')));
  const fmtDM = (iso) => (isIso(iso) ? iso.slice(8, 10) + '.' + iso.slice(5, 7) : '—');
  const fmtDMY = (iso) => (isIso(iso) ? iso.slice(8, 10) + '.' + iso.slice(5, 7) + '.' + iso.slice(0, 4) : '—');
  const wdName = (iso) => { if (!isIso(iso)) return ''; const d = new Date(iso + 'T00:00:00Z').getUTCDay(); return (WD[getLang()] || WD.ky)[d]; };
  const todayIso = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const addDays = (iso, n) => new Date(new Date(iso + 'T00:00:00Z').getTime() + n * 86400000).toISOString().slice(0, 10);
  const cssId = (v) => (window.CSS?.escape ? CSS.escape(String(v)) : String(v).replace(/["\\]/g, '\\$&'));

  function svgIcon(id) {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    s.setAttribute('class', 'icon');
    s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS(ns, 'use');
    u.setAttribute('href', '#' + id);
    s.append(u);
    return s;
  }
  function btn(label, opts = {}) {
    return el('button', {
      type: 'button',
      className: 'button ' + (opts.kind || 'secondary') + ' compact' + (opts.cls ? ' ' + opts.cls : ''),
      title: opts.title,
      'aria-label': opts.aria,
      disabled: opts.disabled ? '' : null,
      onClick: opts.onClick,
    }, [opts.icon ? svgIcon(opts.icon) : null, label ? el('span', { textContent: label }) : null]);
  }
  function iconBtn(icon, label, onClick, tone) {
    return el('button', { type: 'button', className: 'j-icon-btn' + (tone ? ' is-' + tone : ''), title: label, 'aria-label': label, onClick }, [svgIcon(icon)]);
  }
  function toast(msg, tone = 'ok') {
    let t = document.querySelector('#j-toast');
    if (!t) { t = el('div', { id: 'j-toast', className: 'j-toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); }
    t.textContent = msg;
    t.dataset.tone = tone;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 2600);
  }

  // --- Data normalisation (keeps old localStorage / imported data compatible) ---
  function normCourse(c) {
    if (!c) return c;
    if (!Array.isArray(c.dates)) c.dates = [];
    if (!Array.isArray(c.listeners)) c.listeners = [];
    if (!Array.isArray(c.disciplines)) c.disciplines = [];
    if (!Array.isArray(c.hoursGrid)) c.hoursGrid = [];
    if (!c.workload || typeof c.workload !== 'object') c.workload = { lecturePlan: 30, lectureDone: 0, practicalPlan: 42, practicalDone: 0, leadershipPlan: 8, leadershipDone: 0, consultationPlan: 12 };
    if (!c.districtsPlan || typeof c.districtsPlan !== 'object') c.districtsPlan = {};
    if (!c.districtsDone || typeof c.districtsDone !== 'object') c.districtsDone = {};
    const n = c.dates.length;
    c.listeners.forEach((s, i) => {
      if (!s.id) s.id = 'stu_' + Date.now() + '_' + i;
      if (!Array.isArray(s.marks)) s.marks = [];
      while (s.marks.length < n) s.marks.push('');
      if (s.marks.length > n) s.marks.length = n;
      if (s.name == null) s.name = '';
      if (s.school == null) s.school = '';
      if (s.district == null) s.district = '';
      for (const k of ['testScore', 'lessonScore', 'totalScore']) if (s[k] === undefined || s[k] === null) s[k] = '';
    });
    c.disciplines.forEach((d, i) => { if (!d.id) d.id = 'disc_' + Date.now() + '_' + i; });
    c.hoursGrid.forEach((r, i) => { if (!r.id) r.id = 'hg_' + Date.now() + '_' + i; });
    return c;
  }
  const C = () => normCourse(activeCourse());

  // --- Live statistics ---
  function heldDays(c) { return c.dates.map((_, di) => c.listeners.some((s) => String(s.marks[di] || '').trim() !== '')); }
  function minAtt(c) { const n = Number(c?.minAttendance); return Number.isFinite(n) && n > 0 && n <= 100 ? n : 80; }
  function autoScore(s) { return evalGrade({ ...s, totalScore: '' }).score; }
  function stuStats(c, s, held) {
    let present = 0; let absent = 0; let excused = 0; let heldCount = 0; let unmarked = 0;
    held.forEach((h, di) => {
      if (!h) return;
      heldCount += 1;
      const k = markKind(s.marks[di]);
      if (k === 'present') present += 1;
      else if (k === 'absent') absent += 1;
      else if (k === 'excused') excused += 1;
      else unmarked += 1;
    });
    const pct = heldCount ? Math.round((present / heldCount) * 100) : null;
    const grade = evalGrade(s);
    const ma = minAtt(c);
    const tone = pct === null ? 'empty' : pct >= ma ? 'good' : pct >= ma - 20 ? 'warn' : 'bad';
    const atRisk = absent >= 2 || (heldCount >= 3 && pct !== null && pct < ma);
    const certReady = pct !== null && pct >= ma && grade.score !== '' && Number(grade.score) >= 50;
    return { present, absent, excused, heldCount, unmarked, pct, tone, atRisk, certReady, grade };
  }
  function courseSummary(c) {
    const held = heldDays(c);
    const rows = c.listeners.map((s) => stuStats(c, s, held));
    const withPct = rows.filter((r) => r.pct !== null);
    const scored = rows.filter((r) => r.grade.score !== '');
    return {
      held,
      rows,
      count: c.listeners.length,
      heldCount: held.filter(Boolean).length,
      total: c.dates.length,
      avgPct: withPct.length ? Math.round(withPct.reduce((a, r) => a + r.pct, 0) / withPct.length) : null,
      avgScore: scored.length ? Math.round((scored.reduce((a, r) => a + Number(r.grade.score), 0) / scored.length) * 10) / 10 : null,
      certReady: rows.filter((r) => r.certReady).length,
      atRisk: rows.filter((r) => r.atRisk).length,
    };
  }
  function dayState(c, di) {
    let m = 0;
    for (const s of c.listeners) if (String(s.marks[di] || '').trim()) m += 1;
    if (!m) return 'empty';
    return m === c.listeners.length ? 'full' : 'partial';
  }

  // --- Search & filter (no re-render, keeps keyboard focus) ---
  function matchesFilter(c, s, st) {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hay = (s.name + ' ' + s.school + ' ' + districtName(s.district) + ' ' + districtName(s.district, true)).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (listFilter === 'risk' && !st.atRisk) return false;
    if (listFilter === 'ready' && !st.certReady) return false;
    return true;
  }
  function applyFilter() {
    const c = C();
    const host = document.querySelector('#section-content');
    if (!c || !host) return;
    const sum = courseSummary(c);
    let shown = 0;
    c.listeners.forEach((s, i) => {
      const ok = matchesFilter(c, s, sum.rows[i]);
      if (ok) shown += 1;
      for (const n of host.querySelectorAll('[data-sid="' + cssId(s.id) + '"]')) n.hidden = !ok;
    });
    const nores = host.querySelector('.j-noresults');
    if (nores) nores.hidden = shown > 0 || !c.listeners.length;
  }
  function searchBox() {
    return el('label', { className: 'j-search' }, [
      svgIcon('i-search'),
      el('input', {
        type: 'search',
        value: searchQuery,
        placeholder: L('Издөө: аты-жөнү, мектеп, район…', 'Поиск: ФИО, школа, район…'),
        'aria-label': L('Угуучу мугалимди издөө', 'Поиск слушателя-учителя'),
        enterkeyhint: 'search',
        onInput: (e) => { searchQuery = e.target.value; applyFilter(); },
      }),
    ]);
  }
  function filterChips(sum) {
    const mk = (key, label, n, tone) => el('button', {
      type: 'button',
      className: 'j-chip',
      dataset: { tone },
      'aria-pressed': String(listFilter === key),
      onClick: () => { listFilter = key; renderSection(); },
    }, [el('span', { textContent: label }), el('b', { dataset: { chip: key }, textContent: String(n) })]);
    return el('div', { className: 'j-chips', role: 'group', 'aria-label': L('Чыпка', 'Фильтр') }, [
      mk('all', L('Баары', 'Все'), sum.count, 'neutral'),
      mk('risk', L('Көп калтыргандар', 'Много пропусков'), sum.atRisk, 'bad'),
      mk('ready', L('Сертификатка даяр', 'Готовы к сертификату'), sum.certReady, 'good'),
    ]);
  }
  function noResults() {
    return el('div', { className: 'j-empty-state j-noresults', hidden: '', textContent: L('Эч ким табылган жок. Издөөнү же чыпканы өзгөртүңүз.', 'Никого не найдено. Измените поиск или фильтр.') });
  }

  // --- Popover menu (bottom sheet on phones) ---
  function onDocDown(e) { if (menuEl && !menuEl.contains(e.target)) closeMenu(); }
  function onMenuKey(e) { if (e.key === 'Escape') { e.stopPropagation(); closeMenu(); } }
  function closeMenu() {
    if (!menuEl) return;
    menuEl.remove();
    menuEl = null;
    document.querySelector('.j-pop-backdrop')?.remove();
    document.removeEventListener('pointerdown', onDocDown, true);
    document.removeEventListener('keydown', onMenuKey, true);
  }
  function openMenu(anchor, build) {
    closeMenu();
    menuEl = el('div', { className: 'j-pop', role: 'menu' });
    build(menuEl);
    if (mqMobile.matches) {
      document.body.append(el('div', { className: 'j-pop-backdrop' }));
      menuEl.classList.add('is-sheet');
      document.body.append(menuEl);
    } else {
      document.body.append(menuEl);
      const r = anchor.getBoundingClientRect();
      const w = menuEl.offsetWidth;
      const h = menuEl.offsetHeight;
      const vw = document.documentElement.clientWidth;
      let left = Math.max(8, Math.min(r.left, vw - w - 8)) + window.scrollX;
      let top = r.bottom + 6 + window.scrollY;
      if (r.bottom + h + 12 > window.innerHeight && r.top - h - 6 > 0) top = r.top - h - 6 + window.scrollY;
      menuEl.style.left = left + 'px';
      menuEl.style.top = top + 'px';
    }
    setTimeout(() => {
      document.addEventListener('pointerdown', onDocDown, true);
      document.addEventListener('keydown', onMenuKey, true);
    }, 0);
    menuEl.querySelector('.j-pop-item')?.focus({ preventScroll: true });
  }
  function menuItem(ico, label, fn, tone) {
    return el('button', {
      type: 'button',
      className: 'j-pop-item',
      role: 'menuitem',
      dataset: tone ? { tone } : {},
      onClick: () => { closeMenu(); fn(); },
    }, [el('span', { className: 'j-pop-ico', 'aria-hidden': 'true', textContent: ico }), el('span', { textContent: label })]);
  }

  // --- Modal dialogs (replace prompt/alert) ---
  function openDialog({ title, body, actions = [], wide = false, onClose }) {
    const dlg = el('dialog', { className: 'j-dialog j-sheet' + (wide ? ' is-wide' : '') });
    const close = () => { if (dlg.open) dlg.close(); };
    const btns = actions.filter(Boolean).map((a) => el('button', {
      type: 'button',
      className: 'button ' + (a.kind || 'secondary') + ' compact' + (a.cls ? ' ' + a.cls : ''),
      dataset: a.kind === 'primary' ? { primary: '1' } : {},
      textContent: a.label,
      onClick: async () => {
        const r = a.onClick ? await a.onClick() : undefined;
        if (r !== false) close();
      },
    }));
    dlg.append(
      el('div', { className: 'j-dialog-head' }, [
        el('h3', { textContent: title }),
        el('button', { type: 'button', className: 'icon-button', 'aria-label': L('Жабуу', 'Закрыть'), onClick: close }, [svgIcon('i-close')]),
      ]),
      el('div', { className: 'j-dialog-body' }, [body]),
      btns.length ? el('div', { className: 'j-dialog-foot' }, btns) : null,
    );
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') {
        e.preventDefault();
        dlg.querySelector('[data-primary="1"]')?.click();
      }
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener('close', () => { dlg.remove(); onClose?.(); });
    document.body.append(dlg);
    dlg.showModal();
    if (!mqMobile.matches) setTimeout(() => dlg.querySelector('.j-dialog-body :is(input:not([type=checkbox]),textarea,select)')?.focus(), 40);
    return dlg;
  }
  function confirmDialog(text, okLabel, danger = true) {
    return new Promise((resolve) => {
      let ok = false;
      openDialog({
        title: L('Ырастаңыз', 'Подтвердите'),
        body: el('p', { className: 'j-confirm-text', textContent: text }),
        actions: [
          { label: L('Жок', 'Отмена') },
          { label: okLabel || L('Ооба', 'Да'), kind: danger ? 'danger' : 'primary', onClick: () => { ok = true; } },
        ],
        onClose: () => resolve(ok),
      });
    });
  }
  function field(label, input, hint, cls) {
    return el('label', { className: 'j-field' + (cls ? ' ' + cls : '') }, [el('span', { textContent: label }), input, hint ? el('small', { className: 'j-hint', textContent: hint }) : null]);
  }
  function districtSelect(value) {
    return el('select', {}, [
      el('option', { value: '', textContent: L('— Тандаңыз —', '— Выберите —') }),
      ...DISTRICTS.map((d) => {
        const o = el('option', { value: d.key, textContent: getLang() === 'ru' ? d.ru : d.ky });
        if (d.key === value) o.selected = true;
        return o;
      }),
    ]);
  }
  function newListener(c, name, district, school) {
    return {
      id: 'stu_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name,
      district: district || '',
      school: school || '',
      registeredAt: new Date().toISOString(),
      marks: new Array(c.dates.length).fill(''),
      testScore: '',
      lessonScore: '',
      totalScore: '',
    };
  }

  function openListenerDialog(c, stu) {
    const isNew = !stu;
    const name = el('input', { value: stu?.name || '', autocomplete: 'off', autocapitalize: 'words' });
    const dist = districtSelect(stu?.district || '');
    const school = el('input', { value: stu?.school || '', autocomplete: 'off' });
    const err = el('p', { className: 'j-status-msg is-error', role: 'alert' });
    const body = el('div', { className: 'j-form' }, [
      field(L('Аты-жөнү (Ф.И.О.)', 'Ф.И.О.'), name),
      el('div', { className: 'j-form-row' }, [field(L('Район / Шаар', 'Район / Город'), dist), field(L('Мектеп / Мекеме', 'Школа / Учреждение'), school)]),
      err,
    ]);
    const save = () => {
      const n = name.value.trim().replace(/\s+/g, ' ');
      if (!n) { err.textContent = L('Аты-жөнүн жазыңыз', 'Введите Ф.И.О.'); name.focus(); return false; }
      if (isNew) c.listeners.push(newListener(c, n, dist.value, school.value.trim()));
      else { stu.name = n; stu.district = dist.value; stu.school = school.value.trim(); }
      syncDistrictCounts(c);
      touchSave(true);
      renderWorkspace();
      toast(isNew ? L('Угуучу мугалим кошулду ✓', 'Слушатель-учитель добавлен ✓') : L('Сакталды ✓', 'Сохранено ✓'));
      return true;
    };
    openDialog({
      title: isNew ? L('Жаңы угуучу мугалим', 'Новый слушатель-учитель') : L('Угуучу мугалимдин маалыматы', 'Данные слушателя-учителя'),
      body,
      actions: [
        isNew ? null : { label: L('Өчүрүү', 'Удалить'), kind: 'danger', cls: 'j-push-left', onClick: () => { setTimeout(() => deleteListener(c, stu), 30); } },
        isNew ? { label: L('Кошуп, дагы бирөө', 'Добавить ещё'), onClick: () => { if (!save()) return false; setTimeout(() => openListenerDialog(c), 60); return true; } } : { label: L('Бас тартуу', 'Отмена') },
        { label: isNew ? L('Кошуу', 'Добавить') : L('Сактоо', 'Сохранить'), kind: 'primary', onClick: save },
      ],
    });
  }
  async function deleteListener(c, stu) {
    const ok = await confirmDialog(L('«' + stu.name + '» тизмеден өчүрүлсүнбү? Анын белгилери жана баллдары да өчөт.', 'Удалить «' + stu.name + '»? Его отметки и баллы тоже удалятся.'), L('Өчүрүү', 'Удалить'));
    if (!ok) return;
    const i = c.listeners.indexOf(stu);
    if (i >= 0) c.listeners.splice(i, 1);
    syncDistrictCounts(c);
    touchSave(true);
    renderWorkspace();
    toast(L('Өчүрүлдү', 'Удалено'), 'warn');
  }
  function openBulkDialog(c) {
    const ta = el('textarea', { rows: '8', className: 'j-bulk-area', placeholder: L('Асанова Айгүл; №12 мектеп\nТөлөнов Бакыт; Гимназия №5\nМамытова Нургүл', 'Асанова Айгуль; школа №12\nТоленов Бакыт; Гимназия №5\nМамытова Нургуль') });
    const dist = districtSelect('');
    const body = el('div', { className: 'j-form' }, [
      field(L('Тизме — ар бир сапка бир угуучу мугалим', 'Список — один слушатель-учитель в строке'), ta, L('Excel же Word\'дон көчүрүп чаптасаңыз болот. Аты-жөнү менен мектеби «;» же Tab менен бөлүнөт, мектеп милдеттүү эмес.', 'Можно вставить из Excel или Word. ФИО и школа разделяются «;» или Tab; школа — необязательно.')),
      field(L('Баарына бир район (милдеттүү эмес)', 'Один район для всех (необязательно)'), dist),
    ]);
    openDialog({
      title: L('Тизмени чаптоо', 'Вставить список'),
      body,
      actions: [
        { label: L('Бас тартуу', 'Отмена') },
        {
          label: L('Кошуу', 'Добавить'),
          kind: 'primary',
          onClick: () => {
            let added = 0;
            for (const line of ta.value.split(/\r?\n/)) {
              const parts = line.split(/\t|;/).map((p) => p.trim()).filter((p, i) => p || i > 0);
              if (parts.length && /^\d+[.)]?$/.test(parts[0])) parts.shift();
              const nm = (parts[0] || '').replace(/^\d+[.)]\s*/, '').replace(/\s+/g, ' ').trim();
              if (!nm) continue;
              if (c.listeners.some((s) => s.name.trim().toLowerCase() === nm.toLowerCase())) continue;
              c.listeners.push(newListener(c, nm, dist.value, parts[1] || ''));
              added += 1;
            }
            if (!added) { toast(L('Жаңы ат табылган жок', 'Новых имён не найдено'), 'warn'); return false; }
            syncDistrictCounts(c);
            touchSave(true);
            renderWorkspace();
            toast(L(added + ' угуучу мугалим кошулду ✓', 'Добавлено слушателей-учителей: ' + added + ' ✓'));
            return true;
          },
        },
      ],
    });
  }

  function regenerateDates(c, s, e, skipSun) {
    if (!isIso(s) || !isIso(e) || e < s) return false;
    const nd = [];
    let cur = s;
    while (cur <= e && nd.length < 26) {
      const wd = new Date(cur + 'T00:00:00Z').getUTCDay();
      if (!(skipSun && wd === 0)) nd.push(cur);
      cur = addDays(cur, 1);
    }
    for (const stu of c.listeners) {
      const map = new Map();
      c.dates.forEach((d, i) => { if (d) map.set(d, stu.marks[i] || ''); });
      stu.marks = nd.map((d) => map.get(d) || '');
    }
    c.dates = nd;
    activeDayIdx = -1;
    return true;
  }
  function startNewCourse() {
    const u = targetUser();
    if (!u) return;
    const nc = createEmptyCourse((u.courses || []).length + 1, u.fullName);
    nc.subjectId = defaultNewSubject(u);
    const today = todayIso();
    nc.dates = Array.from({ length: 10 }, (_, i) => addDays(today, i));
    nc.startDate = nc.dates[0];
    nc.endDate = nc.dates[nc.dates.length - 1];
    nc.cityYear = 'Бишкек - ' + today.slice(0, 4);
    openCourseDialog(nc, true);
  }

  function openCourseDialog(c, isNew = false) {
    const u = targetUser();
    const l = getLang();
    const titles = [];
    for (const d of window.CHYI_DEPARTMENTS || []) for (const item of d.courses || []) titles.push(item.name?.[l] || item.title?.[l]);
    const dl = el('datalist', { id: 'j-official-courses' }, [...new Set(titles.filter(Boolean))].map((t) => el('option', { value: t })));
    const tab = el('input', { value: c.tabName || '' });
    const title = el('input', { value: c.courseTitle || '', list: 'j-official-courses', placeholder: L('Мисалы: Тарых мугалимдеринин квалификациясын жогорулатуу', 'Например: Повышение квалификации учителей истории') });
    const curator = el('input', { value: c.curator || '' });
    const start = el('input', { type: 'date', value: isIso(c.startDate) ? c.startDate : '' });
    const end = el('input', { type: 'date', value: isIso(c.endDate) ? c.endDate : '' });
    const regen = el('input', { type: 'checkbox' });
    const skipSun = el('input', { type: 'checkbox' });
    const city = el('input', { value: c.cityYear || window.CHYI_JOURNAL_CONFIG?.defaultCityYear || '' });
    const deputy = el('input', { value: c.deputyName || window.CHYI_JOURNAL_CONFIG?.defaultDeputyName || '' });
    const minA = el('input', { type: 'number', min: '1', max: '100', inputmode: 'numeric', value: String(minAtt(c)) });
    const err = el('p', { className: 'j-status-msg is-error', role: 'alert' });
    const markRegen = () => { regen.checked = true; };
    start.addEventListener('change', markRegen);
    end.addEventListener('change', markRegen);
    const body = el('div', { className: 'j-form' }, [
      dl,
      field(L('Курстун аталышы', 'Название курса'), title),
      el('div', { className: 'j-form-row' }, [field(L('Кыска аталышы', 'Короткое название'), tab), field(L('Тайпанын куратору', 'Куратор группы'), curator)]),
      el('div', { className: 'j-form-row' }, [field(L('Башталышы', 'Начало'), start), field(L('Аякташы', 'Окончание'), end)]),
      el('label', { className: 'j-check' }, [regen, el('span', { textContent: L('Сабак күндөрүн ушул даталар боюнча түзүү (коюлган белгилер сакталат)', 'Построить дни занятий по этим датам (отметки сохранятся)') })]),
      el('label', { className: 'j-check' }, [skipSun, el('span', { textContent: L('Жекшембини кошпоо', 'Без воскресений') })]),
      el('div', { className: 'j-form-row' }, [field(L('Шаар – жыл', 'Город – год'), city), field(L('Сертификат үчүн мин. катышуу, %', 'Мин. посещаемость для сертификата, %'), minA)]),
      field(L('Директордун орун басары (кол коюучу)', 'Заместитель директора (подпись)'), deputy),
      err,
    ]);
    const done = c.status === 'completed';
    openDialog({
      title: isNew ? L('Жаңы курс', 'Новый курс') : L('Курстун маалыматы', 'Данные курса'),
      body,
      wide: true,
      actions: [
        u && !isNew ? {
          label: L('Курсту өчүрүү', 'Удалить курс'),
          kind: 'danger',
          cls: 'j-push-left',
          onClick: () => {
            setTimeout(async () => {
              if (!(await confirmDialog(L('«' + (c.tabName || '') + '» курсу толугу менен өчүрүлсүнбү? Бул аракетти кайтаруу мүмкүн эмес.', 'Удалить курс «' + (c.tabName || '') + '» полностью? Это действие необратимо.'), L('Өчүрүү', 'Удалить')))) return;
              const i = u.courses.indexOf(c);
              if (i >= 0) u.courses.splice(i, 1);
              activeCourseIdx = 0;
              touchSave(true);
              renderWorkspace();
            }, 30);
          },
        } : null,
        isNew ? { label: L('Жокко чыгаруу', 'Отмена') } : { label: done ? jt('reopenCourseBtn') : jt('finishCourseBtn'), onClick: () => { c.status = done ? 'active' : 'completed'; touchSave(true); renderWorkspace(); } },
        {
          label: isNew ? L('Курсту түзүү', 'Создать курс') : L('Сактоо', 'Сохранить'),
          kind: 'primary',
          onClick: () => {
            if (isNew && !title.value.trim()) {
              err.textContent = L('Курстун аталышын жазыңыз.', 'Напишите название курса.');
              title.focus();
              return false;
            }
            if (isNew && (!isIso(start.value) || !isIso(end.value) || end.value < start.value)) {
              err.textContent = L('Башталышы жана аякташы туура тандалышы керек.', 'Укажите корректные даты начала и окончания.');
              return false;
            }
            if (regen.checked && !regenerateDates(c, start.value, end.value, skipSun.checked)) {
              err.textContent = L('Башталышы жана аякташы туура тандалышы керек.', 'Укажите корректные даты начала и окончания.');
              return false;
            }
            c.tabName = tab.value.trim() || c.tabName;
            c.courseTitle = title.value.trim();
            c.curator = curator.value.trim();
            c.startDate = start.value;
            c.endDate = end.value;
            c.cityYear = city.value.trim();
            c.deputyName = deputy.value.trim();
            const m = Number(minA.value);
            c.minAttendance = Number.isFinite(m) && m > 0 && m <= 100 ? m : 80;
            if (isNew) {
              u.courses = Array.isArray(u.courses) ? u.courses : [];
              u.courses.push(c);
              activeCourseIdx = Math.max(0, visibleCourses(u).indexOf(c));
              activeDayIdx = -1;
              searchQuery = '';
              listFilter = 'all';
            }
            touchSave(isNew);
            renderWorkspace();
            toast(isNew ? L('Курс түзүлдү ✓', 'Курс создан ✓') : L('Курс сакталды ✓', 'Курс сохранён ✓'));
            return true;
          },
        },
      ],
    });
  }

  // --- Day operations ---
  function addDay(c) {
    if (c.dates.length >= 26) { toast(L('26 күндөн ашпайт', 'Не более 26 дней'), 'warn'); return; }
    const last = [...c.dates].reverse().find(isIso);
    c.dates.push(last ? addDays(last, 1) : todayIso());
    for (const s of c.listeners) s.marks.push('');
    activeDayIdx = c.dates.length - 1;
    touchSave(true);
    renderWorkspace();
    toast(L('Күн кошулду: ', 'День добавлен: ') + fmtDMY(c.dates[activeDayIdx]));
  }
  function setDayAll(c, di, mark, onlyEmpty = false) {
    if (journalDayLocked(c, di)) { warnLocked(); return; }
    for (const s of c.listeners) {
      if (onlyEmpty && String(s.marks[di] || '').trim()) continue;
      s.marks[di] = mark;
    }
    touchSave(true);
    renderSection();
    if (mark === '+') toast(L('Белгиленди ✓', 'Отмечено ✓'));
  }
  async function removeDay(c, di) {
    if (journalDayLocked(c, di)) { warnLocked(); return; }
    const ok = await confirmDialog(L(fmtDMY(c.dates[di]) + ' күнү жана анын белгилери өчүрүлсүнбү?', 'Удалить день ' + fmtDMY(c.dates[di]) + ' и его отметки?'), L('Өчүрүү', 'Удалить'));
    if (!ok) return;
    c.dates.splice(di, 1);
    for (const s of c.listeners) s.marks.splice(di, 1);
    activeDayIdx = Math.min(activeDayIdx, c.dates.length - 1);
    touchSave(true);
    renderWorkspace();
  }
  function openDayMenu(anchor, c, di) {
    openMenu(anchor, (m) => {
      const dateInp = el('input', {
        type: 'date',
        value: isIso(c.dates[di]) ? c.dates[di] : '',
        disabled: journalDayLocked(c, di) ? '' : null,
        onChange: (e) => { if (journalDayLocked(c, di)) { warnLocked(); closeMenu(); return; } c.dates[di] = e.target.value; touchSave(true); closeMenu(); renderSection(); },
      });
      m.append(
        el('div', { className: 'j-pop-head' }, [el('strong', { textContent: (wdName(c.dates[di]) + ' ' + fmtDMY(c.dates[di])).trim() }), el('span', { textContent: L((di + 1) + '-күн', 'День ' + (di + 1)) })]),
        menuItem('✓', L('Баары катышты', 'Все присутствовали'), () => setDayAll(c, di, '+'), 'present'),
        menuItem('+', L('Калгандарына «+» коюу', 'Остальным поставить «+»'), () => setDayAll(c, di, '+', true)),
        menuItem('▦', L('Карточка менен белгилөө', 'Отметить карточками'), () => { activeDayIdx = di; viewPref = 'cards'; safeSet(VIEW_KEY, 'cards'); renderSection(); }),
        menuItem('⌫', L('Колоннаны тазалоо', 'Очистить колонку'), () => setDayAll(c, di, '')),
        el('label', { className: 'j-pop-field' }, [el('span', { textContent: L('Датаны өзгөртүү', 'Изменить дату') }), dateInp]),
        c.dates.length > 1 ? menuItem('×', L('Бул күндү өчүрүү', 'Удалить этот день'), () => removeDay(c, di), 'danger') : null,
      );
    });
  }
  function openMarkMenu(anchor, c, s, di) {
    openMenu(anchor, (m) => {
      m.append(
        el('div', { className: 'j-pop-head' }, [el('strong', { textContent: s.name || '—' }), el('span', { textContent: fmtDMY(c.dates[di]) })]),
        ...['+', 'ж', 'с'].map((k) => menuItem(k, markTitle(k), () => setMark(c, s, di, k), MARK_META[k].kind)),
        menuItem('⌫', L('Тазалоо', 'Очистить'), () => setMark(c, s, di, '')),
      );
    });
  }
  function paintMark(node, val) {
    if (node.classList.contains('j-mark')) {
      node.dataset.mark = markKind(val);
      node.textContent = val || '·';
    } else if (node.classList.contains('j-opt-group')) {
      for (const o of node.querySelectorAll('.j-opt')) o.setAttribute('aria-pressed', String(o.dataset.v === val));
      const card = node.closest('.j-stu-card');
      if (card) card.dataset.mark = markKind(val);
    }
  }
  function setMark(c, s, di, val) {
    if (journalDayLocked(c, di)) { warnLocked(); return; }
    s.marks[di] = val;
    for (const n of document.querySelectorAll('#section-content [data-sid="' + cssId(s.id) + '"] [data-di="' + di + '"]')) paintMark(n, val);
    touchSave();
  }
  function cycleCell(c, b) {
    const s = c.listeners[Number(b.dataset.ri)];
    const di = Number(b.dataset.di);
    if (!s) return;
    const i = CYCLE.indexOf(s.marks[di] || '');
    setMark(c, s, di, i < 0 ? '+' : CYCLE[(i + 1) % CYCLE.length]);
  }
  function focusCellAt(table, ri, di, dr, dc) {
    const rows = [...table.querySelectorAll('tbody tr')].filter((r) => !r.hidden);
    const cur = rows.findIndex((r) => r.querySelector('.j-mark[data-ri="' + ri + '"]'));
    if (cur < 0) return;
    const nr = Math.max(0, Math.min(rows.length - 1, cur + dr));
    const maxD = rows[nr].querySelectorAll('.j-mark').length - 1;
    const nd = Math.max(0, Math.min(maxD, di + dc));
    const target = rows[nr].querySelector('.j-mark[data-di="' + nd + '"]');
    if (!target) return;
    for (const x of table.querySelectorAll('.j-mark[tabindex="0"]')) x.tabIndex = -1;
    target.tabIndex = 0;
    target.focus();
  }
  function onGridKey(e, c) {
    const b = e.target.closest?.('.j-mark');
    if (!b) return;
    const ri = Number(b.dataset.ri);
    const di = Number(b.dataset.di);
    const table = b.closest('table');
    const k = e.key;
    const nav = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[k];
    if (nav) { e.preventDefault(); focusCellAt(table, ri, di, nav[0], nav[1]); return; }
    if (k === ' ' || k === 'Enter') { e.preventDefault(); cycleCell(c, b); return; }
    let val = null;
    if (['+', '=', '1', 'v', 'V', 'к', 'К'].includes(k)) val = '+';
    else if (['ж', 'Ж', 'j', 'J', 'n', 'N', 'н', 'Н', '-', '2'].includes(k)) val = 'ж';
    else if (['с', 'С', 'c', 'C', 's', 'S', '3'].includes(k)) val = 'с';
    else if (['Backspace', 'Delete', '0'].includes(k)) val = '';
    if (val === null) return;
    e.preventDefault();
    const s = c.listeners[ri];
    if (!s) return;
    setMark(c, s, di, val);
    if (val !== '') focusCellAt(table, ri, di, 1, 0);
  }
  function pickDay(c) {
    if (activeDayIdx >= 0 && activeDayIdx < c.dates.length) return activeDayIdx;
    const t = c.dates.indexOf(todayIso());
    if (t >= 0) { activeDayIdx = t; return t; }
    const held = heldDays(c);
    const open = held.findIndex((h) => !h);
    activeDayIdx = open >= 0 ? open : Math.max(0, c.dates.length - 1);
    return activeDayIdx;
  }
  function centerChild(scroller, child) {
    if (!scroller || !child) return;
    scroller.scrollLeft = Math.max(0, child.offsetLeft - (scroller.clientWidth - child.offsetWidth) / 2);
  }

  // --- Small building blocks ---
  function statPill(id) { return el('span', { className: 'j-pct', dataset: { rowStat: id, tone: 'empty' }, textContent: '—' }); }
  function gradePill(id) { return el('span', { className: 'j-grade-pill', dataset: { gradeFor: id, level: 'empty' }, textContent: '—' }); }
  function certBadge(id) { return el('span', { className: 'j-cert', dataset: { certFor: id, tone: 'neutral' } }); }
  function nameCell(c, s) {
    const sub = [s.district ? districtName(s.district, true) : '', s.school].filter(Boolean).join(' · ');
    return el('button', { type: 'button', className: 'j-name-btn', title: L('Маалыматты өзгөртүү', 'Изменить данные'), onClick: () => openListenerDialog(c, s) }, [
      el('span', { className: 'j-name-main', textContent: s.name || '—' }),
      sub ? el('span', { className: 'j-name-sub', textContent: sub }) : null,
    ]);
  }
  function panel(title, actions, children, opts = {}) {
    return el('section', { className: 'j-panel' + (opts.cls ? ' ' + opts.cls : '') }, [
      el('div', { className: 'j-panel-head' }, [
        el('div', { className: 'j-panel-title' }, [el('h3', { textContent: title }), opts.sub ? el('p', { className: 'j-panel-sub', textContent: opts.sub }) : null]),
        actions && actions.filter(Boolean).length ? el('div', { className: 'j-panel-actions' }, actions.filter(Boolean)) : null,
      ]),
      ...[].concat(children).filter(Boolean),
    ]);
  }
  function emptyListeners(c) {
    return el('div', { className: 'j-empty-state j-empty-rich' }, [
      el('strong', { textContent: L('Азырынча жазуу жок', 'Записей пока нет') }),
      el('p', { textContent: L('Угуучу мугалимдерди өзүңүз кошуңуз, Excel/Word\'дон тизмени чаптаңыз же угуучу мугалим шилтемесин жөнөтүңүз — алар өздөрү катталат.', 'Добавьте слушателей-учителей вручную, вставьте список из Excel/Word или отправьте ссылку — слушатели-учителя запишутся сами.') }),
      el('div', { className: 'j-empty-actions' }, [
        btn(L('Угуучу мугалим кошуу', 'Добавить слушателя-учителя'), { kind: 'primary', icon: 'i-plus', onClick: () => openListenerDialog(c) }),
        btn(L('Тизмени чаптоо', 'Вставить список'), { icon: 'i-list', onClick: () => openBulkDialog(c) }),
        btn(jt('copyEnrollLink'), { icon: 'i-link', onClick: () => document.querySelector('#copy-enroll-link-btn')?.click() }),
      ]),
    ]);
  }
  const numIn = (obj, key, opts = {}) => el('input', {
    type: 'number',
    min: '0',
    max: opts.max,
    step: opts.step || '0.5',
    inputmode: 'decimal',
    className: 'j-cell-input is-num',
    value: obj[key] ?? '',
    placeholder: opts.placeholder || '0',
    'aria-label': opts.aria,
    dataset: opts.dataset || {},
    onInput: (e) => {
      let v = e.target.value === '' ? (opts.zero ? 0 : '') : Number(e.target.value);
      if (opts.max && v !== '' && v > Number(opts.max)) { v = Number(opts.max); e.target.value = String(v); }
      obj[key] = v;
      touchSave();
    },
  });

  // --- Section: attendance ---
  function renderAttendance(c) {
    const sum = courseSummary(c);
    const view = currentView();
    const setView = (v) => { viewPref = v; safeSet(VIEW_KEY, v); renderSection(); };
    const seg = el('div', { className: 'j-seg', role: 'group', 'aria-label': L('Көрүнүш', 'Вид') }, [
      el('button', { type: 'button', 'aria-pressed': String(view === 'cards'), onClick: () => setView('cards') }, [svgIcon('i-cards'), el('span', { textContent: L('Күн боюнча', 'По дням') })]),
      el('button', { type: 'button', 'aria-pressed': String(view === 'table'), onClick: () => setView('table') }, [svgIcon('i-grid'), el('span', { textContent: L('Таблица', 'Таблица') })]),
    ]);
    const actions = [seg, btn(L('Күн', 'День'), { icon: 'i-plus', onClick: () => addDay(c) })];
    const title = L('Угуучу мугалимдерди жоктоо', 'Учёт посещаемости');
    if (!c.listeners.length) return panel(title, actions, emptyListeners(c));
    const legend = el('div', { className: 'j-legend' }, [
      ...['+', 'ж', 'с'].map((m) => el('span', { className: 'j-legend-item', dataset: { kind: MARK_META[m].kind } }, [el('b', { textContent: m }), el('span', { textContent: markTitle(m) })])),
      el('span', { className: 'j-legend-hint', textContent: view === 'table'
        ? L('Клетканы басыңыз: · → + → ж → с. Клавиатура: + ж с, жебелер, Delete. Күндүн датасын басып — «Баары катышты».', 'Нажмите на ячейку: · → + → ж → с. Клавиатура: + ж с, стрелки, Delete. Нажмите на дату — «Все присутствовали».')
        : L('Ар бир угуучу мугалимди бир басуу менен белгилеңиз. Кайра басса — тазаланат.', 'Отмечайте одним нажатием. Повторное нажатие — сброс.') }),
    ]);
    const toolbar = el('div', { className: 'j-toolbar' }, [searchBox(), filterChips(sum)]);
    if (!c.dates.length) return panel(title, actions, el('div', { className: 'j-empty-state' }, [el('p', { textContent: L('Сабак күндөрү жок. «+ Күн» басыңыз же «Курс маалыматынан» даталарды коюңуз.', 'Нет дней занятий. Нажмите «+ День» или задайте даты в «Данных курса».') })]));
    if (view === 'cards') return panel(title, actions, [renderDayCards(c, sum, toolbar), noResults()], { cls: 'j-att-panel is-cards' });
    return panel(title, actions, [toolbar, legend, renderAttTable(c, sum), noResults()], { cls: 'j-att-panel' });
  }
  function renderAttTable(c, sum) {
    const today = todayIso();
    const table = el('table', { className: 'j-table j-att-table' });
    table.append(el('thead', {}, [el('tr', {}, [
      el('th', { className: 'j-sticky-col j-col-num', textContent: '№' }),
      el('th', { className: 'j-sticky-name', textContent: L('Угуучу мугалимдин аты-жөнү', 'Ф.И.О. слушателя-учителя') }),
      ...c.dates.map((d, di) => {
        const locked = journalDayLocked(c, di);
        return el('th', { className: 'j-day-th' + (d === today ? ' is-today' : '') + (locked ? ' is-locked' : ''), dataset: { dayTh: String(di) } }, [
          el('button', { type: 'button', className: 'j-day-head', title: locked ? LOCK_TIP() : L('Күндүн аракеттери', 'Действия дня'), onClick: (e) => openDayMenu(e.currentTarget, c, di) }, [
            el('span', { className: 'j-day-wd', textContent: wdName(d) || String(di + 1) }),
            el('span', { className: 'j-day-dm', textContent: fmtDM(d) }),
            locked ? el('span', { className: 'j-day-lock', textContent: '🔒', 'aria-hidden': 'true' }) : null,
            el('span', { className: 'j-day-count', dataset: { colCount: String(di) } }),
          ]),
        ]);
      }),
      el('th', { className: 'j-add-day-th' }, [el('button', { type: 'button', className: 'j-add-day', title: L('Күн кошуу', 'Добавить день'), 'aria-label': L('Күн кошуу', 'Добавить день'), textContent: '+', onClick: () => addDay(c) })]),
      el('th', { className: 'j-stat-th', textContent: L('Катышуу', 'Посещ.') }),
    ])]));
    table.append(el('tbody', {}, c.listeners.map((s, ri) => el('tr', { dataset: { sid: s.id }, hidden: matchesFilter(c, s, sum.rows[ri]) ? null : '' }, [
      el('td', { className: 'j-sticky-col j-col-num', textContent: String(ri + 1) }),
      el('td', { className: 'j-sticky-name' }, [nameCell(c, s)]),
      ...c.dates.map((d, di) => {
        const v = s.marks[di] || '';
        const locked = journalDayLocked(c, di);
        return el('td', { className: 'j-att-cell' + (d === today ? ' is-today' : '') + (locked ? ' is-locked' : '') }, [el('button', {
          type: 'button',
          className: 'j-mark' + (locked ? ' is-locked' : ''),
          tabindex: ri === 0 && di === 0 ? '0' : '-1',
          dataset: { di: String(di), ri: String(ri), mark: markKind(v) },
          'aria-label': (s.name || '') + ', ' + fmtDM(d) + (locked ? '. ' + LOCK_TIP() : ''),
          title: locked ? LOCK_TIP() : null,
          disabled: locked ? '' : null,
          textContent: v || '·',
        })]);
      }),
      el('td', { className: 'j-add-day-td' }),
      el('td', { className: 'j-stat-cell' }, [statPill(s.id)]),
    ]))));
    table.addEventListener('click', (e) => { const b = e.target.closest('.j-mark'); if (b) cycleCell(c, b); });
    table.addEventListener('keydown', (e) => onGridKey(e, c));
    table.addEventListener('contextmenu', (e) => {
      const b = e.target.closest('.j-mark');
      if (!b) return;
      e.preventDefault();
      const s = c.listeners[Number(b.dataset.ri)];
      if (s) openMarkMenu(b, c, s, Number(b.dataset.di));
    });
    return el('div', { className: 'j-table-wrap j-att-wrap' }, [table]);
  }
  function renderDayCards(c, sum, toolbar) {
    const di = pickDay(c);
    const d = c.dates[di];
    const go = (n) => { activeDayIdx = Math.max(0, Math.min(c.dates.length - 1, n)); renderSection(); };
    const dayLocked = journalDayLocked(c, di);
    const bar = el('div', { className: 'j-daybar' + (dayLocked ? ' is-locked' : '') }, [
      el('button', { type: 'button', className: 'j-daybar-nav', 'aria-label': L('Мурунку күн', 'Предыдущий день'), disabled: di === 0 ? '' : null, onClick: () => go(di - 1) }, [svgIcon('i-left')]),
      el('button', { type: 'button', className: 'j-daybar-center', title: L('Күндүн аракеттери', 'Действия дня'), onClick: (e) => openDayMenu(e.currentTarget, c, di) }, [
        el('strong', { textContent: (dayLocked ? '🔒 ' : '') + (wdName(d) ? wdName(d) + ', ' : '') + fmtDMY(d) }),
        el('span', { textContent: L((di + 1) + '-күн · жалпы ' + c.dates.length, 'День ' + (di + 1) + ' из ' + c.dates.length) + (d === todayIso() ? L(' · бүгүн', ' · сегодня') : '') }),
      ]),
      el('button', { type: 'button', className: 'j-daybar-nav', 'aria-label': L('Кийинки күн', 'Следующий день'), disabled: di >= c.dates.length - 1 ? '' : null, onClick: () => go(di + 1) }, [svgIcon('i-right')]),
    ]);
    const strip = el('div', { className: 'j-daystrip', role: 'tablist', 'aria-label': L('Сабак күндөрү', 'Дни занятий') }, c.dates.map((dd, i) => el('button', {
      type: 'button',
      className: 'j-daypill',
      role: 'tab',
      'aria-selected': String(i === di),
      dataset: { dp: String(i), state: dayState(c, i) },
      title: journalDayLocked(c, i) ? LOCK_TIP() : null,
      onClick: () => go(i),
    }, [el('span', { className: 'j-daypill-wd', textContent: wdName(dd) }), el('span', { textContent: (journalDayLocked(c, i) ? '🔒 ' : '') + fmtDM(dd) })])));
    const actions = el('div', { className: 'j-day-actions' }, dayLocked
      ? [el('p', { className: 'j-lock-note', textContent: '🔒 ' + LOCK_TIP() })]
      : [
      btn(L('Баары катышты', 'Все присутствуют'), { kind: 'primary', icon: 'i-check', onClick: () => setDayAll(c, di, '+') }),
      btn(L('Калгандарына +', 'Остальным +'), { onClick: () => setDayAll(c, di, '+', true) }),
      btn(L('Тазалоо', 'Очистить'), { onClick: () => setDayAll(c, di, '') }),
    ]);
    const list = el('div', { className: 'j-card-list' }, c.listeners.map((s, ri) => {
      const v = s.marks[di] || '';
      return el('article', { className: 'j-stu-card', dataset: { sid: s.id, mark: markKind(v) }, hidden: matchesFilter(c, s, sum.rows[ri]) ? null : '' }, [
        el('div', { className: 'j-stu-top' }, [el('span', { className: 'j-stu-num', textContent: String(ri + 1) }), nameCell(c, s), statPill(s.id)]),
        el('div', { className: 'j-opt-group', role: 'group', 'aria-label': s.name, dataset: { di: String(di) } }, ['+', 'ж', 'с'].map((m) => el('button', {
          type: 'button',
          className: 'j-opt',
          dataset: { v: m, kind: MARK_META[m].kind },
          'aria-pressed': String(v === m),
          disabled: dayLocked ? '' : null,
          title: dayLocked ? LOCK_TIP() : null,
          onClick: () => setMark(c, s, di, (s.marks[di] || '') === m ? '' : m),
        }, [el('b', { textContent: m === '+' ? '✓' : m }), el('span', { textContent: markTitle(m) })]))),
      ]);
    }));
    const box = el('div', { className: 'j-daymode' }, [bar, strip, actions, el('div', { className: 'j-day-summary', dataset: { daySummary: String(di) } }), toolbar || null, list]);
    setTimeout(() => centerChild(strip, strip.querySelector('[aria-selected="true"]')), 0);
    return box;
  }

  // --- Section: listeners ---
  function renderListeners(c) {
    const sum = courseSummary(c);
    const actions = [
      btn(L('Тизмени чаптоо', 'Вставить список'), { icon: 'i-list', onClick: () => openBulkDialog(c) }),
      btn(L('Угуучу мугалим', 'Слушатель-учитель'), { icon: 'i-plus', kind: 'primary', onClick: () => openListenerDialog(c) }),
    ];
    const title = L('Угуучу мугалимдердин тизмеси', 'Список слушателей-учителей') + (c.listeners.length ? ' (' + c.listeners.length + ')' : '');
    if (!c.listeners.length) return panel(title, actions, emptyListeners(c));
    const H = { name: L('Аты-жөнү', 'Ф.И.О.'), dist: L('Район', 'Район'), school: L('Мектеп', 'Школа'), att: L('Катышуу', 'Посещаемость'), score: L('Балл', 'Балл'), state: L('Абалы', 'Статус') };
    const table = el('table', { className: 'j-table j-rtable j-list-table' }, [
      el('thead', {}, [el('tr', {}, [el('th', { textContent: '№' }), el('th', { textContent: H.name }), el('th', { textContent: H.dist }), el('th', { textContent: H.school }), el('th', { textContent: H.att }), el('th', { textContent: H.score }), el('th', { textContent: H.state }), el('th', {})])]),
      el('tbody', {}, c.listeners.map((s, i) => el('tr', { dataset: { sid: s.id }, hidden: matchesFilter(c, s, sum.rows[i]) ? null : '' }, [
        el('td', { className: 'j-rnum', textContent: String(i + 1) }),
        el('td', { className: 'is-wide j-rname' }, [nameCell(c, s)]),
        el('td', { dataset: { label: H.dist }, textContent: s.district ? districtName(s.district, true) : '—' }),
        el('td', { dataset: { label: H.school }, textContent: s.school || '—' }),
        el('td', { dataset: { label: H.att } }, [statPill(s.id), el('small', { className: 'j-muted', dataset: { presentFor: s.id } })]),
        el('td', { dataset: { label: H.score } }, [gradePill(s.id)]),
        el('td', { dataset: { label: H.state } }, [certBadge(s.id)]),
        el('td', { className: 'j-row-actions' }, [iconBtn('i-edit', L('Өзгөртүү', 'Изменить'), () => openListenerDialog(c, s)), iconBtn('i-trash', L('Өчүрүү', 'Удалить'), () => deleteListener(c, s), 'danger')]),
      ]))),
    ]);
    return panel(title, actions, [el('div', { className: 'j-toolbar' }, [searchBox(), filterChips(sum)]), el('div', { className: 'j-table-wrap is-plain-m' }, [table]), noResults()]);
  }

  // --- Section: topics (Багыттардын аталыштары) — quick-add first ---
  const HOUR_PRESETS = [[2, 2], [2, 4], [4, 2], [4, 4], [6, 0], [0, 6]];
  const qa = { lec: 2, pr: 2, teacher: '', date: '' };
  function isEmptyTopic(d) { return !String(d.topic || '').trim() && (d.lecHours === '' || d.lecHours == null) && (d.prHours === '' || d.prHours == null) && !d.signed; }
  function topicsHaveHours(c) { return (c.disciplines || []).some((d) => numOrZero(d.lecHours) > 0 || numOrZero(d.prHours) > 0); }
  function syncWorkloadFromTopics(c) {
    if (!c || !c.workload || !topicsHaveHours(c)) return;
    let lec = 0; let pr = 0;
    for (const d of c.disciplines) { lec += numOrZero(d.lecHours); pr += numOrZero(d.prHours); }
    c.workload.lectureDone = lec;
    c.workload.practicalDone = pr;
  }
  function nextTopicDate(c) {
    const used = new Set(c.disciplines.map((d) => d.date).filter(isIso));
    const free = c.dates.find((d) => isIso(d) && !used.has(d));
    if (free) return free;
    const last = [...used].sort().pop();
    return last ? addDays(last, 1) : (c.dates.find(isIso) || todayIso());
  }
  function nextCourseDayAfter(c, iso) {
    const n = c.dates.filter(isIso).sort().find((d) => d > iso);
    return n || addDays(iso, 1);
  }
  function addTopic(c, data) {
    const row = { id: 'disc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), date: '', topic: '', lecHours: '', prHours: '', teacher: '', signed: '', ...data };
    const idx = c.disciplines.findIndex(isEmptyTopic);
    if (idx >= 0) c.disciplines[idx] = row; else c.disciplines.push(row);
    return row;
  }
  function defaultTeacher(c) { const u = targetUser(); return qa.teacher || c.curator || u?.fullName || ''; }
  function stepper(label, key, onChange) {
    const val = el('b', { className: 'j-step-val', textContent: String(qa[key]) });
    const ch = (d) => { qa[key] = Math.max(0, Math.min(40, qa[key] + d)); val.textContent = String(qa[key]); onChange(); };
    return el('div', { className: 'j-stepper', role: 'group', 'aria-label': label }, [
      el('span', { className: 'j-step-label', textContent: label }),
      el('button', { type: 'button', 'aria-label': label + ' −', textContent: '−', onClick: () => ch(-1) }),
      val,
      el('button', { type: 'button', 'aria-label': label + ' +', textContent: '+', onClick: () => ch(1) }),
    ]);
  }
  function openBulkTopicsDialog(c) {
    const ta = el('textarea', { rows: '9', className: 'j-bulk-area', placeholder: L('1. Санариптик сабаттуулук\n2. Интернет коопсуздугу\n3. Google Classroom менен иштөө', '1. Цифровая грамотность\n2. Интернет-безопасность\n3. Работа в Google Classroom') });
    const start = el('input', { type: 'date', value: nextTopicDate(c) });
    let preset = [qa.lec, qa.pr];
    const chipsBox = el('div', { className: 'j-preset-chips' });
    const drawChips = () => chipsBox.replaceChildren(...HOUR_PRESETS.map(([a, b]) => el('button', { type: 'button', className: 'j-chip', 'aria-pressed': String(preset[0] === a && preset[1] === b), textContent: a + L('л', 'л') + ' + ' + b + L('п', 'п'), onClick: () => { preset = [a, b]; drawChips(); } })));
    drawChips();
    const body = el('div', { className: 'j-form' }, [
      field(L('Темалар — ар бир сапка бир тема', 'Темы — по одной в строке'), ta, L('Word, WhatsApp же Excel\'ден көчүрүп чаптаңыз. Номерлер жана белгилер өзү алынып салынат.', 'Вставьте из Word, WhatsApp или Excel. Номера и маркеры уберутся автоматически.')),
      el('div', { className: 'j-form-row' }, [field(L('Биринчи теманын күнү', 'Дата первой темы'), start), el('div', { className: 'j-field' }, [el('span', { textContent: L('Ар бир темага саат', 'Часы на каждую тему') }), chipsBox])]),
    ]);
    openDialog({
      title: L('Темалардын тизмесин чаптоо', 'Вставить список тем'),
      body,
      wide: true,
      actions: [
        { label: L('Бас тартуу', 'Отмена') },
        {
          label: L('Баарын кошуу', 'Добавить все'),
          kind: 'primary',
          onClick: () => {
            const lines = ta.value.split(/\r?\n/).map((x) => x.replace(/^\s*(?:[-–•*·]+|\d+\s*[.)\-:]?)\s*/, '').split('\t')[0].trim()).filter(Boolean);
            if (!lines.length) { toast(L('Тема жазылган жок', 'Темы не введены'), 'warn'); return false; }
            let d = isIso(start.value) ? start.value : nextTopicDate(c);
            for (const t of lines) {
              addTopic(c, { date: d, topic: t, lecHours: preset[0], prHours: preset[1], teacher: defaultTeacher(c) });
              d = nextCourseDayAfter(c, d);
            }
            touchSave(true);
            renderSection();
            toast(L(lines.length + ' тема кошулду ✓', 'Добавлено тем: ' + lines.length + ' ✓'));
            return true;
          },
        },
      ],
    });
  }
  function renderTopics(c) {
    const u = targetUser();
    const names = new Set([c.curator, u?.fullName, ...c.disciplines.map((d) => d.teacher), ...c.hoursGrid.map((h) => h.teacher)].map((x) => String(x || '').trim()).filter(Boolean));
    const dl = el('datalist', { id: 'j-teachers' }, [...names].map((n) => el('option', { value: n })));
    if (!isIso(qa.date) || c.disciplines.some((d) => d.date === qa.date)) qa.date = nextTopicDate(c);

    // Quick-add card
    const title = el('input', { id: 'j-qa-title', className: 'j-qa-title', placeholder: L('Сабактын темасы…', 'Тема занятия…'), autocomplete: 'off', enterkeyhint: 'done' });
    const date = el('input', { type: 'date', value: qa.date, onChange: (e) => { qa.date = e.target.value; } });
    const teacher = el('input', { list: 'j-teachers', value: defaultTeacher(c), onInput: (e) => { qa.teacher = e.target.value; } });
    const chips = el('div', { className: 'j-preset-chips', role: 'group', 'aria-label': L('Сааттар', 'Часы') });
    const steppers = el('div', { className: 'j-steppers' });
    const draw = () => {
      chips.replaceChildren(...HOUR_PRESETS.map(([a, b]) => el('button', { type: 'button', className: 'j-chip', 'aria-pressed': String(qa.lec === a && qa.pr === b), textContent: a + 'л + ' + b + 'п', onClick: () => { qa.lec = a; qa.pr = b; draw(); } })));
      steppers.replaceChildren(stepper(L('Лекция', 'Лекция'), 'lec', draw), stepper(L('Практика', 'Практика'), 'pr', draw));
    };
    draw();
    const add = () => {
      const t = title.value.trim();
      if (!t) { title.focus(); toast(L('Теманы жазыңыз', 'Введите тему'), 'warn'); return; }
      const topicDate = date.value || nextTopicDate(c);
      if (journalDateLocked(c, topicDate)) { warnLocked(); return; }
      addTopic(c, { date: topicDate, topic: t, lecHours: qa.lec, prHours: qa.pr, teacher: teacher.value.trim() || defaultTeacher(c) });
      qa.date = nextCourseDayAfter(c, date.value || nextTopicDate(c));
      touchSave(true);
      renderSection();
      toast(L('Тема кошулду ✓', 'Тема добавлена ✓'));
      setTimeout(() => document.querySelector('#j-qa-title')?.focus({ preventScroll: true }), 30);
    };
    title.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    const quick = el('div', { className: 'j-quick-add' }, [
      el('div', { className: 'j-qa-row' }, [title, btn(L('Кошуу', 'Добавить'), { kind: 'primary', icon: 'i-plus', cls: 'j-qa-add', onClick: add })]),
      chips,
      el('div', { className: 'j-qa-meta' }, [steppers, field(L('Күнү', 'Дата'), date, null, 'j-qa-date'), field(L('Окутуучу', 'Преподаватель'), teacher, null, 'j-qa-teacher')]),
    ]);

    const totals = el('div', { className: 'j-topic-totals' }, [
      el('span', {}, [L('Бардыгы: ', 'Всего: '), el('b', { dataset: { calc: 'disc-count' } }), L(' тема', ' тем')]),
      el('span', {}, [L('Лекция: ', 'Лекция: '), el('b', { dataset: { calc: 'disc-lec-sum' } }), L(' саат', ' ч')]),
      el('span', {}, [L('Практика: ', 'Практика: '), el('b', { dataset: { calc: 'disc-pr-sum' } }), L(' саат', ' ч')]),
      el('span', { className: 'is-strong' }, [L('Жалпы: ', 'Итого: '), el('b', { dataset: { calc: 'disc-all-sum' } }), L(' саат', ' ч')]),
    ]);

    const H = { date: L('Күнү', 'Дата'), topic: L('Тема', 'Тема'), lec: L('Лек', 'Лек'), pr: L('Пр.', 'Пр.'), teacher: L('Окутуучу', 'Преподаватель'), sign: L('Колу', 'Подпись') };
    const filled = c.disciplines.filter((d) => !isEmptyTopic(d));
    const rows = filled.map((r, i) => {
      const rowLocked = journalDateLocked(c, r.date);
      const sign = el('button', {
        type: 'button', className: 'j-sign', 'aria-pressed': String(Boolean(r.signed)), title: r.signed || '',
        textContent: r.signed ? '✓ ' + L('Кол коюлду', 'Подписано') : L('Кол коюу', 'Подписать'),
        disabled: rowLocked ? '' : null,
        onClick: () => {
          if (rowLocked) { warnLocked(); return; }
          r.signed = r.signed ? '' : (r.teacher || c.curator || u?.fullName || '') + ' ✓';
          sign.setAttribute('aria-pressed', String(Boolean(r.signed)));
          sign.textContent = r.signed ? '✓ ' + L('Кол коюлду', 'Подписано') : L('Кол коюу', 'Подписать');
          touchSave(true);
        },
      });
      const ta = el('textarea', { rows: '1', className: 'j-cell-input j-topic', placeholder: L('Теманын аталышы', 'Название темы'), readOnly: rowLocked ? '' : null, onInput: (e) => { if (rowLocked) return; r.topic = e.target.value; touchSave(); } });
      ta.value = r.topic || '';
      return el('tr', {}, [
        el('td', { className: 'j-rnum', textContent: String(i + 1) }),
        el('td', { dataset: { label: H.date } }, [el('input', { type: 'date', className: 'j-cell-input', value: isIso(r.date) ? r.date : '', disabled: rowLocked ? '' : null, title: rowLocked ? LOCK_TIP() : null, onChange: (e) => { if (rowLocked || journalDateLocked(c, e.target.value)) { warnLocked(); renderSection(); return; } r.date = e.target.value; touchSave(true); } }), rowLocked ? el('span', { className: 'j-day-lock', title: LOCK_TIP(), textContent: ' 🔒' }) : null]),
        el('td', { className: 'is-wide', dataset: { label: H.topic } }, [ta]),
        el('td', { dataset: { label: H.lec } }, [lockGradeInput(numIn(r, 'lecHours', { aria: H.lec }), rowLocked)]),
        el('td', { dataset: { label: H.pr } }, [lockGradeInput(numIn(r, 'prHours', { aria: H.pr }), rowLocked)]),
        el('td', { className: 'is-wide-m', dataset: { label: H.teacher } }, [el('input', { className: 'j-cell-input', list: 'j-teachers', value: r.teacher || '', readOnly: rowLocked ? '' : null, onInput: (e) => { if (rowLocked) return; r.teacher = e.target.value; touchSave(); } })]),
        el('td', { dataset: { label: H.sign } }, [sign]),
        el('td', { className: 'j-row-actions' }, [
          iconBtn('i-copy', L('Көчүрүү', 'Дублировать'), () => {
            if (rowLocked) { warnLocked(); return; }
            const at = c.disciplines.indexOf(r);
            const copy = { ...r, id: 'disc_' + Date.now(), date: nextCourseDayAfter(c, isIso(r.date) ? r.date : nextTopicDate(c)), signed: '' };
            c.disciplines.splice(at + 1, 0, copy);
            touchSave(true); renderSection(); toast(L('Тема көчүрүлдү ✓', 'Тема продублирована ✓'));
          }),
          iconBtn('i-trash', L('Өчүрүү', 'Удалить'), async () => {
            if (rowLocked) { warnLocked(); return; }
            if (!(await confirmDialog(L('«' + (r.topic || '—') + '» темасы өчүрүлсүнбү?', 'Удалить тему «' + (r.topic || '—') + '»?'), L('Өчүрүү', 'Удалить')))) return;
            c.disciplines.splice(c.disciplines.indexOf(r), 1);
            touchSave(true); renderSection();
          }, 'danger'),
        ]),
      ]);
    });
    const list = filled.length ? el('div', { className: 'j-table-wrap is-plain-m' }, [el('table', { className: 'j-table j-rtable j-topics-table' }, [
      el('thead', {}, [el('tr', {}, [el('th', { textContent: '№' }), el('th', { textContent: H.date }), el('th', { textContent: H.topic }), el('th', { textContent: H.lec }), el('th', { textContent: H.pr }), el('th', { textContent: H.teacher }), el('th', { textContent: H.sign }), el('th', {})])]),
      el('tbody', {}, rows),
    ])]) : el('div', { className: 'j-empty-state', textContent: L('Азырынча тема жок. Жогорудагы талаага теманы жазып «Кошуу» басыңыз же «Тизмени чаптоо» аркылуу бир жолу кошуңуз.', 'Тем пока нет. Введите тему выше и нажмите «Добавить» или вставьте список.') });

    const actions = [
      btn(L('Тизмени чаптоо', 'Вставить список'), { icon: 'i-list', onClick: () => openBulkTopicsDialog(c) }),
      btn(L('Даталарды толтуруу', 'Заполнить даты'), {
        icon: 'i-cal',
        onClick: () => {
          let k = 0;
          c.disciplines.filter((d) => !isEmptyTopic(d)).forEach((r, i) => { if (!isIso(r.date) && isIso(c.dates[i]) && !journalDateLocked(c, c.dates[i])) { r.date = c.dates[i]; k += 1; } });
          touchSave(true); renderSection();
          toast(k ? L(k + ' дата толтурулду ✓', 'Заполнено дат: ' + k + ' ✓') : L('Бош дата жок', 'Пустых дат нет'), k ? 'ok' : 'warn');
        },
      }),
    ];
    return panel(L('Сабактардын темалары жана сааттары', 'Темы занятий и часы'), actions, [dl, quick, totals, list, el('p', { className: 'j-note', textContent: L('Сааттар «Жүктөм» жана «Отчёт» бөлүмдөрүнө автоматтык түрдө түшөт. Темалар бекитилген жумушчу программа менен дал келиши керек.', 'Часы автоматически попадают в «Нагрузку» и «Отчёт». Темы должны соответствовать утверждённой рабочей программе.') })]);
  }

  function lockGradeInput(node, locked) {
    if (locked && node) {
      node.disabled = true;
      node.title = L('Баалар жабык. Ачуу үчүн администрацияга кайрылыңыз', 'Оценки закрыты. Чтобы открыть их, обратитесь к администрации.');
    }
    return node;
  }

  // --- Section: final attestation (Жыйынтыктоочу баракча) ---
  function renderExam(c) {
    const done = c.status === 'completed';
    const gradesLocked = journalGradesLocked(c);
    const sum = courseSummary(c);
    const actions = [btn(done ? jt('reopenCourseBtn') : jt('finishCourseBtn'), { kind: done ? 'secondary' : 'primary', icon: 'i-award', onClick: () => { c.status = done ? 'active' : 'completed'; touchSave(true); renderWorkspace(); } })];
    const title = L('Жыйынтыктоочу баракча', 'Итоговая ведомость');
    if (!c.listeners.length) return panel(title, actions, emptyListeners(c));
    const H = { test: L('Тестирлөө', 'Тестирование'), lesson: L('Сабактын конспектиси', 'Конспект урока'), total: L('Жалпы балл', 'Итоговый балл'), level: L('Өздөштүрүү деңгээли', 'Уровень освоения'), att: L('Катышуу', 'Посещ.'), cert: L('Сертификат', 'Сертификат') };
    const table = el('table', { className: 'j-table j-rtable j-exam-table' }, [
      el('thead', {}, [el('tr', {}, [el('th', { textContent: '№' }), el('th', { textContent: L('Угуучу мугалимдин аты-жөнү', 'Ф.И.О. слушателя-учителя') }), el('th', { textContent: H.test }), el('th', { textContent: H.lesson }), el('th', { textContent: H.total }), el('th', { textContent: H.level }), el('th', { textContent: H.att }), el('th', { textContent: H.cert })])]),
      el('tbody', {}, c.listeners.map((s, i) => el('tr', { dataset: { sid: s.id }, hidden: matchesFilter(c, s, sum.rows[i]) ? null : '' }, [
        el('td', { className: 'j-rnum', textContent: String(i + 1) }),
        el('td', { className: 'is-wide j-rname' }, [nameCell(c, s)]),
        el('td', { dataset: { label: H.test } }, [lockGradeInput(numIn(s, 'testScore', { max: '100', step: '1', placeholder: '0–100', aria: H.test }), gradesLocked)]),
        el('td', { dataset: { label: H.lesson } }, [lockGradeInput(numIn(s, 'lessonScore', { max: '100', step: '1', placeholder: '0–100', aria: H.lesson }), gradesLocked)]),
        el('td', { dataset: { label: H.total } }, [lockGradeInput(numIn(s, 'totalScore', { max: '100', step: '0.5', placeholder: L('авто', 'авто'), aria: H.total, dataset: { totalFor: s.id } }), gradesLocked)]),
        el('td', { dataset: { label: H.level } }, [gradePill(s.id)]),
        el('td', { dataset: { label: H.att } }, [statPill(s.id)]),
        el('td', { dataset: { label: H.cert } }, [certBadge(s.id)]),
      ]))),
    ]);
    const scale = el('div', { className: 'j-legend' }, [
      el('span', { className: 'j-grade-pill', dataset: { level: 'excellent' }, textContent: '85–100 · ' + L('эң жакшы', 'отлично') }),
      el('span', { className: 'j-grade-pill', dataset: { level: 'good' }, textContent: '70–84 · ' + L('жакшы', 'хорошо') }),
      el('span', { className: 'j-grade-pill', dataset: { level: 'satisfactory' }, textContent: '50–69 · ' + L('канаат.', 'удовл.') }),
      el('span', { className: 'j-grade-pill', dataset: { level: 'poor' }, textContent: '0–49 · ' + L('начар', 'неуд.') }),
      el('span', { className: 'j-legend-hint', textContent: L('Жалпы балл бош болсо, тест жана конспекттин орточосу автоматтык эсептелет.', 'Если итоговый балл пуст, он считается автоматически как среднее теста и конспекта.') }),
    ]);
    const lockNote = gradesLocked ? el('p', { className: 'j-lock-note', textContent: '🔒 ' + L('Баалар жабык. Ачуу үчүн администрацияга кайрылыңыз', 'Оценки закрыты. Чтобы открыть их, обратитесь к администрации.') }) : null;
    return panel(title, actions, [lockNote, el('div', { className: 'j-toolbar' }, [searchBox(), filterChips(sum)]), scale, el('div', { className: 'j-table-wrap is-plain-m' }, [table]), noResults()]);
  }

  // --- Section: workload (Окуу жүктөмү + Сааттардын сеткасы) ---
  function renderWorkload(c) {
    const u = targetUser();
    const w = c.workload;
    const H = { type: L('Сабактын түрү', 'Вид занятий'), plan: L('Окуу планы боюнча', 'По учебному плану'), done: L('Аткарылышы', 'Выполнено') };
    const wRow = (n, label, planKey, doneKey) => el('tr', {}, [
      el('td', { className: 'j-rnum', textContent: n }),
      el('td', { className: 'is-wide', textContent: label }),
      el('td', { dataset: { label: H.plan } }, [numIn(w, planKey, { zero: true, aria: H.plan })]),
      el('td', { dataset: { label: H.done } }, doneKey && doneKey.startsWith('calc:') ? [el('span', { className: 'j-calc', dataset: { calc: doneKey.slice(5) } }), el('small', { className: 'j-muted', textContent: L(' темалардан', ' из тем') })] : doneKey ? [numIn(w, doneKey, { zero: true, aria: H.done })] : [el('span', { className: 'j-calc', dataset: { calc: 'cons-done' } }), el('small', { className: 'j-muted', textContent: L(' авто', ' авто') })]),
    ]);
    const t1 = el('table', { className: 'j-table j-rtable j-wl-table' }, [
      el('thead', {}, [el('tr', {}, [el('th', { textContent: '№' }), el('th', { textContent: H.type }), el('th', { textContent: H.plan }), el('th', { textContent: H.done })])]),
      el('tbody', {}, [
        wRow('1', L('Дарс / Лекция', 'Лекция'), 'lecturePlan', topicsHaveHours(c) ? 'calc:disc-lec-sum' : 'lectureDone'),
        wRow('2', L('Практикалык сабак', 'Практическое занятие'), 'practicalPlan', topicsHaveHours(c) ? 'calc:disc-pr-sum' : 'practicalDone'),
        wRow('3', L('Курсту жетектөө', 'Руководство курсом'), 'leadershipPlan', 'leadershipDone'),
        wRow('4', L('Консультация (2 угуучу мугалимге — 1 саат)', 'Консультация (на 2 слушателей-учителей — 1 час)'), 'consultationPlan', null),
      ]),
      el('tfoot', {}, [el('tr', { className: 'is-total' }, [el('td', { colspan: '2', className: 'is-wide', textContent: L('Жалпы', 'Итого') }), el('td', { dataset: { label: H.plan, calc: 'wl-plan-total' } }), el('td', { dataset: { label: H.done, calc: 'wl-done-total' } })])]),
    ]);
    const p1 = panel(L('Окуу жүктөмүн аткаруу', 'Выполнение учебной нагрузки'), [btn(L('Темалардан алуу', 'Взять из тем'), {
      icon: 'i-refresh',
      title: L('Лекция/практика сааттарын жана сетканы «Темалар» бөлүмүнөн эсептейт', 'Посчитать часы и сетку из раздела «Темы»'),
      onClick: () => {
        const st = computeStats(c);
        w.lectureDone = st.discLecSum;
        w.practicalDone = st.discPrSum;
        const map = new Map();
        for (const d of c.disciplines) {
          if (!d.topic && !d.lecHours && !d.prHours) continue;
          const tName = String(d.teacher || '').trim() || c.curator || u?.fullName || '';
          const prev = map.get(tName) || { teacher: tName, lec: 0, pr: 0, mon: 0 };
          prev.lec += numOrZero(d.lecHours);
          prev.pr += numOrZero(d.prHours);
          map.set(tName, prev);
        }
        if (map.size) c.hoursGrid = [...map.values()].map((x, i) => ({ id: 'hg_' + (i + 1) + '_' + Date.now(), ...x }));
        touchSave(true);
        renderSection();
        toast(L('Сааттар эсептелди ✓', 'Часы пересчитаны ✓'));
      },
    })], el('div', { className: 'j-table-wrap is-plain-m' }, [t1]));
    const HG = { teacher: L('Окутуучунун аты-жөнү', 'Ф.И.О. преподавателя'), lec: L('Лек.', 'Лек.'), pr: L('Практ.', 'Практ.'), mon: L('Монитор.', 'Монитор.'), all: L('Жалпы', 'Всего') };
    const t2 = el('table', { className: 'j-table j-rtable j-grid-table' }, [
      el('thead', {}, [el('tr', {}, [el('th', { textContent: '№' }), el('th', { textContent: HG.teacher }), el('th', { textContent: HG.lec }), el('th', { textContent: HG.pr }), el('th', { textContent: HG.mon }), el('th', { textContent: HG.all }), el('th', {})])]),
      el('tbody', {}, c.hoursGrid.map((r, i) => el('tr', {}, [
        el('td', { className: 'j-rnum', textContent: String(i + 1) }),
        el('td', { className: 'is-wide', dataset: { label: HG.teacher } }, [el('input', { className: 'j-cell-input', value: r.teacher || '', onInput: (e) => { r.teacher = e.target.value; touchSave(); } })]),
        el('td', { dataset: { label: HG.lec } }, [numIn(r, 'lec', { aria: HG.lec })]),
        el('td', { dataset: { label: HG.pr } }, [numIn(r, 'pr', { aria: HG.pr })]),
        el('td', { dataset: { label: HG.mon } }, [numIn(r, 'mon', { aria: HG.mon })]),
        el('td', { dataset: { label: HG.all } }, [el('b', { className: 'j-calc', dataset: { calc: 'grid-row-total-' + i } })]),
        el('td', { className: 'j-row-actions' }, [c.hoursGrid.length > 1 ? iconBtn('i-trash', L('Өчүрүү', 'Удалить'), () => { c.hoursGrid.splice(i, 1); touchSave(true); renderSection(); }, 'danger') : null]),
      ]))),
      el('tfoot', {}, [el('tr', { className: 'is-total' }, [
        el('td', { colspan: '2', className: 'is-wide', textContent: L('Жалпы', 'Итого') }),
        el('td', { dataset: { label: HG.lec, calc: 'grid-lec-sum' } }),
        el('td', { dataset: { label: HG.pr, calc: 'grid-pr-sum' } }),
        el('td', { dataset: { label: HG.mon, calc: 'grid-mon-sum' } }),
        el('td', { dataset: { label: HG.all, calc: 'grid-all-sum' } }),
        el('td', { className: 'j-hide-m' }),
      ])]),
    ]);
    const p2 = panel(L('Сааттардын сеткасы', 'Сетка часов'), [btn(L('Окутуучу', 'Преподаватель'), { icon: 'i-plus', onClick: () => { c.hoursGrid.push({ id: 'hg_' + Date.now(), teacher: '', lec: '', pr: '', mon: '' }); touchSave(true); renderSection(); } })], el('div', { className: 'j-table-wrap is-plain-m' }, [t2]));
    return el('div', { className: 'j-stack' }, [p1, p2]);
  }

  // --- Section: live synchronous report ---
  function renderReport(c) {
    const l = getLang();
    const w = c.workload;
    const kpi = (key, label) => el('div', { className: 'j-stat', dataset: { rkBox: key, tone: 'neutral' } }, [el('b', { dataset: { rk: key }, textContent: '—' }), el('span', { textContent: label })]);
    const head = el('div', { className: 'j-live-badge', role: 'status' }, [el('span', { className: 'j-live-dot', 'aria-hidden': 'true' }), el('span', { dataset: { rk: 'live' } })]);
    const kpis = el('div', { className: 'j-stats j-report-kpis' }, [
      kpi('count', L('Угуучу мугалимдер саны', 'Слушателей-учителей')),
      kpi('avgPct', L('Орточо катышуу', 'Ср. посещаемость')),
      kpi('hours', L('Өтүлгөн сааттар', 'Проведено часов')),
      kpi('cert', L('Сертификатка даяр', 'Готовы к сертификату')),
      kpi('avgScore', L('Орточо балл', 'Средний балл')),
    ]);
    const pOver = panel(L('Отчёт — синхрондуу', 'Отчёт — синхронно'), [
      btn('Excel (.xlsx)', { icon: 'i-download', onClick: () => downloadUserXlsx(targetUser()) }),
      btn(L('Расмий отчётту басып чыгаруу (A4)', 'Печать отчёта (A4)'), { kind: 'primary', icon: 'i-print', onClick: () => { buildPrintSheet(); setTimeout(() => window.print(), 60); } }),
    ], [head, kpis], { sub: L('Журналда ар бир өзгөрүү (белги, угуучу мугалим, тема, балл, дата) бул жерде дароо эсептелет.', 'Любое изменение в журнале (отметка, слушатель-учитель, тема, балл, дата) сразу пересчитывается здесь.') });

    const dRow = (d) => el('tr', {}, [
      el('th', { scope: 'row', textContent: l === 'ru' ? d.shortRu : d.shortKy }),
      el('td', {}, [el('input', { type: 'number', min: '0', inputmode: 'numeric', className: 'j-cell-input is-num', value: c.districtsPlan[d.key] ?? '', placeholder: '0', 'aria-label': (l === 'ru' ? d.shortRu : d.shortKy) + ' — план', onInput: (e) => { c.districtsPlan[d.key] = e.target.value === '' ? '' : Number(e.target.value); touchSave(); } })]),
      el('td', { className: 'j-num', dataset: { rk: 'dd-' + d.key } }),
      el('td', { className: 'j-num', dataset: { rk: 'dp-' + d.key } }),
    ]);
    const dTable = el('table', { className: 'j-table j-dist-table' }, [
      el('thead', {}, [el('tr', {}, [el('th', { textContent: L('Аймак / район', 'Регион / район') }), el('th', { textContent: 'План' }), el('th', { textContent: L('Аткарылышы', 'Выполнено') }), el('th', { textContent: '%' })])]),
      el('tbody', {}, [
        el('tr', { className: 'j-group-row' }, [el('th', { colspan: '4', textContent: L('Бишкек ш.', 'г. Бишкек') })]),
        ...DISTRICTS.slice(0, 4).map(dRow),
        el('tr', { className: 'j-group-row' }, [el('th', { colspan: '4', textContent: L('Чүй облусу', 'Чуйская область') })]),
        ...DISTRICTS.slice(4).map(dRow),
      ]),
      el('tfoot', {}, [el('tr', { className: 'is-total' }, [el('th', { textContent: L('Бардыгы', 'Итого') }), el('td', { className: 'j-num', dataset: { rk: 'dist-plan' } }), el('td', { className: 'j-num', dataset: { rk: 'dist-done' } }), el('td', { className: 'j-num', dataset: { rk: 'dist-pct' } })])]),
    ]);
    const pDist = panel(L('Аймактар боюнча план жана аткарылышы', 'План и факт по районам'), null, [
      el('p', { className: 'j-note', textContent: L('«Аткарылышы» угуучу мугалимдердин районунан автоматтык саналат. Планды ушул жерден жазсаңыз болот.', '«Выполнено» считается автоматически по району слушателей-учителей. План можно вводить здесь.') }),
      el('div', { className: 'j-table-wrap j-dist-wrap' }, [dTable]),
    ]);

    const wRow = (label, plan, doneKey, note) => el('tr', {}, [el('th', { scope: 'row', textContent: label }), el('td', { className: 'j-num', dataset: { rk: plan } }), el('td', { className: 'j-num', dataset: { rk: doneKey } }), el('td', { className: 'j-muted', textContent: note || '' })]);
    const wTable = el('table', { className: 'j-table j-wl-report' }, [
      el('thead', {}, [el('tr', {}, [el('th', { textContent: L('Сабактын түрү', 'Вид занятий') }), el('th', { textContent: 'План' }), el('th', { textContent: L('Аткарылышы', 'Выполнено') }), el('th', { textContent: L('Булагы', 'Источник') })])]),
      el('tbody', {}, [
        wRow(L('Лекция', 'Лекция'), 'wl-lec-plan', 'wl-lec', L('Темалардан', 'Из тем')),
        wRow(L('Практикалык сабак', 'Практика'), 'wl-pr-plan', 'wl-pr', L('Темалардан', 'Из тем')),
        wRow(L('Курсту жетектөө', 'Руководство курсом'), 'wl-lead-plan', 'wl-lead', L('Жүктөм бөлүмүнөн', 'Из «Нагрузки»')),
        wRow(L('Консультация', 'Консультация'), 'wl-cons-plan', 'wl-cons', L('2 угуучу мугалимге — 1 саат', '1 ч на 2 слушателей-учителей')),
      ]),
      el('tfoot', {}, [el('tr', { className: 'is-total' }, [el('th', { textContent: L('Жалпы', 'Итого') }), el('td', { className: 'j-num', dataset: { rk: 'wl-plan' } }), el('td', { className: 'j-num', dataset: { rk: 'wl-done' } }), el('td', {})])]),
    ]);
    const lv = (key, label) => el('div', { className: 'j-level-row', dataset: { level: key } }, [el('span', { className: 'j-level-name', textContent: label }), el('div', { className: 'j-level-bar' }, [el('i', { dataset: { rkBar: key } })]), el('b', { dataset: { rk: 'lv-' + key } })]);
    const pWl = panel(L('Окуу жүктөмү', 'Учебная нагрузка'), null, el('div', { className: 'j-table-wrap' }, [wTable]));
    const pLv = panel(L('Өздөштүрүү деңгээли', 'Уровень освоения'), null, el('div', { className: 'j-levels' }, [
      lv('excellent', L('85+ Жогорку', '85+ Высокий')),
      lv('good', L('70–84 Жакшы', '70–84 Хороший')),
      lv('satisfactory', L('50–69 Орточо', '50–69 Средний')),
      lv('poor', L('<50 Төмөн', '<50 Низкий')),
      lv('empty', L('Баа коюла элек', 'Без оценки')),
    ]));
    w.leadershipDone = w.leadershipDone ?? 0;
    return el('div', { className: 'j-stack', id: 'j-report' }, [pOver, el('div', { className: 'j-report-cols' }, [pWl, pLv]), pDist]);
  }
  function fillReport(c, st, sum) {
    const host = document.querySelector('#j-report');
    if (!host) return;
    const w = c.workload;
    const ma = minAtt(c);
    const put = (k, v) => { for (const n of host.querySelectorAll('[data-rk="' + k + '"]')) n.textContent = String(v); };
    const tone = (k, t) => { for (const n of host.querySelectorAll('[data-rk-box="' + k + '"]')) n.dataset.tone = t; };
    const t = c.updatedAt ? new Date(c.updatedAt) : new Date();
    const hh = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ':' + String(t.getSeconds()).padStart(2, '0');
    put('live', L('Синхрондуу жаңыланууда • Акыркы өзгөрүү: ', 'Синхронно обновляется • Последнее изменение: ') + hh);
    const lecDone = topicsHaveHours(c) ? st.discLecSum : numOrZero(w.lectureDone);
    const prDone = topicsHaveHours(c) ? st.discPrSum : numOrZero(w.practicalDone);
    put('count', sum.count);
    put('avgPct', sum.avgPct === null ? '—' : sum.avgPct + '%');
    tone('avgPct', sum.avgPct === null ? 'neutral' : sum.avgPct >= ma ? 'good' : sum.avgPct >= ma - 20 ? 'warn' : 'bad');
    put('hours', Math.round((lecDone + prDone + st.consDone) * 10) / 10);
    put('cert', sum.certReady + '/' + sum.count);
    tone('cert', sum.certReady ? 'good' : 'neutral');
    put('avgScore', sum.avgScore === null ? '—' : sum.avgScore);
    let pTot = 0; let dTot = 0;
    for (const d of DISTRICTS) {
      const p = numOrZero(c.districtsPlan[d.key]); const dn = numOrZero(c.districtsDone[d.key]);
      pTot += p; dTot += dn;
      put('dd-' + d.key, dn);
      put('dp-' + d.key, p ? Math.round((dn / p) * 100) + '%' : '—');
    }
    put('dist-plan', pTot); put('dist-done', st.distDoneTotal); put('dist-pct', pTot ? Math.round((st.distDoneTotal / pTot) * 100) + '%' : '—');
    put('wl-lec-plan', numOrZero(w.lecturePlan)); put('wl-lec', lecDone);
    put('wl-pr-plan', numOrZero(w.practicalPlan)); put('wl-pr', prDone);
    put('wl-lead-plan', numOrZero(w.leadershipPlan)); put('wl-lead', numOrZero(w.leadershipDone));
    put('wl-cons-plan', numOrZero(w.consultationPlan)); put('wl-cons', st.consDone);
    put('wl-plan', st.wlPlanTotal); put('wl-done', Math.round((lecDone + prDone + numOrZero(w.leadershipDone) + st.consDone) * 10) / 10);
    const counts = { excellent: 0, good: 0, satisfactory: 0, poor: 0, empty: 0 };
    for (const r of sum.rows) counts[r.grade.level] = (counts[r.grade.level] || 0) + 1;
    for (const k of Object.keys(counts)) {
      put('lv-' + k, counts[k]);
      for (const b of host.querySelectorAll('[data-rk-bar="' + k + '"]')) b.style.width = (sum.count ? Math.round((counts[k] / sum.count) * 100) : 0) + '%';
    }
  }

  // --- Subjects: selects, header badge, admin filter ---
  function subjectLabel(id) {
    if (id === 'all') return getLang() === 'ru' ? 'Все предметы' : 'Бардык предметтер';
    const x = SUBJECTS.find((v) => v.id === id);
    return x ? (getLang() === 'ru' ? x.ru : x.ky) : (getLang() === 'ru' ? 'Предмет не выбран' : 'Предмет тандалган эмес');
  }
  function subjectOptions(sel, placeholder, withAll) {
    const cur = sel.value;
    sel.replaceChildren(
      el('option', { value: '', textContent: placeholder }),
      ...(withAll ? [el('option', { value: 'all', textContent: subjectLabel('all') })] : []),
      ...SUBJECTS.map((x) => el('option', { value: x.id, textContent: getLang() === 'ru' ? x.ru : x.ky })),
    );
    if (cur) sel.value = cur;
  }
  function fillSubjectSelects() {
    const ph = getLang() === 'ru' ? '— Выберите предмет —' : '— Предметти тандаңыз —';
    const enr = document.querySelector('#enroll-subject');
    if (enr) {
      subjectOptions(enr, ph, false);
      if (!enr.dataset.wired) { enr.dataset.wired = '1'; enr.addEventListener('change', () => refreshEnrollmentCourses()); }
    }
  }
  function openSubjectPicker(u) {
    const sel = el('select', {});
    subjectOptions(sel, getLang() === 'ru' ? '— Выберите предмет —' : '— Предметти тандаңыз —', false);
    openDialog({
      title: L('Предметиңизди тандаңыз', 'Выберите ваш предмет'),
      body: el('div', { className: 'j-form' }, [el('p', { className: 'j-confirm-text', textContent: L('Ар бир мугалим өз предметинин журналында гана иштейт. Курстарыңыз ушул предметке бекитилет.', 'Каждый преподаватель работает только в журнале своего предмета. Ваши курсы будут закреплены за ним.') }), field(L('Предмет / Багыт', 'Предмет / Направление'), sel)]),
      actions: [{ label: L('Сактоо', 'Сохранить'), kind: 'primary', onClick: () => {
        if (!isRealSubject(sel.value)) { toast(L('Предметти тандаңыз', 'Выберите предмет'), 'warn'); return false; }
        u.subjectId = sel.value;
        for (const c of u.courses || []) if (!c.subjectId) c.subjectId = sel.value;
        activeCourseIdx = 0;
        touchSave(true);
        renderWorkspace();
        return true;
      } }],
    });
  }
  function renderSubjectBar(logged, shown) {
    const badge = document.querySelector('#teacher-subject');
    const filter = document.querySelector('#admin-subject-filter');
    const isAdmin = logged.role === 'admin';
    if (badge) {
      badge.hidden = false;
      badge.textContent = L('Предмет: ', 'Предмет: ') + (isAdmin && !inspectingUserKey ? subjectLabel(adminSubjectFilter) : subjectLabel(shown.subjectId));
    }
    if (filter) {
      filter.hidden = !isAdmin;
      if (isAdmin) {
        subjectOptions(filter, subjectLabel('all'), false);
        filter.options[0].value = 'all';
        filter.value = adminSubjectFilter;
        if (!filter.dataset.wired) { filter.dataset.wired = '1'; filter.addEventListener('change', () => { adminSubjectFilter = filter.value || 'all'; activeCourseIdx = 0; renderWorkspace(); }); }
      }
    }
    if (!isAdmin && !isRealSubject(logged.subjectId) && !document.querySelector('dialog[open]')) setTimeout(() => openSubjectPicker(logged), 50);
  }

  // --- Printable official journal (A4 landscape) ---
  function buildPrintSheet() {
    const host = document.querySelector('#print-sheet');
    const c = C();
    if (!host || !c) return;
    const cfg = window.CHYI_JOURNAL_CONFIG || {};
    const sum = courseSummary(c);
    const st = computeStats(c);
    const w = c.workload;
    const T = (tag, txt, cls) => el(tag, { className: cls, textContent: txt });
    const tbl = (heads, rows, cls) => el('table', { className: 'j-print-table ' + (cls || '') }, [
      el('thead', {}, [el('tr', {}, heads.map((h) => el('th', { textContent: String(h) })))]),
      el('tbody', {}, rows.map((r) => el('tr', {}, r.map((v) => el('td', { textContent: v === undefined || v === null ? '' : String(v) }))))),
    ]);
    const discs = c.disciplines.filter((r) => r.date || r.topic || r.lecHours !== '' || r.prHours !== '');
    host.replaceChildren(
      el('div', { className: 'j-print-page j-print-cover' }, [
        T('p', cfg.ministryKy || 'КЫРГЫЗ РЕСПУБЛИКАСЫНЫН АГАРТУУ МИНИСТРЛИГИ', 'j-pc-min'),
        T('p', cfg.instituteKy || 'Чүй облустук билим берүү институту', 'j-pc-inst'),
        T('p', cfg.ministryRu || 'МИНИСТЕРСТВО ПРОСВЕЩЕНИЯ КЫРГЫЗСКОЙ РЕСПУБЛИКИ', 'j-pc-min'),
        T('p', cfg.instituteRu || 'Чуйский областной институт образования', 'j-pc-inst'),
        T('h1', 'ОКУУ САБАКТАРЫН ЭСЕПКЕ АЛУУ ЖУРНАЛЫ'),
        T('p', 'ЖУРНАЛ УЧЕТА ГРУППОВЫХ ЗАНЯТИЙ', 'j-pc-sub'),
        T('p', c.courseTitle || '____________________________________________', 'j-pc-course'),
        T('p', '(курстун аталышы – название курса)', 'j-pc-cap'),
        T('p', (c.tabName || '') + ' · ' + fmtDMY(c.startDate) + ' – ' + fmtDMY(c.endDate), 'j-pc-dates'),
        T('p', 'Тайпанын куратору / Куратор группы: ' + (c.curator || '______________________'), 'j-pc-cur'),
        T('p', c.cityYear || cfg.defaultCityYear || '', 'j-pc-city'),
      ]),
      el('div', { className: 'j-print-page' }, [
        T('h2', 'УГУУЧУ МУГАЛИМДЕРДИ ЭСЕПКЕ АЛУУ / УЧЁТ СЛУШАТЕЛЕЙ-УЧИТЕЛЕЙ'),
        tbl(['№', 'А.А.А. / Ф.И.О.', ...c.dates.map(fmtDM), 'Катышты'], c.listeners.map((s, i) => [i + 1, s.name, ...c.dates.map((_, di) => s.marks[di] || ''), sum.rows[i].present + '/' + sum.heldCount]), 'is-att'),
        T('p', '+ катышты · ж жок · с себептүү', 'j-print-note'),
      ]),
      el('div', { className: 'j-print-page' }, [
        T('h2', 'БАГЫТТАРДЫН АТАЛЫШТАРЫ / НАЗВАНИЕ НАПРАВЛЕНИЙ'),
        tbl(['Күнү / Дата', 'Дисциплинанын мазмуну / Название дисциплин', 'Лек', 'Пр.', 'Окутуучунун аты-жөнү', 'Колу'], [...discs.map((r) => [fmtDMY(r.date), r.topic, r.lecHours, r.prHours, r.teacher, r.signed]), ['', 'Жалпы саат', st.discLecSum, st.discPrSum, '', '']], 'is-topics'),
      ]),
      el('div', { className: 'j-print-page' }, [
        T('h2', 'ЖЫЙЫНТЫКТООЧУ БАРАКЧА / ИТОГОВАЯ ВЕДОМОСТЬ'),
        tbl(['№', 'Угуучу мугалимдин А.А.А.', 'Тестирлөө', 'Конспект', 'Жалпы балл', 'Өздөштүрүү деңгээли'], c.listeners.map((s, i) => { const g = evalGrade(s); return [i + 1, s.name, s.testScore, s.lessonScore, g.score, g.score === '' ? '' : g.label]; })),
        T('h2', 'ОКУУ ЖҮКТӨМҮН АТКАРУУ ТУУРАЛУУ ОТЧЕТ / ОТЧЕТ О ВЫПОЛНЕНИИ УЧЕБНОЙ НАГРУЗКИ'),
        tbl(['№', 'Сабактын түрү / Виды занятий', 'Окуу планы боюнча', 'Аткарылышы'], [[1, 'Дарс / Лекция', w.lecturePlan, w.lectureDone], [2, 'Практикалык сабак', w.practicalPlan, w.practicalDone], [3, 'Курсту жетектөө', w.leadershipPlan, w.leadershipDone], [4, 'Консультация (2 угуучу мугалимге — 1 саат)', w.consultationPlan, st.consDone], ['', 'Жалпы / Итого', st.wlPlanTotal, st.wlDoneTotal]]),
        T('h2', 'УГУУЧУ МУГАЛИМДЕРДИН КАТЫШУУСУНУН ЖАЛПЫ ТАБЛИЦАСЫ'),
        tbl(['', ...DISTRICTS.map((d) => d.shortKy), 'Бардыгы'], [['План', ...DISTRICTS.map((d) => c.districtsPlan[d.key] ?? ''), st.distPlanTotal], ['Аткарылышы', ...DISTRICTS.map((d) => c.districtsDone[d.key] ?? ''), st.distDoneTotal]], 'is-dist'),
        T('h2', 'ОКУУ ЖҮКТӨМДӨРҮНҮН АТКАРЫЛЫШЫ БОЮНЧА СААТТАРДЫН СЕТКАСЫ'),
        tbl(['№', 'Окутуучунун аты-жөнү', 'лек.', 'практ.', 'монитор.', 'Жалпы'], [...c.hoursGrid.map((r, i) => [i + 1, r.teacher, r.lec, r.pr, r.mon, numOrZero(r.lec) + numOrZero(r.pr) + numOrZero(r.mon)]), ['', 'Жалпы', st.gridLecSum, st.gridPrSum, st.gridMonSum, st.gridAllSum]]),
        el('div', { className: 'j-signoff-box' }, [T('span', cfg.deputyTitleKy || 'Директордун окуу-методикалык иштер боюнча орун басары'), T('span', '_______________   ' + (c.deputyName || cfg.defaultDeputyName || ''))]),
      ]),
    );
  }

  // --- Autosave + live calculations ---
  function touchSave(immediate = false) {
    const u = targetUser();
    if (u) u.updatedAt = new Date().toISOString();
    const ac = activeCourse();
    if (ac) ac.updatedAt = new Date().toISOString();
    saveDb();
    if (u) markDirty(u.username);
    setSyncBadge(isCloudActive() ? 'saving' : 'local');
    updateLiveCalcs();
    clearTimeout(pushTimer);
    if (immediate) flushPush();
    else pushTimer = setTimeout(flushPush, 600);
  }
  function renderStats(sum) {
    const host = document.querySelector('#j-stats');
    const c = activeCourse();
    if (!host || !c) return;
    const ma = minAtt(c);
    const pill = (val, label, tone) => el('div', { className: 'j-stat', dataset: { tone: tone || 'neutral' } }, [el('b', { textContent: val }), el('span', { textContent: label })]);
    host.replaceChildren(
      pill(String(sum.count), L('Угуучу мугалимдер', 'Слушатели-учителя')),
      pill(sum.avgPct === null ? '—' : sum.avgPct + '%', L('Орточо катышуу', 'Ср. посещаемость'), sum.avgPct === null ? 'neutral' : sum.avgPct >= ma ? 'good' : sum.avgPct >= ma - 20 ? 'warn' : 'bad'),
      pill(sum.heldCount + '/' + sum.total, L('Өткөн күндөр', 'Проведено дней')),
      pill(String(sum.certReady), L('Сертификатка даяр', 'Готовы к сертификату'), sum.certReady ? 'good' : 'neutral'),
      pill(String(sum.atRisk), L('Көп калтыргандар', 'Много пропусков'), sum.atRisk ? 'bad' : 'neutral'),
      pill(sum.avgScore === null ? '—' : String(sum.avgScore), L('Орточо балл', 'Средний балл')),
    );
  }
  function updateLiveCalcs() {
    const c = C();
    if (!c) return;
    const st = computeStats(c);
    const set = (name, val) => { for (const n of document.querySelectorAll('[data-calc="' + name + '"]')) n.textContent = String(val); };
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
    c.hoursGrid.forEach((r, i) => set('grid-row-total-' + i, numOrZero(r.lec) + numOrZero(r.pr) + numOrZero(r.mon)));

    const sum = courseSummary(c);
    renderStats(sum);
    set('disc-count', c.disciplines.filter((d) => !isEmptyTopic(d)).length);
    set('disc-all-sum', st.discLecSum + st.discPrSum);
    fillReport(c, st, sum);
    c.listeners.forEach((s, i) => {
      const r = sum.rows[i];
      const sel = (attr) => document.querySelectorAll('[' + attr + '="' + cssId(s.id) + '"]');
      for (const p of sel('data-row-stat')) {
        p.dataset.tone = r.tone;
        p.textContent = r.pct === null ? '—' : r.pct + '%';
        p.title = L('Катышты: ' + r.present + ' / ' + r.heldCount + ' күн · Жок: ' + r.absent + ' · Себептүү: ' + r.excused, 'Был: ' + r.present + ' / ' + r.heldCount + ' дн. · Нет: ' + r.absent + ' · Уваж.: ' + r.excused);
      }
      for (const p of sel('data-present-for')) p.textContent = r.heldCount ? ' ' + r.present + '/' + r.heldCount : '';
      for (const p of sel('data-grade-for')) {
        p.dataset.level = r.grade.level;
        p.textContent = r.grade.score === '' ? '—' : r.grade.score + ' · ' + r.grade.label;
      }
      for (const p of sel('data-total-for')) { const a = autoScore(s); p.placeholder = a === '' ? L('авто', 'авто') : String(a); }
      for (const p of sel('data-cert-for')) {
        p.dataset.tone = r.certReady ? 'good' : r.atRisk ? 'bad' : 'neutral';
        p.textContent = r.certReady ? '✓ ' + L('Даяр', 'Готов') : r.atRisk ? '! ' + L('Көп калтырган', 'Пропуски') : L('Процессте', 'В процессе');
      }
    });
    const n = c.listeners.length;
    c.dates.forEach((_, di) => {
      let pr = 0; let ab = 0; let ex = 0; let un = 0;
      for (const s of c.listeners) {
        const k = markKind(s.marks[di]);
        if (k === 'present') pr += 1; else if (k === 'absent') ab += 1; else if (k === 'excused') ex += 1; else un += 1;
      }
      for (const x of document.querySelectorAll('[data-col-count="' + di + '"]')) x.textContent = sum.held[di] ? pr + '/' + n : '';
      for (const th of document.querySelectorAll('[data-day-th="' + di + '"]')) th.classList.toggle('is-held', sum.held[di]);
      for (const p of document.querySelectorAll('[data-dp="' + di + '"]')) p.dataset.state = dayState(c, di);
      for (const x of document.querySelectorAll('[data-day-summary="' + di + '"]')) {
        x.replaceChildren(
          el('span', { dataset: { kind: 'present' }, textContent: '✓ ' + L('Катышты', 'Был') + ': ' + pr }),
          el('span', { dataset: { kind: 'absent' }, textContent: 'ж ' + L('Жок', 'Нет') + ': ' + ab }),
          el('span', { dataset: { kind: 'excused' }, textContent: 'с ' + L('Себептүү', 'Уваж.') + ': ' + ex }),
          el('span', { dataset: { kind: '' }, textContent: '· ' + L('Белгиленбеген', 'Не отмечено') + ': ' + un }),
        );
      }
    });
    for (const b of document.querySelectorAll('[data-chip]')) {
      const k = b.dataset.chip;
      b.textContent = String(k === 'risk' ? sum.atRisk : k === 'ready' ? sum.certReady : sum.count);
    }
  }

  // --- Course tabs & header ---
  function renderCourseTabs() {
    const u = targetUser();
    const bar = document.querySelector('#course-tabs-bar');
    if (!u || !bar) return;
    const nodes = visibleCourses(u).map((c, idx) => {
      const cnt = (c.listeners || []).length;
      return el('button', {
        type: 'button',
        className: 'j-course-tab',
        role: 'tab',
        'aria-selected': String(idx === activeCourseIdx),
        title: c.courseTitle || c.tabName || '',
        dataset: { status: c.status === 'completed' ? 'completed' : 'active' },
        onClick: () => { activeCourseIdx = idx; activeDayIdx = -1; searchQuery = ''; listFilter = 'all'; renderWorkspace(); },
      }, [
        el('span', { className: 'j-tab-name', textContent: c.courseTitle && /^\d+ курс$/.test(c.tabName || '') ? c.courseTitle : (c.tabName || (idx + 1) + ' курс') }),
        c.courseTitle && !/^\d+ курс$/.test(c.tabName || '') ? el('span', { className: 'j-tab-title', textContent: c.courseTitle }) : null,
        cnt ? el('span', { className: 'j-tab-count', textContent: String(cnt) }) : null,
      ]);
    });
    if (nodes.length) {
      nodes.push(el('button', {
        type: 'button',
        className: 'j-course-tab j-course-add',
        textContent: jt('addCourseBtn'),
        onClick: startNewCourse,
      }));
    }
    bar.replaceChildren(...nodes);
    centerChild(bar, bar.querySelector('[aria-selected="true"]'));
  }
  function renderCourseHeader() {
    const host = document.querySelector('#course-meta-bar');
    const c = C();
    if (!host || !c) return;
    const done = c.status === 'completed';
    const range = isIso(c.startDate) || isIso(c.endDate) ? fmtDMY(c.startDate) + ' – ' + fmtDMY(c.endDate) : '';
    host.replaceChildren(
      el('div', { className: 'j-course-head' }, [
        el('div', { className: 'j-course-titlebox' }, [
          el('div', { className: 'j-course-eyebrow' }, [
            el('span', { textContent: c.tabName || '' }),
            el('span', { className: 'j-status-pill', dataset: { status: done ? 'completed' : 'active' }, textContent: done ? jt('courseDone') : jt('courseActive') }),
          ]),
          el('h2', { className: c.courseTitle ? '' : 'is-placeholder', textContent: c.courseTitle || L('Курстун аталышын жазыңыз', 'Укажите название курса') }),
          el('p', { className: 'j-course-sub' }, [
            c.curator ? el('span', { textContent: L('Куратор: ', 'Куратор: ') + c.curator }) : null,
            range ? el('span', { textContent: range }) : null,
            el('span', { textContent: L(c.dates.length + ' сабак күнү', c.dates.length + ' дн. занятий') }),
          ]),
        ]),
        btn(L('Курс маалыматы', 'Данные курса'), { icon: 'i-edit', onClick: () => openCourseDialog(c) }),
      ]),
      el('div', { className: 'j-stats', id: 'j-stats' }),
    );
  }

  function renderNoCourses() {
    const u = targetUser();
    const filtered = isAdminSession() && adminSubjectFilter !== 'all' && (u?.courses || []).length > 0;
    return el('section', { className: 'j-panel jr-no-courses' }, [
      el('div', { className: 'j-empty-state j-empty-rich' }, [
        el('strong', { textContent: filtered ? L('Бул предметте курс жок', 'По этому предмету курсов нет') : L('Азырынча курс жок', 'Курсов пока нет') }),
        el('p', { textContent: L('«+ Жаңы курс» баскычын басып, курстун аталышын жана даталарын жазыңыз. Андан кийин угуучу мугалимдерди кошо аласыз.', 'Нажмите «+ Новый курс» и укажите название и даты курса. После этого можно добавить слушателей-учителей.') }),
        el('div', { className: 'j-empty-actions' }, [
          el('button', { type: 'button', className: 'button primary jr-new-course', textContent: jt('addCourseBtn'), onClick: startNewCourse }),
        ]),
      ]),
    ]);
  }

  function renderSection() {
    const host = document.querySelector('#section-content');
    const c = C();
    if (host && !c && targetUser()) {
      closeMenu();
      host.replaceChildren(renderNoCourses());
      return;
    }
    if (!host || !c) return;
    closeMenu();
    if (!SECTIONS.includes(activeSection)) activeSection = 'attendance';
    for (const b of document.querySelectorAll('#section-nav .j-section-btn')) {
      b.setAttribute('aria-selected', String(b.dataset.section === activeSection));
    }
    const map = { attendance: renderAttendance, listeners: renderListeners, topics: renderTopics, exam: renderExam, workload: renderWorkload, report: renderReport };
    host.replaceChildren(map[activeSection](c));
    updateLiveCalcs();
    applyFilter();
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
        el('p', { textContent: `${u.position || ''} (${u.username}) · ${subjectLabel(u.subjectId)}` }),
        el('p', { textContent: l === 'ru' ? `Курсов: ${u.courses.length} · Слушателей-учителей: ${listenersSum} · Часов: ${hoursSum}` : `Курстар: ${u.courses.length} · Угуучу мугалим: ${listenersSum} · Саат: ${hoursSum}` }),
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
    const wsv = document.querySelector('#workspace-view');
    const logged = isPublicEnrollHost ? null : (db.users[currentUserKey] || null);
    document.body.classList.toggle('j-has-ws', Boolean(logged));
    if (isPublicEnrollHost) {
      if (auth) auth.hidden = false;
      if (wsv) wsv.hidden = true;
      closeMenu();
      refreshEnrollmentCourses();
      return;
    }
    if (!logged) {
      if (auth) auth.hidden = false;
      if (wsv) wsv.hidden = true;
      closeMenu();
      if (isLecturerHost && !window.__CHYI_JOURNAL_NO_REDIRECT__) {
        location.replace('index.html?tab=teacher');
      }
      return;
    }
    if (auth) auth.hidden = true;
    if (wsv) wsv.hidden = false;

    const shown = targetUser();
    const initials = (shown.fullName || 'М').split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    document.querySelector('#teacher-avatar').textContent = initials;
    document.querySelector('#teacher-display-name').textContent = shown.fullName;
    document.querySelector('#teacher-display-meta').textContent = [shown.position || '', L('Курстар: ', 'Курсов: ') + (shown.courses || []).length].filter(Boolean).join(' · ');

    const isAdmin = logged.role === 'admin';
    document.querySelector('#admin-panel-btn').hidden = !isAdmin;
    document.querySelector('#cloud-settings-btn').hidden = !isAdmin;
    renderSubjectBar(logged, shown);

    const ban = document.querySelector('#inspecting-banner');
    const btxt = document.querySelector('#inspecting-text');
    if (inspectingUserKey && inspectingUserKey !== currentUserKey) {
      ban.hidden = false;
      btxt.textContent = shown.fullName + ' · ';
    } else ban.hidden = true;

    const hasCourse = Boolean(activeCourse());
    wsv?.classList.toggle('jr-empty-courses', !hasCourse);
    if (!hasCourse) document.querySelector('#course-meta-bar')?.replaceChildren();
    renderCourseTabs();
    renderCourseHeader();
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
  let enrollToken = 0;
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

    fillSubjectSelects();
    const myToken = (enrollToken += 1);
    const enrollStatus = document.querySelector('#enroll-status');
    if (isCloudActive()) {
      selectCourse.replaceChildren(el('option', { value: '', textContent: jt('cloudCoursesLoading') }));
    }
    const allCourses = await apiFetchPublicCourses();
    if (myToken !== enrollToken) return; // a newer refresh (e.g. another subject) superseded this one
    if (enrollStatus && !enrollStatus.classList.contains('is-ok')) {
      enrollStatus.className = 'j-status-msg' + (lastPublicCoursesFailed ? ' is-error' : '');
      enrollStatus.textContent = lastPublicCoursesFailed ? jt('cloudCoursesFailed') : '';
    }
    const preCourseId = new URLSearchParams(location.search).get('course') || '';
    const subjSel = document.querySelector('#enroll-subject');
    if (preCourseId && subjSel && !subjSel.value) {
      const pre = allCourses.find((item) => preCourseId === item.courseId || preCourseId === `${item.teacherUsername}::${item.courseId}`);
      if (pre) subjSel.value = pre.subjectId || 'other';
    }
    const subj = subjSel?.value || '';
    const courses = subj ? allCourses.filter((item) => (item.subjectId || 'other') === subj) : [];
    if (!courses.length) {
      selectCourse.replaceChildren(el('option', { value: '', textContent: subj ? (l === 'ru' ? 'По этому предмету пока нет открытых курсов' : 'Бул предмет боюнча ачык курс азырынча жок') : (l === 'ru' ? 'Сначала выберите предмет' : 'Адегенде предметти тандаңыз') }));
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
    fillSubjectSelects();
    for (const node of document.querySelectorAll('[data-j]')) {
      const v = jt(node.dataset.j);
      if (v) node.textContent = v;
    }
    renderWorkspace();
  }

  function initEvents() {
    const tabLogin = document.querySelector('#tab-login-btn');
    const tabEnroll = document.querySelector('#tab-enroll-btn');
    const loginForm = document.querySelector('#login-form');
    const enrollForm = document.querySelector('#enroll-form');

    function showAuthTab(mode) {
      if (tabLogin) tabLogin.setAttribute('aria-selected', String(mode === 'login'));
      if (tabEnroll) tabEnroll.setAttribute('aria-selected', String(mode === 'enroll'));
      if (loginForm) loginForm.hidden = mode !== 'login';
      if (enrollForm) enrollForm.hidden = mode !== 'enroll';
      if (mode === 'enroll') refreshEnrollmentCourses();
    }

    tabLogin?.addEventListener('click', () => showAuthTab('login'));
    tabEnroll?.addEventListener('click', () => showAuthTab('enroll'));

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

      const keyNorm = username.toLowerCase();
      const findMatch = () => Object.values(db.users).find((u) => String(u.username || '').toLowerCase() === keyNorm || String(u.fullName || '').toLowerCase() === keyNorm);
      let pulled = true;
      if (isGasActive()) {
        // Always read the freshest teacher list from the cloud, so a teacher registered on another device can log in here.
        statusEl.textContent = jt('cloudChecking');
        pulled = await apiPullAllTeachers();
        statusEl.textContent = '';
      }
      const matched = findMatch();
      const blockMsg = matched && matched.pinHash === pinHash ? journalAccountBlockMessage(matched) : '';
      if (blockMsg) {
        statusEl.classList.add('is-error');
        statusEl.textContent = blockMsg;
        return;
      }
      if (!matched || matched.pinHash !== pinHash) {
        statusEl.classList.add('is-error');
        statusEl.textContent = (!pulled && isGasActive() && !matched) ? netMsg() : jt('invalidCreds');
        return;
      }
      currentUserKey = matched.username;
      inspectingUserKey = '';
      activeCourseIdx = 0;
      safeSet(SESSION_KEY, currentUserKey);
      renderWorkspace();
      startSyncLoop();
      if (dirtySet.size) flushPush();
    });

    let enrollBusy = false;
    wireForm(enrollForm, async () => {
      const statusEl = document.querySelector('#enroll-status');
      statusEl.className = 'j-status-msg';
      const [teacherUsername, courseId] = String(document.querySelector('#enroll-course').value || '').split('::');
      const fullName = document.querySelector('#enroll-fullname').value.trim();
      const district = document.querySelector('#enroll-district').value;
      const school = document.querySelector('#enroll-school').value.trim();
      const genderEl = document.querySelector('#enroll-gender');
      const gender = genderEl ? genderEl.value : '';
      if (!teacherUsername || !courseId || !fullName || !district || !school) return;
      if (genderEl && !gender) { statusEl.className = 'j-status-msg is-error'; statusEl.textContent = (typeof getLang === 'function' && getLang() === 'ru') ? 'Выберите пол.' : 'Жынысын тандаңыз.'; genderEl.focus(); return; }
      const subject = document.querySelector('#enroll-subject')?.value || '';
      const submitBtn = enrollForm.querySelector('[data-action="submit"]');
      if (enrollBusy) return;
      enrollBusy = true;
      if (submitBtn) submitBtn.disabled = true;
      statusEl.textContent = isCloudActive() ? jt('sending') : '';

      try {
        const res = await apiRegisterListener({ teacherUsername, courseId, fullName, district, school, subject, gender });
        statusEl.className = 'j-status-msg is-ok';
        statusEl.textContent = res.alreadyRegistered ? jt('enrollDuplicate') : jt('enrollOk');
        document.querySelector('#enroll-fullname').value = '';
        document.querySelector('#enroll-school').value = '';
        if (genderEl) genderEl.value = '';
      } catch (err) {
        statusEl.className = 'j-status-msg is-error';
        statusEl.textContent = err.message || netMsg();
      } finally {
        enrollBusy = false;
        if (submitBtn) submitBtn.disabled = false;
      }
    });

    document.querySelector('#section-nav')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.j-section-btn');
      if (!btn) return;
      activeSection = btn.dataset.section;
      safeSet(SECTION_KEY, activeSection);
      renderSection();
      const sc = document.querySelector('#section-content');
      if (sc && sc.getBoundingClientRect().top < 0) sc.scrollIntoView({ block: 'start' });
    });

    // Close the "Дагы" menu after choosing an item or clicking outside
    const more = document.querySelector('#more-menu');
    more?.addEventListener('click', (e) => { if (e.target.closest('.j-more-list button')) more.open = false; });
    document.addEventListener('click', (e) => { if (more?.open && !more.contains(e.target)) more.open = false; });
    window.addEventListener('beforeprint', buildPrintSheet);
    const onBp = () => { if (!viewPref && activeSection === 'attendance' && db.users[currentUserKey]) renderSection(); };
    if (mqMobile.addEventListener) mqMobile.addEventListener('change', onBp);

    document.querySelector('#copy-enroll-link-btn')?.addEventListener('click', async () => {
      const u = targetUser();
      const c = activeCourse();
      if (!u || !c) return;
      const url = isLecturerHost ? new URL('../journal.html', location.href) : new URL(location.href);
      url.search = '';
      url.searchParams.set('enroll', '1');
      url.searchParams.set('course', c.id);
      let copied = false;
      try { await navigator.clipboard.writeText(url.href); copied = true; } catch {}
      if (copied) toast(jt('linkCopied'));
      else {
        const inp = el('input', { value: url.href, readonly: '', onFocus: (e) => e.target.select() });
        openDialog({ title: jt('copyEnrollLink'), body: el('div', { className: 'j-form' }, [field(L('Шилтемени көчүрүп, угуучу мугалимдерге жөнөтүңүз', 'Скопируйте ссылку и отправьте слушателям-учителям'), inp)]), actions: [{ label: jt('closeBtn'), kind: 'primary' }] });
      }
    });

    document.querySelector('#export-xlsx-btn')?.addEventListener('click', () => downloadUserXlsx(targetUser()));
    document.querySelector('#print-journal-btn')?.addEventListener('click', () => {
      buildPrintSheet();
      setTimeout(() => window.print(), 60);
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
        if (!(await confirmDialog(jt('importConfirm'), L('Жүктөө', 'Загрузить'), false))) return;
        u.courses = courses;
        activeCourseIdx = 0;
        activeDayIdx = -1;
        touchSave(true);
        renderWorkspace();
        toast(jt('importDone'));
      } catch (err) {
        toast(err.message || 'Ката', 'bad');
      }
    });

    document.querySelector('#admin-panel-btn')?.addEventListener('click', async () => {
      await apiPullAllTeachers();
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
    document.querySelector('#sync-now-btn')?.addEventListener('click', async () => {
      if (!isCloudActive()) { toast(jt('syncNowLocal'), 'warn'); return; }
      const btn = document.querySelector('#sync-now-btn');
      if (btn) btn.disabled = true;
      setSyncBadge('saving');
      try {
        if (dirtySet.size) await flushPush();
        const ok = await backgroundPull(true);
        if (ok && !syncErrorState) { setSyncBadge('cloud'); toast(jt('syncNowDone')); }
        else { setSyncBadge('error'); toast(jt('syncNowFail'), 'bad'); }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
    document.querySelector('#logout-btn')?.addEventListener('click', () => {
      currentUserKey = '';
      inspectingUserKey = '';
      safeRemove(SESSION_KEY);
      if (isLecturerHost && !window.__CHYI_JOURNAL_NO_REDIRECT__) {
        location.href = 'index.html?tab=teacher';
        return;
      }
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
      let ok = true;
      if (hasLocalApi || url) ok = await apiPullAllTeachers();
      document.querySelector('#cloud-test-status').textContent = ok ? jt('savedNow') : netMsg();
      if (ok) queueLocalOnlyUsers();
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

  function syncBrandHomeLink() {
    const a = document.querySelector('#journal-brand-home');
    if (a) a.setAttribute('href', 'https://chyi-institut.github.io/?lang=' + (getLang() === 'ru' ? 'ru' : 'ky'));
  }
  document.addEventListener('chyi-language', () => { applyJournalLanguage(); syncBrandHomeLink(); });
  syncBrandHomeLink();

  (async function boot() {
    await detectBackend();
    initEvents();
    if (isLecturerHost && currentUserKey && !db.users[currentUserKey] && isCloudActive()) {
      await apiPullAllTeachers();
    }
    applyJournalLanguage(); // render immediately (never wait for the network)
    syncBrandHomeLink();
    startSyncLoop();
    if (isCloudActive()) {
      // Load teachers + courses from the cloud in the background so new teachers/courses appear on every device.
      const ok = await apiPullAllTeachers();
      if (ok) {
        queueLocalOnlyUsers();
        if (db.users[currentUserKey] && dirtySet.size) flushPush();
      }
      if (!db.users[currentUserKey]) currentUserKey = '';
      if (currentUserKey && journalAccountBlockMessage(db.users[currentUserKey])) {
        currentUserKey = '';
        safeRemove(SESSION_KEY);
        renderWorkspace();
      }
      if (!currentUserKey || isPublicEnrollHost) refreshEnrollmentCourses();
    }
  }());
}());
