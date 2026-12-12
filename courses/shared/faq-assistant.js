(function (global) {
  'use strict';

  var PORTAL_URL = 'https://chyi-institut.github.io/';

  // Fallback compact directory when opened on a standalone course page without courses.js.
  var FALLBACK_CATALOG = [
    { id: 'kyrgyz', dept: { ky: 'Филология', ru: 'Филология' }, title: { ky: 'Кыргыз тили жана адабияты', ru: 'Кыргызский язык и литература' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/kyrgyz-tili-mugalimderi.html', keys: 'кыргыз кыргызский адабият литература кырг' },
    { id: 'english', dept: { ky: 'Филология', ru: 'Филология' }, title: { ky: 'Англис тили', ru: 'Английский язык' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/angliis-tili-mugalimderi.html', keys: 'англис английский english англ' },
    { id: 'russian', dept: { ky: 'Филология', ru: 'Филология' }, title: { ky: 'Орус тили жана адабияты', ru: 'Русский язык и литература' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/orus-tili-mugalimderi.html', keys: 'орус русский русс литература' },
    { id: 'taryh', dept: { ky: 'Гуманитардык илимдер', ru: 'Гуманитарные науки' }, title: { ky: 'Тарых', ru: 'История' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/taryh-mugalimderi.html', keys: 'тарых история истори' },
    { id: 'koom', dept: { ky: 'Гуманитардык илимдер', ru: 'Гуманитарные науки' }, title: { ky: 'Адам жана коом', ru: 'Человек и общество' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/adam-jana-koom-mugalimderi.html', keys: 'адам коом человек общество граждановед' },
    { id: 'religion', dept: { ky: 'Гуманитардык илимдер', ru: 'Гуманитарные науки' }, title: { ky: 'Диндердин өнүгүү тарыхы', ru: 'История развития религий' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/dinderdin-onuguu-taryhy-mugalimderi.html', keys: 'дин диндер религия религий религиевед' },
    { id: 'matematika', dept: { ky: 'Так илимдер', ru: 'Точные науки' }, title: { ky: 'Математика', ru: 'Математика' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/matematika-mugalimderi.html', keys: 'математика матем алгебра геометрия' },
    { id: 'informatika', dept: { ky: 'Так илимдер', ru: 'Точные науки' }, title: { ky: 'Информатика', ru: 'Информатика' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/informatika-mugalimderi.html', keys: 'информатика python питон алгоритм код икт' },
    { id: 'fizika', dept: { ky: 'Так илимдер', ru: 'Точные науки' }, title: { ky: 'Физика', ru: 'Физика' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/fizika-mugalimderi.html', keys: 'физика астрономия' },
    { id: 'chemistry', dept: { ky: 'Так илимдер', ru: 'Точные науки' }, title: { ky: 'Химия', ru: 'Химия' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/himiya-mugalimderi.html', keys: 'химия химич' },
    { id: 'biology', dept: { ky: 'Так илимдер', ru: 'Точные науки' }, title: 'Биология', titleObj: { ky: 'Биология', ru: 'Биология' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/biologiya-mugalimderi.html', keys: 'биология биолог' },
    { id: 'geography', dept: { ky: 'Так илимдер', ru: 'Точные науки' }, title: { ky: 'География', ru: 'География' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/geografiya-mugalimderi.html', keys: 'география географ' },
    { id: 'denetarbiya', dept: { ky: 'Искусство жана дене тарбия', ru: 'Искусство и физическая культура' }, title: { ky: 'Дене тарбия', ru: 'Физическая культура' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/dene-tarbiya-mugalimderi.html', keys: 'дене тарбия физкультура физическая спорт' },
    { id: 'surot', dept: { ky: 'Искусство жана дене тарбия', ru: 'Искусство и физическая культура' }, title: { ky: 'Сүрөт искусство жана технология', ru: 'Изобразительное искусство и технология' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/surot-iskusstvo-tehnologiya-mugalimderi.html', keys: 'сурот изобразительное изо искусство технология черчение' },
    { id: 'muzyka', dept: { ky: 'Искусство жана дене тарбия', ru: 'Искусство и физическая культура' }, title: { ky: 'Музыка', ru: 'Музыка' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/muzyka-mugalimderi.html', keys: 'музыка муз' },
    { id: 'pre-military', dept: { ky: 'Искусство жана дене тарбия', ru: 'Искусство и физическая культура' }, title: { ky: 'Аскерге чейинки даярдык', ru: 'Допризывная подготовка' }, href: 'courses/askerge-cheiinki-dayardyk-mugalimderi.html', keys: 'аскерге ачд даярдык допризывная дпм военная' },
    { id: 'bashtalgyych', dept: { ky: 'Башталгыч класстар жана бала бакча', ru: 'Начальные классы и детский сад' }, title: { ky: 'Башталгыч класс мугалимдери үчүн курс', ru: 'Курс для учителей начальных классов' }, href: 'https://zhyldyzbek.github.io/chuy-bilim-beruu/bashtalgych-klass-mugalimderi.html', keys: 'башталгыч начальных начальный 1-4 класс' },
    { id: 'preschool', dept: { ky: 'Башталгыч класстар жана бала бакча', ru: 'Начальные классы и детский сад' }, title: { ky: 'Бала бакча тарбиячылары', ru: 'Воспитатели детских садов' }, href: 'courses/bala-bakcha-tarbiyachylary.html', keys: 'бала бакча тарбиячы дошкольн детский сад воспитатель' },
    { id: 'inclusion', dept: { ky: 'Инклюзия жана китепкана', ru: 'Инклюзия и библиотека' }, title: { ky: 'Инклюзивдик билим берүү', ru: 'Инклюзивное образование' }, href: 'courses/inklyuzivdik-bilim-beruu.html', keys: 'инклюзив инклюзия жөп пмпк udl иуп инклюзивдик овз' },
    { id: 'libraries', dept: { ky: 'Инклюзия жана китепкана', ru: 'Инклюзия и библиотека' }, title: { ky: 'Китепкана башчылары', ru: 'Заведующие библиотеками' }, href: 'courses/kitepkana-bashchylary.html', keys: 'китепкана библиотека библиотекар ббк kitep' }
  ];

  // Normalize Biology item uniformly once.
  FALLBACK_CATALOG.forEach(function (item) {
    if (item.titleObj) {
      item.title = item.titleObj;
      delete item.titleObj;
    }
  });

  var UI_TEXT = {
    ky: {
      fabLabel: 'Суроо-жооп',
      headerTitle: 'ЧОББИ Жардамчысы',
      headerSub: 'КЫР / РУС · Акысыз маалымат гиди',
      welcome: 'Саламатсызбы! Мен Чүй облустук билим берүү институтунун (ЧОББИ) 72 сааттык курстары боюнча жардамчымын. Сурооңузду кыргызча же орусча жазыңыз.',
      placeholder: 'Суроо жазыңыз (мис: сертификат)...',
      send: 'Жиберүү',
      clear: 'Тазалоо',
      close: 'Жабуу',
      cleared: 'Маек тазаланды. Жаңы суроо жаза берсеңиз болот.',
      modeAuto: 'Авто',
      openLink: 'Курсту ачуу →',
      portalLink: 'Негизги порталды ачуу →',
      quick: [
        'Кандай курстар бар?',
        'Сертификат алуу үчүн эмне керек?',
        'Кантип катталам?',
        'Тесттен канча упай керек?'
      ]
    },
    ru: {
      fabLabel: 'Помощник',
      headerTitle: 'Помощник ЧОИО',
      headerSub: 'КЫР / РУС · Бесплатный гид по курсам',
      welcome: 'Здравствуйте! Я бесплатный справочный помощник по 72-часовым онлайн-курсам Чуйского областного института образования (ЧОИО). Задайте вопрос по-кыргызски или по-русски.',
      placeholder: 'Введите вопрос (напр: сертификат)...',
      send: 'Отправить',
      clear: 'Очистить',
      close: 'Закрыть',
      cleared: 'История очищена. Задайте новый вопрос.',
      modeAuto: 'Авто',
      openLink: 'Открыть курс →',
      portalLink: 'Открыть главный портал →',
      quick: [
        'Какие курсы есть?',
        'Как получить сертификат?',
        'Как зарегистрироваться?',
        'Сколько часов длится курс?'
      ]
    }
  };

  var EXTRA_KEYS_BY_ID = {};
  FALLBACK_CATALOG.forEach(function (c) {
    EXTRA_KEYS_BY_ID[c.id] = c.keys;
  });

  function normExact(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normLoose(str) {
    return normExact(str)
      .replace(/ө/g, 'о')
      .replace(/ү/g, 'у')
      .replace(/ң/g, 'н')
      .replace(/ё/g, 'е');
  }

  var KY_CHARS_RE = /[өүңӨҮҢ]/;
  var KY_WORDS_RE = /(?:^|\s)(салам|саламатсыз|саламатсыздарбы|кандай|канча|кайсы|кайда|кантип|эмне|качан|барбы|бар|жок|эмес|учун|керек|болот|болобу|жонундо|тууралуу|боюнча|жана|менен|мугалим|болум|курстар|саат|упай|катталуу|кируу|сыр|соз|рахмат|китепкана|бакча|аскерге|дене|тарых|жардам|суроо|маалымат)(?=\s|$)/i;
  var RU_WORDS_RE = /(?:^|\s)(здравствуйте|привет|какой|какие|какая|сколько|где|как|что|есть|можно|получить|расскажите|подскажите|спасибо|для|учителей|обучение|обучения|часов|модули|модулей|длится|стоимость|цена|пароль|регистрация|войти|кабинет|ссылка|курсы|институт|пожалуйста)(?=\s|$)/i;

  function detectLang(text, forcedMode, fallbackUiLang) {
    if (forcedMode === 'ky' || forcedMode === 'ru') return forcedMode;
    var raw = String(text || '').trim();
    var fallback = fallbackUiLang === 'ru' ? 'ru' : 'ky';
    if (!raw) return fallback;
    if (KY_CHARS_RE.test(raw)) return 'ky';

    var clean = ' ' + normExact(raw) + ' ';
    var loose = ' ' + normLoose(raw) + ' ';
    var kyHits = (clean.match(new RegExp(KY_WORDS_RE.source, 'gi')) || []).length +
                 (loose.match(new RegExp(KY_WORDS_RE.source, 'gi')) || []).length;
    var ruHits = (clean.match(new RegExp(RU_WORDS_RE.source, 'gi')) || []).length;

    if (kyHits > ruHits) return 'ky';
    if (ruHits > kyHits) return 'ru';
    if (/[ъщэ]|(?:ться|тся|ого|его|ому|ему|ых|их|ие|ые|ая|яя|ое|ее|ый|ние)(?=\s|$)/i.test(clean)) return 'ru';
    return fallback;
  }

  function resolveHref(href) {
    if (!href) return '';
    if (/^https?:\/\//i.test(href)) return href;
    if (typeof global.location !== 'undefined' && global.location.pathname) {
      var inCoursesDir = /\/courses\//i.test(global.location.pathname);
      if (inCoursesDir && href.indexOf('courses/') === 0) {
        return href.slice('courses/'.length);
      }
    }
    return href;
  }

  function getCatalogCourses() {
    var deps = global.CHYI_DEPARTMENTS;
    if (Array.isArray(deps) && deps.length) {
      var list = [];
      deps.forEach(function (d) {
        (d.courses || []).forEach(function (c) {
          list.push({
            id: c.id,
            dept: d.title,
            title: c.title,
            lead: c.lead || null,
            features: c.features || null,
            href: c.href || '',
            keys: EXTRA_KEYS_BY_ID[c.id] || ''
          });
        });
      });
      return list;
    }
    return FALLBACK_CATALOG;
  }

  function formatCourseList(lang) {
    var deps = global.CHYI_DEPARTMENTS;
    if (Array.isArray(deps) && deps.length) {
      return deps.map(function (d, idx) {
        var names = (d.courses || []).map(function (c) { return c.title[lang]; }).join(', ');
        return (idx + 1) + '. ' + d.title[lang] + ': ' + names;
      }).join('\n');
    }
    var grouped = {};
    var order = [];
    FALLBACK_CATALOG.forEach(function (c) {
      var dName = c.dept[lang];
      if (!grouped[dName]) {
        grouped[dName] = [];
        order.push(dName);
      }
      grouped[dName].push(c.title[lang]);
    });
    return order.map(function (dName, idx) {
      return (idx + 1) + '. ' + dName + ': ' + grouped[dName].join(', ');
    }).join('\n');
  }

  function findCourseMatches(query) {
    var qLoose = normLoose(query);
    if (!qLoose || qLoose.length < 3) return [];
    var courses = getCatalogCourses();
    var tokens = qLoose.split(' ').filter(function (w) { return w.length >= 3; });
    var scored = [];

    courses.forEach(function (c) {
      var hay = normLoose(c.title.ky + ' ' + c.title.ru + ' ' + (c.keys || ''));
      var score = 0;
      if (hay.indexOf(qLoose) !== -1 && qLoose.length >= 4) score += 6;
      tokens.forEach(function (tok) {
        if (tok === 'курс' || tok === 'курсы' || tok === 'курсу' || tok === 'курстар' || tok === 'барбы' || tok === 'есть' || tok === 'мугалим' || tok === 'учителей') return;
        var stem = tok.length > 5 ? tok.slice(0, tok.length - 1) : tok;
        if (hay.indexOf(tok) !== -1) score += 4;
        else if (stem.length >= 4 && hay.indexOf(stem) !== -1) score += 3;
      });
      if (score >= 3) scored.push({ course: c, score: score });
    });

    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, 3).map(function (s) { return s.course; });
  }

  var FAQ_ITEMS = [
    {
      id: 'greeting',
      keywords: ['салам', 'саламатсыз', 'здравствуйте', 'привет', 'хай', 'добрый день'],
      reply: {
        ky: 'Саламатсызбы! Мен Чүй облустук билим берүү институтунун (ЧОББИ) онлайн курстары боюнча жардамчымын. Курстардын тизмеси, 6 модулдун тартиби, тест талабы (80%+), практикалык иштер, катталуу жана 72 сааттык сертификат тууралуу суроо берсеңиз болот.',
        ru: 'Здравствуйте! Я справочный помощник по онлайн-курсам Чуйского областного института образования (ЧОИО). Могу подсказать по списку курсов, структуре из 6 модулей, проходному баллу (80%+), практическим работам, регистрации и получению сертификата на 72 часа.'
      }
    },
    {
      id: 'courses_list',
      keywords: ['кандай курстар', 'курстар тизмеси', 'какие курсы', 'список курсов', 'бардык курстар', 'все курсы', 'багыттар', 'бөлүм', 'болум', 'направления', 'предметтер'],
      buildReply: function (lang) {
        var header = lang === 'ky'
          ? 'ЧОББИ порталында 6 бөлүм боюнча жалпы 20 квалификацияны жогорулатуу курсу бар:'
          : 'На портале ЧОИО доступны 20 курсов повышения квалификации по 6 отделениям:';
        return header + '\n' + formatCourseList(lang);
      }
    },
    {
      id: 'certificate',
      keywords: ['сертификат', 'диплом', 'күбөлүк', 'куболук', 'verify', 'qr-код', 'qr код', 'султанов', 'тастыктам'],
      reply: {
        ky: '72 сааттык расмий сертификатты алуу үчүн:\n1. Курстун бардык 6 модулундагы тесттерден кеминде 80% алыңыз (мисалы, 10 суроонун кеминде 8и туура).\n2. Бардык 6 модулдун практикалык тапшырмаларын өз алдынча толтуруп сактаңыз (ар бири ≥ 30 белги).\nАндан кийин «Сертификат» бөлүмүнөн жеке каттоо номери жана QR-коду бар сертификат ачылып, басып чыгарууга даяр болот (текшерүү: verify.html, кол коюучу — директор Султанов Р. К.).',
        ru: 'Для получения официального сертификата на 72 часа необходимо:\n1. Пройти тесты всех 6 модулей с результатом не ниже 80% (например, минимум 8 из 10 верных ответов).\n2. Выполнить и сохранить все 6 практических заданий (минимум 30 символов в каждом).\nПосле этого в разделе «Сертификат» откроется документ с регистрационным номером и QR-кодом (проверка: verify.html, подпись — директор Султанов Р. К.).'
      }
    },
    {
      id: 'test_threshold',
      keywords: ['тест', 'упай', 'балл', '80%', 'проходн', 'пайыз', 'процент', 'кайра тапшыр', 'пересда', 'порог'],
      reply: {
        ky: 'Ар бир модулдук тестте 10 суроо берилет, өтүү чеги — кеминде 80% (10 суроонун 8ин туура белгилөө керек). Эгер биринчи жолу жетпей калса, тестти чектөөсүз кайра тапшырууга болот. Методика бөлүмүндөгү мини-тесттер да 80% чеги менен эсептелет.',
        ru: 'В каждом модульном тесте 10 вопросов, проходной порог — минимум 80% (не менее 8 верных ответов из 10). При необходимости тест можно пересдавать неограниченное число раз. Мини-тесты раздела методики также требуют 80%+.'
      }
    },
    {
      id: 'practice',
      keywords: ['практик', 'практич', 'тапшырма', 'задани', 'шаблон', '30 белги', '30 символ', 'үлгү', 'улгу'],
      reply: {
        ky: 'Ар бир модулда практикалык тапшырма бар. Даяр үлгү (шаблон) жеке сабак иштелмеңизди жазууга багыт берет: өз алдынча кеминде 30 белгиден турган, үлгүдөн айырмаланган текст жазып «Сактоо» баскычын басыңыз. Ошондой эле курстун схема бөлүмүндөгү талааларды да сактаса болот.',
        ru: 'В каждом модуле предусмотрена практическая работа. Для зачёта введите собственную разработку длиной не менее 30 символов (текст должен отличаться от исходного шаблона) и нажмите «Сохранить работу». Дополнительно можно заполнять схемы уроков.'
      }
    },
    {
      id: 'duration',
      keywords: ['канча саат', 'сколько часов', '72 саат', '72 часа', 'узактыгы', 'длится', 'модуль', 'модули', 'модулей', 'формат', 'убакыт'],
      reply: {
        ky: 'Ар бир курс 72 сааттык кыска мөөнөттүү квалификацияны жогорулатуу программасы болуп саналат. Окуу 6 модулдан туруп, онлайн форматта, өзүңүзгө ыңгайлуу убакытта өтүлөт (лекциялар, методика, практика, тесттер).',
        ru: 'Каждый курс рассчитан на 72 часа (краткосрочное повышение квалификации). Обучение состоит из 6 модулей и проходит полностью онлайн в удобном для Вас темпе: лекции, методика, практические задания и тесты.'
      }
    },
    {
      id: 'register',
      keywords: ['каттал', 'кирүү', 'кируу', 'кирем', 'регистрац', 'зарегистр', 'войти', 'вход на', 'вход в', 'логин', 'аккаунт', 'демо'],
      reply: {
        ky: 'Керектүү курстун барагын ачып, «Катталуу» өтмөгүнө өтүңүз да аты-жөнүңүздү, район/шаарды, мектеп/уюмду, электрондук почтаңызды жана сыр сөздү толтуруңуз. Эгер жөн гана таанышып көргүңүз келсе, «Демо-көрүү (катталбай ачуу)» шилтемесин колдонсоңуз болот.',
        ru: 'Откройте страницу нужного курса, перейдите на вкладку «Регистрация» и укажите ФИО, район/город, школу/организацию, email и пароль. Для предварительного ознакомления без регистрации есть кнопка «Демо-просмотр».'
      }
    },
    {
      id: 'forgot_password',
      keywords: ['сыр соз', 'сыр сөз', 'парол', 'унут', 'забыл', 'калыбына', 'восстанов'],
      reply: {
        ky: 'Сыр сөздү унутуп калсаңыз, кирүү терезесинин астындагы «Логинди же сыр сөздү унуттуңузбу?» шилтемесин басып, катталган почтаңызды жана жаңы сыр сөздү киргизип жаңырта аласыз.',
        ru: 'Если Вы забыли пароль, нажмите «Забыли логин или пароль?» под формой входа, введите указанный при регистрации email и задайте новый пароль.'
      }
    },
    {
      id: 'cabinet_verify',
      keywords: ['кабинет', 'текшер', 'провер', 'подлинност'],
      reply: {
        ky: 'Жеке кабинетке өтүү үчүн порталдагы cabinet.html, ал эми берилген сертификаттын аныктыгын каттоо номери боюнча текшерүү үчүн verify.html барагы колдонулат.',
        ru: 'Для входа в общий кабинет на портале используется страница cabinet.html, а для проверки подлинности сертификата по номеру — страница verify.html.'
      }
    },
    {
      id: 'districts',
      keywords: ['район', 'аймак', 'чуй', 'чүй', 'бишкек', 'токмок', 'сокулук', 'кемин', 'аламудун', 'аламүдүн', 'ысык-ата', 'жайыл', 'панфилов', 'москва'],
      reply: {
        ky: 'Портал Чүй облусунун бардык райондорун жана шаарларын камтыйт: Аламүдүн, Сокулук, Панфилов, Ысык-Ата, Москва, Жайыл, Кемин, Чүй райондору, Токмок жана Бишкек шаарлары.',
        ru: 'В платформе представлены все районы и города Чуйской области: Аламудунский, Сокулукский, Панфиловский, Ысык-Атинский, Московский, Жайылский, Кеминский, Чуйский районы, г. Токмок и г. Бишкек.'
      }
    },
    {
      id: 'languages',
      keywords: ['кыргыз тил', 'орус тил', 'тилде', 'тилин', 'тили', 'кыргызча', 'орусча', 'язык', 'на русском', 'на кыргызск', 'котор', 'переключ'],
      reply: {
        ky: 'Бардык сайт жана жаңы курстар эки тилде (КЫР / РУС) иштейт. Жогорку оң бурчтагы КЫР / РУС баскычы аркылуу каалаган учурда тилди алмаштыра аласыз.',
        ru: 'Портал и новые курсы полностью двуязычны (КЫР / РУС). Язык интерфейса, лекций, практик и тестов переключается кнопкой КЫР / РУС в правом верхнем углу.'
      }
    },
    {
      id: 'backup_storage',
      keywords: ['сакталат', 'браузер', 'очуп', 'өчүп', 'көчүрмө', 'кочурмо', 'экспорт', 'импорт', 'json', 'csv', 'сохраняются', 'сохраняется', 'резерв', 'localstorage'],
      reply: {
        ky: 'Жаңы курстарда окуу прогрессиңиз ушул браузерде (localStorage) акысыз сакталат. Башка компьютерге өтсөңүз же маалыматты сактап коюу үчүн «Орнотуулар» бөлүмүнөн JSON көчүрмөсүн же CSV отчётун жүктөп алсаңыз болот.',
        ru: 'В новых курсах прогресс обучения сохраняется локально в браузере (localStorage). Чтобы не потерять данные или перенести их на другой компьютер, скачайте резервную копию JSON или отчёт CSV в разделе «Настройки».'
      }
    },
    {
      id: 'price_contact',
      keywords: ['баасы', 'акысы', 'канча турат', 'толом', 'төлөм', 'акысыз', 'бекер', 'стоим', 'стоит', 'цена', 'оплат', 'платн', 'бесплатн', 'телефон', 'байланыш', 'контакт', 'номер', 'дарек', 'адрес'],
      reply: {
        ky: 'Курстун акысы, так башталуу датасы же администрациянын телефон номери порталдын ачык каталогунда көрсөтүлгөн эмес. Онлайн материалдарды ачуу, катталуу жана тесттерди тапшыруу сайтта эркин жеткиликтүү; уюштуруу маселелери боюнча ЧОББИнин администрациясына же негизги порталга кайрылыңыз.',
        ru: 'Стоимость обучения, точные даты потоков и прямые телефоны администрации не указаны в открытом каталоге портала. Сами учебные материалы, тесты и задания на сайте открываются свободно; по организационным вопросам обращайтесь в администрацию ЧОИО.'
      }
    },
    {
      id: 'thanks',
      keywords: ['рахмат', 'ыраазы', 'спасиб', 'благодар'],
      reply: {
        ky: 'Эч нерсе эмес! Окууңузда ийгиликтер болсун. Дагы сурооңуз болсо жаза бериңиз.',
        ru: 'Пожалуйста! Успехов в обучении. Если появятся ещё вопросы — пишите.'
      }
    }
  ];

  function scoreIntent(item, clean, loose) {
    var score = 0;
    for (var i = 0; i < item.keywords.length; i++) {
      var kw = normExact(item.keywords[i]);
      var kwLoose = normLoose(item.keywords[i]);
      if (clean.indexOf(kw) !== -1) score += kw.indexOf(' ') !== -1 ? 5 : 3;
      else if (loose.indexOf(kwLoose) !== -1) score += kwLoose.indexOf(' ') !== -1 ? 4 : 2;
    }
    return score;
  }

  function answerQuery(query, forcedMode, fallbackUiLang) {
    var lang = detectLang(query, forcedMode, fallbackUiLang);
    var clean = normExact(query);
    var loose = normLoose(query);
    if (!clean) {
      return {
        lang: lang,
        text: lang === 'ky' ? 'Сураныч, сурооңузду жазыңыз.' : 'Пожалуйста, введите ваш вопрос.',
        links: []
      };
    }

    var bestIntent = null;
    var bestScore = 0;
    for (var i = 0; i < FAQ_ITEMS.length; i++) {
      var s = scoreIntent(FAQ_ITEMS[i], clean, loose);
      if (s > bestScore) {
        bestScore = s;
        bestIntent = FAQ_ITEMS[i];
      }
    }

    var courseMatches = findCourseMatches(query);

    // Prefer specific course lookup when user asks about a particular subject unless another non-district FAQ intent matched cleanly.
    if (courseMatches.length && (bestScore < 3 || (bestIntent && bestIntent.id === 'districts')) && (!bestIntent || bestIntent.id !== 'courses_list')) {
      var primary = courseMatches[0];
      var link = resolveHref(primary.href);
      var leadTxt = primary.lead && primary.lead[lang] ? '\n' + primary.lead[lang] : '';
      var intro = lang === 'ky'
        ? '«' + primary.title.ky + '» курсу («' + primary.dept.ky + '» бөлүмү) порталда бар.' + leadTxt + '\nФорматы: 72 саат, 6 модуль, тесттер (80%+) жана практикалык иштер.'
        : 'Курс «' + primary.title.ru + '» (отделение «' + primary.dept.ru + '») доступен на портале.' + leadTxt + '\nФормат: 72 часа, 6 модулей, тесты (80%+) и практические работы.';
      var links = [];
      courseMatches.forEach(function (m) {
        var resolved = resolveHref(m.href);
        if (resolved) links.push({ label: m.title[lang], href: resolved });
      });
      return { lang: lang, text: intro, links: links };
    }

    if (bestIntent && bestScore >= 2) {
      var replyText = typeof bestIntent.buildReply === 'function'
        ? bestIntent.buildReply(lang)
        : bestIntent.reply[lang];
      return { lang: lang, text: replyText, links: [] };
    }

    return {
      lang: lang,
      text: lang === 'ky'
        ? 'Сурооңуз боюнча так дал келген жооп табылган жок. Төмөндөгү темалар боюнча сурай аласыз: курстардын тизмеси (20 курс), 72 сааттык окуу форматы, тест өтүү чеги (80%), практикалык иштер, катталуу же сертификат алуу шарттары.'
        : 'Точного совпадения по этому вопросу не нашлось. Вы можете спросить о списке курсов (20 направлений), 72-часовом формате, проходном пороге тестов (80%), практических заданиях, регистрации или получении сертификата.',
      links: [{ label: UI_TEXT[lang].portalLink, href: PORTAL_URL + '?lang=' + lang }]
    };
  }

  function injectStyles() {
    if (document.getElementById('chyiFaqStyles')) return;
    var style = document.createElement('style');
    style.id = 'chyiFaqStyles';
    style.textContent =
      '.chyi-faq-root{position:fixed;right:18px;bottom:18px;z-index:9990;font-family:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}' +
      '.chyi-faq-fab{display:inline-flex;align-items:center;gap:8px;padding:11px 16px;border:0;border-radius:999px;background:linear-gradient(135deg,#0f5c58 0%,#154c79 100%);color:#fff;font-weight:700;font-size:14px;cursor:pointer;box-shadow:0 10px 26px rgba(15,92,88,.35);transition:transform .15s ease,box-shadow .15s ease}' +
      '.chyi-faq-fab:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(15,92,88,.42)}' +
      '.chyi-faq-panel{position:fixed;right:18px;bottom:74px;width:min(390px,calc(100vw - 24px));max-height:min(540px,calc(100vh - 104px));display:none;flex-direction:column;background:#fff;color:#142824;border:1px solid #d5e3df;border-radius:16px;box-shadow:0 20px 48px rgba(10,34,30,.24);overflow:hidden}' +
      '.chyi-faq-panel.open{display:flex}' +
      'body.dark .chyi-faq-panel{background:#162220;color:#eef6f4;border-color:#2c433f}' +
      '.chyi-faq-head{padding:12px 14px;background:linear-gradient(135deg,#0f5c58 0%,#154c79 100%);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:8px}' +
      '.chyi-faq-title{margin:0;font-size:15px;font-weight:700;line-height:1.2}' +
      '.chyi-faq-sub{font-size:11.5px;opacity:.9;display:block;margin-top:2px}' +
      '.chyi-faq-head-tools{display:flex;align-items:center;gap:4px}' +
      '.chyi-faq-mini{border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;border-radius:7px;padding:4px 7px;font-size:11.5px;font-weight:600;cursor:pointer}' +
      '.chyi-faq-mini[aria-pressed="true"]{background:#fff;color:#0f5c58;border-color:#fff}' +
      '.chyi-faq-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:9px;background:#f7fbfa;font-size:13.5px;line-height:1.48}' +
      'body.dark .chyi-faq-log{background:#101a18}' +
      '.chyi-faq-msg{padding:9px 11px;border-radius:12px;max-width:92%;white-space:pre-line;word-break:break-word}' +
      '.chyi-faq-msg.bot{align-self:flex-start;background:#fff;border:1px solid #d9e7e3;color:#142824}' +
      'body.dark .chyi-faq-msg.bot{background:#1d2b28;border-color:#2e4641;color:#eef6f4}' +
      '.chyi-faq-msg.user{align-self:flex-end;background:#e1f3ef;border:1px solid #b8ded6;color:#0d3b38}' +
      'body.dark .chyi-faq-msg.user{background:#184743;border-color:#276b65;color:#eef6f4}' +
      '.chyi-faq-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}' +
      '.chyi-faq-link{display:inline-block;padding:5px 9px;border-radius:8px;background:#0f5c58;color:#fff !important;text-decoration:none;font-size:12px;font-weight:600}' +
      '.chyi-faq-chips{padding:8px 10px;border-top:1px solid #e3eeeb;display:flex;flex-wrap:wrap;gap:6px;background:#fff}' +
      'body.dark .chyi-faq-chips{background:#162220;border-color:#2c433f}' +
      '.chyi-faq-chip{border:1px solid #c7dcd6;background:#f3f9f7;color:#0f5c58;border-radius:999px;padding:5px 10px;font-size:12px;cursor:pointer;text-align:left}' +
      '.chyi-faq-chip:hover{background:#e2f2ee}' +
      'body.dark .chyi-faq-chip{background:#1d2d2a;border-color:#34514b;color:#bfe7df}' +
      '.chyi-faq-form{display:flex;gap:6px;padding:10px;border-top:1px solid #e3eeeb;background:#fff}' +
      'body.dark .chyi-faq-form{background:#162220;border-color:#2c433f}' +
      '.chyi-faq-input{flex:1;min-width:0;padding:8px 10px;border:1px solid #c6dad5;border-radius:10px;font-size:13.5px;background:#fff;color:#142824}' +
      'body.dark .chyi-faq-input{background:#101a18;color:#eef6f4;border-color:#34514b}' +
      '.chyi-faq-send{padding:8px 12px;border:0;border-radius:10px;background:#0f5c58;color:#fff;font-weight:600;font-size:13px;cursor:pointer}' +
      '@media print{.chyi-faq-root{display:none !important}}';
    (document.head || document.documentElement).appendChild(style);
  }

  function detectPageUiLang() {
    var htmlLang = (document.documentElement && document.documentElement.lang || '').toLowerCase();
    if (htmlLang === 'ru' || htmlLang === 'ky') return htmlLang;
    try {
      var p = new URLSearchParams(global.location.search).get('lang');
      if (p === 'ru' || p === 'ky') return p;
    } catch (e) {}
    return 'ky';
  }

  function mountWidget() {
    if (typeof document === 'undefined' || !document.createElement || !document.body) return;
    if (document.getElementById('chyiFaqRoot')) return;

    injectStyles();

    var uiLang = detectPageUiLang();
    var mode = 'auto';
    var messages = [];

    var root = document.createElement('div');
    root.id = 'chyiFaqRoot';
    root.className = 'chyi-faq-root';

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'chyiFaqFab';
    fab.className = 'chyi-faq-fab';
    fab.setAttribute('aria-expanded', 'false');

    var panel = document.createElement('section');
    panel.id = 'chyiFaqPanel';
    panel.className = 'chyi-faq-panel';
    panel.setAttribute('aria-label', 'CHYI FAQ Assistant');

    var head = document.createElement('div');
    head.className = 'chyi-faq-head';
    var titleBox = document.createElement('div');
    var titleEl = document.createElement('h3');
    titleEl.className = 'chyi-faq-title';
    var subEl = document.createElement('span');
    subEl.className = 'chyi-faq-sub';
    titleBox.appendChild(titleEl);
    titleBox.appendChild(subEl);

    var headTools = document.createElement('div');
    headTools.className = 'chyi-faq-head-tools';

    var btnAuto = document.createElement('button');
    var btnKy = document.createElement('button');
    var btnRu = document.createElement('button');
    var btnClear = document.createElement('button');
    var btnClose = document.createElement('button');

    [
      [btnAuto, 'auto'],
      [btnKy, 'ky'],
      [btnRu, 'ru']
    ].forEach(function (pair) {
      var b = pair[0];
      b.type = 'button';
      b.className = 'chyi-faq-mini';
      b.setAttribute('data-faq-mode', pair[1]);
      b.addEventListener('click', function () {
        mode = pair[1];
        if (mode === 'ky' || mode === 'ru') uiLang = mode;
        syncLabels();
      });
    });
    btnKy.textContent = 'КЫР';
    btnRu.textContent = 'РУС';

    btnClear.type = 'button';
    btnClear.className = 'chyi-faq-mini';
    btnClose.type = 'button';
    btnClose.className = 'chyi-faq-mini';
    btnClose.textContent = '✕';

    headTools.appendChild(btnAuto);
    headTools.appendChild(btnKy);
    headTools.appendChild(btnRu);
    headTools.appendChild(btnClear);
    headTools.appendChild(btnClose);
    head.appendChild(titleBox);
    head.appendChild(headTools);

    var logEl = document.createElement('div');
    logEl.id = 'chyiFaqLog';
    logEl.className = 'chyi-faq-log';

    var chipsEl = document.createElement('div');
    chipsEl.className = 'chyi-faq-chips';

    var form = document.createElement('form');
    form.className = 'chyi-faq-form';
    var input = document.createElement('input');
    input.type = 'text';
    input.id = 'chyiFaqInput';
    input.className = 'chyi-faq-input';
    input.autocomplete = 'off';
    var sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.className = 'chyi-faq-send';
    form.appendChild(input);
    form.appendChild(sendBtn);

    panel.appendChild(head);
    panel.appendChild(logEl);
    panel.appendChild(chipsEl);
    panel.appendChild(form);
    root.appendChild(panel);
    root.appendChild(fab);
    document.body.appendChild(root);

    function renderMessages() {
      logEl.innerHTML = '';
      if (!messages.length) {
        messages.push({ role: 'bot', text: UI_TEXT[uiLang].welcome, links: [] });
      }
      messages.forEach(function (m) {
        var div = document.createElement('div');
        div.className = 'chyi-faq-msg ' + m.role;
        div.textContent = m.text;
        if (m.links && m.links.length) {
          var lwrap = document.createElement('div');
          lwrap.className = 'chyi-faq-links';
          m.links.forEach(function (lnk) {
            var a = document.createElement('a');
            a.className = 'chyi-faq-link';
            a.href = lnk.href;
            a.textContent = lnk.label;
            lwrap.appendChild(a);
          });
          div.appendChild(lwrap);
        }
        logEl.appendChild(div);
      });
      logEl.scrollTop = logEl.scrollHeight;
    }

    function submitQuestion(text) {
      var q = String(text || '').trim();
      if (!q) return;
      messages.push({ role: 'user', text: q, links: [] });
      var res = answerQuery(q, mode, uiLang);
      uiLang = res.lang;
      messages.push({ role: 'bot', text: res.text, links: res.links || [] });
      input.value = '';
      syncLabels();
      renderMessages();
    }

    function syncLabels() {
      var t = UI_TEXT[uiLang] || UI_TEXT.ky;
      fab.textContent = '💬 ' + t.fabLabel;
      titleEl.textContent = t.headerTitle;
      subEl.textContent = t.headerSub;
      btnAuto.textContent = t.modeAuto;
      btnClear.title = t.clear;
      btnClear.textContent = '↺';
      btnClose.title = t.close;
      input.placeholder = t.placeholder;
      sendBtn.textContent = t.send;

      btnAuto.setAttribute('aria-pressed', String(mode === 'auto'));
      btnKy.setAttribute('aria-pressed', String(mode === 'ky'));
      btnRu.setAttribute('aria-pressed', String(mode === 'ru'));

      chipsEl.innerHTML = '';
      t.quick.forEach(function (qText) {
        var cb = document.createElement('button');
        cb.type = 'button';
        cb.className = 'chyi-faq-chip';
        cb.textContent = qText;
        cb.addEventListener('click', function () {
          submitQuestion(qText);
        });
        chipsEl.appendChild(cb);
      });
    }

    function toggleOpen(forceState) {
      var isOpen = typeof forceState === 'boolean' ? forceState : !panel.classList.contains('open');
      panel.classList.toggle('open', isOpen);
      fab.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        renderMessages();
        setTimeout(function () { if (input.focus) input.focus(); }, 20);
      }
    }

    fab.addEventListener('click', function () { toggleOpen(); });
    btnClose.addEventListener('click', function () { toggleOpen(false); });
    btnClear.addEventListener('click', function () {
      messages = [{ role: 'bot', text: UI_TEXT[uiLang].cleared, links: [] }];
      renderMessages();
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      submitQuestion(input.value);
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && panel.classList.contains('open')) toggleOpen(false);
    });

    // Keep assistant synchronized when user toggles site language (КЫР / РУС).
    document.addEventListener('click', function (ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest('[data-lang]') : null;
      if (target && mode === 'auto') {
        var newLang = target.getAttribute('data-lang');
        if (newLang === 'ky' || newLang === 'ru') {
          uiLang = newLang;
          if (messages.length === 1 && messages[0].role === 'bot') {
            messages[0].text = UI_TEXT[uiLang].welcome;
          }
          syncLabels();
          if (panel.classList.contains('open')) renderMessages();
        }
      }
    });

    if (typeof global.MutationObserver !== 'undefined' && document.documentElement) {
      var obs = new global.MutationObserver(function () {
        if (mode !== 'auto') return;
        var dl = detectPageUiLang();
        if (dl !== uiLang) {
          uiLang = dl;
          if (messages.length === 1 && messages[0].role === 'bot') {
            messages[0].text = UI_TEXT[uiLang].welcome;
          }
          syncLabels();
          if (panel.classList.contains('open')) renderMessages();
        }
      });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }

    syncLabels();
  }

  var api = {
    detectLang: detectLang,
    answerQuery: answerQuery,
    findCourseMatches: findCourseMatches,
    formatCourseList: formatCourseList,
    mountWidget: mountWidget
  };

  global.CHYI_FAQ_API = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountWidget);
    else mountWidget();
  }
})(typeof window !== 'undefined' ? window : globalThis);
