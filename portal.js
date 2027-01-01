// Shared language, storage, and certificate payload helpers for cabinet.html and verify.html.
(function () {
  const TEXT = {
    skip: { ky: 'Негизги мазмунга өтүү', ru: 'Перейти к основному содержанию' },
    address: { ky: 'Дарек', ru: 'Адрес' },
    ministry: { ky: 'КР Агартуу министрлиги', ru: 'Министерство просвещения КР' },
    brand: { ky: 'Чүй облустук\nбилим берүү институту', ru: 'Чуйский областной\nинститут образования' },
    brandName: { ky: 'Чүй облустук билим берүү институту', ru: 'Чуйский областной институт образования' },
    mainNav: { ky: 'Башкы меню', ru: 'Главное меню' },
    home: { ky: 'Башкы бет', ru: 'Главная' },
    myCourses: { ky: 'Менин курстарым', ru: 'Мои курсы' },
    elJournal: { ky: 'Электрондук журнал', ru: 'Электронный журнал' },
    courseEnroll: { ky: 'Курска жазылуу', ru: 'Запись на курс' },
    verifyCert: { ky: 'Сертификатты текшерүү', ru: 'Проверка сертификата' },
    language: { ky: 'Сайттын тили', ru: 'Язык сайта' },
    menuOpen: { ky: 'Менюну ачуу', ru: 'Открыть меню' },
    menuClose: { ky: 'Менюну жабуу', ru: 'Закрыть меню' },
    footerName: { ky: '© 2026 Чүй облустук билим берүү институту', ru: '© 2026 Чуйский областной институт образования' },
    forTeachers: { ky: 'Педагогдорго', ru: 'Педагогам' },
    backHome: { ky: 'Башкы бетке кайтуу', ru: 'На главную' },
    choose: { ky: 'Тандаңыз', ru: 'Выберите' },
    pageTitle: { ky: 'Чүй облустук билим берүү институту', ru: 'Чуйский областной институт образования' },
    pageDescription: { ky: '', ru: '' },
    cabinetEyebrow: { ky: 'Педагогдор үчүн', ru: 'Для педагогов' },
    cabinetTitle: { ky: 'Менин курстарым', ru: 'Мои курсы' },
    cabinetLead: {
      ky: 'Профилиңизди толтуруп, 20 курстун ичинен сабакка өтүңүз жана аяктаган курсуңуздун сертификатын ушул жерден алыңыз.',
      ru: 'Заполните профиль, откройте любой из 20 курсов и оформите сертификат завершённого курса здесь.',
    },
    profileTitle: { ky: 'АИС «Мугалим» профили', ru: 'Профиль АИС «Мугалим»' },
    aisNote: {
      ky: '14 орундуу АИС «Мугалим» ПИН (ИЖН) номериңиз жана профилиңиз ушул түзмөктө сакталып, онлайн курстарда бирдиктүү колдонулат. Расмий mugalim.edu.gov.kg сыр сөзү суралбайт.',
      ru: 'Ваш 14-значный ПИН (ИНН) АИС «Мугалим» и профиль сохраняются на этом устройстве и синхронизируются с онлайн-курсами. Официальный пароль от mugalim.edu.gov.kg не запрашивается.',
    },
    fullName: { ky: 'Ф.И.О. (Толук аты-жөнү)', ru: 'Ф.И.О.' },
    pinLabel: { ky: 'ПИН / ИЖН (АИС «Мугалим», 14 цифра)', ru: 'ПИН / ИНН (АИС «Мугалим», 14 цифр)' },
    pinPlaceholder: { ky: '14 цифра, мис.: 20101199000123', ru: '14 цифр, напр.: 20101199000123' },
    pinInvalid: {
      ky: 'ПИН (ИЖН) так 14 цифрадан турушу керек (бош калтырсаңыз болот же 14 цифра жазыңыз).',
      ru: 'ПИН (ИНН) должен состоять ровно из 14 цифр (оставьте пустым или введите 14 цифр).',
    },
    pinChecking: { ky: 'ПИН тизмеси текшерилүүдө...', ru: 'Проверка ПИН по списку...' },
    pinNotAllowed: {
      ky: 'Бул ПИН уруксат берилген АИС «Мугалим» тизмесинен табылган жок.',
      ru: 'Этот ПИН не найден в разрешённом списке АИС «Мугалим».',
    },
    pinCheckError: {
      ky: 'ПИН текшерүү серверине кошулуу мүмкүн болгон жок.',
      ru: 'Не удалось связаться с сервером проверки ПИН.',
    },
    district: { ky: 'Район / Шаар', ru: 'Район / Город' },
    genderLabel: { ky: 'Жынысы', ru: 'Пол' },
    genderPlaceholder: { ky: 'Жынысын тандаңыз', ru: 'Выберите пол' },
    genderFemale: { ky: 'Аял', ru: 'Женский' },
    genderMale: { ky: 'Эркек', ru: 'Мужской' },
    genderRequired: { ky: 'Жынысын тандаңыз.', ru: 'Выберите пол.' },
    school: { ky: 'Мектептин аталышы', ru: 'Название школы' },
    subject: { ky: 'Предмет', ru: 'Предмет' },
    email: { ky: 'Email (милдеттүү эмес)', ru: 'Email (необязательно)' },
    saveProfile: { ky: 'Сактоо', ru: 'Сохранить' },
    saved: { ky: 'Профиль ушул түзмөккө сакталды.', ru: 'Профиль сохранён на этом устройстве.' },
    profileInvalid: {
      ky: 'Аты-жөнүн, районду, мектепти жана предметти толтуруңуз.',
      ru: 'Заполните Ф.И.О., район, школу и предмет.',
    },
    catalogTitle: { ky: 'Курстар', ru: 'Курсы' },
    catalogLead: {
      ky: 'Бардык ачык курстар ушул тизмеде. Ар бирин ачып, абалын белгилеңиз: баштай элек, окуп жатам же аяктадым.',
      ru: 'Здесь все открытые курсы. Откройте любой и отметьте статус: не начат, изучаю или завершён.',
    },
    courseCount: { ky: 'Ачык курстар', ru: 'Открытые курсы' },
    openCourse: { ky: 'Курсту ачуу', ru: 'Открыть курс' },
    statusLabel: { ky: 'Абалы', ru: 'Статус' },
    statusNotStarted: { ky: 'Баштай элек', ru: 'Не начат' },
    statusInProgress: { ky: 'Окуп жатам', ru: 'Изучаю' },
    statusCompleted: { ky: 'Аяктадым', ru: 'Завершён' },
    certIdLabel: { ky: 'Сертификат №', ru: 'Сертификат №' },
    showCert: { ky: 'Сертификат', ru: 'Сертификат' },
    certHeading: { ky: 'СЕРТИФИКАТ', ru: 'СЕРТИФИКАТ' },
    certSubtitle: { ky: 'Квалификацияны жогорулатуу', ru: 'Повышение квалификации' },
    certAwarded: { ky: 'ыйгарылды', ru: 'выдан' },
    certMinistry: { ky: 'КЫРГЫЗ РЕСПУБЛИКАСЫНЫН АГАРТУУ МИНИСТРЛИГИ', ru: 'МИНИСТЕРСТВО ПРОСВЕЩЕНИЯ КЫРГЫЗСКОЙ РЕСПУБЛИКИ' },
    certInstitute: { ky: 'ЧҮЙ ОБЛУСТУК БИЛИМ БЕРҮҮ ИНСТИТУТУ', ru: 'ЧУЙСКИЙ ОБЛАСТНОЙ ИНСТИТУТ ОБРАЗОВАНИЯ' },
    certDirector: { ky: 'Директор', ru: 'Директор' },
    certDirectorName: { ky: 'Султанов Р. К.', ru: 'Султанов Р. К.' },
    certRegLabel: { ky: 'Каттоо №', ru: 'Рег. №' },
    certLead: { ky: '', ru: 'прошёл(-ла) краткосрочный курс повышения квалификации по программе' },
    certText: {
      ky: 'программасы боюнча {hours} саат көлөмүндөгү кыска мөөнөттүү квалификацияны жогорулатуу курсун ийгиликтүү аяктагандыгы ырасталат.',
      ru: 'в объёме {hours} часов, что подтверждается настоящим сертификатом.',
    },
    certPreviewNote: {
      ky: 'Бул алдын ала көрүнүш. Номер жана QR курс «Аяктадым» деп белгиленгенде чыгат.',
      ru: 'Это предварительный просмотр. Номер и QR появятся, когда курс отмечен как «Завершён».',
    },
    printCert: { ky: 'Басып чыгаруу / PDF', ru: 'Печать / PDF' },
    exportTitle: { ky: 'Excel / CSV', ru: 'Excel / CSV' },
    exportLead: {
      ky: 'Профиль жана белгиленген курстар райондук отчёт үчүн CSV файлына жазылат. Excel кыргыз тамгаларын туура ачсын үчүн файл UTF-8 BOM менен сакталат.',
      ru: 'Профиль и отмеченные курсы выгружаются в CSV для районного отчёта. Файл сохраняется в UTF-8 с BOM, чтобы Excel открыл кыргызские буквы без ошибок.',
    },
    exportButton: { ky: 'Excel / CSV жүктөө', ru: 'Скачать Excel / CSV' },
    importLabel: { ky: 'Тизмени импорттоо', ru: 'Импорт списка' },
    importNote: {
      ky: 'Ошол эле тилкелер менен CSV жүктөсөңүз, саптар кийинки экспортко кошулат. Бул да ушул түзмөктө гана сакталат.',
      ru: 'Загрузите CSV с теми же столбцами — строки войдут в следующий экспорт. Список тоже хранится только на этом устройстве.',
    },
    imported: { ky: 'Импорттолгон саптар', ru: 'Импортировано строк' },
    importError: {
      ky: 'Файлдын тилкелери таанылган жок. Башында Ф.И.О., Район, Мектеп, Предмет, Email, Курс, Статус, Сертификат №, Күнү болушу керек.',
      ru: 'Столбцы файла не распознаны. В первой строке нужны: Ф.И.О., Район, Мектеп, Предмет, Email, Курс, Статус, Сертификат №, Күнү.',
    },
    issuedOn: { ky: 'Берилген күнү', ru: 'Дата выдачи' },
    qrCaption: { ky: 'Текшерүү үчүн QR', ru: 'QR для проверки' },
    verifyEyebrow: { ky: 'Расмий текшерүү', ru: 'Официальная проверка' },
    verifyTitle: { ky: 'Сертификатты текшерүү', ru: 'Проверка сертификата' },
    verifyLead: {
      ky: 'Сертификаттагы QR-кодду сканерлеңиз же номерди кол менен жазыңыз. Реестр бош болсо, QR маалыматы өзүнчө көрсөтүлөт.',
      ru: 'Отсканируйте QR-код на сертификате или введите номер вручную. Пока реестр пуст, данные QR показываются отдельно.',
    },
    idLabel: { ky: 'Сертификаттын номери', ru: 'Номер сертификата' },
    idPlaceholder: { ky: 'Мисалы, CHYI-2026-TARYH-AB12', ru: 'Например, CHYI-2026-TARYH-AB12' },
    checkButton: { ky: 'Текшерүү', ru: 'Проверить' },
    resultRegistry: { ky: 'Расмий реестрде тастыкталды', ru: 'Подтверждён в реестре' },
    resultQr: { ky: 'QR-маалымат окулду (реестрге кошула элек)', ru: 'Данные QR прочитаны (ожидает внесения в реестр)' },
    resultMissing: { ky: 'Табылган жок', ru: 'Сертификат не найден' },
    resultEnter: { ky: 'Номерди жазыңыз.', ru: 'Введите номер.' },
    hintRegistry: {
      ky: 'Бул номер расмий реестрден же текшерүү кызматынан табылды.',
      ru: 'Этот номер найден в официальном реестре или в службе проверки.',
    },
    hintQr: {
      ky: 'QR ичиндеги маалымат окулду жана түзүлүшү текшерилди. Сертификат борбордук реестрге азырынча киргизиле элек. Google Sheets менен шайкештирүү кийинки этапта кошулат.',
      ru: 'Данные внутри QR прочитаны и их структура проверена. Сертификат пока не внесён в центральный реестр. Синхронизация с Google Sheets будет подключена на следующем этапе.',
    },
    hintMissing: {
      ky: 'Мындай номер реестрде жок жана QR маалыматы да тастыкталган жок. Номерди кайра текшериңиз.',
      ru: 'Такого номера нет в реестре, и данные QR тоже не подтверждены. Проверьте номер ещё раз.',
    },
    fieldName: { ky: 'Аты-жөнү', ru: 'Ф.И.О.' },
    fieldCourse: { ky: 'Курс', ru: 'Курс' },
    fieldDistrict: { ky: 'Район', ru: 'Район' },
    fieldSchool: { ky: 'Мектеп', ru: 'Школа' },
    fieldSubject: { ky: 'Предмет', ru: 'Предмет' },
    fieldEmail: { ky: 'Email', ru: 'Email' },
    fieldPin: { ky: 'ПИН (АИС «Мугалим»)', ru: 'ПИН (АИС «Мугалим»)' },
    fieldIssued: { ky: 'Күнү', ru: 'Дата' },
    fieldId: { ky: 'Сертификат №', ru: 'Сертификат №' },
    toCabinet: { ky: 'Менин курстарым', ru: 'Мои курсы' },
  };

  const DISTRICTS = [
    { id: 'alamudun', ky: 'Аламүдүн', ru: 'Аламудунский район' },
    { id: 'jaiyl', ky: 'Жайыл', ru: 'Жайылский район' },
    { id: 'kemin', ky: 'Кемин', ru: 'Кеминский район' },
    { id: 'moscow', ky: 'Москва', ru: 'Московский район' },
    { id: 'panfilov', ky: 'Панфилов', ru: 'Панфиловский район' },
    { id: 'sokuluk', ky: 'Сокулук', ru: 'Сокулукский район' },
    { id: 'chui', ky: 'Чүй', ru: 'Чуйский район' },
    { id: 'ysyk-ata', ky: 'Ысык-Ата', ru: 'Ысык-Атинский район' },
    { id: 'tokmok', ky: 'Токмок ш.', ru: 'г. Токмок' },
    { id: 'bishkek', ky: 'Бишкек ш.', ru: 'г. Бишкек' },
    { id: 'other', ky: 'Башка аймак', ru: 'Другой регион' },
  ];

  const MONTHS = {
    ky: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
    ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  };

  const PROFILE_KEY = 'chyi_teacher_profile_v1';
  const PROGRESS_KEY = 'chyi_course_progress_v1';
  const BATCH_KEY = 'chyi_report_batch_v1';
  const CORE_CSV_HEADERS = ['Ф.И.О.', 'Район', 'Мектеп', 'Предмет', 'Email', 'Курс', 'Статус', 'Сертификат №', 'Күнү'];
  const CSV_HEADERS = [...CORE_CSV_HEADERS, 'ПИН (АИС Мугалим)'];
  const SHA_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);

  let language = 'ky';
  const nav = document.querySelector('.main-nav');
  const menuButton = document.querySelector('.menu-toggle');

  function t(key) {
    const entry = TEXT[key];
    if (!entry) return '';
    return entry[language] || entry.ky || '';
  }

  function withLang(base) {
    const hashAt = base.indexOf('#');
    const hash = hashAt >= 0 ? base.slice(hashAt) : '';
    const path = hashAt >= 0 ? base.slice(0, hashAt) : base;
    const [file, query = ''] = path.split('?');
    const params = new URLSearchParams(query);
    if (language === 'ru') params.set('lang', 'ru');
    else params.delete('lang');
    const qs = params.toString();
    return `${file}${qs ? `?${qs}` : ''}${hash}`;
  }

  function updateMenu(open) {
    if (!nav || !menuButton) return;
    nav.dataset.open = String(open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', t(open ? 'menuClose' : 'menuOpen'));
    const use = menuButton.querySelector('use');
    if (use) use.setAttribute('href', open ? '#i-close' : '#i-menu');
  }

  function applyLanguage(next) {
    language = next === 'ru' ? 'ru' : 'ky';
    if (document.body.dataset.pageTitleKy) {
      TEXT.pageTitle = { ky: document.body.dataset.pageTitleKy, ru: document.body.dataset.pageTitleRu || document.body.dataset.pageTitleKy };
    }
    if (document.body.dataset.pageDescriptionKy) {
      TEXT.pageDescription = {
        ky: document.body.dataset.pageDescriptionKy,
        ru: document.body.dataset.pageDescriptionRu || document.body.dataset.pageDescriptionKy,
      };
    }
    document.documentElement.lang = language;
    for (const element of document.querySelectorAll('[data-t]')) {
      const value = t(element.dataset.t);
      if (!value) continue;
      if (element.tagName === 'META') {
        element.setAttribute('content', value);
        continue;
      }
      const lines = value.split('\n');
      element.replaceChildren(lines[0]);
      for (const line of lines.slice(1)) element.append(document.createElement('br'), line);
    }
    for (const element of document.querySelectorAll('[data-label]')) {
      const value = t(element.dataset.label);
      if (value) element.setAttribute('aria-label', value);
    }
    for (const element of document.querySelectorAll('[data-placeholder]')) {
      const value = t(element.dataset.placeholder);
      if (value) element.setAttribute('placeholder', value);
    }
    if (TEXT.pageTitle) document.title = t('pageTitle');
    const description = t('pageDescription');
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      const meta = document.querySelector(selector);
      if (meta && description) meta.content = description;
    }
    const title = t('pageTitle');
    for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
      const meta = document.querySelector(selector);
      if (meta && title) meta.content = title;
    }
    const page = location.pathname.split('/').pop() || 'index.html';
    const share = new URL(`https://chyi-institut.github.io/${page}`);
    if (language === 'ru') share.searchParams.set('lang', 'ru');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = share.href;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = share.href;
    const locale = document.querySelector('meta[property="og:locale"]');
    if (locale) locale.content = language === 'ru' ? 'ru_RU' : 'ky_KG';
    const alternate = document.querySelector('meta[property="og:locale:alternate"]');
    if (alternate) alternate.content = language === 'ru' ? 'ky_KG' : 'ru_RU';
    for (const button of document.querySelectorAll('[data-language]')) {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    }
    for (const link of document.querySelectorAll('[data-portal]')) {
      link.setAttribute('href', withLang(link.dataset.portal));
    }
    updateMenu(nav?.dataset.open === 'true');
    document.dispatchEvent(new CustomEvent('chyi-language'));
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function normalizePin(value) {
    return String(value || '').replace(/[\s-]+/g, '').trim();
  }

function isStrictKyrgyzPin(value) {
  var p = String(value == null ? '' : value).replace(/[\s-]+/g, '');
  if (!/^[12][0-9]{13}$/.test(p)) return false;
  var day = Number(p.slice(1, 3)), month = Number(p.slice(3, 5)), year = Number(p.slice(5, 9));
  if (year < 1940 || year > new Date().getFullYear() - 16 || month < 1 || month > 12 || day < 1) return false;
  var leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  var days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  if (day > days || p.slice(9) === '00000') return false;
  var asc = true, desc = true, same = true;
  for (var i = 1; i < p.length; i++) {
    var a = Number(p.charAt(i - 1)), b = Number(p.charAt(i));
    if (b !== (a + 1) % 10) asc = false;
    if (b !== (a + 9) % 10) desc = false;
    if (b !== a) same = false;
  }
  return !(asc || desc || same);
}

  function isValidPin(value) {
    return /^\d{14}$/.test(normalizePin(value));
  }

  function maskPin(value) {
    const clean = normalizePin(value);
    if (!/^\d{14}$/.test(clean)) return '';
    return `${clean.slice(0, 4)}••••••${clean.slice(10)}`;
  }

  async function verifyPinRemote(pin) {
    const base = window.CHYI_PIN_CHECK_URL || window.AIS_MUGALIM_VERIFY_URL;
    if (!base) return { configured: false, allowed: true };
    const endpoint = new URL(base, location.href);
    endpoint.searchParams.set('pin', normalizePin(pin));
    const response = await fetch(endpoint.href, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('pin-check');
    const body = await response.json();
    return {
      configured: true,
      allowed: Boolean(body && body.allowed !== false && body.found !== false),
      profile: body && typeof body === 'object' ? (body.teacher || body.profile || body) : null,
    };
  }

  function loadProfile() {
    const raw = readJson(PROFILE_KEY, {});
    return {
      name: typeof raw.name === 'string' ? raw.name : '',
      pin: typeof raw.pin === 'string' ? normalizePin(raw.pin) : '',
      district: typeof raw.district === 'string' ? raw.district : '',
      school: typeof raw.school === 'string' ? raw.school : '',
      subject: typeof raw.subject === 'string' ? raw.subject : '',
      email: typeof raw.email === 'string' ? raw.email : '',
      gender: typeof raw.gender === 'string' ? raw.gender : '',
    };
  }

  function saveProfile(profile) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify({
      name: String(profile.name || '').trim(),
      pin: normalizePin(profile.pin),
      district: String(profile.district || ''),
      school: String(profile.school || '').trim(),
      subject: String(profile.subject || ''),
      email: String(profile.email || '').trim(),
      gender: profile.gender !== undefined ? String(profile.gender || '') : String(readJson(PROFILE_KEY, {}).gender || ''),
    }));
  }

  function loadProgress() {
    const raw = readJson(PROGRESS_KEY, {});
    return raw && !Array.isArray(raw) ? raw : {};
  }

  function saveProgress(progress) {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }

  function loadBatch() {
    const raw = readJson(BATCH_KEY, []);
    return Array.isArray(raw) ? raw.filter((row) => Array.isArray(row)) : [];
  }

  function saveBatch(rows) {
    localStorage.setItem(BATCH_KEY, JSON.stringify(rows));
  }

  function departments() {
    return Array.isArray(window.CHYI_DEPARTMENTS) ? window.CHYI_DEPARTMENTS : [];
  }

  function liveCourses() {
    return departments().flatMap((department) => department.courses.filter((course) => course.href));
  }

  function courseById(id) {
    for (const department of departments()) {
      const course = department.courses.find((item) => item.id === id);
      if (course) return course;
    }
    return null;
  }

  function courseTitle(id) {
    const course = courseById(id);
    return course ? course.title[language] : '';
  }

  function districtLabel(id) {
    const found = DISTRICTS.find((item) => item.id === id);
    if (!found) return id || '';
    return found[language];
  }

  function formatDate(iso) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!match) return String(iso || '');
    const month = MONTHS[language][Number(match[2]) - 1];
    if (!month) return String(iso);
    const day = Number(match[3]);
    return language === 'ky' ? `${day}-${month}, ${match[1]}` : `${day} ${month} ${match[1]}`;
  }

  function todayIso() {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }

  function makeId(courseId) {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(4);
    if (globalThis.crypto?.getRandomValues) crypto.getRandomValues(bytes);
    else bytes.forEach((_, index) => { bytes[index] = Math.floor(Math.random() * 256); });
    let suffix = '';
    for (const byte of bytes) suffix += alphabet[byte % alphabet.length];
    const code = String(courseId || 'COURSE').replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 8) || 'COURSE';
    return `CHYI-${new Date().getFullYear()}-${code}-${suffix}`;
  }

  function sha256Hex(message) {
    const source = typeof message === 'string' ? new TextEncoder().encode(message) : message;
    const bitLength = source.length * 8;
    const zeroCount = (64 - ((source.length + 1 + 8) % 64)) % 64;
    const padded = new Uint8Array(source.length + 1 + zeroCount + 8);
    padded.set(source);
    padded[source.length] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(padded.length - 8, Math.floor(bitLength / 0x100000000));
    view.setUint32(padded.length - 4, bitLength >>> 0);
    const words = new Uint32Array(64);
    const rotr = (value, bits) => (value >>> bits) | (value << (32 - bits));
    let a0 = 0x6a09e667;
    let b0 = 0xbb67ae85;
    let c0 = 0x3c6ef372;
    let d0 = 0xa54ff53a;
    let e0 = 0x510e527f;
    let f0 = 0x9b05688c;
    let g0 = 0x1f83d9ab;
    let h0 = 0x5be0cd19;
    for (let offset = 0; offset < padded.length; offset += 64) {
      for (let i = 0; i < 16; i += 1) words[i] = view.getUint32(offset + i * 4);
      for (let i = 16; i < 64; i += 1) {
        const s0 = rotr(words[i - 15], 7) ^ rotr(words[i - 15], 18) ^ (words[i - 15] >>> 3);
        const s1 = rotr(words[i - 2], 17) ^ rotr(words[i - 2], 19) ^ (words[i - 2] >>> 10);
        words[i] = (words[i - 16] + s0 + words[i - 7] + s1) >>> 0;
      }
      let a = a0;
      let b = b0;
      let c = c0;
      let d = d0;
      let e = e0;
      let f = f0;
      let g = g0;
      let h = h0;
      for (let i = 0; i < 64; i += 1) {
        const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = ((e & f) ^ (~e & g)) >>> 0;
        const temp1 = (h + s1 + ch + SHA_K[i] + words[i]) >>> 0;
        const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
        const temp2 = (s0 + maj) >>> 0;
        h = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }
      a0 = (a0 + a) >>> 0;
      b0 = (b0 + b) >>> 0;
      c0 = (c0 + c) >>> 0;
      d0 = (d0 + d) >>> 0;
      e0 = (e0 + e) >>> 0;
      f0 = (f0 + f) >>> 0;
      g0 = (g0 + g) >>> 0;
      h0 = (h0 + h) >>> 0;
    }
    return [a0, b0, c0, d0, e0, f0, g0, h0].map((value) => value.toString(16).padStart(8, '0')).join('');
  }

  function canonical(record) {
    const payload = {
      v: 1,
      id: record.id,
      n: record.name || '',
      c: record.courseId || '',
      y: record.issued || '',
      r: record.district || '',
      s: record.school || '',
      j: record.subject || '',
      e: record.email || '',
    };
    if (record.pin) payload.p = record.pin;
    return JSON.stringify(payload);
  }

  function bytesToBase64Url(bytes) {
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
  }

  function base64UrlToBytes(text) {
    const normalized = String(text).replaceAll('-', '+').replaceAll('_', '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function encodeHashObj(obj) {
    return bytesToBase64Url(new TextEncoder().encode(JSON.stringify(obj)));
  }

  function decodeHashObj(text) {
    try {
      return JSON.parse(new TextDecoder().decode(base64UrlToBytes(text)));
    } catch {
      return null;
    }
  }

  function buildCourseLink(href) {
    const base = withLang(href);
    if (!/^https?:\/\/zhyldyzbek\.github\.io\//i.test(href)) return base;
    const prof = loadProfile();
    if (!prof.name || (!isValidPin(prof.pin) && !prof.email)) return base;
    const hashParams = new URLSearchParams();
    hashParams.set('ais', encodeHashObj({
      n: prof.name,
      p: normalizePin(prof.pin),
      d: prof.district,
      dn: districtLabel(prof.district),
      s: prof.school,
      j: prof.subject,
      e: prof.email,
    }));
    return `${base}#${hashParams.toString()}`;
  }

  function consumeAisHash() {
    const hash = String(location.hash || '').replace(/^#/, '');
    if (!hash || (!hash.includes('ais=') && !hash.includes('prog='))) return;
    const params = new URLSearchParams(hash);
    const aisRaw = params.get('ais');
    if (aisRaw) {
      const data = decodeHashObj(aisRaw);
      if (data && typeof data === 'object' && (data.n || data.p || data.e)) {
        const cur = loadProfile();
        const inPin = normalizePin(data.p || '');
        saveProfile({
          name: String(data.n || '').trim() || cur.name,
          pin: isValidPin(inPin) ? inPin : cur.pin,
          district: String(data.d || '').trim() || cur.district,
          school: String(data.s || '').trim() || cur.school,
          subject: String(data.j || '').trim() || cur.subject,
          email: String(data.e || '').trim() || cur.email,
        });
      }
    }
    const progRaw = params.get('prog');
    if (progRaw) {
      const pData = decodeHashObj(progRaw);
      if (pData && typeof pData === 'object' && pData.id && pData.status) {
        const all = loadProgress();
        const cur = all[pData.id] || {};
        if (pData.status === 'completed' || cur.status !== 'completed') {
          all[pData.id] = {
            ...cur,
            status: pData.status === 'completed' ? 'completed' : 'in_progress',
            ...(pData.date ? { date: String(pData.date) } : {}),
            ...(pData.certificateId ? { certificateId: String(pData.certificateId) } : {}),
          };
          saveProgress(all);
        }
      }
    }
    try {
      const cleanUrl = `${location.pathname || ''}${location.search || ''}` || 'cabinet.html';
      history.replaceState(null, '', cleanUrl);
    } catch {}
  }

  function verifyUrl(record) {
    const payload = JSON.parse(canonical(record));
    payload.x = sha256Hex(canonical(record)).slice(0, 16);
    const data = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
    const params = new URLSearchParams();
    params.set('id', record.id);
    params.set('data', data);
    if (language === 'ru') params.set('lang', 'ru');
    return `https://chyi-institut.github.io/verify.html?${params.toString()}`;
  }

  function readPayload(param) {
    if (!param) return null;
    try {
      const json = JSON.parse(new TextDecoder().decode(base64UrlToBytes(param)));
      if (!json || json.v !== 1 || typeof json.id !== 'string' || typeof json.x !== 'string') return null;
      const record = {
        id: json.id.trim(),
        name: String(json.n || ''),
        courseId: String(json.c || ''),
        issued: String(json.y || ''),
        district: String(json.r || ''),
        school: String(json.s || ''),
        subject: String(json.j || ''),
        email: String(json.e || ''),
        pin: String(json.p || ''),
      };
      if (!/^(?:CHYI|ЧОББИ)-[\w\u0400-\u04FF-]{4,80}$/i.test(record.id)) return null;
      const expected = sha256Hex(canonical(record)).slice(0, 16);
      if (expected !== json.x) return null;
      return record;
    } catch {
      return null;
    }
  }

  function sameId(left, right) {
    return String(left || '').trim().toUpperCase() === String(right || '').trim().toUpperCase();
  }

  function normalizeRecord(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const id = String(raw.id || raw.certificateId || '').trim();
    if (!id) return null;
    const rawPin = String(raw.pin || raw.p || '').trim();
    return {
      id,
      name: String(raw.holder || raw.name || raw.n || ''),
      courseId: String(raw.courseId || raw.c || ''),
      issued: String(raw.issued || raw.date || raw.y || ''),
      district: String(raw.district || raw.r || ''),
      school: String(raw.school || raw.s || ''),
      subject: String(raw.subject || raw.j || ''),
      email: String(raw.email || raw.e || ''),
      pin: isValidPin(rawPin) ? maskPin(rawPin) : rawPin,
    };
  }

  let registryPromise;
  function loadRegistry() {
    if (!registryPromise) {
      registryPromise = fetch('data/certificates-registry.json', { cache: 'no-store' })
        .then((response) => {
          if (!response.ok) throw new Error('registry');
          return response.json();
        })
        .then((body) => {
          const list = Array.isArray(body) ? body : body.certificates;
          if (!Array.isArray(list)) return [];
          return list.map(normalizeRecord).filter(Boolean);
        });
    }
    return registryPromise;
  }

  async function loadApi(id) {
    const base = window.CERT_VERIFY_API_URL;
    if (!base) return null;
    const endpoint = new URL(base, location.href);
    endpoint.searchParams.set('id', id);
    const response = await fetch(endpoint.href, { headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    const body = await response.json();
    if (body.found === false) return null;
    return normalizeRecord(body.certificate || body.record || body);
  }

  function csvCell(value) {
    const text = String(value ?? '');
    if (/[",\n\r]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
    return text;
  }

  function toCsv(rows) {
    const lines = [CSV_HEADERS, ...rows].map((row) => row.map(csvCell).join(','));
    return `\uFEFF${lines.join('\r\n')}\r\n`;
  }

  function downloadCsv(filename, text) {
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function parseCsv(text) {
    const source = String(text).replace(/^\uFEFF/, '');
    const headerLine = source.split(/\r?\n/, 1)[0] || '';
    const commas = (headerLine.match(/,/g) || []).length;
    const semis = (headerLine.match(/;/g) || []).length;
    const delimiter = semis > commas ? ';' : ',';
    const rows = [];
    let row = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < source.length; i += 1) {
      const char = source[i];
      if (quoted) {
        if (char === '"') {
          if (source[i + 1] === '"') {
            cell += '"';
            i += 1;
          } else quoted = false;
        } else cell += char;
      } else if (char === '"') quoted = true;
      else if (char === delimiter) {
        row.push(cell);
        cell = '';
      } else if (char === '\n') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
      } else if (char !== '\r') cell += char;
    }
    if (cell.length || row.length) {
      row.push(cell);
      rows.push(row);
    }
    return rows.filter((item) => item.some((value) => String(value).trim() !== ''));
  }

  if (menuButton && nav) {
    menuButton.addEventListener('click', () => updateMenu(nav.dataset.open !== 'true'));
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) updateMenu(false);
    });
    document.addEventListener('click', (event) => {
      if (nav.dataset.open === 'true' && !event.target.closest('.main-nav, .menu-toggle')) updateMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.dataset.open === 'true') {
        updateMenu(false);
        menuButton.focus();
      }
    });
  }

  for (const button of document.querySelectorAll('[data-language]')) {
    button.addEventListener('click', () => {
      applyLanguage(button.dataset.language);
      try {
        const url = new URL(location.href);
        if (language === 'ru') url.searchParams.set('lang', 'ru');
        else url.searchParams.delete('lang');
        history.replaceState(null, '', url);
      } catch {}
    });
  }

  const initial = new URL(location.href).searchParams.get('lang');
  consumeAisHash();
  applyLanguage(initial === 'ru' ? 'ru' : 'ky');

  window.CHYI = {
    t,
    lang: () => language,
    districts: DISTRICTS,
    PROFILE_KEY,
    PROGRESS_KEY,
    CORE_CSV_HEADERS,
    CSV_HEADERS,
    normalizePin,
    isValidPin,
    isStrictPin: isStrictKyrgyzPin,
    maskPin,
    verifyPinRemote,
    withLang,
    buildCourseLink,
    loadProfile,
    saveProfile,
    loadProgress,
    saveProgress,
    loadBatch,
    saveBatch,
    liveCourses,
    courseById,
    courseTitle,
    districtLabel,
    formatDate,
    todayIso,
    makeId,
    verifyUrl,
    readPayload,
    sameId,
    loadRegistry,
    loadApi,
    toCsv,
    downloadCsv,
    parseCsv,
    sha256Hex,
  };
}());
