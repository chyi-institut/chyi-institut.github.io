(function (global) {
  'use strict';

  var DISTRICTS = [
    { id: 'alamudun', ky: 'Аламүдүн району', ru: 'Аламединский район' },
    { id: 'jaiyl', ky: 'Жайыл району', ru: 'Жайыльский район' },
    { id: 'kemin', ky: 'Кемин району', ru: 'Кеминский район' },
    { id: 'moscow', ky: 'Москва району', ru: 'Московский район' },
    { id: 'panfilov', ky: 'Панфилов району', ru: 'Панфиловский район' },
    { id: 'sokuluk', ky: 'Сокулук району', ru: 'Сокулукский район' },
    { id: 'ysyk-ata', ky: 'Ысык-Ата району', ru: 'Ыссык-Атинский район' },
    { id: 'chui', ky: 'Чүй району', ru: 'Чуйский район' },
    { id: 'tokmok', ky: 'Токмок шаары', ru: 'г. Токмок' },
    { id: 'bishkek', ky: 'Бишкек шаары', ru: 'г. Бишкек' }
  ];

  var NAV_ICONS = {
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/>',
    path: '<path d="M5 19L19 5M19 5h-6M19 5v6M5 7h4v4H5zM15 13h4v4h-4z"/>',
    standards: '<path d="M12 3l7 3v5c0 4.5-3 8-7 9.5C8 19 5 15.5 5 11V6l7-3zM9 12l2 2 4-4"/>',
    methodology: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5zM20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2.5V5.5z"/>',
    resources: '<path d="M4 19h16M5 15l4-10 4 10M6.5 12h5M15 9h5M15 13h5M15 17h5"/>',
    modules: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    python: '<path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 6l-2 12"/>',
    assessment: '<path d="M9 11l3 3 6-6M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
    stats: '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
    certificate: '<path d="M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9 14.5L7.5 21l4.5-2 4.5 2-1.5-6.5"/>',
    settings: '<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.65 1.65 0 0 0-1.8-.3 1.65 1.65 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.65 1.65 0 0 0-1-1.5 1.65 1.65 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.65 1.65 0 0 0 .3-1.8 1.65 1.65 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.65 1.65 0 0 0 1.5-1 1.65 1.65 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.65 1.65 0 0 0 1.8.3h.1a1.65 1.65 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.65 1.65 0 0 0 1 1.5 1.65 1.65 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.65 1.65 0 0 0-.3 1.8v.1a1.65 1.65 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.65 1.65 0 0 0-1.5 1z"/>'
  };

  var UI = {
    ky: {
      ministry: 'Кыргыз Республикасынын Агартуу министрлиги',
      institute: 'Чүй облустук билим берүү институту',
      eyebrow: 'МУГАЛИМДЕРДИН КЕСИПТИК ӨНҮГҮҮСҮ',
      backMain: 'Негизги сайтка кайтуу',
      enrollBtn: 'Курска катталуу',
      tabLogin: 'Кирүү',
      tabRegister: 'Катталуу',
      loginHeading: 'Платформага кирүү',
      loginIntro: 'АИС «Мугалим» ПИН номериңиз (14 цифра) же Email аркылуу кириңиз. Расмий mugalim.edu.gov.kg сыр сөзү суралбайт.',
      regHeading: 'Жаңы аккаунт ачуу',
      regIntro: 'Маалыматыңыз бардык онлайн курстар үчүн ушул браузерде сакталат.',
      fullName: 'Аты-жөнүңүз',
      pinLabel: 'ПИН / ИЖН (АИС «Мугалим», 14 цифра)',
      pinHint: 'Расмий mugalim.edu.gov.kg сыр сөзү суралбайт.',
      loginIdentifier: 'ПИН (14 цифра) же Email',
      loginIdentifierPlaceholder: '20101199000123 же teacher@mektep.kg',
      district: 'Район',
      districtPlaceholder: 'Районду тандаңыз',
      districtRequired: 'Районду тандаңыз.',
      genderLabel: 'Жынысы',
      genderPlaceholder: 'Жынысын тандаңыз',
      genderFemale: 'Аял',
      genderMale: 'Эркек',
      genderRequired: 'Жынысын тандаңыз.',
      genderHint: 'ПИН боюнча автоматтык тандалат, өзгөртсө болот.',
      school: 'Мектеп / Билим берүү уюму',
      email: 'Электрондук почта (Email)',
      emailOptional: 'Электрондук почта (Email, милдеттүү эмес)',
      password: 'Сыр сөз',
      confirmPass: 'Сыр сөздү ырастоо',
      showPass: 'Көрүү',
      hidePass: 'Жашыруу',
      loginBtn: 'Кирүү →',
      registerBtn: 'Каттоону жиберүү →',
      demoLink: 'Демо-көрүү (катталбай ачуу)',
      forgotLink: 'Логинди же сыр сөздү унуттуңузбу?',
      localNotice: 'Профиль ушул браузерде (localStorage) сакталат.',
      cloudNotice: 'Каттоо жана прогресс Google Таблицага (булутка) сакталат — башка телефон же компьютерден ошол эле логин жана сыр сөз менен кире аласыз.',
      cloudChecking: 'Аккаунт булуттан текшерилүүдө…',
      cloudLocked: 'Туура эмес аракет өтө көп болду. 15 мүнөттөн кийин кайра аракет кылыңыз.',
      cloudRemoved: 'Бул каттоо администратор тарабынан жабылган. Курска кайра катталыңыз же ЧОББИге кайрылыңыз.',
      passMismatch: 'Сыр сөздөр дал келген жок.',
      badLogin: 'ПИН/Email же сыр сөз туура эмес.',
      pinInvalid: 'ПИН (ИЖН) так 14 цифрадан турушу керек.',
      pinOrEmailNeeded: '14 орундуу ПИН номерин же Email дарегиңизди киргизиңиз.',
      pinChecking: 'ПИН тизмеси текшерилүүдө...',
      pinNotAllowed: 'Бул ПИН уруксат берилген АИС «Мугалим» тизмесинде жок.',
      pinCheckError: 'ПИН текшерүү серверине кошулуу мүмкүн болгон жок.',
      pinRegisterHint: 'Бул ПИН азырынча каттала элек. Төмөндөгү форманы бир жолу толтуруп сактаңыз.',
      aisBannerTitle: 'АИС «Мугалим» бирдиктүү профили табылды',
      aisQuickBtn: 'АИС «Мугалим» профили менен кирүү →',
      aisPassHint: 'Эгер ПИН башка курстан сакталган болсо же сыр сөз коюлбаса, сыр сөздү бош калтырса болот.',
      profileSyncNote: 'Бул маалымат бардык онлайн курстар үчүн бирдиктүү сакталат.',
      recoverTitle: 'Сыр сөздү калыбына келтирүү',
      recoverDesc: 'Катталган ПИН номериңизди же email дарегиңизди жана жаңы сыр сөздү киргизиңиз.',
      newPassword: 'Жаңы сыр сөз',
      recoverSubmit: 'Жаңыртуу',
      close: 'Жабуу',
      logout: 'Чыгуу',
      menuToggle: 'Меню',
      profileBtn: 'Менин профилим',
      sidebarProgTitle: 'Окуу модулдарынын аткарылышы',
      crumbPrefix: 'КЕСИПТИК ӨНҮГҮҮ',
      hello: 'Саламатсызбы,',
      homeHeroSub: 'Курс модулдарын ирээти менен окуп, практикалык тапшырманы сактап, ар бир тесттен кеминде 80% алыңыз.',
      openModulesBtn: 'Модулдарды ачуу →',
      activeMethodsBtn: 'Активдүү ыкмалар',
      programBtn: 'Курстун программасы',
      nextStepLabel: 'КИЙИНКИ СУНУШТАЛГАН КАДАМ',
      continueBtn: 'Окууну улантуу',
      modulesTitle: 'Окуу модулдары',
      seeAll: 'Баарын көрүү',
      finalProjTitle: 'Жыйынтык баалоо жана долбоор',
      finalProjDesc: 'Бардык 6 модулдагы жетишкендиктерди жана жыйынтыктоочу көрсөткүчтөрдү текшериңиз.',
      finalProjBtn: 'Темаларды көрүү',
      statsReadCap: 'Окулган лекциялар',
      statsTestCap: '80%+ өткөн тесттер',
      statsPracCap: 'Сакталган практика',
      statsSchCap: 'Толтурулган схемалар',
      nav: {
        home: 'Башкы бет',
        path: 'Курстун программасы',
        standards: 'Стандарттар',
        methodology: 'Окутуунун методикасы',
        resources: 'Билим базасы',
        modules: 'Окуу модулдары',
        python: 'Активдүү ыкмалар',
        assessment: 'Жыйынтыктоочу баалоо',
        stats: 'Менин жыйынтыктарым',
        certificate: 'Сертификат',
        settings: 'Орнотуулар',
        profile: 'Менин профилим'
      },
      modStatusNew: 'Жаңы модуль',
      modStatusStart: 'Жүрүп жатат',
      modStatusDone: 'Аяктады',
      bestScore: 'Эң мыкты тест:',
      minutes: 'мүн',
      openBtn: 'Ачуу',
      backToModules: 'Модулдарга кайтуу',
      stepLecture: 'Лекция',
      stepPractice: 'Практикалык иш',
      stepTest: 'Тест',
      jumpMaterial: 'Окуу материалы',
      jumpPractice: 'Практикалык иш',
      jumpQuiz: 'Модулдун тести',
      step1Kicker: '1-кадам',
      step2Kicker: '2-кадам',
      step3Kicker: '3-кадам',
      tocTitle: 'Мазмуну',
      expandAll: 'Баарын ачуу',
      collapseAll: 'Баарын жабуу',
      readMeta: 'окуу',
      wordsMeta: 'сөз',
      speakBtn: 'Үн менен окуу',
      moduleParts: 'Модулдун негизги бөлүктөрү',
      exampleUseTitle: 'Сабакта колдонуу мисалы',
      takeawayLabel: 'Жыйынтык:',
      appsTitle: 'Практикалык колдонмо',
      exampleTitle: 'Сабактын кадам-кадам мисалы',
      worksheetTitle: 'Окуучулар үчүн жумушчу барак',
      printWorksheet: 'Баракты басып чыгаруу',
      mistakesVsTips: 'Типтүү каталар · Кеңештер',
      mistakesHead: 'Көп кетирилген каталар',
      tipsHead: 'Практикалык кеңештер',
      reflectionHead: 'Рефлексия жана өзүн-өзү текшерүү',
      readingHead: 'Сунушталуучу адабият',
      sourcesHead: 'Булактар',
      practiceSteps: 'Аткаруу кадамдары',
      practiceCriteria: 'Баалоо критерийлери',
      savePractice: 'Ишти сактоо',
      applyTemplate: 'Үлгүнү колдонуу',
      practicePlaceholder: 'Өз иштелмеңизди жазыңыз (кеминде 30 белги)...',
      charsLabel: 'белги · кеминде 30',
      practiceRuleError: 'Жооп кеминде 30 белги болуп, даяр үлгүдөн айырмаланышы керек.',
      practiceSaved: 'Практикалык иш ийгиликтүү сакталды!',
      quizRule: 'Өтүү чеги: кеминде 80% (10 суроонун 8и туура болушу шарт).',
      quizQuestionLabel: '-суроо',
      quizCorrect: 'Туура!',
      quizWrong: 'Туура эмес.',
      quizNext: 'Кийинки суроо →',
      quizFinish: 'Жыйынтыкты көрүү',
      quizRetry: 'Тестти кайра тапшыруу',
      quizPassed: 'Куттуктайбыз! 80% чегинен өттүңүз.',
      quizFailed: 'Өтүү үчүн кеминде 80% (8/10) туура жооп керек.',
      quizReview: 'Суроолор боюнча талдоо',
      yourAns: 'Сиздин жообуңуз:',
      correctAns: 'Туура жооп:',
      prevMod: 'Мурунку модул',
      nextMod: 'Кийинки модул',
      stdTab1: 'Предметтик стандарт',
      stdTab2: 'Өзгөчөлүктөр таблицасы',
      methodIntro: 'Предметтик методика боюнча тереңдетилген кошумча сабактар',
      methodAllBack: '← Бардык методика сабактары',
      methodQuizHint: '5 суроолук мини-тест (80% өтүү чеги).',
      libSearchPlaceholder: 'Модул же термин боюнча издөө...',
      tplHead: 'Даяр шаблондор (көчүрүү жана TXT жүктөө)',
      copyBtn: 'Үлгүнү көчүрүү',
      downloadTxt: 'TXT жүктөө',
      glossaryTitle: 'Эки тилдүү глоссарий (КЫР / РУС)',
      schemeSave: 'Схеманы сактоо',
      schemeSaved: 'Сабак схемасы сакталды!',
      schemeMinErr: 'Ар бир талаага кеминде 8 белги жазыңыз.',
      printResults: 'Басып чыгаруу',
      certLockedTitle: 'Сертификатка жол',
      certLockedDesc: 'Сертификатты ачуу үчүн бардык 6 модулда ≥80% тест тапшырып, 6 практикалык ишти сактоо керек.',
      certPreviewBtn: 'Сертификат макетин алдын ала көрүү (Үлгү)',
      certSampleMark: 'ҮЛГҮ · ТЕКШЕРҮҮ ҮЧҮН',
      certTitle: 'СЕРТИФИКАТ',
      certCompleted: 'программасы боюнча 72 саат көлөмдөгү квалификацияны жогорулатуу курсунан өткөндүгү ырасталат.',
      certModulesLabel: 'Өздөштүрүлгөн модулдар:',
      certSignerRole: 'Директор',
      certIdLabel: 'Каттоо №',
      certCabinetNote: 'Онлайн текшерүү: verify.html',
      certPrint: 'Басып чыгаруу / PDF',
      copyId: 'ID көчүрүү',
      copied: 'Көчүрүлдү!',
      saveProfile: 'Профилди сактоо',
      profileSaved: 'Профиль жаңыртылды!',
      settingsTitle: 'Орнотуулар жана резервдик көчүрмө',
      langLabel: 'Интерфейс тили',
      themeLabel: 'Түс режими',
      darkCheckbox: 'Караңгы режимди (Dark mode) колдонуу',
      fontLabel: 'Арип өлчөмү',
      ttsSpeedLabel: 'Үн менен окуу ылдамдыгы',
      backupExport: 'Прогрессти жүктөп алуу (JSON)',
      backupImport: 'JSON файлдан калыбына келтирүү',
      csvExport: 'Отчетту жүктөө (Excel / CSV)',
      resetBtn: 'Прогрессти тазалоо'
    },
    ru: {
      ministry: 'Министерство просвещения Кыргызской Республики',
      institute: 'Чуйский областной институт образования',
      eyebrow: 'ПОВЫШЕНИЕ КВАЛИФИКАЦИИ ПЕДАГОГОВ',
      backMain: 'Вернуться на главный сайт',
      enrollBtn: 'Записаться на курс',
      tabLogin: 'Вход',
      tabRegister: 'Регистрация',
      loginHeading: 'Вход на платформу',
      loginIntro: 'Войдите по 14-значному ПИН АИС «Мугалим» или через Email. Официальный пароль от mugalim.edu.gov.kg не запрашивается.',
      regHeading: 'Создание аккаунта',
      regIntro: 'Данные сохраняются в этом браузере для всех онлайн-курсов.',
      fullName: 'ФИО (полностью)',
      pinLabel: 'ПИН / ИНН (АИС «Мугалим», 14 цифр)',
      pinHint: 'Официальный пароль от mugalim.edu.gov.kg не запрашивается.',
      loginIdentifier: 'ПИН (14 цифр) или Email',
      loginIdentifierPlaceholder: '20101199000123 или teacher@mektep.kg',
      district: 'Район',
      districtPlaceholder: 'Выберите район',
      districtRequired: 'Выберите район.',
      genderLabel: 'Пол',
      genderPlaceholder: 'Выберите пол',
      genderFemale: 'Женский',
      genderMale: 'Мужской',
      genderRequired: 'Выберите пол.',
      genderHint: 'Выбирается автоматически по ПИН, можно изменить.',
      school: 'Школа / Образовательная организация',
      email: 'Электронная почта (Email)',
      emailOptional: 'Электронная почта (Email, необязательно)',
      password: 'Пароль',
      confirmPass: 'Подтвердите пароль',
      showPass: 'Показать',
      hidePass: 'Скрыть',
      loginBtn: 'Войти →',
      registerBtn: 'Отправить регистрацию →',
      demoLink: 'Демо-просмотр (без регистрации)',
      forgotLink: 'Забыли логин или пароль?',
      localNotice: 'Профиль сохраняется в этом браузере (localStorage).',
      cloudNotice: 'Регистрация и прогресс сохраняются в Google Таблице (в облаке) — можно войти с другого телефона или компьютера с тем же логином и паролем.',
      cloudChecking: 'Проверяем аккаунт в облаке…',
      cloudLocked: 'Слишком много неверных попыток. Попробуйте через 15 минут.',
      cloudRemoved: 'Эта регистрация закрыта администратором. Зарегистрируйтесь заново или обратитесь в ЧОИО.',
      passMismatch: 'Пароли не совпадают.',
      badLogin: 'Неверный ПИН/Email или пароль.',
      pinInvalid: 'ПИН (ИНН) должен состоять ровно из 14 цифр.',
      pinOrEmailNeeded: 'Укажите 14-значный ПИН или ваш Email.',
      pinChecking: 'Проверка ПИН по списку...',
      pinNotAllowed: 'Этот ПИН не найден в разрешённом списке АИС «Мугалим».',
      pinCheckError: 'Не удалось связаться с сервером проверки ПИН.',
      pinRegisterHint: 'Этот ПИН ещё не зарегистрирован. Заполните форму ниже один раз и сохраните.',
      aisBannerTitle: 'Найден единый профиль АИС «Мугалим»',
      aisQuickBtn: 'Войти через профиль АИС «Мугалим» →',
      aisPassHint: 'Если ПИН сохранён в другом курсе или пароль не задан, поле пароля можно оставить пустым.',
      profileSyncNote: 'Эти данные сохраняются как единые для всех онлайн-курсов.',
      recoverTitle: 'Восстановление пароля',
      recoverDesc: 'Введите указанный при регистрации ПИН или email и новый пароль.',
      newPassword: 'Новый пароль',
      recoverSubmit: 'Обновить',
      close: 'Закрыть',
      logout: 'Выйти',
      menuToggle: 'Меню',
      profileBtn: 'Мой профиль',
      sidebarProgTitle: 'Выполнение учебных модулей',
      crumbPrefix: 'ПОВЫШЕНИЕ КВАЛИФИКАЦИИ',
      hello: 'Здравствуйте,',
      homeHeroSub: 'Изучайте модули по порядку, сохраняйте практические разработки и набирайте минимум 80% в тестах.',
      openModulesBtn: 'Открыть модули →',
      activeMethodsBtn: 'Активные приёмы',
      programBtn: 'Программа курса',
      nextStepLabel: 'СЛЕДУЮЩИЙ РЕКОМЕНДУЕМЫЙ ШАГ',
      continueBtn: 'Продолжить обучение',
      modulesTitle: 'Учебные модули',
      seeAll: 'Показать все',
      finalProjTitle: 'Итоговое оценивание и проект',
      finalProjDesc: 'Проверьте достижения по всем 6 модулям и готовность к сертификату.',
      finalProjBtn: 'Смотреть разделы',
      statsReadCap: 'Изучено лекций',
      statsTestCap: 'Тестов на ≥80%',
      statsPracCap: 'Сохранено практик',
      statsSchCap: 'Схем заполнено',
      nav: {
        home: 'Главная',
        path: 'Программа курса',
        standards: 'Стандарты',
        methodology: 'Методика преподавания',
        resources: 'База знаний',
        modules: 'Учебные модули',
        python: 'Активные приёмы',
        assessment: 'Итоговое оценивание',
        stats: 'Мои результаты',
        certificate: 'Сертификат',
        settings: 'Настройки',
        profile: 'Мой профиль'
      },
      modStatusNew: 'Новый модуль',
      modStatusStart: 'В процессе',
      modStatusDone: 'Завершён',
      bestScore: 'Лучший тест:',
      minutes: 'мин',
      openBtn: 'Открыть',
      backToModules: 'К списку модулей',
      stepLecture: 'Лекция',
      stepPractice: 'Практика',
      stepTest: 'Тест',
      jumpMaterial: 'Учебный материал',
      jumpPractice: 'Практическая работа',
      jumpQuiz: 'Тест модуля',
      step1Kicker: 'Шаг 1',
      step2Kicker: 'Шаг 2',
      step3Kicker: 'Шаг 3',
      tocTitle: 'Содержание',
      expandAll: 'Раскрыть все',
      collapseAll: 'Свернуть все',
      readMeta: 'чтения',
      wordsMeta: 'слов',
      speakBtn: 'Озвучить',
      moduleParts: 'Основные блоки модуля',
      exampleUseTitle: 'Пример применения',
      takeawayLabel: 'Вывод:',
      appsTitle: 'Практическое приложение',
      exampleTitle: 'Пошаговый пример занятия',
      worksheetTitle: 'Рабочий лист',
      printWorksheet: 'Распечатать лист',
      mistakesVsTips: 'Типичные ошибки · Советы',
      mistakesHead: 'Частые ошибки',
      tipsHead: 'Практические советы',
      reflectionHead: 'Рефлексия и самопроверка',
      readingHead: 'Рекомендуемая литература',
      sourcesHead: 'Источники',
      practiceSteps: 'Шаги выполнения',
      practiceCriteria: 'Критерии оценивания',
      savePractice: 'Сохранить работу',
      applyTemplate: 'Применить шаблон',
      practicePlaceholder: 'Напишите собственную разработку (минимум 30 символов)...',
      charsLabel: 'символов · минимум 30',
      practiceRuleError: 'Ответ должен содержать не менее 30 символов и отличаться от исходного шаблона.',
      practiceSaved: 'Практическая работа сохранена!',
      quizRule: 'Проходной порог: не менее 80% (минимум 8 верных ответов из 10).',
      quizQuestionLabel: '-й вопрос',
      quizCorrect: 'Верно!',
      quizWrong: 'Неверно.',
      quizNext: 'Следующий вопрос →',
      quizFinish: 'Показать результат',
      quizRetry: 'Пройти тест заново',
      quizPassed: 'Поздравляем! Порог 80% пройден.',
      quizFailed: 'Для зачёта необходимо минимум 80% (8/10). Попробуйте снова.',
      quizReview: 'Разбор вопросов',
      yourAns: 'Ваш ответ:',
      correctAns: 'Правильный ответ:',
      prevMod: 'Предыдущий модуль',
      nextMod: 'Следующий модуль',
      stdTab1: 'Предметный стандарт',
      stdTab2: 'Таблица компетенций',
      methodIntro: 'Углублённые методические уроки по предмету',
      methodAllBack: '← Все уроки методики',
      methodQuizHint: 'Мини-тест из 5 вопросов (порог 80%).',
      libSearchPlaceholder: 'Поиск по модулям и терминам...',
      tplHead: 'Готовые шаблоны (копирование и загрузка TXT)',
      copyBtn: 'Копировать шаблон',
      downloadTxt: 'Скачать TXT',
      glossaryTitle: 'Двуязычный глоссарий (КЫР / РУС)',
      schemeSave: 'Сохранить схему',
      schemeSaved: 'Схема занятия сохранена!',
      schemeMinErr: 'Заполните каждое поле (минимум 8 символов).',
      printResults: 'Распечатать результаты',
      certLockedTitle: 'Путь к сертификату',
      certLockedDesc: 'Для открытия сертификата нужно сдать все 6 тестов на ≥80% и сохранить 6 практических работ.',
      certPreviewBtn: 'Предпросмотр макета сертификата (Образец)',
      certSampleMark: 'ОБРАЗЕЦ · ПРЕДПРОСМОТР',
      certTitle: 'СЕРТИФИКАТ',
      certCompleted: 'подтверждается успешное прохождение курса повышения квалификации объёмом 72 часа.',
      certModulesLabel: 'Освоенные модули:',
      certSignerRole: 'Директор',
      certIdLabel: 'Рег. №',
      certCabinetNote: 'Онлайн-проверка: verify.html',
      certPrint: 'Печать / Сохранить PDF',
      copyId: 'Копировать ID',
      copied: 'Скопировано!',
      saveProfile: 'Сохранить профиль',
      profileSaved: 'Профиль обновлён!',
      settingsTitle: 'Настройки и резервное копирование',
      langLabel: 'Язык интерфейса',
      themeLabel: 'Цветовая тема',
      darkCheckbox: 'Использовать тёмную тему (Dark mode)',
      fontLabel: 'Размер шрифта',
      ttsSpeedLabel: 'Скорость озвучивания',
      backupExport: 'Скачать прогресс (JSON)',
      backupImport: 'Восстановить из JSON',
      csvExport: 'Скачать отчёт (Excel / CSV)',
      resetBtn: 'Сбросить прогресс'
    }
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function meetsTestThreshold(score, total) {
    if (!total || total <= 0) return false;
    var activeCourse = global.CHYI_COURSE_DATA;
    if (activeCourse && activeCourse.proctorExam && activeCourse.proctorExam.passPercent) {
      return (score / total) * 100 >= activeCourse.proctorExam.passPercent;
    }
    if (total <= 3) return score * 3 >= total * 2;
    return score * 5 >= total * 4;
  }

  function fnv1aHash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    var val = (h >>> 0).toString(36).toUpperCase();
    while (val.length < 7) val = '0' + val;
    return val.slice(0, 7);
  }

  function makeCertId(prefix, userEmail, courseId) {
    var yr = new Date().getFullYear();
    var seed = String(prefix) + '|' + String(userEmail || 'demo') + '|' + String(courseId) + '|' + yr;
    return 'ЧОББИ-' + prefix + '-' + yr + '-' + fnv1aHash(seed);
  }

  function validatePractice(text, template) {
    var clean = String(text || '').trim();
    var tpl = String(template || '').trim();
    return clean.length >= 30 && clean !== tpl;
  }

  function renderCertQrSvg(payload) {
    var size = 21;
    var cells = [];
    var hash = 2166136261;
    function inFinder(r, c) {
      return (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
    }
    function finderFilled(r, c) {
      var lr = r >= size - 7 ? r - (size - 7) : r;
      var lc = c >= size - 7 ? c - (size - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      return lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
    }
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        var fill = false;
        if (inFinder(r, c)) {
          fill = finderFilled(r, c);
        } else {
          var ch = payload.charCodeAt((r * size + c) % payload.length) || 65;
          hash = Math.imul(hash ^ ch ^ (r * 31 + c * 17), 16777619);
          fill = ((hash >>> 0) % 2) === 0;
        }
        if (fill) cells.push('<rect x="' + (c * 3) + '" y="' + (r * 3) + '" width="3" height="3" fill="#0e2547"/>');
      }
    }
    return '<svg width="70" height="70" viewBox="0 0 ' + (size * 3) + ' ' + (size * 3) + '" aria-label="QR">' + cells.join('') + '</svg>';
  }

  // Бирдиктүү Apps Script веб-колдонмосунун дареги (20 курс үчүн бир). apply_url.py коёт.
  // Бош же '__COURSES_WEB_APP_URL__' болсо, курс мурдагыдай localStorage менен гана иштейт.
  var CHYI_COURSES_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbz_uQlwub1I2hbHWoQi-YTh8w6tW2kqSHKDMYVx8qrPslKGFTOFRSKQkB9A-PuuLCoj/exec';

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
    var clean = normalizePin(value);
    if (!/^\d{14}$/.test(clean)) return '';
    return clean.slice(0, 4) + '••••••' + clean.slice(10);
  }

  function getAccountKey(session) {
    if (!session) return 'demo';
    return session.accountKey || session.pin || session.email || 'demo';
  }

  var engineApi = {
    meetsTestThreshold: meetsTestThreshold,
    fnv1aHash: fnv1aHash,
    makeCertId: makeCertId,
    validatePractice: validatePractice,
    normalizePin: normalizePin,
    isValidPin: isValidPin,
    maskPin: maskPin,
    getAccountKey: getAccountKey
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = engineApi;
  }
  global.CHYI_ENGINE_UTILS = engineApi;

  if (typeof document === 'undefined') return;

  function boot() {
    var course = global.CHYI_COURSE_DATA;
    if (!course) return;

    var PREFIX = course.storagePrefix || course.brand;
    var KEYS = {
      users: PREFIX + '_users_v1',
      session: PREFIX + '_session_v1',
      dataPrefix: PREFIX + '_data_v1_',
      portalProfile: 'chyi_teacher_profile_v1',
      portalProgress: 'chyi_course_progress_v1',
      lang: 'chyi_course_lang_v1',
      dark: 'chyi_course_dark_v1',
      font: 'chyi_course_font_v1'
    };

    var urlParams = new URLSearchParams(global.location.search);
    var urlLang = urlParams.get('lang');
    var lang = (urlLang === 'ru' || urlLang === 'ky')
      ? urlLang
      : (localStorage.getItem(KEYS.lang) === 'ru' ? 'ru' : 'ky');

    var state = {
      view: 'home',
      activeModuleId: course.modules[0].id,
      methodId: null,
      stdTab: 0,
      authTab: 'login',
      pendingAuthNotice: '',
      pendingRegPin: '',
      quiz: null,
      methodQuiz: null,
      searchQuery: '',
      ttsSpeed: 1
    };

    function applyPrefs() {
      if (localStorage.getItem(KEYS.dark) === '1') document.body.classList.add('dark');
      else document.body.classList.remove('dark');
      var savedFont = Number(localStorage.getItem(KEYS.font) || '0');
      if (!isNaN(savedFont)) document.documentElement.style.setProperty('--fontPlus', savedFont + 'px');
      document.documentElement.lang = lang;
    }

    function readJSON(store, key, fallback) {
      try {
        var raw = store.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    }

    function getUsers() { return readJSON(localStorage, KEYS.users, {}); }
    function saveUsers(u) { localStorage.setItem(KEYS.users, JSON.stringify(u)); }
    function getSession() {
      var current = readJSON(sessionStorage, KEYS.session, null);
      var remembered = readJSON(localStorage, KEYS.session + ':pinremember', null);
      var generation = '';
      var loggedOut = false;
      try {
        generation = localStorage.getItem('chyi_pin_logout_generation_v1') || '';
        loggedOut = localStorage.getItem('chyi_pin_logged_out_v1') === '1';
      } catch (e) {}
      if (loggedOut) return null;
      var savedGeneration = null;
      try {
        savedGeneration = current ? sessionStorage.getItem(KEYS.session + ':pinremember-generation') : localStorage.getItem(KEYS.session + ':pinremember-generation');
      } catch (e) {}
      if ((savedGeneration || '') !== generation && (current || remembered)) {
        try {
          sessionStorage.removeItem(KEYS.session);
          sessionStorage.removeItem(KEYS.session + ':pinremember-generation');
          localStorage.removeItem(KEYS.session + ':pinremember');
          localStorage.removeItem(KEYS.session + ':pinremember-generation');
        } catch (e) {}
        return null;
      }
      return current || remembered;
    }
    /* Админ мугалимди бир жолу бекитет. Бекитиле элек болсо, бир гана «күтүңүз» абалы көрсөтүлөт. */
    var approvalMemo = {};
    var APPROVAL_COURSES = ['kyrgyz-tili', 'angliis-tili', 'orus-tili', 'taryh', 'adam-jana-koom', 'dinderdin-onuguu-taryhy',
      'matematika', 'informatika', 'fizika', 'himiya', 'biologiya', 'geografiya', 'dene-tarbiya', 'surot-iskusstvo-tehnologiya',
      'muzyka', 'askerge-cheiinki-dayardyk', 'bashtalgych-klass', 'bala-bakcha', 'inklyuzivdik-bilim-beruu', 'kitepkana', '12-zhyldyk-okuu'];
    function approvalText() {
      return lang === 'ru'
        ? 'Заявка принята. Курс откроется после подтверждения администрацией.'
        : 'Каттоо кабыл алынды, администрация тастыктагандан кийин курс ачылат.';
    }
    function accessOnCourse(slug, email) {
      var url = new URL(cloudBaseUrl());
      url.searchParams.set('course', slug);
      url.searchParams.set('action', 'access');
      url.searchParams.set('email', email);
      return global.fetch(url.href, { cache: 'no-store', redirect: 'follow' }).then(function (r) { return r.json(); })
        .then(function (d) { return d && d.ok === true ? String(d.access || '') : ''; }).catch(function () { return ''; });
    }
    /** 'approved' | 'pending' | 'removed' | 'unknown' */
    function sharedApproval(rec) {
      if (!cloudEnabled()) return Promise.resolve('approved');
      var pin = normalizePin(rec && rec.pin);
      return cloudIdentity(rec || {}).then(function (ident) {
        var ids = [];
        if (ident) ids.push(ident);
        var memoKey = (pin || ident || '');
        if (approvalMemo[memoKey] && Date.now() - approvalMemo[memoKey].at < 20000) return approvalMemo[memoKey].status;
        var aliasP = isStrictKyrgyzPin(pin) ? sha256Hex('chyi-pin:' + pin).then(function (h) { return 'p' + h.slice(0, 24) + CLOUD_PIN_DOMAIN; }) : Promise.resolve('');
        return aliasP.then(function (alias) {
          if (alias && ids.indexOf(alias) === -1) ids.push(alias);
          if (isStrictKyrgyzPin(pin) && ids.indexOf(pin) === -1) ids.push(pin);
          var look = isStrictKyrgyzPin(pin) ? cloudCallCourse(CLOUD_SLUG, { action: 'pinlookup', pin: pin }).then(function (r) {
            return r && r.ok === true ? r : null;
          }).catch(function () { return null; }) : Promise.resolve(null);
          return look.then(function (lk) {
            if (lk && lk.approval === 'approved') return 'approved';
            var jobs = [];
            APPROVAL_COURSES.forEach(function (slug) { ids.forEach(function (id) { jobs.push(accessOnCourse(slug, id).then(function (a) { return { slug: slug, a: a }; })); }); });
            return Promise.all(jobs).then(function (list) {
              var approved = false, pending = false, hereRemoved = false, known = false;
              list.forEach(function (x) {
                if (!x.a) return;
                if (x.a !== 'unknown') known = true;
                if (x.a === 'approved') approved = true;
                if (x.a === 'pending') pending = true;
                if (x.a === 'removed' && x.slug === CLOUD_SLUG) hereRemoved = true;
              });
              if (approved) return 'approved';
              if (hereRemoved) return 'removed';
              if (pending) return 'pending';
              if (lk && lk.approval === 'pending') return 'pending';
              // Эч бир курста жазуу жок (жаңы каттоо серверге жете элек) же байланыш жок: мурункудай киргизебиз.
              return known ? 'pending' : 'unknown';
            });
          }).then(function (status) {
            approvalMemo[memoKey] = { status: status, at: Date.now() };
            try {
              if (pin && (status === 'approved' || status === 'pending')) {
                var cache = readJSON(localStorage, 'chyi_pin_approval_v1', {}) || {};
                cache[pin] = { status: status, at: Date.now() };
                localStorage.setItem('chyi_pin_approval_v1', JSON.stringify(cache));
              }
            } catch (e) {}
            return status;
          });
        });
      }).catch(function () { return 'unknown'; });
    }

    var baseSetSession = setSession;
    var approvalPendingUser = null;
    var manualAuthAttempt = false;
    var pendingStatusTimer = null;
    document.addEventListener('submit', function (ev) {
      var target = ev.target;
      if (target && (target.id === 'loginForm' || target.id === 'registerForm') && target.closest('#authGate')) {
        manualAuthAttempt = true;
        clearTimeout(pendingStatusTimer);
        document.querySelectorAll('#authGate .auth-pending-status').forEach(function (el) { el.remove(); });
      }
    }, true);
    document.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('#aisQuickLoginBtn')) manualAuthAttempt = true;
    }, true);
    function showPendingStatus() {
      var form = document.getElementById(state.authTab === 'register' ? 'registerForm' : 'loginForm');
      if (!form) form = document.getElementById('loginForm') || document.getElementById('registerForm');
      var button = form && form.querySelector('[type=submit]');
      if (!button) return;
      document.querySelectorAll('#authMsg').forEach(function (m) { m.innerHTML = ''; });
      document.querySelectorAll('#authGate .auth-pending-status').forEach(function (el) { el.remove(); });
      var statusEl = document.createElement('p');
      statusEl.className = 'auth-pending-status';
      statusEl.setAttribute('role', 'status');
      statusEl.textContent = approvalText();
      button.after(statusEl);
      clearTimeout(pendingStatusTimer);
      pendingStatusTimer = setTimeout(function () { statusEl.remove(); }, 10000);
    }
    setSession = function (user) {
      if (!user) manualAuthAttempt = false;
      if (!user || user.__approvalOk || user.email === 'demo@chyi-institut.local' || !cloudEnabled()) return baseSetSession(user);
      var pin = normalizePin(user.pin);
      if (!isStrictKyrgyzPin(pin) && !user.email) return baseSetSession(user);
      var manual = manualAuthAttempt;
      approvalPendingUser = user;
      sharedApproval(user).then(function (status) {
        if (approvalPendingUser !== user) return;
        approvalPendingUser = null;
        if (status === 'pending' || status === 'removed') {
          if (status === 'pending') {
            if (!manual) {
              state.pendingAuthNotice = '';
              state.authTab = 'login';
              renderAll();
              return;
            }
            state.authTab = 'login';
            renderAll();
            showPendingStatus();
            return;
          }
          state.pendingAuthNotice = UI[lang].cloudRemoved;
          state.authTab = 'login';
          renderAll();
          var text = UI[lang].cloudRemoved;
          var msgs = document.querySelectorAll('#authMsg');
          var shown = false;
          msgs.forEach(function (m) { if (m.offsetParent !== null) { m.innerHTML = '<div class="notice">' + esc(text) + '</div>'; shown = true; } });
          if (!shown && msgs.length) msgs[msgs.length - 1].innerHTML = '<div class="notice">' + esc(text) + '</div>';
          return;
        }
        var copy = Object.assign({}, user, { __approvalOk: true });
        baseSetSession(copy);
        renderAll();
      });
    };

    function setSession(user) {
      if (!user) {
        sessionStorage.removeItem(KEYS.session);
        try {
          localStorage.setItem('chyi_pin_logged_out_v1', '1');
          localStorage.setItem('chyi_pin_logout_generation_v1', String(Date.now()) + '-' + Math.random().toString(36).slice(2));
          for (var i = localStorage.length - 1; i >= 0; i--) {
            var k = localStorage.key(i);
            if (k && (k.endsWith(':pinremember') || k.endsWith(':pinremember-generation'))) localStorage.removeItem(k);
          }
          localStorage.removeItem('chyi_pin_auth_v1');
        } catch (e) {}
      } else {
        sessionStorage.setItem(KEYS.session, JSON.stringify(user));
        try {
          localStorage.removeItem('chyi_pin_logged_out_v1');
          var isDemo = user.email === 'demo@chyi-institut.local';
          var generation = localStorage.getItem('chyi_pin_logout_generation_v1') || '';
          sessionStorage.setItem(KEYS.session + ':pinremember-generation', generation);
          if (isDemo) {
            localStorage.removeItem(KEYS.session + ':pinremember');
            localStorage.removeItem('chyi_pin_auth_v1');
            return;
          }
          var previous = readJSON(localStorage, 'chyi_pin_auth_v1', null);
          var pin = normalizePin(user.pin);
          if (previous && !((pin && previous.pin === pin) || (!pin && previous.account === getAccountKey(user)))) {
            for (var j = localStorage.length - 1; j >= 0; j--) {
              var other = localStorage.key(j);
              if (other && other.endsWith(':pinremember') && other !== KEYS.session + ':pinremember') localStorage.removeItem(other);
            }
          }
          localStorage.setItem(KEYS.session + ':pinremember', JSON.stringify(user));
          localStorage.setItem(KEYS.session + ':pinremember-generation', generation);
          localStorage.setItem('chyi_pin_auth_v1', JSON.stringify({
            active:true, pin:pin, name:user.name || '', school:user.school || '',
            district:user.district || '', subject:user.subject || '', email:user.email || '',
            account:getAccountKey(user)
          }));
          if (pin) localStorage.setItem('chyi_pin_last_v1', pin);
          linkPinCloud(getAccountKey(user));
        } catch (e) { /* Continue with the current session if storage is unavailable. */ }
      }
    }

    /* ---- Жынысы (Аял / Эркек) ---- */
    function normalizeGender(v) {
      var t = String(v || '').trim().toLowerCase();
      if (!t) return '';
      if (/^(f|female|аял|жен|женский|женщина)/.test(t)) return 'f';
      if (/^(m|male|эркек|муж|мужской|мужчина)/.test(t)) return 'm';
      return '';
    }
    function genderLabelKy(g) { return g === 'f' ? 'Аял' : g === 'm' ? 'Эркек' : ''; }
    function genderFromPin(pin) {
      var q = normalizePin(pin);
      if (!/^[12][0-9]{13}$/.test(q)) return '';
      return q.charAt(0) === '1' ? 'f' : 'm';
    }
    function readGenderMap() {
      var m = readJSON(localStorage, 'chyi_gender_map_v1', {});
      return m && typeof m === 'object' ? m : {};
    }
    function rememberGender(keys, g) {
      g = normalizeGender(g);
      if (!g) return;
      try {
        var map = readGenderMap();
        keys.forEach(function (k) { k = String(k || '').trim().toLowerCase(); if (k) map[k] = g; });
        localStorage.setItem('chyi_gender_map_v1', JSON.stringify(map));
      } catch (e) {}
    }
    function knownGender(keys) {
      var map = readGenderMap();
      for (var i = 0; i < keys.length; i++) {
        var k = String(keys[i] || '').trim().toLowerCase();
        var g = k ? normalizeGender(map[k]) : '';
        if (g) return g;
      }
      return '';
    }
    function recordGender(rec) {
      if (!rec) return '';
      var pin = normalizePin(rec.pin);
      return normalizeGender(rec.gender) || knownGender([pin && ('pin:' + pin), rec.cloudEmail, rec.email]) || genderFromPin(pin);
    }

    function readPortalProfile() {
      var raw = readJSON(localStorage, KEYS.portalProfile, {});
      return {
        name: typeof raw.name === 'string' ? raw.name.trim() : '',
        pin: typeof raw.pin === 'string' ? normalizePin(raw.pin) : '',
        district: typeof raw.district === 'string' ? raw.district : '',
        school: typeof raw.school === 'string' ? raw.school.trim() : '',
        subject: typeof raw.subject === 'string' ? raw.subject : '',
        email: typeof raw.email === 'string' ? raw.email.trim() : '',
        gender: typeof raw.gender === 'string' ? raw.gender : ''
      };
    }

    function writePortalProfile(profile) {
      var prev = readPortalProfile();
      if (profile.pin && prev.pin && normalizePin(profile.pin) !== prev.pin) {
        prev = {name:'',pin:'',district:'',school:'',subject:'',email:'',gender:''};
      }
      var nextPin = normalizePin(profile.pin) || prev.pin;
      var nextEmail = String(profile.email || '').trim() || prev.email;
      localStorage.setItem(KEYS.portalProfile, JSON.stringify({
        name: String(profile.name || prev.name || '').trim(),
        pin: nextPin,
        district: String(profile.district || prev.district || ''),
        school: String(profile.school || prev.school || '').trim(),
        subject: String(prev.subject || profile.subject || course.id || ''),
        email: nextEmail,
        gender: genderLabelKy(normalizeGender(profile.gender) || normalizeGender(prev.gender) || knownGender([nextPin && ('pin:' + nextPin)]))
      }));
    }

    function findUserEntry(users, identifier) {
      var raw = String(identifier || '').trim();
      if (!raw) return null;
      var pin = isValidPin(raw) ? normalizePin(raw) : '';
      var lower = raw.toLowerCase();
      if (pin && users[pin]) return { key: pin, user: users[pin] };
      if (users[lower]) return { key: lower, user: users[lower] };
      var keys = Object.keys(users);
      for (var i = 0; i < keys.length; i++) {
        var rec = users[keys[i]];
        if (!rec) continue;
        if (pin && normalizePin(rec.pin) === pin) return { key: keys[i], user: rec };
        if (rec.email && String(rec.email).trim().toLowerCase() === lower) return { key: keys[i], user: rec };
      }
      return null;
    }

    function verifyPinRemote(pin, cb) {
      var clean = normalizePin(pin);
      var endpointBase = global.CHYI_PIN_CHECK_URL || global.AIS_MUGALIM_VERIFY_URL;
      if (!clean || !endpointBase || typeof global.fetch !== 'function') {
        cb(null, { configured: false, allowed: true });
        return;
      }
      try {
        var url = new URL(endpointBase, global.location.href);
        url.searchParams.set('pin', clean);
        global.fetch(url.href, { headers: { Accept: 'application/json' } })
          .then(function (resp) {
            if (!resp.ok) throw new Error('pin-http');
            return resp.json();
          })
          .then(function (body) {
            cb(null, {
              configured: true,
              allowed: !!(body && body.allowed !== false && body.found !== false),
              profile: body && typeof body === 'object' ? (body.teacher || body.profile || body) : null
            });
          })
          .catch(function (err) { cb(err, null); });
      } catch (err) {
        cb(err, null);
      }
    }

    function syncPortalProgress(accountKey, prog) {
      if (!accountKey || accountKey === 'demo' || accountKey === 'demo@chyi-institut.local') return;
      var doneCnt = completeCount(prog);
      var started = doneCnt > 0 ||
        Object.keys(prog.read || {}).length > 0 ||
        Object.keys(prog.scores || {}).length > 0 ||
        Object.keys(prog.portfolio || {}).length > 0;
      if (!started) return;
      var portalProg = readJSON(localStorage, KEYS.portalProgress, {});
      if (!portalProg || typeof portalProg !== 'object' || Array.isArray(portalProg)) portalProg = {};
      var current = portalProg[course.id] || {};
      if (doneCnt >= course.modules.length) {
        var cDate = prog.certDate || current.date || new Date().toISOString().slice(0, 10);
        portalProg[course.id] = Object.assign({}, current, {
          status: 'completed',
          date: cDate,
          certificateId: current.certificateId || makeCertId(course.certPrefix, accountKey, course.id)
        });
      } else if (current.status !== 'completed') {
        portalProg[course.id] = Object.assign({}, current, { status: 'in_progress' });
      } else {
        return;
      }
      localStorage.setItem(KEYS.portalProgress, JSON.stringify(portalProg));
    }

    function getProgress(accountKey) {
      var def = { read: {}, scores: {}, portfolio: {}, schemes: {}, methodScores: {}, certDate: null };
      var loaded = readJSON(localStorage, KEYS.dataPrefix + (accountKey || 'demo'), def);
      return Object.assign(def, loaded);
    }

    function saveProgress(accountKey, prog) {
      localStorage.setItem(KEYS.dataPrefix + (accountKey || 'demo'), JSON.stringify(prog));
      syncPortalProgress(accountKey, prog);
      cloudScheduleSync(accountKey);
      try { setTimeout(progDecorate, 0); } catch (e) { /* optional */ }
    }

    /* ===================== БУЛУТ (Google Таблица) СИНХРОНДООСУ =====================
     * Бирдиктүү Apps Script веб-колдонмосу (?course=<slug>) аркылуу:
     *  - каттоо «Катышуучулар» барагына түшөт;
     *  - сыр сөздүн PBKDF2-хеши (сыр сөздүн өзү эмес) серверде сакталат → башка түзмөктөн кирүү;
     *  - прогресстин көчүрмөсү жашырылган «Синхрондоо (тех.)» барагына, тест/практика «Аракеттер» жана «Прогресс» барактарына;
     *  - localStorage мурдагыдай кэш/резерв катары калат (интернет жок болсо да иштей берет).
     */
    var CLOUD_SLUG = course.cloudSlug || course.brand || course.id;
    var CLOUD_PIN_DOMAIN = '@pin.chyi-institut.kg';
    var cloudTimers = {};

    function cloudBaseUrl() {
      var raw = String(global.CHYI_COURSES_WEB_APP_URL || CHYI_COURSES_WEB_APP_URL || '').trim();
      if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec/.test(raw)) return '';
      return raw;
    }
    function cloudEnabled() {
      return !!(cloudBaseUrl() && typeof global.fetch === 'function' && global.crypto && global.crypto.subtle);
    }
    function cloudUrl(extra) {
      var url = new URL(cloudBaseUrl());
      url.searchParams.set('course', CLOUD_SLUG);
      Object.keys(extra || {}).forEach(function (k) { url.searchParams.set(k, extra[k]); });
      return url.href;
    }
    function cloudPost(body) {
      // text/plain — CORS preflight жок (Apps Script веб-колдонмосу үчүн коопсуз жол).
      return global.fetch(cloudUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(Object.assign({ course: CLOUD_SLUG }, body)),
        redirect: 'follow',
        cache: 'no-store'
      }).then(function (resp) { return resp.json(); });
    }
    function cloudGet(params) {
      return global.fetch(cloudUrl(params), { cache: 'no-store', redirect: 'follow', signal: (global.AbortSignal && AbortSignal.timeout) ? AbortSignal.timeout(8000) : undefined })
        .then(function (resp) { return resp.json(); });
    }
    function toHex(buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    }
    function randomHex(bytes) {
      var arr = new Uint8Array(bytes);
      global.crypto.getRandomValues(arr);
      return toHex(arr.buffer);
    }
    function sha256Hex(text) {
      return global.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(toHex);
    }
    function cloudPassHash(pass, salt) {
      var enc = new TextEncoder();
      return global.crypto.subtle.importKey('raw', enc.encode(String(pass || '')), 'PBKDF2', false, ['deriveBits'])
        .then(function (key) {
          return global.crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode('chyi-course:' + salt), iterations: 120000, hash: 'SHA-256' }, key, 256);
        })
        .then(toHex);
    }
    function validEmail(value) {
      return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(value || ''));
    }
    // ПИН таблицада ачык жазылбайт: анын SHA-256 хешинен туруктуу «почта» түзүлөт.
    function cloudIdentity(rec) {
      var email = String((rec && rec.email) || '').trim().toLowerCase();
      if (validEmail(email)) return Promise.resolve(email);
      var pin = normalizePin(rec && rec.pin);
      if (!isValidPin(pin)) return Promise.resolve('');
      return sha256Hex('chyi-pin:' + pin).then(function (h) { return 'p' + h.slice(0, 24) + CLOUD_PIN_DOMAIN; });
    }
    /* Сервер кайра жарыяланганга чейин район «Мектеп же аймак» талаасына «<Район> — <Мектеп>» болуп жазылат. */
    function cloudSchoolText(rec) {
      var split = splitDistrictSchool(rec.school);
      var school = split.school;
      var label = districtLabelKy(rec.district) || districtLabelKy(split.id);
      if (!label) return school || '—';
      return (school ? label + DISTRICT_SEP + school : label).slice(0, 160);
    }
    function cloudDistrictText(rec) {
      var split = splitDistrictSchool(rec && rec.school);
      return districtLabelKy(rec && rec.district) || districtLabelKy(split.id);
    }
    function snapStampKey(accountKey) { return KEYS.dataPrefix + accountKey + ':cloudStamp'; }
    function sentKey(accountKey) { return KEYS.dataPrefix + accountKey + ':cloudSent'; }

    function mergeProgress(a, b) {
      a = a || {}; b = b || {};
      var out = { read: {}, scores: {}, portfolio: {}, schemes: {}, methodScores: {}, certDate: null };
      ['read', 'schemes', 'methodScores'].forEach(function (k) { out[k] = Object.assign({}, a[k] || {}, b[k] || {}); });
      var pa = a.portfolio || {}, pb = b.portfolio || {};
      Object.keys(Object.assign({}, pa, pb)).forEach(function (k) {
        var x = String(pa[k] || ''), y = String(pb[k] || '');
        out.portfolio[k] = y.length >= x.length ? (pb[k] || pa[k]) : pa[k];
      });
      var sa = a.scores || {}, sb = b.scores || {};
      Object.keys(Object.assign({}, sa, sb)).forEach(function (k) {
        var x = sa[k], y = sb[k];
        if (!x || !y) { out.scores[k] = x || y; return; }
        var px = x.total ? x.score / x.total : 0, py = y.total ? y.score / y.total : 0;
        out.scores[k] = py > px || (py === px && String(y.date || '') >= String(x.date || '')) ? y : x;
      });
      var dates = [a.certDate, b.certDate].filter(Boolean).sort();
      out.certDate = dates[0] || null;
      if (a.unlocks || b.unlocks) {
        var ua = a.unlocks || {}, ub = b.unlocks || {};
        var modsA = Array.isArray(ua.modules) ? ua.modules : Object.keys(ua.modules || {}).filter(function (k) { return ua.modules[k]; });
        var modsB = Array.isArray(ub.modules) ? ub.modules : Object.keys(ub.modules || {}).filter(function (k) { return ub.modules[k]; });
        var upA = ua.all ? 99 : Math.max(Number(ua.upTo) || 0, modsA.length ? Math.max.apply(null, modsA.map(function (id) { return moduleIndexById(id) + 1; })) : 0);
        var upB = ub.all ? 99 : Math.max(Number(ub.upTo) || 0, modsB.length ? Math.max.apply(null, modsB.map(function (id) { return moduleIndexById(id) + 1; })) : 0);
        var up = Math.max(upA, upB);
        out.unlocks = { all: !!(ua.all || ub.all), upTo: Math.min(course.modules.length, up) };
      }
      Object.keys(a).concat(Object.keys(b)).forEach(function (k) {
        if (k === 'unlocks') return;
        if (!(k in out)) out[k] = (k in b) ? b[k] : a[k];
      });
      return out;
    }

    function progressActivity(prog, accountKey) {
      var events = [];
      var today = new Date().toISOString();
      course.modules.forEach(function (mod) {
        if (prog.read && prog.read[mod.id]) events.push({ type: 'lecture', id: 'read:' + mod.id, moduleId: mod.id, date: today });
        var sc = prog.scores && prog.scores[mod.id];
        if (sc && sc.total) {
          events.push({ type: 'test', id: 'quiz:' + mod.id + ':' + sc.score + '/' + sc.total + ':' + (sc.date || ''),
            moduleId: mod.id, score: sc.score, total: sc.total, date: sc.date || today });
        }
        var pr = prog.portfolio && prog.portfolio['course-practice-' + mod.id];
        if (moduleHasPractice(prog, mod)) {
          events.push({ type: 'practice', id: 'course-practice-' + mod.id, moduleId: mod.id, length: String(pr || '').length, date: today });
        }
      });
      if (prog.certDate && completeCount(prog) >= course.modules.length) {
        events.push({ type: 'certificate', id: 'cert:' + CLOUD_SLUG, certId: makeCertId(course.certPrefix, accountKey, course.id), percent: '', date: prog.certDate });
      }
      return events;
    }

    /** Каттоону жана сыр сөздүн хешин серверге жазат (бир жолу; кайталанса зыяны жок). */
    function cloudEnsureAccount(accountKey, rec, pass) {
      if (!cloudEnabled() || !accountKey || accountKey === 'demo' || /@chyi-institut\.local$/.test(accountKey)) return Promise.resolve(null);
      return cloudIdentity(rec).then(function (email) {
        if (!email) return null;
        var users = getUsers();
        var stored = users[accountKey] || rec;
        var salt = stored.cloudSalt || randomHex(16);
        var hashP = stored.cloudHash && stored.cloudSalt && !pass ? Promise.resolve(stored.cloudHash)
          : (pass || stored.pass ? cloudPassHash(pass || stored.pass, salt) : Promise.resolve(''));
        var g0 = recordGender(stored) || recordGender(rec);
        return cloudPost({ email: email, name: rec.name || '', school: cloudSchoolText(rec), district: cloudDistrictText(rec), gender: genderLabelKy(g0), updated: new Date().toISOString() })
          .then(function () { return hashP; })
          .then(function (hash) {
            if (!hash) return null;
            return cloudPost({ action: 'setcred', email: email, salt: salt, hash: hash, prev: stored.cloudHash && stored.cloudHash !== hash ? stored.cloudHash : '' })
              .then(function (res) {
                var u = getUsers();
                if (u[accountKey]) {
                  u[accountKey].cloudEmail = email;
                  if (res && (res.result === 'set' || res.result === 'same')) { u[accountKey].cloudSalt = salt; u[accountKey].cloudHash = hash; }
                  saveUsers(u);
                }
                cloudScheduleSync(accountKey, 300);
                return res;
              });
          });
      }).catch(function () { return null; });
    }

    /** Прогрессти (көчүрмө + аракеттер) серверге жөнөтөт. Башка түзмөк жаңыласа — бириктирет. */
    function cloudSync(accountKey) {
      if (!cloudEnabled()) return Promise.resolve(null);
      var rec = getUsers()[accountKey];
      if (!rec || !rec.cloudHash || !rec.cloudEmail) return Promise.resolve(null);
      var prog = getProgress(accountKey);
      var payload = JSON.stringify({ v: 1, profile: { name: rec.name, district: rec.district, school: rec.school, email: rec.email || '' }, prog: prog });
      var base = localStorage.getItem(snapStampKey(accountKey)) || '';
      return cloudPost({ action: 'putsnap', email: rec.cloudEmail, hash: rec.cloudHash, snapshot: payload, base: base })
        .then(function (res) {
          if (res && res.result === 'saved') { localStorage.setItem(snapStampKey(accountKey), res.stamp || ''); return res; }
          if (res && res.result === 'stale' && res.snapshot) {
            var remote = {};
            try { remote = JSON.parse(res.snapshot.json || '{}'); } catch (e) {}
            var merged = mergeProgress(remote.prog || {}, getProgress(accountKey));
            localStorage.setItem(KEYS.dataPrefix + accountKey, JSON.stringify(merged));
            localStorage.setItem(snapStampKey(accountKey), res.snapshot.stamp || '');
            return cloudSync(accountKey);
          }
          return res;
        })
        .then(function () {
          var p = getProgress(accountKey);
          var events = progressActivity(p, accountKey);
          var sent = readJSON(localStorage, sentKey(accountKey), {});
          var fresh = events.filter(function (ev) { return !sent[ev.id]; });
          if (!fresh.length) return null;
          var scored = course.modules.map(function (m) { var s = p.scores[m.id]; return s && s.total ? s.score / s.total * 100 : null; }).filter(function (x) { return x !== null; });
          return cloudPost({
            email: rec.cloudEmail, name: rec.name || '', school: cloudSchoolText(rec), district: cloudDistrictText(rec), gender: genderLabelKy(recordGender(rec)),
            completed: completeCount(p) + '/' + course.modules.length,
            average: scored.length ? Math.round(scored.reduce(function (a, b) { return a + b; }, 0) / scored.length) : '',
            practices: course.modules.filter(function (m) { return moduleHasPractice(p, m); }).length,
            updated: new Date().toISOString(),
            activity: fresh.slice(0, 50)
          }).then(function (res) {
            if (res && res.ok) {
              fresh.slice(0, 50).forEach(function (ev) { sent[ev.id] = 1; });
              localStorage.setItem(sentKey(accountKey), JSON.stringify(sent));
            }
            return res;
          });
        })
        .catch(function () { return null; });
    }

    function cloudScheduleSync(accountKey, delay) {
      if (!cloudEnabled() || !accountKey || accountKey === 'demo') return;
      clearTimeout(cloudTimers[accountKey]);
      cloudTimers[accountKey] = setTimeout(function () { cloudSync(accountKey); }, delay == null ? 2500 : delay);
    }

    /** Бул түзмөктө аккаунт жок болсо: серверден текшерип кирет, профилди жана прогрессти калыбына келтирет. */
    function cloudLogin(identifier, pass, cb) {
      if (!cloudEnabled() || !pass) { cb(null); return; }
      var raw = String(identifier || '').trim();
      var pin = isValidPin(raw) ? normalizePin(raw) : '';
      var idP = pin ? cloudIdentity({ pin: pin }) : Promise.resolve(validEmail(raw.toLowerCase()) ? raw.toLowerCase() : raw);
      idP.then(function (ident) { return cloudPost({ action: 'salt', identifier: ident }); })
        .then(function (res) {
          if (!res || !res.found) return null;
          return cloudPassHash(pass, res.salt).then(function (hash) {
            return cloudPost({ action: 'login', email: res.email, hash: hash }).then(function (lg) {
              return { lg: lg, salt: res.salt, hash: hash, email: res.email };
            });
          });
        })
        .then(function (r) {
          if (!r) { cb(null); return; }
          if (!r.lg || r.lg.result !== 'ok') { cb({ error: r.lg && r.lg.result === 'locked' ? 'locked' : 'bad' }); return; }
          var snap = {};
          try { snap = JSON.parse((r.lg.snapshot && r.lg.snapshot.json) || '{}'); } catch (e) {}
          var prof = snap.profile || {};
          var realEmail = r.email.indexOf(CLOUD_PIN_DOMAIN) === -1 ? r.email : (prof.email || '');
          var accountKey = pin || realEmail || r.email;
          var users = getUsers();
          var rec = Object.assign({}, users[accountKey] || {}, {
            name: prof.name || r.lg.profile.name || '',
            pin: pin || (users[accountKey] && users[accountKey].pin) || '',
            district: prof.district || splitDistrictSchool(r.lg.profile.school).id || DISTRICTS[0].id,
            school: prof.school || splitDistrictSchool(r.lg.profile.school).school || '',
            subject: course.id,
            email: realEmail,
            pass: pass,
            cloudEmail: r.email,
            cloudSalt: r.salt,
            cloudHash: r.hash
          });
          users[accountKey] = rec;
          saveUsers(users);
          if (snap.prog) {
            var merged = mergeProgress(snap.prog, getProgress(accountKey));
            localStorage.setItem(KEYS.dataPrefix + accountKey, JSON.stringify(merged));
            localStorage.setItem(snapStampKey(accountKey), (r.lg.snapshot && r.lg.snapshot.stamp) || '');
          }
          cb({ accountKey: accountKey, rec: rec });
        })
        .catch(function () { cb(null); });
    }

    /** Админ «Өчүрүлгөн» деп койгон аккаунтту текшерет (тармак жок болсо кирүүгө тоскоол болбойт). */
    var pinServerCapability = null;
    function supportsPinCloud() {
      if (!cloudEnabled()) return Promise.resolve(false);
      if (!pinServerCapability) {
        pinServerCapability = cloudGet({}).then(function (d) { return !!(d && d.pinLogin === 1); }).catch(function () { return false; });
      }
      return pinServerCapability;
    }

    var linkingPins = {};
    function linkPinCloud(accountKey) {
      if (!cloudEnabled() || linkingPins[accountKey]) return;
      var rec = getUsers()[accountKey];
      if (!rec || !isStrictKyrgyzPin(rec.pin)) return;
      var pin = normalizePin(rec.pin);
      supportsPinCloud().then(function (yes) {
        if (!yes) return;
        linkingPins[accountKey] = true;
        function attempt(n) {
          var current = getUsers()[accountKey];
          if (!current || !current.cloudHash || !current.cloudEmail) {
            if (n < 3) setTimeout(function () { attempt(n + 1); }, 2000);
            else delete linkingPins[accountKey];
            return;
          }
          cloudPost({action:'linkpin', email:current.cloudEmail, hash:current.cloudHash, pin:pin})
            .catch(function () { return null; })
            .then(function () { delete linkingPins[accountKey]; });
        }
        setTimeout(function () { attempt(0); }, 1000);
      });
    }

    /* Башка курста (анын ичинде 16 предметтик курс сайтында) ушул ПИН менен катталган
       профильди издейт: pinlookup (Apps Script кайра жарыялангандан кийин), pinlogin, анан
       ар бир курстун alias + ПИН текшерүүсү (эки сайттын хеш ыкмасы тең сыналат). */
    var ALL_CLOUD_COURSES = ['kyrgyz-tili', 'angliis-tili', 'orus-tili', 'taryh', 'adam-jana-koom', 'dinderdin-onuguu-taryhy',
      'matematika', 'informatika', 'fizika', 'himiya', 'biologiya', 'geografiya', 'dene-tarbiya', 'surot-iskusstvo-tehnologiya',
      'muzyka', 'askerge-cheiinki-dayardyk', 'bashtalgych-klass', 'bala-bakcha', 'inklyuzivdik-bilim-beruu', 'kitepkana', '12-zhyldyk-okuu'];
    function cloudCallCourse(slug, payload) {
      var url = new URL(cloudBaseUrl());
      url.searchParams.set('course', slug);
      return global.fetch(url.href, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload), redirect: 'follow', cache: 'no-store'
      }).then(function (resp) { return resp.json(); });
    }
    function plainPassHash(pass, salt) {
      var enc = new TextEncoder();
      return global.crypto.subtle.importKey('raw', enc.encode(String(pass || '')), 'PBKDF2', false, ['deriveBits'])
        .then(function (key) {
          return global.crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 120000, hash: 'SHA-256' }, key, 256);
        }).then(toHex);
    }
    function profileOf(p) {
      if (!p) return null;
      var name = String(p.name || '').trim();
      if (!name) return null;
      var school = String(p.school || '').trim();
      return { name: name, school: school, district: districtIdFromLabel(p.district) || splitDistrictSchool(school).id };
    }
    function lookupPinElsewhere(pin) {
      if (!cloudEnabled() || !isStrictKyrgyzPin(pin)) return Promise.resolve(null);
      var here = CLOUD_SLUG;
      return cloudCallCourse(here, { action: 'pinlookup', pin: pin }).then(function (r) {
        return r && r.ok === true && r.result === 'ok' ? profileOf(r.profile) : null;
      }).catch(function () { return null; }).then(function (found) {
        if (found) return found;
        return cloudCallCourse(here, { action: 'pinlogin', pin: pin }).then(function (r) {
          return r && r.ok === true && r.result === 'ok' ? profileOf(r.profile) : null;
        }).catch(function () { return null; });
      }).then(function (found) {
        if (found) return found;
        return sha256Hex('chyi-pin:' + pin).then(function (h) {
          var alias = 'p' + h.slice(0, 24) + CLOUD_PIN_DOMAIN;
          var others = ALL_CLOUD_COURSES.filter(function (c) { return c !== here; });
          function probe(slug) {
            return cloudCallCourse(slug, { action: 'salt', identifier: alias }).then(function (s) {
              if (!s || !s.found || !s.salt) return null;
              return Promise.all([cloudPassHash(pin, s.salt), plainPassHash(pin, s.salt)]).then(function (hashes) {
                function attempt(i) {
                  if (i >= hashes.length) return null;
                  return cloudCallCourse(slug, { action: 'login', email: s.email || alias, hash: hashes[i] }).then(function (lg) {
                    if (lg && lg.ok === true && lg.result === 'ok') return profileOf(lg.profile);
                    if (lg && lg.result === 'locked') return null;
                    return attempt(i + 1);
                  });
                }
                return attempt(0);
              });
            }).catch(function () { return null; });
          }
          function nextBatch(i) {
            if (i >= others.length) return null;
            return Promise.all(others.slice(i, i + 5).map(probe)).then(function (res) {
              for (var k = 0; k < res.length; k++) if (res[k]) return res[k];
              return nextBatch(i + 5);
            });
          }
          return nextBatch(0);
        });
      }).catch(function () { return null; });
    }

    /** Башка курстагы профиль менен бул курска жазат жана киргизет. */
    function enrollFromOtherCourse(pin, prof, msgEl, note) {
      var users = getUsers();
      var existing = findUserEntry(users, pin);
      var key = existing ? existing.key : pin;
      var rec = Object.assign({}, existing ? existing.user : {}, {
        name: prof.name || (existing && existing.user.name) || '',
        pin: pin,
        district: prof.district || splitDistrictSchool(prof.school).id || (existing && existing.user.district) || '',
        school: splitDistrictSchool(prof.school).school || (existing && existing.user.school) || '',
        subject: course.id,
        email: (existing && existing.user.email) || '',
        pass: pin
      });
      users[key] = rec;
      saveUsers(users);
      writePortalProfile(rec);
      cloudEnsureAccount(key, rec, pin);
      if (msgEl && note) msgEl.innerHTML = '<div class="notice">' + esc(note) + '</div>';
      setSession({
        accountKey: key, name: rec.name, pin: normalizePin(rec.pin),
        district: rec.district || DISTRICTS[0].id, school: rec.school || '',
        subject: rec.subject || course.id, email: rec.email || ''
      });
      renderAll();
    }
    function alreadyNote() {
      return lang === 'ru' ? 'Вы уже зарегистрированы — курс открыт.' : 'Сиз мурун катталгансыз — курс ачылды.';
    }

    function linkedPinCloudLogin(pin, cb) {
      supportsPinCloud().then(function (yes) {
        if (!yes) { cb(null); return; }
        return cloudPost({action:'pinlogin', pin:pin}).then(function (lg) {
          if (!lg || !lg.ok || lg.result !== 'ok') {
            cb(lg && lg.result === 'locked' ? {error:'locked'} : null);
            return;
          }
          var snap = {};
          try { snap = JSON.parse((lg.snapshot && lg.snapshot.json) || '{}'); } catch (e) {}
          var prof = snap.profile || {};
          var realEmail = lg.profile.email.indexOf(CLOUD_PIN_DOMAIN) === -1 ? lg.profile.email : (prof.email || '');
          var users = getUsers();
          var existing = findUserEntry(users, pin) || findUserEntry(users, lg.profile.email);
          var accountKey = existing ? existing.key : (pin || realEmail);
          var rec = existing ? existing.user : {
            name:prof.name || lg.profile.name || '',
            pin:pin,
            district:prof.district || splitDistrictSchool(lg.profile.school).id || DISTRICTS[0].id,
            school:prof.school || splitDistrictSchool(lg.profile.school).school || '',
            subject:course.id,
            email:realEmail,
            pass:pin,
            cloudEmail:lg.profile.email,
            cloudSalt:lg.profile.salt,
            cloudHash:lg.hash
          };
          users[accountKey] = rec;
          saveUsers(users);
          if (snap.prog) {
            localStorage.setItem(KEYS.dataPrefix + accountKey, JSON.stringify(mergeProgress(snap.prog, getProgress(accountKey))));
            if (!existing) localStorage.setItem(snapStampKey(accountKey), (lg.snapshot && lg.snapshot.stamp) || '');
          }
          cb({accountKey:accountKey,rec:rec});
        });
      }).catch(function () { cb(null); });
    }

    function cloudCheckRemoved(rec, cb) {
      if (!cloudEnabled()) { cb(false); return; }
      cloudIdentity(rec).then(function (email) {
        if (!email) return false;
        return cloudGet({ action: 'access', email: email }).then(function (res) { return !!(res && res.ok && res.access === 'removed'); });
      }).then(function (removed) { cb(removed); }).catch(function () { cb(false); });
    }

    global.CHYI_COURSE_CLOUD = {
      enabled: cloudEnabled,
      slug: CLOUD_SLUG,
      syncNow: function () { var s = getSession(); return s ? cloudSync(getAccountKey(s)) : Promise.resolve(null); },
      feedback: function (answers) { return cloudEnabled() ? cloudPost({ action: 'feedback', answers: answers }) : Promise.resolve(null); }
    };

    var DISTRICT_SEP = ' — ';
    function districtIdFromLabel(label) {
      var l = String(label || '').trim().toLowerCase();
      if (!l) return '';
      for (var i = 0; i < DISTRICTS.length; i++) {
        if (DISTRICTS[i].id === l || DISTRICTS[i].ky.toLowerCase() === l || DISTRICTS[i].ru.toLowerCase() === l) return DISTRICTS[i].id;
      }
      if (l === 'аламудунский район') return 'alamudun';
      if (l === 'жайылский район') return 'jaiyl';
      return '';
    }
    /* «Сокулук району — №1 мектеп» же «№1 мектеп · Сокулук району» → {id, school} */
    function splitDistrictSchool(text) {
      var s = String(text || '').trim();
      var i = s.indexOf(DISTRICT_SEP);
      if (i > 0) {
        var d = districtIdFromLabel(s.slice(0, i));
        if (d) return { id: d, school: s.slice(i + DISTRICT_SEP.length).trim() };
      }
      var j = s.lastIndexOf(' · ');
      if (j > 0) {
        var d2 = districtIdFromLabel(s.slice(j + 3));
        if (d2) return { id: d2, school: s.slice(0, j).trim() };
      }
      var only = districtIdFromLabel(s);
      if (only) return { id: only, school: '' };
      return { id: '', school: s };
    }
    function districtLabelKy(id) {
      var key = districtIdFromLabel(id);
      for (var i = 0; i < DISTRICTS.length; i++) if (DISTRICTS[i].id === key) return DISTRICTS[i].ky;
      return '';
    }

    function getDistrictLabel(id) {
      for (var i = 0; i < DISTRICTS.length; i++) {
        if (DISTRICTS[i].id === id) return DISTRICTS[i][lang];
      }
      return id || '';
    }

    function modulePassedTest(prog, mod) {
      var rec = prog.scores[mod.id];
      return !!(rec && meetsTestThreshold(rec.score, rec.total));
    }

    function moduleHasPractice(prog, mod) {
      var val = prog.portfolio['course-practice-' + mod.id];
      return validatePractice(val, mod[lang].practice.template);
    }

    function moduleComplete(prog, mod) {
      return modulePassedTest(prog, mod) && moduleHasPractice(prog, mod);
    }

    function completeCount(prog) {
      var count = 0;
      for (var i = 0; i < course.modules.length; i++) {
        if (moduleComplete(prog, course.modules[i])) count++;
      }
      return count;
    }

    /* ===== Модулдарды кезек менен ачуу (2-этап) =====
     * Модуль 1 ачык. Модуль N+1 алдыңкы модулдун тестинен өткөндө ачылат (өтүү чеги — курстун өз чеги, 80%).
     * Эски маалымат: кийинки модулдардын биринде иш (окулган, тест, практика) болсо, ал модулга чейин ачык калат.
     * Админ ачкан модулдар prog.unlocks ичинде сакталат (булут менен синхрондолот).
     */
    function moduleTouched(prog, mod) {
      return !!(prog.read && prog.read[mod.id]) || !!(prog.scores && prog.scores[mod.id]) ||
        !!(prog.portfolio && prog.portfolio['course-practice-' + mod.id]);
    }
    function adminUnlockedCount(prog) {
      var u = prog && prog.unlocks;
      if (!u || typeof u !== 'object') return 0;
      if (u.all) return course.modules.length;
      return Math.min(course.modules.length, Math.max(0, Number(u.upTo) || 0));
    }
    function unlockedCount(prog) {
      var mods = course.modules;
      var n = 1;
      for (var i = 0; i < mods.length - 1; i++) {
        if (modulePassedTest(prog, mods[i])) n = Math.max(n, i + 2);
      }
      for (var j = 1; j < mods.length; j++) {
        if (moduleTouched(prog, mods[j])) n = Math.max(n, j + 1);
      }
      n = Math.max(n, adminUnlockedCount(prog));
      return Math.min(mods.length, n);
    }
    function moduleIndexById(modId) {
      return course.modules.findIndex(function (x) { return x.id === modId; });
    }
    function isModuleUnlocked(prog, modId) {
      var idx = moduleIndexById(modId);
      if (idx < 0) return false;
      return idx < unlockedCount(prog);
    }
    function passedTestCount(prog) {
      return course.modules.filter(function (m) { return modulePassedTest(prog, m); }).length;
    }
    function lockHint() {
      return lang === 'ru' ? 'Сдайте тест предыдущего модуля' : 'Алдыңкы модулдун тестин тапшырыңыз';
    }
    var lockNotice = '';

    /* Админ уруксаты: ECDSA (P-256) кол тамгасы коюлган код.
     * Код = base64url(JSON) + '.' + base64url(кол тамга). JSON: {v:1, course:<slug>, who:<ПИН/email же *>, upTo:<N> | all:true}.
     * Бул жерде АЧЫК ачкыч гана бар; купуя ачкыч админде (репозиторийде эмес). Колдонулган уруксат
     * угуучунун прогрессиндеги prog.unlocks ичинде сакталат жана булут аркылуу башка түзмөктөргө өтөт.
     */
    var UNLOCK_PUBLIC_KEY = '0446126e41b759bda4325a6db850795e4b8b4131b4bb6d984ab69d6f3601037ce3e9bf6783b59cb90067ca075f575f17705515f7aea9e0197b6fd4b2a796b9a5df';
    function b64urlBytes(str) {
      var t = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
      while (t.length % 4) t += '=';
      var bin = atob(t);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes;
    }
    function hexBytes(hex) {
      var out = new Uint8Array(hex.length / 2);
      for (var i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
      return out;
    }
    function applyUnlockCode(code, accountKey, session) {
      var parts = String(code || '').trim().replace(/\s+/g, '').split('.');
      if (parts.length !== 2 || !parts[0] || !parts[1]) return Promise.resolve('bad');
      if (!(global.crypto && global.crypto.subtle)) return Promise.resolve('bad');
      var payload, sig;
      try { payload = b64urlBytes(parts[0]); sig = b64urlBytes(parts[1]); } catch (e) { return Promise.resolve('bad'); }
      return global.crypto.subtle.importKey('raw', hexBytes(UNLOCK_PUBLIC_KEY), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
        .then(function (key) { return global.crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sig, payload); })
        .then(function (ok) {
          if (!ok) return 'bad';
          var data;
          try { data = JSON.parse(new TextDecoder().decode(payload)); } catch (e) { return 'bad'; }
          if (!data || data.v !== 1) return 'bad';
          if (data.course !== CLOUD_SLUG && data.course !== '*') return 'course';
          var who = String(data.who || '').trim().toLowerCase();
          var ids = [accountKey, session && session.pin, session && session.email, session && session.accountKey].filter(Boolean).map(function (x) { return String(x).trim().toLowerCase(); });
          if (who !== '*' && ids.indexOf(who) === -1) return 'who';
          var upTo = data.all ? course.modules.length : Math.max(0, Math.min(course.modules.length, Number(data.upTo) || 0));
          if (!upTo) return 'bad';
          var prog = getProgress(accountKey);
          var cur = adminUnlockedCount(prog);
          prog.unlocks = { all: !!(data.all || upTo >= course.modules.length), upTo: Math.max(cur, upTo) };
          saveProgress(accountKey, prog);
          return 'ok';
        }).catch(function () { return 'bad'; });
    }

    function bindSeqSteps(prog, email) {
      document.querySelectorAll('[data-seq-mod]').forEach(function (b) {
        b.addEventListener('click', function () { openModule(b.getAttribute('data-seq-mod'), prog, email); });
      });
    }

    function progressBarHtml(prog) {
      var mods = course.modules;
      var total = mods.length;
      var passed = passedTestCount(prog);
      var pct = Math.round((passed / total) * 100);
      var open = unlockedCount(prog);
      var ru = lang === 'ru';
      var label = ru ? ('Прогресс: ' + passed + ' / ' + total + ' модулей, ' + pct + '%') : ('Прогресс: ' + passed + ' / ' + total + ' модуль, ' + pct + '%');
      var curIdx = -1;
      for (var i = 0; i < total; i++) { if (i < open && !modulePassedTest(prog, mods[i])) { curIdx = i; break; } }
      var steps = mods.map(function (m, i) {
        var ok = modulePassedTest(prog, m);
        var locked = i >= open;
        var cls = 'seq-step' + (ok ? ' is-passed' : '') + (locked ? ' is-locked' : '') + (i === curIdx ? ' is-current' : '');
        var mark = ok ? '✓' : (locked ? '🔒' : String(i + 1));
        var title = (i + 1) + '. ' + m[ru ? 'ru' : 'ky'].title + (ok ? ' ✓' : (locked ? ' 🔒' : ''));
        return '<button type="button" class="' + cls + '" data-seq-mod="' + esc(m.id) + '" title="' + esc(title) + '" aria-label="' + esc(title) + '"' + (locked ? ' aria-disabled="true"' : '') + '>' + mark + '</button>';
      }).join('');
      var notice = lockNotice;
      lockNotice = '';
      return '<section class="seq-progress no-print" id="seqProgress" aria-label="' + esc(label) + '">' +
        '<div class="seq-progress-row"><strong id="seqProgressText">' + esc(label) + '</strong>' +
        '<span class="seq-legend">' + (ru ? '✓ пройден · номер — текущий · 🔒 закрыт' : '✓ өттү · номер — учурдагы · 🔒 жабык') + '</span></div>' +
        '<div class="progress seq-bar"><span style="width:' + pct + '%"></span></div>' +
        '<div class="seq-steps">' + steps + '</div>' +
        (notice ? '<p class="seq-lock-notice" role="status">🔒 ' + esc(notice) + '</p>' : '') +
      '</section>';
    }

    function setLang(newLang) {
      lang = newLang === 'ru' ? 'ru' : 'ky';
      localStorage.setItem(KEYS.lang, lang);
      document.documentElement.lang = lang;
      try {
        var url = new URL(global.location.href);
        url.searchParams.set('lang', lang);
        global.history.replaceState(null, '', url.toString());
      } catch (e) {}
      renderAll();
    }

    var COURSE_ART_MAP = {
      'pre-military': '../assets/home/courses/c-pre-military.webp',
      'preschool': '../assets/home/courses/c-preschool.webp',
      'inclusion': '../assets/home/courses/c-inclusion.webp',
      'libraries': '../assets/home/courses/c-libraries.webp',
      '12-zhyldyk': '../assets/home/courses/c-12-zhyldyk.webp'
    };
    function getCourseArtUrl() {
      return COURSE_ART_MAP[course.id] || '';
    }
    function getTotalCourseMinutes() {
      return (course.modules || []).reduce(function (sum, item) {
        return sum + (Number(item.minutes) || 0);
      }, 0);
    }

    function buildHeaderHtml(session) {
      var u = UI[lang];
      var m = course.meta[lang];
      var isRedesign = document.body.classList.contains('course-redesign');
      var logoSrc = isRedesign ? '../institute-logo.jpg?v=067db548' : course.logo;
      return '<header class="site-header">' +
        '<div class="header-inner">' +
          '<a class="brand" href="https://chyi-institut.github.io/?lang=' + lang + '">' +
            '<span class="brand-ic" aria-hidden="true"><img class="course-brand-logo" src="' + esc(logoSrc) + '" width="44" height="44" alt=""></span>' +
            '<div class="brand-text">' +
              '<span class="brand-ministry">' + esc(u.ministry) + '</span>' +
              '<strong class="brand-label">' + esc(u.institute) + '</strong>' +
              '<span class="brand-sub">' + esc(m.headerSubtitle) + '</span>' +
            '</div>' +
          '</a>' +
          '<div class="' + (session ? 'app-actions' : 'header-tools') + '">' +
            (session ? '<span id="headerName" class="header-user-name">' + esc(session.name) + '</span>' : '') +
            '<div class="language-segment" role="group" aria-label="Language">' +
              '<button type="button" class="language-choice" data-lang="ky" aria-pressed="' + (lang === 'ky') + '">КЫР</button>' +
              '<button type="button" class="language-choice" data-lang="ru" aria-pressed="' + (lang === 'ru') + '">РУС</button>' +
            '</div>' +
            '<button type="button" class="icon-btn" id="' + (session ? 'appTheme' : 'authTheme') + '" title="Theme">' +
              (document.body.classList.contains('dark') ? '☀' : '☾') +
            '</button>' +
            (session ? '<button type="button" class="btn secondary smallbtn header-logout-btn" id="headerLogout">' + esc(u.logout) + '</button>' : '') +
          '</div>' +
        '</div>' +
      '</header>' +
      '<div class="course-home-bar">' +
        '<a class="course-home-link course-home-back" href="https://chyi-institut.github.io/?lang=' + lang + '">' + esc(u.backMain) + '</a>' +
        '<a class="course-home-link" href="https://chyi-institut.github.io/journal.html">' + (lang === 'ru' ? 'Журнал' : 'Журнал') + '</a>' +
        '<a class="course-home-link course-guide-link" href="https://chyi-institut.github.io/guide.html#online">' + (lang === 'ru' ? 'Руководство' : 'Колдонмо') + '</a>' +
        '<a class="course-home-link course-guide-link course-normative-link" href="https://chyi-institut.github.io/normative.html">' + (lang === 'ru' ? 'Нормативная база' : 'Ченемдик база') + '</a>' +
      '</div>';
    }

    function bindHeaderEvents(root) {
      root.querySelectorAll('[data-lang]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          setLang(btn.getAttribute('data-lang'));
        });
      });
      var tb = root.querySelector('#authTheme, #appTheme');
      if (tb) {
        tb.addEventListener('click', function () {
          document.body.classList.toggle('dark');
          localStorage.setItem(KEYS.dark, document.body.classList.contains('dark') ? '1' : '0');
          renderAll();
        });
      }
      var lb = root.querySelector('#headerLogout');
      if (lb) {
        lb.addEventListener('click', function () {
          if (global.speechSynthesis) global.speechSynthesis.cancel();
          setSession(null);
          renderAll();
        });
      }
    }

    function lastLoginPin() {
      try {
        var last = localStorage.getItem('chyi_pin_last_v1');
        if (last) return last;
      } catch(e) {}
      return readPortalProfile().pin || '';
    }
    function strictPinMessage() {
      return lang === 'ru'
        ? 'Неверный ПИН: 14 цифр, начинается с 1 или 2, затем дата рождения (ДДММГГГГ). Проверьте ПИН-код по документу.'
        : 'ПИН туура эмес: 14 цифра, 1 же 2 менен башталат, андан кийин туулган күнүңүз (ККААЖЖЖЖ). ПИН-кодду документиңизден текшерип жазыңыз.';
    }

    function renderAuthGate() {
      var gate = document.getElementById('authGate');
      var app = document.getElementById('app');
      var session = getSession();
      if (session) {
        gate.style.display = 'none';
        app.style.display = 'flex';
        return;
      }
      gate.style.display = 'flex';
      app.style.display = 'none';

      var u = UI[lang];
      var m = course.meta[lang];
      document.title = m.pageTitle;
      var portalProf = readPortalProfile();
      var hasPortalPin = isValidPin(portalProf.pin);
      var hasPortalIdentity = Boolean(portalProf.name && (hasPortalPin || portalProf.email));
      var preDistrict = districtIdFromLabel(portalProf.district) || splitDistrictSchool(portalProf.school).id;
      var distOpts = '<option value=""' + (preDistrict ? '' : ' selected') + '>' + esc(u.districtPlaceholder) + '</option>' + DISTRICTS.map(function (d) {
        return '<option value="' + esc(d.id) + '" ' + (d.id === preDistrict ? 'selected' : '') + '>' + esc(d[lang]) + '</option>';
      }).join('');
      var initMsgHtml = state.pendingAuthNotice
        ? '<div class="notice">' + esc(state.pendingAuthNotice) + '</div>'
        : '';
      state.pendingAuthNotice = '';
      var signedOut = false;
      try { signedOut = localStorage.getItem('chyi_pin_logged_out_v1') === '1'; } catch(e) {}
      if (signedOut) {
        hasPortalIdentity = false;
        portalProf = {name:'',pin:'',district:'',school:'',subject:'',email:''};
      }
      var prePin = state.pendingRegPin || portalProf.pin || '';
      var preGender = genderFromPin(prePin) || normalizeGender(portalProf.gender) || knownGender([prePin && ('pin:' + normalizePin(prePin))]);
      var genderOpts = '<option value=""' + (preGender ? '' : ' selected') + '>' + esc(u.genderPlaceholder) + '</option>' +
        '<option value="f"' + (preGender === 'f' ? ' selected' : '') + '>' + esc(u.genderFemale) + '</option>' +
        '<option value="m"' + (preGender === 'm' ? ' selected' : '') + '>' + esc(u.genderMale) + '</option>';
      state.pendingRegPin = '';

      var quickAisHtml = hasPortalIdentity
        ? '<div class="ais-quick-box">' +
            '<div class="ais-quick-kicker">' + esc(u.aisBannerTitle) + '</div>' +
            '<strong>' + esc(portalProf.name) + '</strong>' +
            '<div class="ais-quick-meta">' +
              esc([
                hasPortalPin ? ('ПИН: ' + maskPin(portalProf.pin)) : '',
                portalProf.district ? getDistrictLabel(portalProf.district) : '',
                portalProf.school
              ].filter(Boolean).join(' · ')) +
            '</div>' +
            '<button type="button" class="btn btn-block" id="aisQuickLoginBtn">' + esc(u.aisQuickBtn) + '</button>' +
          '</div>'
        : '';

      var formHtml = state.authTab === 'login'
        ? '<h2 id="authTitle">' + esc(u.loginHeading) + '</h2>' +
          '<p class="auth-intro" id="authIntro">' + esc(lang === 'ru' ? 'Введите только 14-значный ПИН-код. Это устройство запомнит вас.' : '14 цифралуу ПИН-кодуңузду гана жазыңыз. Бул түзмөктө сиз эсте сакталасыз.') + '</p>' +
          '<div id="authMsg">' + initMsgHtml + '</div>' +
          '<form class="auth-form" id="loginForm">' +
            '<div class="pin-auth-info">' + esc(lang === 'ru' ? 'Логин и пароль — ваш ПИН-код.' : 'Логин жана сыр сөз — сиздин ПИН-кодуңуз.') + '</div>' +
            '<div class="field"><label for="loginEmail">' + esc(lang === 'ru' ? 'ПИН-код (14 цифр)' : 'ПИН-код (14 цифра)') + '</label>' +
            '<input id="loginEmail" required type="text" autocomplete="username" inputmode="numeric" value="' + esc(lastLoginPin()) + '" placeholder="' + esc(lang === 'ru' ? '14-значный ПИН-код' : '14 цифралуу ПИН-код') + '"></div>' +
            '<button class="btn btn-block" type="submit">' + esc(u.loginBtn) + '</button>' +
          '</form>'
        : '<h2 id="authTitle">' + esc(u.regHeading) + '</h2>' +
          '<p class="auth-intro" id="authIntro">' + esc(u.regIntro) + '</p>' +
          '<div id="authMsg">' + initMsgHtml + '</div>' +
          '<form class="auth-form" id="registerForm">' +
            '<div class="field"><label for="regName">' + esc(u.fullName) + '</label>' +
            '<input id="regName" required type="text" value="' + esc(portalProf.name) + '" placeholder="' + (lang === 'ky' ? 'Асанова Айгүл Сабыровна' : 'Асанова Айгуль Сабыровна') + '"></div>' +
            '<div class="field"><label for="regPin">' + esc(u.pinLabel) + '</label>' +
            '<input id="regPin" type="text" inputmode="numeric" maxlength="19" value="' + esc(prePin) + '" placeholder="20101199000123">' +
            '<div class="field-hint pin-auth-info">' + esc(lang === 'ru' ? 'Логин и пароль — ваш ПИН-код. Регистрация нужна один раз.' : 'Логин жана сыр сөз — сиздин ПИН-кодуңуз. Бир жолу гана катталыңыз.') + '</div></div>' +
            '<div class="field"><label for="regGender">' + esc(u.genderLabel) + '</label>' +
            '<select id="regGender" required>' + genderOpts + '</select>' +
            '<div class="field-hint pin-auth-info">' + esc(u.genderHint) + '</div></div>' +
            '<div class="field"><label for="regDistrict">' + esc(u.district) + '</label>' +
            '<select id="regDistrict">' + distOpts + '</select></div>' +
            '<div class="field"><label for="regSchool">' + esc(u.school) + '</label>' +
            '<input id="regSchool" required type="text" value="' + esc(splitDistrictSchool(portalProf.school).school) + '" placeholder="' + (lang === 'ky' ? '№1 орто мектеп' : 'Средняя школа №1') + '"></div>' +
            '<div class="field"><label for="regEmail">' + esc(u.emailOptional) + '</label>' +
            '<input id="regEmail" type="email" value="' + esc(portalProf.email) + '" placeholder="teacher@mektep.kg"></div>' +
            '<input id="regPass" type="hidden" value="">' +
            '<input id="regConfirm" type="hidden" value="">' +
            '<button class="btn btn-block" type="submit">' + esc(u.registerBtn) + '</button>' +
          '</form>';

      gate.innerHTML =
        buildHeaderHtml(null) +
        '<main class="auth-content">' +
          '<div class="auth-copy course-entry">' +
            '<span class="cr-shape cr-shape-yellow" aria-hidden="true"></span>' +
            '<span class="cr-shape cr-shape-lav" aria-hidden="true"></span>' +
            '<div class="course-entry-copy">' +
              '<span class="entry-eyebrow">' + esc(u.eyebrow) + '</span>' +
              '<h1>' + esc(m.heroTitle) + '</h1>' +
              (m.heroLead ? '<p class="course-entry-lead">' + esc(m.heroLead) + '</p>' : '') +
              '<button type="button" id="courseRegister" class="btn course-register">' + esc(u.enrollBtn) + '</button>' +
            '</div>' +
            (getCourseArtUrl() ? '<div class="course-entry-art" aria-hidden="true"><img src="' + esc(getCourseArtUrl()) + '" alt="" width="240" height="240"></div>' : '') +
          '</div>' +
          '<article class="auth-card card">' +
            quickAisHtml +
            '<div class="auth-tabs" role="tablist">' +
              '<button type="button" id="loginTab" class="auth-tab" role="tab" aria-selected="' + (state.authTab === 'login') + '" data-auth-tab="login">' + esc(u.tabLogin) + '</button>' +
              '<button type="button" id="registerTab" class="auth-tab" role="tab" aria-selected="' + (state.authTab === 'register') + '" data-auth-tab="register">' + esc(u.tabRegister) + '</button>' +
            '</div>' +
            formHtml +
            '<div class="auth-sub-links">' +
              '<button type="button" class="link-btn" id="recoveryOpen">' + esc(u.forgotLink) + '</button>' +
              '<button type="button" class="link-btn" id="heroDemoBtn">' + esc(u.demoLink) + '</button>' +
            '</div>' +
            '<div class="notice">' + esc(cloudEnabled() ? u.cloudNotice : u.localNotice) + '</div>' +
          '</article>' +
        '</main>' +
        '<footer class="footer"><div class="footer-inner"><span>' + esc(m.footerText) + '</span><span>© ' + new Date().getFullYear() + '</span></div></footer>' +
        '<dialog id="recoverDialog" class="modal-dialog">' +
          '<h3 style="margin-top:0">' + esc(u.recoverTitle) + '</h3>' +
          '<p style="color:var(--muted);font-size:14px">' + esc(u.recoverDesc) + '</p>' +
          '<form id="recoverForm" class="auth-form">' +
            '<div class="field"><label for="recEmail">' + esc(u.loginIdentifier) + '</label><input id="recEmail" required type="text" placeholder="' + esc(u.loginIdentifierPlaceholder) + '"></div>' +
            '<div class="field"><label for="recPass">' + esc(u.newPassword) + '</label><input id="recPass" required minlength="4" type="password"></div>' +
            '<div id="recMsg"></div>' +
            '<div style="display:flex;gap:10px;justify-content:flex-end">' +
              '<button type="button" class="btn secondary smallbtn" id="closeRecBtn">' + esc(u.close) + '</button>' +
              '<button type="submit" class="btn smallbtn">' + esc(u.recoverSubmit) + '</button>' +
            '</div>' +
          '</form>' +
        '</dialog>';

      bindHeaderEvents(gate);

      (function () {
        var pinEl = document.getElementById('regPin');
        var gEl = document.getElementById('regGender');
        if (!pinEl || !gEl) return;
        gEl.addEventListener('change', function () { gEl.dataset.touched = '1'; });
        pinEl.addEventListener('input', function () {
          var g = genderFromPin(pinEl.value);
          if (g && (!gEl.dataset.touched || !gEl.value)) gEl.value = g;
        });
      })();



      gate.querySelectorAll('[data-auth-tab]').forEach(function (tab) {
        tab.addEventListener('click', function () {
          state.authTab = tab.getAttribute('data-auth-tab');
          renderAuthGate();
        });
      });

      gate.querySelectorAll('[data-toggle-pass]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var inp = document.getElementById(btn.getAttribute('data-toggle-pass'));
          if (!inp) return;
          inp.type = inp.type === 'password' ? 'text' : 'password';
          btn.textContent = inp.type === 'password' ? u.showPass : u.hidePass;
        });
      });

      document.getElementById('courseRegister').addEventListener('click', function () {
        state.authTab = 'register';
        renderAuthGate();
        var inp = document.getElementById('regName');
        if (inp) inp.focus();
      });

      document.getElementById('heroDemoBtn').addEventListener('click', function () {
        setSession({
          name: lang === 'ky' ? 'Демо-угуучу (Көрүү)' : 'Демо-слушатель',
          district: 'alamudun',
          school: lang === 'ky' ? 'ЧОББИ сыноо аянтчасы' : 'Тестовая площадка ЧОИО',
          email: 'demo@chyi-institut.local'
        });
        renderAll();
      });

      function completeAuthSession(accountKey, record) {
        var nextSession = {
          accountKey: accountKey,
          name: record.name,
          pin: normalizePin(record.pin),
          district: record.district || DISTRICTS[0].id,
          school: record.school || '',
          subject: record.subject || course.id,
          email: record.email || ''
        };
        setSession(nextSession);
        renderAll();
      }

      var aisQuickBtn = document.getElementById('aisQuickLoginBtn');
      if (aisQuickBtn && hasPortalIdentity) {
        aisQuickBtn.addEventListener('click', function () {
          if (hasPortalPin && !isStrictKyrgyzPin(portalProf.pin)) {
            var quickMsg = document.getElementById('authMsg');
            if (quickMsg) quickMsg.innerHTML = '<div class="notice bad">' + esc(strictPinMessage()) + '</div>';
            return;
          }
          var accountKey = hasPortalPin ? portalProf.pin : String(portalProf.email).trim().toLowerCase();
          var msgEl = document.getElementById('authMsg');
          if (hasPortalPin && (global.CHYI_PIN_CHECK_URL || global.AIS_MUGALIM_VERIFY_URL) && msgEl) {
            msgEl.innerHTML = '<div class="notice">' + esc(u.pinChecking) + '</div>';
          }
          verifyPinRemote(hasPortalPin ? portalProf.pin : '', function (err, res) {
            if (err) {
              if (msgEl) msgEl.innerHTML = '<div class="notice bad">' + esc(u.pinCheckError) + '</div>';
              return;
            }
            if (res && !res.allowed) {
              if (msgEl) msgEl.innerHTML = '<div class="notice bad">' + esc(u.pinNotAllowed) + '</div>';
              return;
            }
            var users = getUsers();
            var existing = findUserEntry(users, accountKey);
            var mergedKey = existing ? existing.key : accountKey;
            var merged = Object.assign({ pass: '' }, existing ? existing.user : {}, {
              name: portalProf.name,
              pin: portalProf.pin,
              district: portalProf.district || DISTRICTS[0].id,
              school: portalProf.school,
              subject: portalProf.subject || course.id,
              email: portalProf.email
            });
            users[mergedKey] = merged;
            saveUsers(users);
            cloudEnsureAccount(mergedKey, merged, '');
            completeAuthSession(mergedKey, merged);
          });
        });
      }

      var regForm = document.getElementById('registerForm');
      if (regForm) {
        regForm.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var name = document.getElementById('regName').value.trim();
          var regPinEl = document.getElementById('regPin');
          var pinRaw = regPinEl ? regPinEl.value.trim() : '';
          var pin = normalizePin(pinRaw);
          var districtEl = document.getElementById('regDistrict');
          var district = districtEl ? districtEl.value : '';
          var school = document.getElementById('regSchool').value.trim();
          var email = document.getElementById('regEmail').value.trim().toLowerCase();
          var pass = pin;
          var conf = pin;
          var msgEl = document.getElementById('authMsg');
          if (!isStrictKyrgyzPin(pin)) {
            msgEl.innerHTML = '<div class="notice bad">' + esc(strictPinMessage()) + '</div>';
            if (regPinEl) regPinEl.focus();
            return;
          }
          var dupEntry = findUserEntry(getUsers(), pin);
          if (dupEntry) {
            // Мурун катталган: ката көрсөтпөй, киргизип, курсту ачабыз.
            cloudCheckRemoved(dupEntry.user, function (removed) {
              if (removed) {
                msgEl.innerHTML = '<div class="notice bad">' + esc(u.cloudRemoved) + '</div>';
                return;
              }
              writePortalProfile(dupEntry.user);
              msgEl.innerHTML = '<div class="notice">' + esc(alreadyNote()) + '</div>';
              completeAuthSession(dupEntry.key, dupEntry.user);
            });
            return;
          }
          var genderEl = document.getElementById('regGender');
          var gender = (genderEl ? normalizeGender(genderEl.value) : '') || genderFromPin(pin);
          if (!gender) {
            msgEl.innerHTML = '<div class="notice bad">' + esc(u.genderRequired) + '</div>';
            if (genderEl) genderEl.focus();
            return;
          }
          if (!district) {
            msgEl.innerHTML = '<div class="notice bad">' + esc(u.districtRequired) + '</div>';
            if (districtEl) districtEl.focus();
            return;
          }
          if (pass !== conf) {
            msgEl.innerHTML = '<div class="notice bad">' + esc(u.passMismatch) + '</div>';
            return;
          }
          if (pin && (global.CHYI_PIN_CHECK_URL || global.AIS_MUGALIM_VERIFY_URL)) {
            msgEl.innerHTML = '<div class="notice">' + esc(u.pinChecking) + '</div>';
          }
          verifyPinRemote(pin, function (err, res) {
            if (err) {
              msgEl.innerHTML = '<div class="notice bad">' + esc(u.pinCheckError) + '</div>';
              return;
            }
            if (res && !res.allowed) {
              msgEl.innerHTML = '<div class="notice bad">' + esc(u.pinNotAllowed) + '</div>';
              return;
            }
            var remoteProf = (res && res.profile) || {};
            var finalName = name || String(remoteProf.name || '');
            var finalDistrict = district || districtIdFromLabel(remoteProf.district) || '';
            var finalSchool = school || String(remoteProf.school || '');
            var accountKey = pin || email;
            var users = getUsers();
            var rec = {
              name: finalName,
              pin: pin,
              district: finalDistrict,
              school: finalSchool,
              subject: course.id,
              email: email,
              pass: pass,
              gender: gender
            };
            rememberGender([pin && ('pin:' + pin), accountKey], gender);
            users[accountKey] = rec;
            saveUsers(users);
            writePortalProfile(rec);
            cloudEnsureAccount(accountKey, rec, pass);
            completeAuthSession(accountKey, rec);
          });
        });
      }

      var logForm = document.getElementById('loginForm');
      if (logForm) {
        logForm.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var rawId = document.getElementById('loginEmail').value.trim();
          var pass = ''; // ПИН-код менен гана кирүү
          var msgEl = document.getElementById('authMsg');
          var users = getUsers();
          var normalizedId = normalizePin(rawId);
          if ((!state.legacyLogin || /^[0-9]+$/.test(normalizedId)) && !isStrictKyrgyzPin(rawId)) {
            msgEl.innerHTML = '<div class="notice bad">' + esc(strictPinMessage()) + '</div>';
            document.getElementById('loginEmail').focus();
            return;
          }
          if (!state.legacyLogin) pass = '';
          var found = findUserEntry(users, rawId);
          var pinId = isStrictKyrgyzPin(rawId) ? normalizedId : '';
          var localPin = found ? normalizePin(found.user.pin || (isValidPin(found.key) ? found.key : '')) : '';
          var pinAccepted = Boolean(found && (
            (pinId && localPin === pinId && (!pass || normalizePin(pass) === pinId)) ||
            (localPin && isStrictKyrgyzPin(localPin) && pass && normalizePin(pass) === localPin)
          ));
          var cloudPassword = pass || pinId;
          if (!found && pinId && !logForm.dataset.skipLookup && cloudEnabled()) {
            msgEl.innerHTML = '<div class="notice">' + esc(u.cloudChecking) + '</div>';
            lookupPinElsewhere(pinId).then(function (prof) {
              if (prof) { enrollFromOtherCourse(pinId, prof, msgEl, alreadyNote()); return; }
              return sharedApproval({ pin: pinId }).then(function (status) {
                if (status === 'pending' || status === 'removed') {
                  if (status === 'pending') {
                    state.pendingAuthNotice = '';
                    showPendingStatus();
                    return;
                  }
                  var text = status === 'removed' ? UI[lang].cloudRemoved : approvalText();
                  state.pendingAuthNotice = text;
                  var msgs = document.querySelectorAll('#authMsg');
                  var shown = false;
                  msgs.forEach(function (m) { if (m.offsetParent !== null) { m.innerHTML = '<div class="notice">' + esc(text) + '</div>'; shown = true; } });
                  if (!shown && msgs.length) msgs[msgs.length - 1].innerHTML = '<div class="notice">' + esc(text) + '</div>';
                  return;
                }
                continueLookup();
              });
            }).then(function () {}, function () { continueLookup(); });
            return;
          }
          function continueLookup() {
              msgEl.innerHTML = '';
              logForm.dataset.skipLookup = '1';
              // skipLookup өчүрүлбөйт: кийинки кадам кайра жиберсе, издөө кайталанбайт.
              if (logForm.requestSubmit) logForm.requestSubmit();
              else logForm.dispatchEvent(new Event('submit', { cancelable: true }));
          }
          // Бул түзмөктө аккаунт жок (же сыр сөз башка түзмөктө алмашкан) — булуттан текшеребиз.
          if (!pinAccepted && (!found || (found.user.pass && found.user.pass !== pass)) && cloudPassword && cloudEnabled() && !logForm.dataset.cloudTried) {
            msgEl.innerHTML = '<div class="notice">' + esc(u.cloudChecking) + '</div>';
            cloudLogin(rawId, cloudPassword, function (res) {
              if (res && res.accountKey) {
                if (isValidPin(res.rec.pin)) writePortalProfile(res.rec);
                completeAuthSession(res.accountKey, res.rec);
                return;
              }
              if (res && res.error === 'locked') {
                msgEl.innerHTML = '<div class="notice bad">' + esc(u.cloudLocked) + '</div>';
                return;
              }
              if (res && res.error === 'bad') {
                msgEl.innerHTML = '<div class="notice bad">' + esc(u.badLogin) + '</div>';
                return;
              }
              function finishCloudLookup() {
                msgEl.innerHTML = '';
                logForm.dataset.cloudTried = '1';
                try {
                  if (logForm.requestSubmit) logForm.requestSubmit();
                  else logForm.dispatchEvent(new Event('submit', { cancelable: true }));
                } finally {
                  delete logForm.dataset.cloudTried;
                }
              }
              if (pinId && !pass) {
                linkedPinCloudLogin(pinId, function (linked) {
                  if (linked && linked.accountKey) {
                    writePortalProfile(linked.rec);
                    completeAuthSession(linked.accountKey, linked.rec);
                  } else if (linked && linked.error === 'locked') {
                    msgEl.innerHTML = '<div class="notice bad">' + esc(u.cloudLocked) + '</div>';
                  } else finishCloudLookup();
                });
              } else finishCloudLookup();
            });
            return;
          }
          if (!found && pinId && portalProf.pin === pinId && portalProf.name) {
            var syncedRec = {
              name: portalProf.name,
              pin: pinId,
              district: portalProf.district || DISTRICTS[0].id,
              school: portalProf.school || '',
              subject: portalProf.subject || course.id,
              email: portalProf.email || '',
              pass: ''
            };
            verifyPinRemote(pinId, function (err, res) {
              if (err) {
                msgEl.innerHTML = '<div class="notice bad">' + esc(u.pinCheckError) + '</div>';
                return;
              }
              if (res && !res.allowed) {
                msgEl.innerHTML = '<div class="notice bad">' + esc(u.pinNotAllowed) + '</div>';
                return;
              }
              users[pinId] = syncedRec;
              saveUsers(users);
              cloudEnsureAccount(pinId, syncedRec, '');
              completeAuthSession(pinId, syncedRec);
            });
            return;
          }
          if (!found && pinId) {
            state.authTab = 'register';
            state.pendingAuthNotice = u.pinRegisterHint;
            state.pendingRegPin = pinId;
            renderAuthGate();
            var regNameEl = document.getElementById('regName');
            if (regNameEl) regNameEl.focus();
            return;
          }
          if (!found || (!pinAccepted && ((found.user.pass && found.user.pass !== pass) || (!pass && !(found.user && !found.user.pass))))) {
            msgEl.innerHTML = '<div class="notice bad">' + esc(u.badLogin) + '</div>';
            return;
          }
          var loginPin = normalizePin(found.user.pin);
          verifyPinRemote(loginPin, function (err, res) {
            if (err) {
              msgEl.innerHTML = '<div class="notice bad">' + esc(u.pinCheckError) + '</div>';
              return;
            }
            if (res && !res.allowed) {
              msgEl.innerHTML = '<div class="notice bad">' + esc(u.pinNotAllowed) + '</div>';
              return;
            }
            var rec = found.user;
            if (loginPin && portalProf.pin === loginPin && portalProf.name) {
              rec = Object.assign({}, rec, {
                name: portalProf.name,
                district: portalProf.district || rec.district,
                school: portalProf.school || rec.school,
                email: portalProf.email || rec.email
              });
              users[found.key] = rec;
              saveUsers(users);
            }
            cloudCheckRemoved(rec, function (removed) {
              if (removed) {
                msgEl.innerHTML = '<div class="notice bad">' + esc(u.cloudRemoved) + '</div>';
                return;
              }
              // Preserve the original credential when signing in with the PIN.
              cloudEnsureAccount(found.key, rec, pass && (!pinAccepted || pass === found.user.pass) ? pass : '');
              if (pinId) writePortalProfile(rec);
              completeAuthSession(found.key, rec);
            });
          });
        });
      }

      var dlg = document.getElementById('recoverDialog');
      document.getElementById('recoveryOpen').addEventListener('click', function () {
        if (dlg && dlg.showModal) dlg.showModal();
      });
      document.getElementById('closeRecBtn').addEventListener('click', function () {
        if (dlg && dlg.close) dlg.close();
      });
      document.getElementById('recoverForm').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var rawRec = document.getElementById('recEmail').value.trim();
        var np = document.getElementById('recPass').value;
        var users = getUsers();
        var found = findUserEntry(users, rawRec);
        var msgEl = document.getElementById('recMsg');
        if (!found) {
          msgEl.innerHTML = '<div class="notice bad">' + (lang === 'ky' ? 'Аккаунт табылган жок.' : 'Аккаунт не найден.') + '</div>';
          return;
        }
        users[found.key].pass = np;
        saveUsers(users);
        cloudEnsureAccount(found.key, users[found.key], np);
        msgEl.innerHTML = '<div class="notice ok">' + (lang === 'ky' ? 'Сыр сөз жаңыртылды!' : 'Пароль обновлён!') + '</div>';
      });
    }

    /* ===== Detailed learner progress (presentation only, 20261231prog1) ===== */
    var progPrevDone = null;
    var progDoneListOpen = false;
    function progFmtDate(d) {
      if (!d) return '';
      var s = String(d);
      var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (m) return m[3] + '.' + m[2] + '.' + m[1];
      var dt = new Date(s);
      if (isNaN(dt.getTime())) return '';
      return ('0' + dt.getDate()).slice(-2) + '.' + ('0' + (dt.getMonth() + 1)).slice(-2) + '.' + dt.getFullYear();
    }
    function progInfo(prog) {
      var mods = course.modules;
      var items = mods.map(function (mod, idx) {
        var lec = !!(prog.read && prog.read[mod.id]);
        var prac = !!moduleHasPractice(prog, mod);
        var test = !!modulePassedTest(prog, mod);
        var sc = prog.scores && prog.scores[mod.id];
        return {
          mod: mod, idx: idx, id: mod.id, title: mod[lang].title,
          lec: lec, prac: prac, test: test,
          steps: (lec ? 1 : 0) + (prac ? 1 : 0) + (test ? 1 : 0),
          done: moduleComplete(prog, mod),
          unlocked: isModuleUnlocked(prog, mod.id),
          score: sc && sc.total ? Math.round((sc.score / sc.total) * 100) : null,
          date: sc && sc.date ? progFmtDate(sc.date) : ''
        };
      });
      var total = items.length;
      var done = items.filter(function (x) { return x.done; }).length;
      var tests = items.filter(function (x) { return x.test; }).length;
      var nextIdx = items.findIndex(function (x) { return !x.done; });
      return { items: items, total: total, done: done, left: total - done, tests: tests, pct: total ? Math.round(done / total * 100) : 0, nextIdx: nextIdx, allDone: nextIdx === -1 };
    }
    function progLessonLineHtml(info, curIdx) {
      var ru = lang === 'ru';
      var txt = (ru ? 'Урок ' : 'Сабак ') + (curIdx + 1) + ' / ' + info.total + ' · ' + (ru ? 'пройдено ' : '') + info.pct + '%' + (ru ? '' : ' өттү');
      return '<div class="learn-lesson-prog" role="status">' +
        '<span class="learn-lesson-prog-txt">' + esc(txt) + '</span>' +
        '<span class="learn-lesson-prog-bar" aria-hidden="true"><i style="width:' + info.pct + '%"></i></span>' +
        '<span class="learn-lesson-prog-left">' + esc(ru ? ('Осталось: ' + info.left) : ('Калды: ' + info.left)) + '</span>' +
      '</div>';
    }
    function progCardHtml(info) {
      var ru = lang === 'ru';
      var nums =
        '<div class="learn-prog-nums">' +
          '<div class="learn-prog-num is-done"><b>' + info.done + '</b><span>' + esc(ru ? 'Пройдено' : 'Окулду') + '</span></div>' +
          '<div class="learn-prog-num is-left"><b>' + info.left + '</b><span>' + esc(ru ? 'Осталось' : 'Калды') + '</span></div>' +
          '<div class="learn-prog-num"><b>' + info.total + '</b><span>' + esc(ru ? 'Всего' : 'Бардыгы') + '</span></div>' +
        '</div>';
      var nextHtml;
      if (info.allDone) {
        nextHtml = '<button type="button" class="learn-prog-next is-finish" data-prog-cert="1">🎉 ' + esc(ru ? 'Курс завершён! Сертификат →' : 'Курс бүттү! Сертификат →') + '</button>';
      } else {
        var nx = info.items[info.nextIdx];
        nextHtml = '<button type="button" class="learn-prog-next" data-prog-next="' + esc(nx.id) + '">' +
          '<span class="learn-prog-next-k">' + esc(ru ? 'Следующий урок' : 'Кийинки сабак') + '</span>' +
          '<span class="learn-prog-next-t">' + esc((ru ? 'Модуль ' : 'Модуль ') + (info.nextIdx + 1) + ' — ' + nx.title) + ' →</span></button>';
      }
      var doneItems = info.items.filter(function (x) { return x.done; });
      var listHtml = '<details class="learn-done-list"' + (progDoneListOpen ? ' open' : '') + '>' +
        '<summary>' + esc((ru ? 'Пройденные уроки (' : 'Окулган сабактар (') + doneItems.length + ')') + '</summary>' +
        (doneItems.length
          ? '<ul>' + doneItems.map(function (x) {
              var meta = [x.score != null ? ((ru ? 'тест ' : 'тест ') + x.score + '%') : '', x.date].filter(Boolean).join(' · ');
              return '<li><span class="learn-done-check" aria-hidden="true">✓</span><span class="learn-done-title">' + esc((ru ? 'Модуль ' : 'Модуль ') + (x.idx + 1) + '. ' + x.title) + '</span>' + (meta ? '<span class="learn-done-meta">' + esc(meta) + '</span>' : '') + '</li>';
            }).join('') + '</ul>'
          : '<p class="learn-done-empty">' + esc(ru ? 'Пока нет пройденных уроков.' : 'Азырынча окулган сабак жок.') + '</p>') +
        '</details>';
      return '<div class="learn-prog-head"><strong>' + esc(ru ? 'Мой прогресс' : 'Менин прогрессим') + '</strong>' +
          '<span class="learn-prog-tests">' + esc((ru ? 'Тесты: ' : 'Тесттер: ') + info.tests + ' / ' + info.total) + '</span></div>' +
        '<div class="learn-prog-main">' +
          '<div class="learn-prog-ring" style="--pct:' + info.pct + '" role="img" aria-label="' + info.pct + '%"><span>' + info.pct + '%</span></div>' +
          nums +
        '</div>' +
        '<div class="learn-prog-bar" aria-hidden="true"><i style="width:' + info.pct + '%"></i></div>' +
        nextHtml + listHtml;
    }
    function progToast(text) {
      var old = document.querySelector('.learn-prog-toast');
      if (old) old.remove();
      var t = document.createElement('div');
      t.className = 'learn-prog-toast';
      t.setAttribute('role', 'status');
      t.textContent = text;
      document.body.appendChild(t);
      setTimeout(function () { t.classList.add('is-hide'); }, 3600);
      setTimeout(function () { if (t.parentNode) t.remove(); }, 4100);
    }
    function progCheckToast(info) {
      if (progPrevDone === null) { progPrevDone = info.done; return; }
      if (info.done > progPrevDone) {
        var ru = lang === 'ru';
        progToast(info.allDone
          ? (ru ? '✓ Урок пройден. Курс завершён!' : '✓ Сабак окулду. Курс бүттү!')
          : (ru ? ('✓ Урок пройден. Осталось: ' + info.left) : ('✓ Сабак окулду. Калды: ' + info.left)));
      }
      progPrevDone = info.done;
    }
    function progDecorate() {
      var session = getSession();
      if (!session) return;
      var accountKey = getAccountKey(session);
      var prog = getProgress(accountKey);
      var info = progInfo(prog);
      var ru = lang === 'ru';
      progCheckToast(info);

      if (state.view === 'home') {
        var strip = document.querySelector('#mainPanel .learn-progress-strip');
        if (strip) {
          var prevDetails = strip.querySelector('.learn-done-list');
          if (prevDetails) progDoneListOpen = prevDetails.open;
          strip.classList.add('learn-prog-card');
          strip.innerHTML = progCardHtml(info);
          var det = strip.querySelector('.learn-done-list');
          if (det) det.addEventListener('toggle', function () { progDoneListOpen = det.open; });
          var nb = strip.querySelector('[data-prog-next]');
          if (nb) nb.addEventListener('click', function () { openModule(nb.getAttribute('data-prog-next'), getProgress(accountKey), accountKey); });
          var cb = strip.querySelector('[data-prog-cert]');
          if (cb) cb.addEventListener('click', function () { state.view = 'certificate'; renderWorkspace(); });
        }
        document.querySelectorAll('#mainPanel .learn-path-item[data-path-mod]').forEach(function (item) {
          var id = item.getAttribute('data-path-mod');
          var x = info.items.filter(function (y) { return y.id === id; })[0];
          if (!x) return;
          var sub = item.querySelector('.learn-path-sub');
          if (!sub) return;
          var statusTxt, cls;
          if (x.done) { statusTxt = ru ? '✓ Пройдено' : '✓ Окулду'; cls = 'is-done'; }
          else if (info.nextIdx === x.idx) { statusTxt = ru ? '▶ Сейчас' : '▶ Учурдагы'; cls = 'is-current'; }
          else if (!x.unlocked) { statusTxt = ru ? '🔒 Закрыт' : '🔒 Жабык'; cls = 'is-locked'; }
          else { statusTxt = ru ? 'Осталось' : 'Калды'; cls = 'is-left'; }
          var extra = '';
          if (x.done) {
            var meta = [x.score != null ? ('тест ' + x.score + '%') : '', x.date].filter(Boolean).join(' · ');
            if (meta) extra = ' · ' + meta;
          } else if (x.steps > 0) {
            extra = ' · ' + x.steps + '/3';
          }
          sub.innerHTML = '<span class="learn-state-tag ' + cls + '">' + esc(statusTxt) + '</span>' +
            '<span class="learn-mini-prog" title="' + esc(ru ? 'лекция · практика · тест' : 'лекция · практика · тест') + '">' + esc(x.steps + '/3') + '</span>' +
            (extra && x.done ? '<span class="learn-done-extra">' + esc(extra.replace(/^ · /, '')) + '</span>' : '') +
            '<span class="learn-mins">' + esc(x.mod.minutes + ' ' + UI[lang].minutes) + '</span>';
        });
        var head = document.querySelector('#mainPanel .learn-path-wrap .learn-section-head');
        if (head && !head.querySelector('.learn-path-count')) {
          var c = document.createElement('span');
          c.className = 'learn-path-count';
          c.textContent = info.done + ' / ' + info.total;
          head.appendChild(c);
        }
      }

      if (state.view === 'lesson') {
        var main = document.getElementById('mainPanel');
        var top = main && main.querySelector('.course-lesson-top');
        var curIdx = moduleIndexById(state.activeModuleId);
        if (curIdx < 0) curIdx = 0;
        var existingLine = main && main.querySelector('.learn-lesson-prog');
        if (existingLine && existingLine.getAttribute('data-prog-sig') !== (info.done + '/' + info.total + '/' + curIdx + '/' + lang)) {
          existingLine.remove();
          existingLine = null;
        }
        if (main && !existingLine) {
          var wrap = document.createElement('div');
          wrap.innerHTML = progLessonLineHtml(info, curIdx);
          var line = wrap.firstChild;
          line.setAttribute('data-prog-sig', info.done + '/' + info.total + '/' + curIdx + '/' + lang);
          if (top) main.insertBefore(line, top);
          else main.insertBefore(line, main.firstChild);
        }
      }
    }

    function renderWorkspace() {
      if (global.CHYI_PROCTOR_EXAM) global.CHYI_PROCTOR_EXAM.stop();
      var session = getSession();
      if (!session) return;

      var app = document.getElementById('app');
      var u = UI[lang];
      var m = course.meta[lang];
      document.title = m.pageTitle;
      var accountKey = getAccountKey(session);
      var prog = getProgress(accountKey);
      var totalMods = course.modules.length || 1;
      var doneCnt = completeCount(prog);
      var pct = Math.round((doneCnt / totalMods) * 100);
      var initial = (session.name || 'М').trim().charAt(0).toUpperCase();
      var maskedPin = maskPin(session.pin);
      var sideSub = [getDistrictLabel(session.district), session.school, maskedPin ? ('ПИН: ' + maskedPin) : ''].filter(Boolean).join(' · ');

      var primaryNavDefs = [
        { id: 'home', label: lang === 'ru' ? 'Обучение' : 'Окуу' },
        { id: 'modules', label: u.nav.modules },
        { id: 'certificate', label: u.nav.certificate },
        { id: 'profile', label: u.profileBtn }
      ];
      var moreNavDefs = [
        { id: 'stats', label: u.nav.stats },
        { id: 'resources', label: u.nav.resources },
        { id: 'python', label: u.nav.python },
        { id: 'assessment', label: u.nav.assessment },
        { id: 'path', label: u.nav.path },
        { id: 'standards', label: u.nav.standards },
        { id: 'methodology', label: m.methodologyTitle },
        { id: 'settings', label: u.nav.settings }
      ];
      var moreActive = moreNavDefs.some(function (x) { return x.id === state.view; });

      var screenHeading = u.nav[state.view] || m.heroTitle;
      if (state.view === 'methodology') screenHeading = m.methodologyTitle;
      if (state.view === 'lesson') {
        var am = course.modules.find(function (x) { return x.id === state.activeModuleId; }) || course.modules[0];
        screenHeading = am[lang].title;
      }

      app.innerHTML =
        buildHeaderHtml(session) +
        '<div class="mobile-bar">' +
          '<strong>' + esc(screenHeading) + '</strong>' +
          '<button type="button" class="btn secondary smallbtn" id="mobileMenuBtn">' + esc(u.menuToggle) + '</button>' +
        '</div>' +
        '<div class="app-wrap">' +
          '<aside class="sidebar" id="courseSidebar">' +
            '<div class="side-user">' +
              '<div class="avatar" id="avatar">' + esc(initial) + '</div>' +
              '<div>' +
                '<div class="side-user-name" id="sideName">' + esc(session.name) + '</div>' +
                '<div class="side-user-school" id="sideSchool">' + esc(sideSub) + '</div>' +
                '<div class="side-user-school course-listener-status" style="margin-top:4px;font-weight:700">' + esc(lang === 'ru' ? 'Статус: Слушатель-учитель' : 'Статусу: Угуучу мугалим') + '</div>' +
              '</div>' +
            '</div>' +
            '<nav class="side-nav" id="desktopNav">' +
              primaryNavDefs.map(function (item) {
                var isCur = state.view === item.id || (state.view === 'lesson' && item.id === 'home');
                return '<button type="button" class="nav-item" data-view="' + item.id + '" ' + (isCur ? 'aria-current="page"' : '') + '>' +
                  '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (NAV_ICONS[item.id] || NAV_ICONS.home || '') + '</svg>' +
                  '<span>' + esc(item.label) + '</span>' +
                '</button>';
              }).join('') +
              '<details class="side-more"' + (moreActive ? ' open' : '') + '>' +
                '<summary class="side-more-summary">' + esc(lang === 'ru' ? 'Ещё разделы' : 'Дагы бөлүмдөр') + '</summary>' +
                '<div class="side-more-list">' +
                  moreNavDefs.map(function (item) {
                    var isCur = state.view === item.id;
                    return '<button type="button" class="nav-item nav-item-sub" data-view="' + item.id + '" ' + (isCur ? 'aria-current="page"' : '') + '>' +
                      '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (NAV_ICONS[item.id] || '') + '</svg>' +
                      '<span>' + esc(item.label) + '</span>' +
                    '</button>';
                  }).join('') +
                '</div>' +
              '</details>' +
            '</nav>' +
            '<div class="sidebar-bottom">' +
              '<div class="side-prog-row">' +
                '<div class="ring side-ring" id="sideRing" style="--pct:' + pct + '"><span id="sidebarPercent">' + pct + '%</span></div>' +
                '<div><div style="font-size:12.5px;color:var(--muted)">' + esc(u.sidebarProgTitle) + '</div><strong id="sidebarDone">' + doneCnt + ' / ' + totalMods + '</strong></div>' +
              '</div>' +
              '<div class="progress"><span style="width:' + pct + '%"></span></div>' +
            '</div>' +
          '</aside>' +
          '<main class="app-main" data-view-state="' + esc(state.view) + '">' +
            (state.view === 'home' || state.view === 'lesson' ? '' :
              '<div class="app-top">' +
                '<div>' +
                  '<div class="breadcrumbs">' + esc(m.heroTitle.toUpperCase() + ' / ' + screenHeading.toUpperCase()) + '</div>' +
                  '<h1 id="screenTitle">' + esc(screenHeading) + '</h1>' +
                '</div>' +
                '<button type="button" class="btn secondary smallbtn no-print" id="topProfile">' + esc(u.profileBtn) + '</button>' +
              '</div>'
            ) +
            (state.view === 'modules' ? progressBarHtml(prog) : '') +
            '<div id="mainPanel"></div>' +
          '</main>' +
        '</div>' +
        '<footer class="footer"><div class="footer-inner"><span>' + esc(m.footerText) + '</span><span>© ' + new Date().getFullYear() + '</span></div></footer>';

      bindHeaderEvents(app);

      app.querySelectorAll('[data-seq-mod]').forEach(function (b) {
        b.addEventListener('click', function () { openModule(b.getAttribute('data-seq-mod'), getProgress(accountKey), accountKey); });
      });
      document.getElementById('mobileMenuBtn').addEventListener('click', function () {
        document.getElementById('courseSidebar').classList.toggle('open');
      });

      var topProfEl = document.getElementById('topProfile');
      if (topProfEl) topProfEl.addEventListener('click', function () {
        state.view = 'profile';
        renderWorkspace();
      });

      app.querySelectorAll('[data-view]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (global.speechSynthesis) global.speechSynthesis.cancel();
          state.view = btn.getAttribute('data-view');
          state.quiz = null;
          state.methodQuiz = null;
          if (state.view === 'methodology') state.methodId = null;
          renderWorkspace();
        });
      });

      renderActiveView(document.getElementById('mainPanel'), session, prog);
      try { progDecorate(); } catch (e) { /* progress decoration is optional */ }
    }

    function renderActiveView(main, session, prog) {
      var u = UI[lang];
      var m = course.meta[lang];
      var accountKey = getAccountKey(session);
      var totalMods = course.modules.length || 1;
      var doneCnt = completeCount(prog);
      var pct = Math.round((doneCnt / totalMods) * 100);
      var readCnt = Object.keys(prog.read).length;
      var passedCnt = course.modules.filter(function (mod) { return modulePassedTest(prog, mod); }).length;
      var pracCnt = course.modules.filter(function (mod) { return moduleHasPractice(prog, mod); }).length;
      var schemeCnt = Object.keys(prog.schemes).length;
      var totalSchemes = (course.scheme && course.scheme.length) || 4;

      if (state.view === 'home') {
        var nextIdx = course.modules.findIndex(function (mod) { return !moduleComplete(prog, mod); });
        var allDone = nextIdx === -1;
        var nextMod = allDone ? course.modules[course.modules.length - 1] : course.modules[nextIdx];
        var nextNum = allDone ? totalMods : (nextIdx + 1);
        var nextTitleRaw = nextMod ? nextMod[lang].title : '';
        var nextTitleShort = nextTitleRaw.length > 34 ? (nextTitleRaw.slice(0, 33).trim() + '…') : nextTitleRaw;
        var firstName = (session.name || '').trim().split(/\s+/)[0] || session.name;
        var startCtaLabel;
        if (allDone) {
          startCtaLabel = lang === 'ru' ? 'Открыть сертификат →' : 'Сертификатты ачуу →';
        } else if (doneCnt === 0 && readCnt === 0) {
          startCtaLabel = lang === 'ru' ? 'Начать обучение →' : 'Окууну баштоо →';
        } else {
          startCtaLabel = (lang === 'ru' ? 'Продолжить: Модуль ' : 'Улантуу: Модуль ') + nextNum + ' — ' + nextTitleShort + ' →';
        }
        var heroSub = allDone
          ? (lang === 'ru' ? 'Все уроки пройдены! Вы можете скачать сертификат.' : 'Бардык сабактар өттү! Сертификатыңызды жүктөп алсаңыз болот.')
          : (doneCnt === 0 && readCnt === 0
            ? (lang === 'ru' ? 'Нажмите кнопку ниже — начнёте прямо с 1-го урока.' : 'Төмөнкү баскычты басыңыз — дароо 1-сабактан баштайсыз.')
            : (lang === 'ru' ? 'Продолжайте с того места, где остановились.' : 'Токтогон жериңизден улантыңыз.'));
        var heroArt = getCourseArtUrl();
        var progressLabel = lang === 'ru'
          ? ('Пройдено ' + doneCnt + ' из ' + totalMods + ' уроков')
          : (doneCnt + ' / ' + totalMods + ' сабак өттү');

        var openModId = nextMod ? nextMod.id : (course.modules[0] && course.modules[0].id);

        var pathItemsHtml = course.modules.map(function (mod, idx) {
          var mData = mod[lang];
          var done = moduleComplete(prog, mod);
          var unlocked = isModuleUnlocked(prog, mod.id);
          var isCur = !allDone && nextMod && mod.id === nextMod.id;
          var isOpen = mod.id === openModId;
          var stateCls = done ? 'is-done' : (isCur ? 'is-current' : (unlocked ? 'is-openable' : 'is-locked'));
          var badgeIcon = done ? '✓' : (unlocked ? String(idx + 1) : '🔒');
          var statusTxt = done
            ? (lang === 'ru' ? 'Пройдено' : 'Өттү')
            : (isCur ? (lang === 'ru' ? 'Сейчас' : 'Учурдагы') : (unlocked ? (lang === 'ru' ? 'Открыт' : 'Ачык') : (lang === 'ru' ? 'Закрыт' : 'Жабык')));
          var btnTxt = done
            ? (lang === 'ru' ? 'Повторить урок' : 'Кайра көрүү')
            : (isCur && (prog.read[mod.id] || moduleHasPractice(prog, mod))
              ? (lang === 'ru' ? 'Продолжить урок →' : 'Сабакты улантуу →')
              : (lang === 'ru' ? 'Открыть урок →' : 'Сабакты ачуу →'));

          return '<article class="learn-path-item ' + stateCls + (isOpen ? ' is-open' : '') + '" data-path-mod="' + esc(mod.id) + '">' +
            '<button type="button" class="learn-path-head" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
              '<span class="learn-path-badge" aria-hidden="true">' + badgeIcon + '</span>' +
              '<span class="learn-path-meta">' +
                '<span class="learn-path-title">' + esc(mData.title) + '</span>' +
                '<span class="learn-path-sub">' + esc(statusTxt) + ' · ' + esc(mod.minutes + ' ' + u.minutes) + '</span>' +
              '</span>' +
              '<span class="learn-path-chev" aria-hidden="true">▾</span>' +
            '</button>' +
            '<div class="learn-path-body"' + (isOpen ? '' : ' hidden') + '>' +
              '<p class="learn-path-desc">' + esc(mData.summary) + '</p>' +
              (unlocked
                ? '<button type="button" class="btn ' + (isCur ? 'gold' : 'secondary') + ' smallbtn learn-open-btn" data-open-mod="' + esc(mod.id) + '">' + esc(btnTxt) + '</button>'
                : '<p class="learn-lock-note">🔒 ' + esc(lockHint()) + '</p>') +
            '</div>' +
          '</article>';
        }).join('');

        main.innerHTML =
          '<section class="hero learn-hero">' +
            '<span class="cr-shape cr-shape-yellow" aria-hidden="true"></span>' +
            '<span class="cr-shape cr-shape-lav" aria-hidden="true"></span>' +
            '<div class="hero-copy">' +
              '<span class="hero-pill">' + esc(m.heroTitle) + '</span>' +
              '<h2>' + esc((lang === 'ru' ? 'Здравствуйте, ' : 'Саламатсызбы, ') + firstName + '!') + '</h2>' +
              '<p class="hero-greeting">' + esc(heroSub) + '</p>' +
              '<p class="course-listener-status" style="margin:10px 0 16px;font-weight:700">' + esc(lang === 'ru' ? 'Статус: Слушатель-учитель' : 'Статусу: Угуучу мугалим') + '</p>' +
              '<div class="course-actions">' +
                '<button type="button" class="btn gold learn-start-btn" id="homeContinueHero">' + esc(startCtaLabel) + '</button>' +
              '</div>' +
            '</div>' +
            (heroArt ? '<div class="hero-visual"><div class="hero-art-wrap" aria-hidden="true"><img class="hero-art-img" src="' + esc(heroArt) + '" alt="" width="176" height="176"></div></div>' : '') +
          '</section>' +

          '<section class="card learn-progress-strip" aria-label="' + esc(lang === 'ru' ? 'Прогресс' : 'Прогресс') + '">' +
            '<div class="learn-progress-top">' +
              '<strong>' + esc(progressLabel) + '</strong>' +
              '<span class="learn-progress-pct">' + pct + '%</span>' +
            '</div>' +
            '<div class="progress learn-progress-bar"><span style="width:' + pct + '%"></span></div>' +
          '</section>' +

          '<section class="card learn-howto">' +
            '<div class="learn-howto-title">' + esc(lang === 'ru' ? 'Как учиться?' : 'Кантип окуйм?') + '</div>' +
            '<ol class="learn-howto-steps">' +
              '<li><span class="learn-step-num">1</span><span>' + esc(lang === 'ru' ? 'Изучите урок' : 'Сабакты окуңуз') + '</span></li>' +
              '<li><span class="learn-step-num">2</span><span>' + esc(lang === 'ru' ? 'Сдайте практику и тест' : 'Тапшырманы жана тестти тапшырыңыз') + '</span></li>' +
              '<li><span class="learn-step-num">3</span><span>' + esc(lang === 'ru' ? 'Откроется следующий → сертификат' : 'Кийинкиси ачылат → сертификат') + '</span></li>' +
            '</ol>' +
          '</section>' +

          '<section class="learn-path-wrap">' +
            '<div class="learn-section-head"><h3>' + esc(lang === 'ru' ? 'План обучения' : 'Окуу жолу') + '</h3></div>' +
            '<div class="learn-path" id="homeModules">' + pathItemsHtml + '</div>' +
          '</section>' +

          '<details class="card learn-more-details">' +
            '<summary class="learn-more-summary">' + esc(lang === 'ru' ? 'Ещё: статистика, материалы и настройки' : 'Дагы: статистика, материалдар жана жөндөөлөр') + '</summary>' +
            '<div class="learn-more-inner">' +
              '<div class="learn-mini-stats">' +
                '<div class="learn-mini-stat"><span>' + esc(u.stepLecture) + '</span><b>' + readCnt + '/' + totalMods + '</b></div>' +
                '<div class="learn-mini-stat"><span>' + esc(u.stepPractice) + '</span><b>' + pracCnt + '/' + totalMods + '</b></div>' +
                '<div class="learn-mini-stat"><span>' + esc(u.stepTest) + '</span><b>' + passedCnt + '/' + totalMods + '</b></div>' +
                '<div class="learn-mini-stat"><span>' + esc(u.activeMethodsBtn) + '</span><b>' + schemeCnt + '/' + totalSchemes + '</b></div>' +
              '</div>' +
              '<div class="learn-more-links">' +
                '<button type="button" class="btn secondary smallbtn" data-more-view="certificate">' + esc(u.nav.certificate) + '</button>' +
                '<button type="button" class="btn secondary smallbtn" data-more-view="stats">' + esc(u.nav.stats) + '</button>' +
                '<button type="button" class="btn secondary smallbtn" data-more-view="resources">' + esc(u.nav.resources) + '</button>' +
                '<button type="button" class="btn secondary smallbtn" data-more-view="python">' + esc(u.nav.python) + '</button>' +
                '<button type="button" class="btn secondary smallbtn" data-more-view="assessment">' + esc(u.nav.assessment) + '</button>' +
                '<button type="button" class="btn secondary smallbtn" data-more-view="profile">' + esc(u.profileBtn) + '</button>' +
                '<button type="button" class="btn secondary smallbtn" data-more-view="settings">' + esc(u.nav.settings) + '</button>' +
              '</div>' +
            '</div>' +
          '</details>';

        var hcBtn = document.getElementById('homeContinueHero');
        if (hcBtn) hcBtn.addEventListener('click', function () {
          if (allDone) { state.view = 'certificate'; renderWorkspace(); }
          else if (nextMod) { openModule(nextMod.id, prog, accountKey); }
        });

        // Accordion: one module open at a time
        main.querySelectorAll('.learn-path-head').forEach(function (headBtn) {
          headBtn.addEventListener('click', function () {
            var item = headBtn.closest('.learn-path-item');
            if (!item) return;
            var wasOpen = item.classList.contains('is-open');
            main.querySelectorAll('.learn-path-item').forEach(function (other) {
              other.classList.remove('is-open');
              var b = other.querySelector('.learn-path-head');
              var body = other.querySelector('.learn-path-body');
              if (b) b.setAttribute('aria-expanded', 'false');
              if (body) body.hidden = true;
            });
            if (!wasOpen) {
              item.classList.add('is-open');
              headBtn.setAttribute('aria-expanded', 'true');
              var body = item.querySelector('.learn-path-body');
              if (body) body.hidden = false;
            }
          });
        });

        main.querySelectorAll('[data-more-view]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            state.view = btn.getAttribute('data-more-view');
            renderWorkspace();
          });
        });

        bindModuleCardButtons(main, prog, accountKey);
        return;
      }

      if (state.view === 'modules') {
        main.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px">' +
            '<p style="margin:0;color:var(--muted)">' + esc(u.certLockedDesc) + '</p>' +
            '<span class="pill" id="modulesSummary">' + doneCnt + ' / ' + totalMods + '</span>' +
          '</div>' +
          '<section class="modules" id="moduleGrid">' +
            course.modules.map(function (mod) { return renderModuleCardHtml(prog, mod); }).join('') +
          '</section>';
        bindModuleCardButtons(main, prog, accountKey);
        return;
      }

      if (state.view === 'lesson') {
        renderLessonView(main, session, prog);
        return;
      }

      if (state.view === 'path') {
        main.innerHTML =
          '<section class="ext-hero">' +
            '<div><h2>' + esc(m.heroTitle) + '</h2><p style="margin:0;color:rgba(255,255,255,.88)">' + esc(m.heroLead) + '</p>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
                '<span class="step-chip">6 ' + (lang === 'ky' ? 'модул' : 'модулей') + '</span>' +
                '<span class="step-chip">72 ' + (lang === 'ky' ? 'саат' : 'часа') + '</span>' +
                '<span class="step-chip">' + (lang === 'ky' ? 'Жекече темп' : 'Свободный темп') + '</span>' +
              '</div></div>' +
            '<div class="ring hero-ring" style="--pct:' + pct + ';width:130px;height:130px"><span>' + pct + '%</span></div>' +
          '</section>' +
          '<div class="ext-path-list">' +
            course.modules.map(function (mod) {
              var ok = moduleComplete(prog, mod);
              return '<article class="card" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap">' +
                '<div><span class="module-num">' + esc(mod.roman) + '</span> <strong style="margin-left:8px">' + esc(mod[lang].title) + '</strong>' +
                '<p class="description" style="margin-top:6px">' + esc(mod[lang].summary) + '</p></div>' +
                '<div style="display:flex;gap:8px;align-items:center">' +
                  (ok ? '<span class="pill ok">✓</span>' : '') +
                  (isModuleUnlocked(prog, mod.id)
                    ? '<button type="button" class="btn secondary smallbtn" data-open-mod="' + esc(mod.id) + '">' + esc(u.openBtn) + '</button>'
                    : '<span class="pill">🔒 ' + esc(lockHint()) + '</span>') +
                '</div></article>';
            }).join('') +
          '</div>';
        bindModuleCardButtons(main, prog, accountKey);
        return;
      }

      if (state.view === 'standards') {
        var st = course.standards[lang];
        main.innerHTML =
          '<section class="card">' +
            '<div class="course-actions" style="margin-bottom:14px">' +
              '<button type="button" class="btn ' + (state.stdTab === 0 ? '' : 'secondary') + ' smallbtn" data-std="0">' + esc(u.stdTab1) + '</button>' +
              '<button type="button" class="btn ' + (state.stdTab === 1 ? '' : 'secondary') + ' smallbtn" data-std="1">' + esc(u.stdTab2) + '</button>' +
            '</div>' +
            '<p style="margin-top:0;color:var(--muted)">' + esc(st.intro) + '</p>' +
            (state.stdTab === 0
              ? '<div class="modules">' + st.cards.map(function (c) {
                  return '<div class="card" style="background:var(--surface-2)"><h3 style="margin:0 0 6px">' + esc(c.title) + '</h3><p class="description">' + esc(c.desc) + '</p></div>';
                }).join('') + '</div>'
              : (st.table ? renderTableHtml(st.table.headers, st.table.rows) : '')) +
          '</section>';
        main.querySelectorAll('[data-std]').forEach(function (b) {
          b.addEventListener('click', function () { state.stdTab = Number(b.getAttribute('data-std')); renderActiveView(main, session, prog); });
        });
        return;
      }

      if (state.view === 'methodology') {
        renderMethodologyView(main, session, prog);
        return;
      }

      if (state.view === 'resources') {
        renderResourcesView(main);
        return;
      }

      if (state.view === 'python') {
        renderSchemeView(main, session, prog);
        return;
      }

      if (state.view === 'assessment') {
        renderAssessmentView(main, prog);
        return;
      }

      if (state.view === 'stats') {
        renderStatsView(main, session, prog);
        return;
      }

      if (state.view === 'certificate') {
        renderCertificateView(main, session, prog);
        return;
      }

      if (state.view === 'profile') {
        renderProfileView(main, session);
        return;
      }

      if (state.view === 'settings') {
        renderSettingsView(main, session, prog);
      }
    }

    function renderModuleCardHtml(prog, mod) {
      var u = UI[lang];
      var mData = mod[lang];
      var done = moduleComplete(prog, mod);
      var started = !!(prog.read[mod.id] || prog.scores[mod.id] || prog.portfolio['course-practice-' + mod.id]);
      var sc = prog.scores[mod.id];
      var pct = sc ? Math.round((sc.score / sc.total) * 100) : 0;
      var idx = moduleIndexById(mod.id);
      var locked = !isModuleUnlocked(prog, mod.id);
      var isCurrent = !locked && !modulePassedTest(prog, mod) && idx === unlockedCount(prog) - 1;
      var cls = 'module card' + (done ? ' is-done' : (started ? ' is-started' : '')) + (locked ? ' is-locked' : '') + (isCurrent ? ' is-current' : '');
      var pill = locked ? ('🔒 ' + (lang === 'ru' ? 'Закрыт' : 'Жабык')) : (modulePassedTest(prog, mod) && !done ? '✓ ' + (lang === 'ru' ? 'Тест сдан' : 'Тесттен өттү') : (done ? u.modStatusDone : (started ? u.modStatusStart : u.modStatusNew)));

      return '<article class="' + cls + '" data-mod-idx="' + (idx % 6) + '">' +
        '<div>' +
          '<div class="module-head">' +
            '<span class="module-num">' + esc(mod.roman) + '</span>' +
            '<span class="pill ' + (done ? 'ok' : '') + '">' + esc(pill) + '</span>' +
          '</div>' +
          '<h3>' + esc(mData.title) + '</h3>' +
          '<p class="description">' + esc(mData.summary) + '</p>' +
        '</div>' +
        '<div>' +
          '<div class="between"><span>' + esc(u.bestScore) + '</span><strong>' + (sc ? pct + '%' : '—') + '</strong></div>' +
          '<div class="progress"><span style="width:' + (done ? 100 : pct) + '%"></span></div>' +
          '<div class="module-footer">' +
            '<span>◷ ' + esc(mod.minutes + ' ' + u.minutes) + '</span>' +
            (locked
              ? '<button type="button" class="btn smallbtn" disabled aria-disabled="true">🔒 ' + esc(lang === 'ru' ? 'Закрыт' : 'Жабык') + '</button>'
              : '<button type="button" class="btn smallbtn" data-open-mod="' + esc(mod.id) + '">' + esc(u.openBtn) + '</button>') +
          '</div>' +
          (locked ? '<p class="seq-hint">🔒 ' + esc(lockHint()) + '</p>' : '') +
        '</div>' +
      '</article>';
    }

    function bindModuleCardButtons(container, prog, email) {
      container.querySelectorAll('[data-open-mod]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openModule(btn.getAttribute('data-open-mod'), prog, email);
        });
      });
    }

    function openModule(modId, prog, email) {
      if (!isModuleUnlocked(prog, modId)) {
        lockNotice = lockHint();
        state.view = 'modules';
        state.quiz = null;
        renderWorkspace();
        global.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      state.activeModuleId = modId;
      state.view = 'lesson';
      state.quiz = null;
      prog.read[modId] = true;
      saveProgress(email, prog);
      renderWorkspace();
      global.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderLinesHtml(lines) {
      var html = '';
      var inList = false;
      for (var i = 0; i < lines.length; i++) {
        var line = String(lines[i] || '');
        if (line.indexOf('• ') === 0) {
          if (!inList) { html += '<ul>'; inList = true; }
          html += '<li>' + esc(line.slice(2)) + '</li>';
        } else {
          if (inList) { html += '</ul>'; inList = false; }
          if (line.indexOf('> ') === 0) html += '<p class="callout">' + esc(line.slice(2)) + '</p>';
          else html += '<p>' + esc(line) + '</p>';
        }
      }
      if (inList) html += '</ul>';
      return html;
    }

    function renderTableHtml(headers, rows) {
      return '<div class="table-wrap"><table class="data-table"><thead><tr>' +
        headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr>' + r.map(function (c, i) { return i === 0 ? '<th>' + esc(c) + '</th>' : '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
        }).join('') +
        '</tbody></table></div>';
    }

    function renderVisualHtml(vis) {
      if (!vis) return '';
      var body = '';
      if (vis.kind === 'table' && vis.headers && vis.rows) body = renderTableHtml(vis.headers, vis.rows);
      else if (vis.kind === 'bars' && vis.items) {
        var maxV = Math.max.apply(null, vis.items.map(function (x) { return x.value; }).concat([1]));
        body = vis.items.map(function (it) {
          var w = Math.round((it.value / maxV) * 100);
          return '<div class="bar-row"><div class="between"><strong>' + esc(it.label) + '</strong><span>' + esc(it.display || it.value) + '</span></div>' +
            '<div class="bar-track"><div class="bar-fill" style="width:' + w + '%"></div></div></div>';
        }).join('');
      } else if (vis.steps) {
        body = '<ol>' + vis.steps.map(function (s) { return '<li><strong>' + esc(s[0]) + ':</strong> ' + esc(s[1]) + '</li>'; }).join('') + '</ol>';
      }
      return '<div class="study-figure"><h3 style="margin-top:0">' + esc(vis.title) + '</h3>' + body +
        (vis.note ? '<p class="description" style="margin-top:10px">' + esc(vis.note) + '</p>' : '') + '</div>';
    }

    function renderLessonView(main, session, prog) {
      if (!isModuleUnlocked(prog, state.activeModuleId)) {
        lockNotice = lockHint();
        state.view = 'modules';
        renderWorkspace();
        return;
      }
      var u = UI[lang];
      var modIdx = course.modules.findIndex(function (x) { return x.id === state.activeModuleId; });
      if (modIdx < 0) modIdx = 0;
      var mod = course.modules[modIdx];
      var d = mod[lang];
      var wordCount = d.lecture.map(function (s) { return s[0] + ' ' + s[1].join(' '); }).join(' ').split(/\s+/).length;
      var estMin = Math.max(2, Math.round(wordCount / 140));
      var pracDone = moduleHasPractice(prog, mod);
      var testDone = modulePassedTest(prog, mod);
      var savedPractice = prog.portfolio['course-practice-' + mod.id] || '';

      main.innerHTML =
        '<div class="course-lesson-top">' +
          '<button type="button" class="btn secondary smallbtn" id="lessonBack">← ' + esc(u.backToModules) + '</button>' +
          '<span class="pill" id="lessonBadge">' + esc((modIdx + 1) + '-модуль · ' + mod.minutes + ' ' + u.minutes) + '</span>' +
        '</div>' +
        '<section class="lesson-hero">' +
          '<h2>' + esc(d.title) + '</h2>' +
          '<p>' + esc(d.summary) + '</p>' +
          '<ol class="lesson-stepper" id="lessonStepper">' +
            '<li class="step-chip done" data-jump="stepLectureSec">✓ ' + esc(u.stepLecture) + '</li>' +
            '<li class="step-chip ' + (pracDone ? 'done' : '') + '" data-jump="stepPracticeSec">' + (pracDone ? '✓ ' : '2 ') + esc(u.stepPractice) + '</li>' +
            '<li class="step-chip ' + (testDone ? 'done' : '') + '" data-jump="stepQuizSec">' + (testDone ? '✓ ' : '3 ') + esc(u.stepTest) + '</li>' +
          '</ol>' +
        '</section>' +
        '<div class="course-jump" id="courseJump">' +
          '<button type="button" class="jump-btn" data-jump="stepLectureSec">' + esc(u.jumpMaterial) + '</button>' +
          '<button type="button" class="jump-btn" data-jump="stepPracticeSec">' + esc(u.jumpPractice) + '</button>' +
          '<button type="button" class="jump-btn" data-jump="stepQuizSec">' + esc(u.jumpQuiz) + '</button>' +
        '</div>' +
        '<article class="card course-lesson-content" id="stepLectureSec">' +
          '<div class="card-kicker">' + esc(u.step1Kicker) + '</div>' +
          '<h2 style="margin:4px 0 14px">' + esc(u.jumpMaterial) + '</h2>' +
          '<div class="lecture" id="lessonLecture">' +
            '<div class="lec-head">' +
              '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
                '<strong>' + esc(u.stepLecture) + '</strong>' +
                '<span class="pill">≈ ' + estMin + ' ' + esc(u.minutes + ' ' + u.readMeta) + ' · ' + wordCount + ' ' + esc(u.wordsMeta) + '</span>' +
              '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
                '<button type="button" class="btn secondary smallbtn" id="speakLecBtn">🔊 ' + esc(u.speakBtn) + '</button>' +
                '<button type="button" class="btn secondary smallbtn" id="expandAllBtn">' + esc(u.expandAll) + '</button>' +
                '<button type="button" class="btn secondary smallbtn" id="collapseAllBtn">' + esc(u.collapseAll) + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="lec-toc"><strong>' + esc(u.tocTitle) + '</strong><div class="lec-toc-grid">' +
              d.lecture.map(function (s, i) {
                return '<button type="button" class="lec-toc-btn" data-sec="lecSec' + i + '">' + esc((i < 9 ? '0' : '') + (i + 1) + ' · ' + s[0]) + '</button>';
              }).join('') +
            '</div></div>' +
            d.lecture.map(function (s, i) {
              return '<details class="lec-sec" id="lecSec' + i + '" ' + (i === 0 ? 'open' : '') + '>' +
                '<summary>' + esc((i < 9 ? '0' : '') + (i + 1) + '. ' + s[0]) + '</summary>' +
                '<div class="sec-body">' + renderLinesHtml(s[1]) + '</div>' +
              '</details>';
            }).join('') +
            '<h3 style="margin:18px 0 10px">' + esc(u.appsTitle) + '</h3>' +
            '<details class="lec-sec"><summary>' + esc(u.exampleTitle + ': ' + d.example.title) + '</summary>' +
              '<div class="sec-body"><p><strong>' + esc(d.example.group) + '</strong></p>' +
                '<div class="lesson-timeline">' + d.example.steps.map(function (st) {
                  return '<div class="timeline-row"><strong style="color:var(--primary)">' + esc(st[0]) + '</strong><span>' + esc(st[1]) + '</span></div>';
                }).join('') + '</div><p class="callout">' + esc(d.example.note) + '</p></div></details>' +
            '<details class="lec-sec"><summary>' + esc(u.worksheetTitle + ': ' + d.worksheet.title) + '</summary>' +
              '<div class="sec-body"><ol>' + d.worksheet.items.map(function (it) { return '<li>' + esc(it) + '</li>'; }).join('') + '</ol>' +
                '<button type="button" class="btn secondary smallbtn no-print" id="printSheetBtn">' + esc(u.printWorksheet) + '</button></div></details>' +
            '<details class="lec-sec"><summary>' + esc(u.mistakesVsTips) + '</summary>' +
              '<div class="sec-body"><div class="two-col">' +
                '<div class="col-bad"><strong>' + esc(u.mistakesHead) + '</strong><ul>' + d.mistakes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
                '<div class="col-good"><strong>' + esc(u.tipsHead) + '</strong><ul>' + d.tips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
              '</div></div></details>' +
            '<details class="lec-sec"><summary>' + esc(u.reflectionHead) + '</summary>' +
              '<div class="sec-body"><ol>' + d.reflection.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ol></div></details>' +
            '<details class="lec-sec"><summary>' + esc(u.readingHead) + '</summary>' +
              '<div class="sec-body"><ul>' + d.reading.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div></details>' +
          '</div>' +
          '<h3 style="margin:20px 0 8px">' + esc(u.moduleParts) + '</h3>' +
          '<div class="lesson-prose">' +
            d.objectives.slice(0, 3).map(function (o, i) {
              return '<div class="prose-card"><strong>' + (i + 1) + '.</strong> ' + esc(o) + '</div>';
            }).join('') +
          '</div>' +
          renderVisualHtml(d.visual) +
          '<div class="callout"><strong>' + esc(u.exampleUseTitle + ': ' + d.case.title) + '</strong><p style="margin:6px 0">' + esc(d.case.scenario) + '</p><p style="margin:0"><strong>' + esc(u.takeawayLabel) + '</strong> ' + esc(d.case.takeaway) + '</p></div>' +
          '<div style="margin-top:14px"><strong>' + esc(u.sourcesHead) + ':</strong> ' +
            course.sources.slice(0, 3).map(function (s) {
              return s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" style="margin-right:12px">' + esc(s[lang]) + ' ↗</a>' : '';
            }).join('') +
          '</div>' +
        '</article>' +
        '<article class="card course-lesson-practice" id="stepPracticeSec">' +
          '<div class="card-kicker">' + esc(u.step2Kicker) + '</div>' +
          '<h2 style="margin:4px 0 8px">' + esc(d.practice.title) + '</h2>' +
          '<p>' + esc(d.practice.prompt) + '</p>' +
          '<div class="two-col" style="margin-bottom:14px">' +
            '<div class="callout" style="margin:0"><strong>' + esc(u.practiceSteps) + '</strong><ol style="margin-bottom:0">' + d.practice.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>' +
            '<div class="callout" style="margin:0"><strong>' + esc(u.practiceCriteria) + '</strong><ul class="check-list">' + d.practice.criteria.map(function (c) { return '<li><span style="color:var(--green);font-weight:800">✓</span><span>' + esc(c) + '</span></li>'; }).join('') + '</ul></div>' +
          '</div>' +
          '<div class="field"><textarea id="coursePracticeText" rows="7" maxlength="3500" placeholder="' + esc(u.practicePlaceholder) + '">' + esc(savedPractice) + '</textarea></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:8px">' +
            '<span id="practiceCounter" style="font-size:13px;color:var(--muted)">' + savedPractice.length + ' / 3500 ' + esc(u.charsLabel) + '</span>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
              '<button type="button" class="btn secondary smallbtn" id="applyTplBtn">' + esc(u.applyTemplate) + '</button>' +
              '<button type="button" class="btn earth smallbtn" id="savePracticeBtn">' + esc(u.savePractice) + '</button>' +
            '</div>' +
          '</div>' +
          '<div id="coursePracticeStatus">' + (pracDone ? '<div class="notice ok">' + esc(u.practiceSaved) + '</div>' : '') + '</div>' +
        '</article>' +
        '<article class="card course-lesson-quiz" id="stepQuizSec">' +
          '<div class="card-kicker">' + esc(u.step3Kicker) + '</div>' +
          '<h2 style="margin:4px 0 6px">' + esc(u.jumpQuiz) + '</h2>' +
          '<p style="margin:0 0 12px;color:var(--muted)">' + esc((course.proctorExam && course.proctorExam.enabled) ? (lang === 'ru' ? 'Проходной порог: не менее ' + (course.proctorExam.passPercent || 51) + '%.' : 'Өтүү чеги: кеминде ' + (course.proctorExam.passPercent || 51) + '%.') : u.quizRule) + '</p>' +
          '<div id="lessonQuizMount"></div>' +
        '</article>' +
        '<div class="lesson-pager">' +
          (modIdx > 0 ? '<button type="button" class="card" id="prevModBtn" style="text-align:left;cursor:pointer"><span class="card-kicker">← ' + esc(u.prevMod) + '</span><div style="font-weight:700;margin-top:4px">' + esc(course.modules[modIdx - 1][lang].title) + '</div></button>' : '<div></div>') +
          (modIdx < course.modules.length - 1 ? (isModuleUnlocked(prog, course.modules[modIdx + 1].id)
            ? '<button type="button" class="card" id="nextModBtn" style="text-align:right;cursor:pointer"><span class="card-kicker">' + esc(u.nextMod) + ' →</span><div style="font-weight:700;margin-top:4px">' + esc(course.modules[modIdx + 1][lang].title) + '</div></button>'
            : '<div class="card seq-next-locked" id="nextModLocked" style="text-align:right"><span class="card-kicker">🔒 ' + esc(u.nextMod) + '</span><div style="font-weight:700;margin-top:4px">' + esc(course.modules[modIdx + 1][lang].title) + '</div><p class="seq-hint">' + esc(lang === 'ru' ? 'Сдайте тест этого модуля (не менее 80%)' : 'Бул модулдун тестин тапшырыңыз (кеминде 80%)') + '</p></div>') : '<div></div>') +
        '</div>';

      document.getElementById('lessonBack').addEventListener('click', function () { state.view = 'modules'; renderWorkspace(); });
      main.querySelectorAll('[data-jump]').forEach(function (b) {
        b.addEventListener('click', function () {
          var el = document.getElementById(b.getAttribute('data-jump'));
          if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
      main.querySelectorAll('[data-sec]').forEach(function (b) {
        b.addEventListener('click', function () {
          var el = document.getElementById(b.getAttribute('data-sec'));
          if (el) { el.open = true; if (el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth' }); }
        });
      });
      document.getElementById('expandAllBtn').addEventListener('click', function () {
        main.querySelectorAll('#lessonLecture details.lec-sec').forEach(function (el) { el.open = true; });
      });
      document.getElementById('collapseAllBtn').addEventListener('click', function () {
        main.querySelectorAll('#lessonLecture details.lec-sec').forEach(function (el) { el.open = false; });
      });
      document.getElementById('printSheetBtn').addEventListener('click', function () { global.print(); });
      document.getElementById('speakLecBtn').addEventListener('click', function () {
        if (!global.speechSynthesis) return;
        if (global.speechSynthesis.speaking) { global.speechSynthesis.cancel(); return; }
        var txt = d.title + '. ' + d.lecture.map(function (s) { return s[0] + '. ' + s[1].join(' '); }).join(' ');
        var utt = new SpeechSynthesisUtterance(txt.slice(0, 3500));
        utt.lang = lang === 'ru' ? 'ru-RU' : 'ky-KG';
        utt.rate = state.ttsSpeed;
        global.speechSynthesis.speak(utt);
      });

      var pArea = document.getElementById('coursePracticeText');
      var pCounter = document.getElementById('practiceCounter');
      pArea.addEventListener('input', function () {
        pCounter.textContent = pArea.value.length + ' / 3500 ' + u.charsLabel;
      });
      document.getElementById('applyTplBtn').addEventListener('click', function () {
        pArea.value = d.practice.template;
        pCounter.textContent = pArea.value.length + ' / 3500 ' + u.charsLabel;
      });
      document.getElementById('savePracticeBtn').addEventListener('click', function () {
        if (!validatePractice(pArea.value, d.practice.template)) {
          document.getElementById('coursePracticeStatus').innerHTML = '<div class="notice bad">' + esc(u.practiceRuleError) + '</div>';
          return;
        }
        prog.portfolio['course-practice-' + mod.id] = pArea.value.trim();
        saveProgress(getAccountKey(session), prog);
        renderWorkspace();
      });

      var prevB = document.getElementById('prevModBtn');
      if (prevB) prevB.addEventListener('click', function () { openModule(course.modules[modIdx - 1].id, prog, getAccountKey(session)); });
      var nextB = document.getElementById('nextModBtn');
      if (nextB) nextB.addEventListener('click', function () { openModule(course.modules[modIdx + 1].id, prog, getAccountKey(session)); });

      renderModuleQuiz(document.getElementById('lessonQuizMount'), mod, d.questions, prog, getAccountKey(session));
    }

    function renderModuleQuiz(container, mod, questions, prog, email) {
      var u = UI[lang];
      if (course.proctorExam && course.proctorExam.enabled && global.CHYI_PROCTOR_EXAM) {
        global.CHYI_PROCTOR_EXAM.mount({
          container: container,
          course: course,
          mod: mod,
          questions: questions,
          prog: prog,
          lang: lang,
          session: getSession(),
          onComplete: function (res) {
            prog.proctorResult = res;
            prog.scores[mod.id] = { score: res.score, total: res.total, date: res.date };
            if (res.passed && !prog.certDate) prog.certDate = res.date;
            saveProgress(email, prog);
            var seqBar = document.querySelector('.app-main > .seq-progress');
            if (seqBar) seqBar.outerHTML = progressBarHtml(getProgress(email));
            bindSeqSteps(getProgress(email), email);
          },
          onOpenCertificate: function () {
            state.view = 'certificate';
            renderWorkspace();
          }
        });
        return;
      }
      if (!state.quiz || state.quiz.modId !== mod.id) {
        state.quiz = { modId: mod.id, index: 0, answers: [], revealed: false, finished: false };
      }
      var qz = state.quiz;

      if (qz.finished) {
        var score = 0;
        for (var i = 0; i < questions.length; i++) if (qz.answers[i] === questions[i].correct) score++;
        var total = questions.length;
        var pct = Math.round((score / total) * 100);
        var passed = meetsTestThreshold(score, total);
        var prevScore = prog.scores[mod.id];
        var newScore = { score: score, total: total, date: new Date().toISOString().slice(0, 10) };
        // Эң мыкты жыйынтык сакталат (булуттагы бириктирүү да эң мыктысын алат), андыктан кайра тапшырганда ачылган модуль жабылбайт.
        if (!prevScore || !prevScore.total || score / total >= prevScore.score / prevScore.total) prog.scores[mod.id] = newScore;
        saveProgress(email, prog);
        // Прогресс тилкеси жана «Кийинки модул» баскычы дароо жаңырсын (кийинки модуль ачылганы көрүнсүн).
        var seqBar = document.querySelector('.app-main > .seq-progress');
        if (seqBar) seqBar.outerHTML = progressBarHtml(getProgress(email));
        bindSeqSteps(getProgress(email), email);
        var seqPager = document.querySelector('.lesson-pager');
        var seqIdx = moduleIndexById(mod.id);
        if (seqPager && seqIdx >= 0 && seqIdx < course.modules.length - 1 && document.getElementById('nextModLocked') && isModuleUnlocked(getProgress(email), course.modules[seqIdx + 1].id)) {
          var seqLockedCard = document.getElementById('nextModLocked');
          var seqNextBtn = document.createElement('button');
          seqNextBtn.type = 'button';
          seqNextBtn.className = 'card';
          seqNextBtn.id = 'nextModBtn';
          seqNextBtn.style.cssText = 'text-align:right;cursor:pointer';
          seqNextBtn.innerHTML = '<span class="card-kicker">' + esc(u.nextMod) + ' →</span><div style="font-weight:700;margin-top:4px">' + esc(course.modules[seqIdx + 1][lang].title) + '</div>';
          seqLockedCard.replaceWith(seqNextBtn);
          seqNextBtn.addEventListener('click', function () { openModule(course.modules[seqIdx + 1].id, getProgress(email), email); });
        }

        var allDoneNow = completeCount(prog) >= course.modules.length;
        container.innerHTML =
          '<div class="notice ' + (passed ? 'ok' : 'bad') + '" style="margin-top:0"><strong>' + score + ' / ' + total + ' (' + pct + '%)</strong> — ' + esc(passed ? u.quizPassed : u.quizFailed) + '</div>' +
          '<div style="margin:12px 0;display:flex;gap:10px;flex-wrap:wrap">' +
            '<button type="button" class="btn smallbtn" id="retryQuizBtn">' + esc(u.quizRetry) + '</button>' +
            (allDoneNow ? '<button type="button" class="btn gold smallbtn" id="openCertAfterQuiz">' + esc(lang === 'ky' ? 'Сертификатты көрүү →' : 'Открыть сертификат →') + '</button>' : '') +
          '</div>' +
          '<h3>' + esc(u.quizReview) + '</h3>' +
          questions.map(function (item, idx) {
            var ans = qz.answers[idx];
            var ok = ans === item.correct;
            return '<div class="card" style="margin-bottom:10px;padding:14px;border-color:' + (ok ? 'var(--green)' : 'var(--red)') + '">' +
              '<strong>' + esc((idx + 1) + '. ' + item.q) + '</strong>' +
              '<p style="margin:4px 0">' + esc(u.yourAns) + ' <strong>' + esc(item.choices[ans] || '—') + '</strong></p>' +
              (!ok ? '<p style="margin:4px 0;color:var(--green)">' + esc(u.correctAns) + ' <strong>' + esc(item.choices[item.correct]) + '</strong></p>' : '') +
              '<p class="description">' + esc(item.exp) + '</p></div>';
          }).join('');
        var certQuickBtn = document.getElementById('openCertAfterQuiz');
        if (certQuickBtn) {
          certQuickBtn.addEventListener('click', function () {
            state.view = 'certificate';
            renderWorkspace();
          });
        }
        document.getElementById('retryQuizBtn').addEventListener('click', function () {
          state.quiz = { modId: mod.id, index: 0, answers: [], revealed: false, finished: false };
          renderModuleQuiz(container, mod, questions, prog, email);
        });
        return;
      }

      var cur = questions[qz.index];
      var chosen = qz.answers[qz.index];
      var letters = ['A', 'B', 'C', 'D'];
      var pctDone = Math.round(((qz.index + 1) / questions.length) * 100);

      container.innerHTML =
        '<div class="between"><span>' + esc((qz.index + 1) + u.quizQuestionLabel + ' / ' + questions.length) + '</span><span>' + pctDone + '%</span></div>' +
        '<div class="progress" style="margin-bottom:14px"><span style="width:' + pctDone + '%"></span></div>' +
        '<p style="font-size:1.06rem;font-weight:700;margin:0 0 12px">' + esc(cur.q) + '</p>' +
        '<div>' + cur.choices.map(function (ch, idx) {
          var cls = 'quiz-choice';
          if (qz.revealed) {
            if (idx === cur.correct) cls += ' correct';
            else if (idx === chosen) cls += ' wrong';
          }
          return '<button type="button" class="' + cls + '" data-choice="' + idx + '" ' + (qz.revealed ? 'disabled' : '') + '><strong>' + letters[idx] + '.</strong><span>' + esc(ch) + '</span></button>';
        }).join('') + '</div>' +
        (qz.revealed
          ? '<div class="notice ' + (chosen === cur.correct ? 'ok' : 'bad') + '"><strong>' + esc(chosen === cur.correct ? u.quizCorrect : u.quizWrong) + '</strong> ' + esc(cur.exp) + '</div>' +
            '<div style="margin-top:12px;text-align:right"><button type="button" class="btn smallbtn" id="nextQBtn">' + esc(qz.index + 1 < questions.length ? u.quizNext : u.quizFinish) + '</button></div>'
          : '');

      container.querySelectorAll('[data-choice]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          qz.answers[qz.index] = Number(btn.getAttribute('data-choice'));
          qz.revealed = true;
          renderModuleQuiz(container, mod, questions, prog, email);
        });
      });
      var nb = document.getElementById('nextQBtn');
      if (nb) nb.addEventListener('click', function () {
        if (qz.index + 1 < questions.length) { qz.index++; qz.revealed = false; }
        else qz.finished = true;
        renderModuleQuiz(container, mod, questions, prog, email);
      });
    }

    function renderMethodologyView(main, session, prog) {
      var u = UI[lang];
      var m = course.meta[lang];
      var lessons = course.methodology;
      var totalMin = lessons.reduce(function (a, l) { return a + l.minutes; }, 0);
      var totalQ = lessons.reduce(function (a, l) { return a + l[lang].quiz.length; }, 0);
      var passedM = lessons.filter(function (l) {
        var r = prog.methodScores[l.id];
        return r && meetsTestThreshold(r.score, r.total);
      }).length;

      if (!state.methodId) {
        main.innerHTML =
          '<div class="mk-root">' +
            '<section class="mk-hero">' +
              '<h2>' + esc(m.methodologyTitle) + '</h2>' +
              '<p style="margin:0 0 14px;color:rgba(255,255,255,.9)">' + esc(u.methodIntro) + '</p>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
                '<span class="step-chip">' + lessons.length + ' ' + (lang === 'ky' ? 'сабак' : 'уроков') + '</span>' +
                '<span class="step-chip">≈' + totalMin + ' ' + esc(u.minutes) + '</span>' +
                '<span class="step-chip">' + totalQ + ' ' + (lang === 'ky' ? 'тест суроосу' : 'вопросов') + '</span>' +
                '<span class="step-chip">' + passedM + ' / ' + lessons.length + ' ✓</span>' +
              '</div>' +
            '</section>' +
            '<ol class="mk-grid">' +
              lessons.map(function (l, idx) {
                var r = prog.methodScores[l.id];
                var ok = r && meetsTestThreshold(r.score, r.total);
                return '<li class="mk-card"><div><div class="module-head"><span class="module-num">' + (idx < 9 ? '0' : '') + (idx + 1) + '</span>' +
                  (ok ? '<span class="pill ok">✓</span>' : '<span class="pill">◷ ' + l.minutes + ' ' + esc(u.minutes) + '</span>') + '</div>' +
                  '<h3 style="margin:10px 0 6px">' + esc(l[lang].title) + '</h3>' +
                  '<p class="description">' + esc(l[lang].outcomes[0]) + '</p></div>' +
                  '<button type="button" class="btn smallbtn" data-open-ml="' + esc(l.id) + '">' + esc(u.openBtn) + '</button></li>';
              }).join('') +
            '</ol>' +
          '</div>';
        main.querySelectorAll('[data-open-ml]').forEach(function (b) {
          b.addEventListener('click', function () {
            state.methodId = b.getAttribute('data-open-ml');
            state.methodQuiz = null;
            renderMethodologyView(main, session, prog);
          });
        });
        return;
      }

      var active = lessons.find(function (l) { return l.id === state.methodId; }) || lessons[0];
      var d = active[lang];
      main.innerHTML =
        '<div style="margin-bottom:14px"><button type="button" class="btn secondary smallbtn" id="backMethodBtn">' + esc(u.methodAllBack) + '</button></div>' +
        '<section class="card">' +
          '<h2 style="margin-top:0">' + esc(d.title) + '</h2>' +
          '<div class="callout"><strong>' + esc(u.moduleParts) + ':</strong><ul>' + d.outcomes.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul></div>' +
          renderLinesHtml(d.theory) +
          (d.table ? renderTableHtml(d.table.headers, d.table.rows) : '') +
          '<div class="two-col" style="margin:14px 0">' +
            d.examples.map(function (ex) {
              return '<div class="card" style="background:var(--surface-2)"><span class="pill">' + esc(ex.tag) + '</span><h4 style="margin:8px 0 4px">' + esc(ex.title) + '</h4><p class="description">' + esc(ex.text) + '</p></div>';
            }).join('') +
          '</div>' +
          '<div class="lesson-timeline">' + d.plan.map(function (p) {
            return '<div class="timeline-row"><strong style="color:var(--primary)">' + esc(p[0]) + '</strong><span>' + esc(p[1]) + '</span></div>';
          }).join('') + '</div>' +
          '<div class="two-col" style="margin:14px 0">' +
            '<div class="col-bad"><strong>' + esc(u.mistakesHead) + '</strong><ul>' + d.mistakes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
            '<div class="col-good"><strong>' + esc(u.tipsHead) + '</strong><ul>' + d.tips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
          '</div>' +
          '<h4>' + esc(u.reflectionHead) + '</h4><ol>' + d.reflection.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ol>' +
        '</section>' +
        '<section class="card"><h3 style="margin-top:0">' + esc(u.stepTest) + ' (5)</h3><p class="description">' + esc(u.methodQuizHint) + '</p><div id="methodQuizBox"></div></section>';

      document.getElementById('backMethodBtn').addEventListener('click', function () { state.methodId = null; renderMethodologyView(main, session, prog); });
      renderMethodQuiz(document.getElementById('methodQuizBox'), active, d.quiz, prog, getAccountKey(session));
    }

    function renderMethodQuiz(container, lesson, questions, prog, email) {
      var u = UI[lang];
      if (!state.methodQuiz || state.methodQuiz.id !== lesson.id) {
        state.methodQuiz = { id: lesson.id, index: 0, answers: [], revealed: false, finished: false };
      }
      var mq = state.methodQuiz;
      if (mq.finished) {
        var score = 0;
        for (var i = 0; i < questions.length; i++) if (mq.answers[i] === questions[i].correct) score++;
        var passed = meetsTestThreshold(score, questions.length);
        prog.methodScores[lesson.id] = { score: score, total: questions.length };
        saveProgress(email, prog);
        container.innerHTML =
          '<div class="notice ' + (passed ? 'ok' : 'bad') + '">' + score + ' / ' + questions.length + ' (' + Math.round((score / questions.length) * 100) + '%)</div>' +
          '<button type="button" class="btn secondary smallbtn" id="retryMethodQ" style="margin-top:10px">' + esc(u.quizRetry) + '</button>';
        document.getElementById('retryMethodQ').addEventListener('click', function () {
          state.methodQuiz = { id: lesson.id, index: 0, answers: [], revealed: false, finished: false };
          renderMethodQuiz(container, lesson, questions, prog, email);
        });
        return;
      }
      var cur = questions[mq.index];
      var chosen = mq.answers[mq.index];
      container.innerHTML =
        '<p style="font-weight:700">' + esc((mq.index + 1) + ' / ' + questions.length + '. ' + cur.q) + '</p>' +
        cur.choices.map(function (c, i) {
          var cls = 'quiz-choice';
          if (mq.revealed) {
            if (i === cur.correct) cls += ' correct';
            else if (i === chosen) cls += ' wrong';
          }
          return '<button type="button" class="' + cls + '" data-mc="' + i + '" ' + (mq.revealed ? 'disabled' : '') + '>' + esc(c) + '</button>';
        }).join('') +
        (mq.revealed ? '<div class="notice ' + (chosen === cur.correct ? 'ok' : 'bad') + '">' + esc(cur.exp) + '</div>' +
          '<button type="button" class="btn smallbtn" id="nextMethodQ" style="margin-top:10px">' + esc(mq.index + 1 < questions.length ? u.quizNext : u.quizFinish) + '</button>' : '');
      container.querySelectorAll('[data-mc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          mq.answers[mq.index] = Number(btn.getAttribute('data-mc'));
          mq.revealed = true;
          renderMethodQuiz(container, lesson, questions, prog, email);
        });
      });
      var nb = document.getElementById('nextMethodQ');
      if (nb) nb.addEventListener('click', function () {
        if (mq.index + 1 < questions.length) { mq.index++; mq.revealed = false; }
        else mq.finished = true;
        renderMethodQuiz(container, lesson, questions, prog, email);
      });
    }

    function renderResourcesView(main) {
      var u = UI[lang];
      var q = state.searchQuery.trim().toLowerCase();
      var fGlossary = course.glossary.filter(function (g) {
        return !q || (g.kyTerm + ' ' + g.ruTerm + ' ' + g.kyDef + ' ' + g.ruDef).toLowerCase().indexOf(q) !== -1;
      });
      var fMods = course.modules.filter(function (mod) {
        return !q || (mod[lang].title + ' ' + mod[lang].summary).toLowerCase().indexOf(q) !== -1;
      });

      main.innerHTML =
        '<section class="card" style="margin-bottom:18px">' +
          '<div class="field"><input type="search" id="courseLibrarySearch" value="' + esc(state.searchQuery) + '" placeholder="' + esc(u.libSearchPlaceholder) + '"></div>' +
          '<h3 style="margin:14px 0 8px">' + esc(u.modulesTitle) + '</h3>' +
          '<ul>' + fMods.map(function (mod) { return '<li><strong>' + esc(mod.roman + '. ' + mod[lang].title) + '</strong> — ' + esc(mod[lang].summary) + '</li>'; }).join('') + '</ul>' +
        '</section>' +
        '<h3 style="margin:0 0 10px">' + esc(u.tplHead) + '</h3>' +
        '<section class="modules" style="margin-bottom:18px">' +
          course.scheme.map(function (sc) {
            var sd = sc[lang];
            var txt = sd.title + '\n\n' + sd.fields.map(function (f) { return f.label + ': ' + f.placeholder; }).join('\n');
            return '<article class="card"><div><h4 style="margin:0 0 6px">' + esc(sd.title) + '</h4><p class="description">' + esc(sd.desc) + '</p></div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
                '<button type="button" class="btn secondary smallbtn" data-copy-tpl="' + esc(txt) + '">' + esc(u.copyBtn) + '</button>' +
                '<button type="button" class="btn smallbtn" data-dl-tpl="' + esc(sc.id) + '">' + esc(u.downloadTxt) + '</button>' +
              '</div></article>';
          }).join('') +
        '</section>' +
        '<section class="card">' +
          '<h3 style="margin-top:0">' + esc(u.glossaryTitle) + '</h3>' +
          '<div class="two-col">' +
            fGlossary.map(function (g) {
              return '<div style="padding:10px 12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--line)">' +
                '<strong>' + esc(g.kyTerm) + '</strong> / <span style="color:var(--muted)">' + esc(g.ruTerm) + '</span>' +
                '<p class="description" style="margin-top:4px">' + esc(lang === 'ky' ? g.kyDef : g.ruDef) + '</p></div>';
            }).join('') +
          '</div>' +
        '</section>';

      document.getElementById('courseLibrarySearch').addEventListener('input', function (ev) {
        state.searchQuery = ev.target.value;
        renderResourcesView(main);
        var inp = document.getElementById('courseLibrarySearch');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      });
      main.querySelectorAll('[data-copy-tpl]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute('data-copy-tpl'));
          b.textContent = u.copied;
        });
      });
      main.querySelectorAll('[data-dl-tpl]').forEach(function (b) {
        b.addEventListener('click', function () {
          var sc = course.scheme.find(function (x) { return x.id === b.getAttribute('data-dl-tpl'); });
          if (!sc) return;
          var txt = sc[lang].title + '\r\n\r\n' + sc[lang].fields.map(function (f) { return f.label + ':\r\n' + f.placeholder; }).join('\r\n\r\n');
          var blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = sc.id + '.txt';
          a.click();
        });
      });
    }

    function renderSchemeView(main, session, prog) {
      var u = UI[lang];
      main.innerHTML = course.scheme.map(function (sc, idx) {
        var sd = sc[lang];
        var saved = prog.schemes[sc.id] || [];
        return '<section class="card" style="margin-bottom:16px" data-scheme-box="' + esc(sc.id) + '">' +
          '<h3 style="margin-top:0">' + esc((idx + 1) + '. ' + sd.title) + (prog.schemes[sc.id] ? ' ✓' : '') + '</h3>' +
          '<p class="description" style="margin-bottom:12px">' + esc(sd.desc) + '</p>' +
          '<div class="two-col">' +
            sd.fields.map(function (f, fi) {
              return '<div class="field"><label>' + esc(f.label) + '</label>' +
                '<textarea rows="2" maxlength="500" data-sf="' + fi + '" placeholder="' + esc(f.placeholder) + '">' + esc(saved[fi] || '') + '</textarea></div>';
            }).join('') +
          '</div>' +
          '<div class="scheme-msg"></div>' +
          '<button type="button" class="btn smallbtn" data-save-scheme="' + esc(sc.id) + '" style="margin-top:8px">' + esc(u.schemeSave) + '</button>' +
        '</section>';
      }).join('');

      main.querySelectorAll('[data-save-scheme]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-save-scheme');
          var box = main.querySelector('[data-scheme-box="' + id + '"]');
          var vals = [];
          var valid = true;
          box.querySelectorAll('textarea[data-sf]').forEach(function (a) {
            var v = a.value.trim();
            if (v.length < 8) valid = false;
            vals.push(v);
          });
          if (!valid) {
            box.querySelector('.scheme-msg').innerHTML = '<div class="notice bad">' + esc(u.schemeMinErr) + '</div>';
            return;
          }
          prog.schemes[id] = vals;
          saveProgress(getAccountKey(session), prog);
          renderWorkspace();
        });
      });
    }

    function renderAssessmentView(main, prog) {
      var u = UI[lang];
      main.innerHTML =
        '<section class="card" style="margin-bottom:18px">' +
          '<h3 style="margin-top:0">' + esc(u.nav.assessment) + '</h3>' +
          renderTableHtml(
            [lang === 'ky' ? 'Модул' : 'Модуль', u.stepTest, u.stepPractice, lang === 'ky' ? 'Абалы' : 'Статус'],
            course.modules.map(function (mod) {
              var sc = prog.scores[mod.id];
              var okT = modulePassedTest(prog, mod);
              var okP = moduleHasPractice(prog, mod);
              return [
                mod.roman + '. ' + mod[lang].title,
                (sc ? Math.round((sc.score / sc.total) * 100) + '%' : '—') + (okT ? ' ✓' : ''),
                okP ? '✓' : '—',
                okT && okP ? u.modStatusDone : u.modStatusStart
              ];
            })
          ) +
        '</section>';
    }

    function renderStatsView(main, session, prog) {
      var u = UI[lang];
      main.innerHTML =
        '<section class="card">' +
          '<div class="between" style="margin-bottom:14px">' +
            '<h3 style="margin:0">' + esc(session.name + ' · ' + getDistrictLabel(session.district) + ' · ' + session.school) + '</h3>' +
            '<button type="button" class="btn secondary smallbtn no-print" id="printStatsBtn">' + esc(u.printResults) + '</button>' +
          '</div>' +
          renderTableHtml(
            ['№', lang === 'ky' ? 'Модул' : 'Модуль', u.stepTest, u.stepPractice, lang === 'ky' ? 'Жыйынтык' : 'Итог'],
            course.modules.map(function (mod) {
              var sc = prog.scores[mod.id];
              return [
                mod.roman,
                mod[lang].title,
                sc ? Math.round((sc.score / sc.total) * 100) + '%' : '0%',
                moduleHasPractice(prog, mod) ? '✓' : '—',
                moduleComplete(prog, mod) ? u.modStatusDone : u.modStatusNew
              ];
            })
          ) +
        '</section>';
      document.getElementById('printStatsBtn').addEventListener('click', function () { global.print(); });
    }

    function buildCertSheetHtml(opts) {
      var u = UI[lang];
      var progTitle = course.meta[lang].programTitle || ('«' + course.meta[lang].heroTitle + '»');
      var regLabel = lang === 'ru' ? 'Рег. №' : 'Каттоо №';
      return '<article class="certificate"><div class="cert-sheet"><div class="cert-canvas">' +
        (opts.sample ? '<div class="cert-sample-watermark">' + esc(u.certSampleMark) + '</div>' : '') +
        '<img class="cert-frame" src="../certificate-frame.svg?v=20261213c" alt="" aria-hidden="true">' +
        '<div class="cert-logos">' +
          '<img class="cert-logo cert-logo-institute" src="../institute-logo.jpg?v=067db548" alt="" width="140" height="140">' +
          '<img class="cert-logo cert-logo-emblem" src="../kyrgyzstan-emblem.png?v=20261213c" alt="" width="150" height="150">' +
          '<img class="cert-logo cert-logo-ministry" src="../ministry-logo.svg?v=20bc2d0f" alt="" width="148" height="140">' +
        '</div>' +
        '<p class="cert-org cert-org-ministry">' + esc(u.ministry.toUpperCase()) + '</p>' +
        '<p class="cert-org cert-org-institute">' + esc(u.institute.toUpperCase()) + '</p>' +
        '<h2 class="cert-title">' + esc(u.certTitle) + '</h2>' +
        '<div class="cert-divider" aria-hidden="true">' +
          '<svg viewBox="0 0 1000 40" preserveAspectRatio="none"><g fill="none" stroke="#c89b3c" stroke-linecap="round"><path d="M0 20H400M600 20H1000" stroke-width="2"/><path d="M0 26H380M620 26H1000" stroke-width=".8"/></g></svg>' +
          '<svg class="cert-filigree" viewBox="0 0 200 40"><g fill="none" stroke="#b4842c" stroke-width="2" stroke-linecap="round"><path d="M100 6 L112 20 L100 34 L88 20Z" fill="#c89b3c"/><path d="M88 20 C76 4 58 4 54 16 C51 26 62 30 68 23 C72 18 66 13 62 17"/><path d="M112 20 C124 4 142 4 146 16 C149 26 138 30 132 23 C128 18 134 13 138 17"/><path d="M88 20 C76 36 50 36 36 26 C26 19 14 20 4 20"/><path d="M112 20 C124 36 150 36 164 26 C174 19 186 20 196 20"/><circle cx="100" cy="20" r="3" fill="#fdfaf2"/></g></svg>' +
        '</div>' +
        '<div class="cert-body">' +
          '<p class="cert-name">' + esc(opts.name) + '</p>' +
          '<p class="cert-lead">' + esc(opts.org) + '</p>' +
          '<p class="cert-course">' + esc(progTitle) + '</p>' +
          '<p class="cert-text">' + esc(u.certCompleted) + (opts.showModules ? ' (' + opts.avgPct + '%)' : '') + '</p>' +
        '</div>' +
        '<div class="cert-footer">' +
          '<div class="cert-director"><p>' + esc(u.certSignerRole) + '</p><p>' + esc(course.meta[lang].signer) + '</p></div>' +
          '<div class="cert-stamp" aria-hidden="true">' +
            '<svg class="cert-seal" viewBox="0 0 120 120">' +
              '<defs><path id="course-seal-ring" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0"/></defs>' +
              '<g fill="none" stroke="#1e4fa3"><circle cx="60" cy="60" r="56" stroke-width="2.6"/><circle cx="60" cy="60" r="52" stroke-width=".9"/><circle cx="60" cy="60" r="35" stroke-width="1.4"/><circle cx="60" cy="60" r="31.5" stroke-width=".6"/></g>' +
              '<text fill="#1e4fa3" font-family="Arial, Liberation Sans, sans-serif" font-weight="700" font-size="7.6" letter-spacing=".2"><textPath href="#course-seal-ring" textLength="272" lengthAdjust="spacingAndGlyphs">ЧҮЙ ОБЛУСТУК БИЛИМ БЕРҮҮ ИНСТИТУТУ ★ КЫРГЫЗ РЕСПУБЛИКАСЫ ★</textPath></text>' +
              '<g fill="#1e4fa3" font-family="Arial, Liberation Sans, sans-serif" font-weight="700" text-anchor="middle"><path d="M60 33.5 l2.2 4.6 5 .6 -3.7 3.4 1 5 -4.5 -2.5 -4.5 2.5 1 -5 -3.7 -3.4 5 -.6Z"/><text x="60" y="62" font-size="11" letter-spacing=".6">ЧОББИ</text><text x="60" y="73" font-size="5.8">ЧҮЙ ОБЛУСУ</text><path d="M44 78 H76" stroke="#1e4fa3" stroke-width=".8"/><path d="M48 82 H72" stroke="#1e4fa3" stroke-width=".5"/></g>' +
            '</svg>' +
            '<svg class="cert-signature" viewBox="0 0 160 70"><g fill="none" stroke="#1b3f9a" stroke-linecap="round" stroke-linejoin="round"><path d="M12 50 C16 30 26 12 32 18 C38 24 24 48 30 52 C36 55 42 30 48 30 C53 30 48 46 54 46 C60 46 64 26 70 28 C75 30 68 44 74 44 C82 44 86 22 94 24 C100 26 92 42 100 42 C112 42 122 30 134 26" stroke-width="2.3"/><path d="M6 58 C44 48 96 40 156 20" stroke-width="1.6"/><path d="M118 52 C126 50 134 49 142 50" stroke-width="1.2"/></g></svg>' +
          '</div>' +
          '<div class="cert-dates"><p>' + esc(opts.date) + '</p></div>' +
          '<div class="cert-reg">' +
            '<p>' + esc(regLabel) + ' <strong>' + esc(opts.certId) + '</strong></p>' +
            (opts.sample
              ? '<span class="cert-qr">' + renderCertQrSvg(opts.verifyLink) + '</span>'
              : '<a class="cert-qr" href="' + esc(opts.verifyLink) + '" target="_blank" rel="noopener noreferrer">' + renderCertQrSvg(opts.verifyLink) + '</a>') +
          '</div>' +
        '</div>' +
      '</div></div></article>';
    }

    function renderCertificateView(main, session, prog) {
      var u = UI[lang];
      var accountKey = getAccountKey(session);
      var totalMods = course.modules.length || 1;
      var doneCnt = completeCount(prog);
      var certId = makeCertId(course.certPrefix, accountKey, course.id);
      var verifyLink = 'https://chyi-institut.github.io/verify.html?id=' + encodeURIComponent(certId);
      var maskedPin = maskPin(session.pin);
      var orgText = [getDistrictLabel(session.district), session.school, maskedPin ? ('ПИН: ' + maskedPin) : ''].filter(Boolean).join(' · ');

      if (doneCnt < totalMods) {
        main.innerHTML =
          '<section class="card" id="certificateGate">' +
            '<div class="card-kicker">' + esc(u.certTitle) + '</div>' +
            '<h2 style="margin:4px 0 6px">' + esc(u.certLockedTitle) + '</h2>' +
            '<p class="description" style="margin-bottom:12px">' + esc(u.certLockedDesc) + ' (' + doneCnt + ' / ' + totalMods + ')</p>' +
            renderTableHtml(
              [lang === 'ky' ? 'Модул' : 'Модуль', u.stepTest + ' (≥80%)', u.stepPractice, ''],
              course.modules.map(function (mod) {
                var sc = prog.scores[mod.id];
                var okT = modulePassedTest(prog, mod);
                var okP = moduleHasPractice(prog, mod);
                return [mod.roman + '. ' + mod[lang].title, (sc ? Math.round((sc.score / sc.total) * 100) + '%' : '—') + (okT ? ' ✓' : ''), okP ? '✓' : '—', ''];
              })
            ) +
            '<div style="margin-top:14px"><button type="button" class="btn secondary smallbtn" id="toggleSampleCertBtn">' + esc(u.certPreviewBtn) + '</button></div>' +
          '</section>' +
          '<div id="sampleCertWrap" style="display:none;margin-top:18px">' +
            buildCertSheetHtml({ sample: true, name: session.name, org: orgText, date: new Date().toISOString().slice(0, 10), certId: certId, verifyLink: verifyLink, showModules: false }) +
          '</div>';
        document.getElementById('toggleSampleCertBtn').addEventListener('click', function () {
          var el = document.getElementById('sampleCertWrap');
          el.style.display = el.style.display === 'block' ? 'none' : 'block';
        });
        return;
      }

      if (!prog.certDate) {
        prog.certDate = new Date().toISOString().slice(0, 10);
        saveProgress(accountKey, prog);
      } else {
        syncPortalProgress(accountKey, prog);
      }
      var sumPct = 0;
      course.modules.forEach(function (mod) {
        var sc = prog.scores[mod.id];
        sumPct += sc ? (sc.score / sc.total) * 100 : 0;
      });
      var avgPct = Math.round(sumPct / course.modules.length);

      main.innerHTML =
        '<div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">' +
          '<button type="button" class="btn" id="printCertBtn">' + esc(u.certPrint) + '</button>' +
          '<button type="button" class="btn secondary" id="copyCertIdBtn">' + esc(u.copyId) + ': ' + esc(certId) + '</button>' +
        '</div>' +
        buildCertSheetHtml({ sample: false, name: session.name, org: orgText, date: prog.certDate, certId: certId, verifyLink: verifyLink, showModules: true, avgPct: avgPct });

      document.getElementById('printCertBtn').addEventListener('click', function () { global.print(); });
      document.getElementById('copyCertIdBtn').addEventListener('click', function (ev) {
        if (navigator.clipboard) navigator.clipboard.writeText(certId);
        ev.target.textContent = u.copied;
      });
    }

    function renderProfileView(main, session) {
      var u = UI[lang];
      var accountKey = getAccountKey(session);
      var distOpts = DISTRICTS.map(function (d) {
        return '<option value="' + esc(d.id) + '" ' + (d.id === session.district ? 'selected' : '') + '>' + esc(d[lang]) + '</option>';
      }).join('');
      main.innerHTML =
        '<section class="card" style="max-width:620px">' +
          '<form id="profileForm" class="auth-form">' +
            '<div class="notice course-listener-status" style="font-weight:700">' + esc(lang === 'ru' ? 'Статус: Слушатель-учитель' : 'Статусу: Угуучу мугалим') + '</div>' +
            '<div class="field"><label for="profName">' + esc(u.fullName) + '</label><input id="profName" required value="' + esc(session.name) + '"></div>' +
            '<div class="field"><label for="profPin">' + esc(u.pinLabel) + '</label><input id="profPin" type="text" inputmode="numeric" maxlength="19" placeholder="20101199000123" value="' + esc(session.pin || '') + '"><div class="field-hint">' + esc(u.pinHint) + '</div></div>' +
            '<div class="field"><label for="profDist">' + esc(u.district) + '</label><select id="profDist">' + distOpts + '</select></div>' +
            '<div class="field"><label for="profSchool">' + esc(u.school) + '</label><input id="profSchool" required value="' + esc(session.school) + '"></div>' +
            '<div class="field"><label for="profEmail">' + esc(u.emailOptional) + '</label><input id="profEmail" type="email" value="' + esc(session.email || '') + '"></div>' +
            '<div class="notice">' + esc(u.profileSyncNote) + '</div>' +
            '<div id="profMsg"></div>' +
            '<button type="submit" class="btn">' + esc(u.saveProfile) + '</button>' +
          '</form>' +
        '</section>';
      document.getElementById('profileForm').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var pinInput = document.getElementById('profPin').value.trim();
        var nextPin = normalizePin(pinInput);
        var msgEl = document.getElementById('profMsg');
        if (pinInput && (!isValidPin(nextPin) || (!isStrictKyrgyzPin(nextPin) && nextPin !== normalizePin(session.pin)))) {
          msgEl.innerHTML = '<div class="notice bad">' + esc(strictPinMessage()) + '</div>';
          return;
        }
        session.accountKey = accountKey;
        session.name = document.getElementById('profName').value.trim();
        session.pin = nextPin;
        session.district = document.getElementById('profDist').value;
        session.school = document.getElementById('profSchool').value.trim();
        session.email = document.getElementById('profEmail').value.trim();
        setSession(session);
        var users = getUsers();
        if (users[accountKey]) {
          users[accountKey].name = session.name;
          users[accountKey].pin = session.pin;
          users[accountKey].district = session.district;
          users[accountKey].school = session.school;
          users[accountKey].email = session.email;
          saveUsers(users);
        }
        if (accountKey !== 'demo@chyi-institut.local') {
          writePortalProfile(session);
        }
        renderWorkspace();
      });
    }

    function renderSettingsView(main, session, prog) {
      var u = UI[lang];
      main.innerHTML =
        '<section class="card" style="max-width:680px">' +
          '<h3 style="margin-top:0">' + esc(u.settingsTitle) + '</h3>' +
          '<div class="auth-form">' +
            '<div class="field"><label for="settingLanguage">' + esc(u.langLabel) + '</label>' +
              '<select id="settingLanguage"><option value="ky" ' + (lang === 'ky' ? 'selected' : '') + '>Кыргызча (КЫР)</option><option value="ru" ' + (lang === 'ru' ? 'selected' : '') + '>Русский (РУС)</option></select></div>' +
            '<label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-weight:600">' +
              '<input type="checkbox" id="settingDark" ' + (document.body.classList.contains('dark') ? 'checked' : '') + ' style="width:18px;height:18px"> ' + esc(u.darkCheckbox) +
            '</label>' +
            '<div class="field"><label for="settingFont">' + esc(u.fontLabel) + '</label>' +
              '<input id="settingFont" type="range" min="-2" max="4" step="1" value="' + esc(localStorage.getItem(KEYS.font) || '0') + '"></div>' +
            '<div class="field"><label for="settingSpeed">' + esc(u.ttsSpeedLabel) + '</label>' +
              '<select id="settingSpeed"><option value="0.85">0.85x</option><option value="1" selected>1.0x</option><option value="1.15">1.15x</option></select></div>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
              '<button type="button" class="btn smallbtn" id="exportBtn">' + esc(u.backupExport) + '</button>' +
              '<label class="btn secondary smallbtn" style="cursor:pointer">' + esc(u.backupImport) + '<input type="file" id="importFile" accept=".json" hidden></label>' +
              '<button type="button" class="btn secondary smallbtn" id="exportCsvBtn">' + esc(u.csvExport) + '</button>' +
              '<button type="button" class="btn secondary smallbtn" id="clearProgressBtn">' + esc(u.resetBtn) + '</button>' +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section class="card" id="unlockCodeCard" style="max-width:680px;margin-top:16px">' +
          '<h3 style="margin-top:0">' + esc(lang === 'ru' ? 'Код открытия модулей от администратора' : 'Администратордун модуль ачуу коду') + '</h3>' +
          '<p class="description">' + esc(lang === 'ru' ? 'Если администратор прислал код открытия, вставьте его сюда. Код открывает модули по порядку до указанного или все модули.' : 'Администратор модуль ачуу кодун жөнөтсө, аны ушул жерге чаптаңыз. Код көрсөтүлгөн модулга чейин же бардык модулдарды ачат.') + '</p>' +
          '<div class="field"><label for="unlockCodeInput">Код</label>' +
            '<input id="unlockCodeInput" type="text" autocomplete="off" spellcheck="false"></div>' +
          '<button type="button" class="btn smallbtn" id="unlockCodeBtn">' + esc(lang === 'ru' ? 'Применить код' : 'Кодду колдонуу') + '</button>' +
          '<p id="unlockCodeStatus" role="status" style="margin:10px 0 0"></p>' +
          (adminUnlockedCount(prog) ? '<p class="description" style="margin-top:8px">' + esc((lang === 'ru' ? 'Администратор открыл модулей: ' : 'Администратор ачкан модулдар: ') + adminUnlockedCount(prog) + ' / ' + course.modules.length) + '</p>' : '') +
        '</section>';

      document.getElementById('settingLanguage').addEventListener('change', function (ev) { setLang(ev.target.value); });
      document.getElementById('settingDark').addEventListener('change', function (ev) {
        document.body.classList.toggle('dark', ev.target.checked);
        localStorage.setItem(KEYS.dark, ev.target.checked ? '1' : '0');
      });
      document.getElementById('settingFont').addEventListener('input', function (ev) {
        localStorage.setItem(KEYS.font, ev.target.value);
        document.documentElement.style.setProperty('--fontPlus', ev.target.value + 'px');
      });
      document.getElementById('settingSpeed').value = String(state.ttsSpeed);
      document.getElementById('settingSpeed').addEventListener('change', function (ev) { state.ttsSpeed = Number(ev.target.value); });
      document.getElementById('exportBtn').addEventListener('click', function () {
        var blob = new Blob([JSON.stringify(prog, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = course.brand + '-progress.json';
        a.click();
      });
      document.getElementById('importFile').addEventListener('change', function (ev) {
        var f = ev.target.files[0];
        if (!f) return;
        var rdr = new FileReader();
        rdr.onload = function () {
          try { saveProgress(getAccountKey(session), JSON.parse(rdr.result)); renderWorkspace(); } catch (e) {}
        };
        rdr.readAsText(f);
      });
      document.getElementById('exportCsvBtn').addEventListener('click', function () {
        var lines = [['Name', 'District', 'School', 'Course', 'Module', 'TestScore', 'PracticeSaved']];
        course.modules.forEach(function (mod) {
          var sc = prog.scores[mod.id];
          lines.push([session.name, getDistrictLabel(session.district), session.school, course.meta[lang].heroTitle, mod[lang].title, sc ? (sc.score + '/' + sc.total) : '0', moduleHasPractice(prog, mod) ? 'YES' : 'NO']);
        });
        var csv = '\uFEFF' + lines.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
        var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = course.brand + '-report.csv';
        a.click();
      });
      var unlockBtn = document.getElementById('unlockCodeBtn');
      if (unlockBtn) unlockBtn.addEventListener('click', function () {
        var val = document.getElementById('unlockCodeInput').value;
        var st = document.getElementById('unlockCodeStatus');
        var ru = lang === 'ru';
        st.textContent = ru ? 'Проверяем…' : 'Текшерилүүдө…';
        applyUnlockCode(val, getAccountKey(session), session).then(function (res) {
          if (res === 'ok') { renderWorkspace(); return; }
          st.textContent = res === 'who' ? (ru ? 'Этот код выдан другому слушателю.' : 'Бул код башка угуучуга берилген.')
            : res === 'course' ? (ru ? 'Этот код выдан для другого курса.' : 'Бул код башка курс үчүн берилген.')
            : (ru ? 'Код неверный. Проверьте, что он скопирован полностью.' : 'Код туура эмес. Толук көчүрүлгөнүн текшериңиз.');
        });
      });
      document.getElementById('clearProgressBtn').addEventListener('click', function () {
        localStorage.removeItem(KEYS.dataPrefix + getAccountKey(session));
        renderWorkspace();
      });
    }

    function renderAll() {
      applyPrefs();
      renderAuthGate();
      if (getSession()) renderWorkspace();
    }

    renderAll();

    (function autoEnterRememberedCourse() {
      manualAuthAttempt = false;
      var current = getSession();
      if (current) {
        // Migrate an existing browser session to persistent storage.
        if (current.email !== 'demo@chyi-institut.local') setSession(current);
        return;
      }
      var remembered = readJSON(localStorage, 'chyi_pin_auth_v1', null);
      try { if (localStorage.getItem('chyi_pin_logged_out_v1') === '1') return; } catch(e) { return; }
      if (!remembered || !remembered.active || !remembered.name || !isStrictKyrgyzPin(remembered.pin)) return;
      var pin = normalizePin(remembered.pin);

      function enter(key, rec) {
        try { if (localStorage.getItem('chyi_pin_logged_out_v1') === '1') return; } catch(e) { return; }
        if (getSession()) return;
        cloudCheckRemoved(rec, function (removed) {
          try { if (localStorage.getItem('chyi_pin_logged_out_v1') === '1') return; } catch(e) { return; }
          if (getSession()) return;
          if (removed) {
            state.pendingAuthNotice = UI[lang].cloudRemoved;
            renderAuthGate();
            return;
          }
          setSession({
            accountKey:key, name:rec.name, pin:normalizePin(rec.pin),
            district:rec.district || DISTRICTS[0].id, school:rec.school || '',
            subject:rec.subject || course.id, email:rec.email || ''
          });
          renderAll();
        });
      }
      var users = getUsers();
      var found = findUserEntry(users,pin);
      if (found) { enter(found.key,found.user); return; }
      cloudLogin(pin,pin,function (res) {
        if (res && res.accountKey) { enter(res.accountKey,res.rec); return; }
        if (res && res.error === 'locked') return;
        linkedPinCloudLogin(pin,function (linked) {
          if (linked && linked.accountKey) { enter(linked.accountKey,linked.rec); return; }
          if (linked && linked.error === 'locked') return;
          var latest = readJSON(localStorage,'chyi_pin_auth_v1',null);
          if (!latest || !latest.active || latest.pin !== pin || getSession()) return;
          var all = getUsers();
          var rec = {
            name:remembered.name, pin:pin, district:remembered.district || DISTRICTS[0].id,
            school:remembered.school || '', subject:remembered.subject || course.id,
            email:remembered.email || '', pass:pin
          };
          all[pin] = rec;
          saveUsers(all);
          cloudEnsureAccount(pin,rec,pin);
          enter(pin,rec);
        });
      });
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
