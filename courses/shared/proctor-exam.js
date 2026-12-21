(function (global) {
  'use strict';

  var MEDIAPIPE_BUNDLE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
  var MEDIAPIPE_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
  var FACE_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
  var OBJECT_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite';

  var activeSession = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTime(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildShuffledQuestions(questions) {
    return shuffleArray(questions.map(function (q, origIdx) {
      var indexedChoices = q.choices.map(function (text, cIdx) {
        return { text: text, isCorrect: cIdx === q.correct };
      });
      var shuffledChoices = shuffleArray(indexedChoices);
      var newCorrect = 0;
      for (var k = 0; k < shuffledChoices.length; k++) {
        if (shuffledChoices[k].isCorrect) { newCorrect = k; break; }
      }
      return {
        origIdx: origIdx,
        q: q.q,
        choices: shuffledChoices.map(function (c) { return c.text; }),
        correct: newCorrect,
        exp: q.exp || ''
      };
    }));
  }

  function resolveLevel(cfg, lang, pct, disqualified) {
    if (disqualified) {
      return {
        passed: false,
        levelLabel: lang === 'ru' ? 'Аннулировано (нарушение)' : 'Жокко чыгарылды (эреже бузулду)',
        statusText: lang === 'ru'
          ? 'Тест остановлен из-за нарушения прокторинга — доступ к курсу закрыт.'
          : 'Прокторинг эрежеси бузулгандыктан тест токтотулду — курска катыша албайсыз.'
      };
    }
    var passPct = (cfg && cfg.passPercent) || 51;
    var tiers = (cfg && cfg.levels && cfg.levels[lang]) || [];
    for (var i = 0; i < tiers.length; i++) {
      if (pct >= tiers[i].min) {
        return {
          passed: pct >= passPct,
          levelLabel: tiers[i].label,
          statusText: tiers[i].status
        };
      }
    }
    return {
      passed: pct >= passPct,
      levelLabel: pct >= passPct ? (lang === 'ru' ? 'Допущен(а)' : 'Өттү') : (lang === 'ru' ? 'Ниже порога' : 'Босогодон төмөн'),
      statusText: pct >= passPct
        ? (lang === 'ru' ? 'Порог пройден — вы можете участвовать в курсе.' : 'Босого баллдан өттүңүз — курска катыша аласыз.')
        : (lang === 'ru' ? 'Балл ниже ' + passPct + '% — участие в курсе недоступно.' : passPct + '%дан төмөн балл — курска катыша албайсыз.')
    };
  }

  function getText(lang) {
    if (lang === 'ru') {
      return {
        kicker: 'ЭКСПЕРИМЕНТ · ПРОКТОРИНГ И ОПРЕДЕЛЕНИЕ УРОВНЯ',
        title: 'Онлайн-тест с веб-камерой и защитой экрана',
        rulesTitle: 'Правила экзамена:',
        rules: [
          'Веб-камера обязательна: система отслеживает наличие лица, повороты головы (в сторону/назад), второго человека и появление телефона перед камерой.',
          'Тест проходит в полноэкранном режиме: переключение вкладок/окон и выход из полного экрана фиксируются как нарушение.',
          'Клавиши скриншота (PrintScreen, Win+Shift+S), копирование и печать блокируются; на экран наносится водяной знак с вашим именем и ПИН.',
          'Ограничение по времени: {min} мин. Проходной порог: {pass}%. После {maxV} нарушений тест автоматически прекращается.'
        ],
        btnEnableCam: '1. Включить камеру',
        btnStartExam: '2. Начать тест в полном экране →',
        camChecking: 'Подключение камеры...',
        camReady: 'Камера активна · Контроль готов',
        camOnlyReady: 'Камера активна · Базовый контроль экрана готов',
        camError: 'Не удалось включить веб-камеру. Разрешите доступ к камере в браузере и попробуйте снова.',
        faceOk: 'Лицо в кадре',
        faceMissing: 'Лицо не видно!',
        faceMulti: 'В кадре более 1 человека!',
        headTurned: 'Поворот головы в сторону!',
        phoneSeen: 'Обнаружен телефон в кадре!',
        violationsLabel: 'Нарушения',
        timerLabel: 'Осталось',
        shieldTitle: 'ЭКРАН ЗАБЛОКИРОВАН · НАРУШЕНИЕ',
        shieldReturnBtn: 'Понятно, вернуться к тесту (Полный экран)',
        shieldAutoStop: 'Превышен лимит нарушений! Тест автоматически завершён.',
        timeUpMsg: 'Время вышло! Ответы отправлены автоматически.',
        openCertBtn: 'Открыть официальную справку / сертификат →',
        retryBtn: 'Пройти эксперимент заново',
        proctorSummary: 'Прокторинг',
        levelLabel: 'Уровень',
        reasonTab: 'Зафиксирован переход на другую вкладку или окно!',
        reasonFullscreen: 'Выход из полноэкранного режима запрещён!',
        reasonShortcut: 'Попытка скриншота, копирования или печати заблокирована!',
        reasonPhone: 'Камера зафиксировала телефон перед экраном! Экран скрыт.',
        reasonFaceMissing: 'Ваше лицо пропало из кадра камеры!',
        reasonFaceMulti: 'В кадре камеры обнаружен посторонний человек!',
        reasonHeadTurn: 'Зафиксирован поворот головы / взгляд в сторону от экрана!',
        finishBtn: 'Завершить и получить справку',
        nextBtn: 'Следующий вопрос →',
        questionOf: 'Вопрос'
      };
    }
    return {
      kicker: 'ЭКСПЕРИМЕНТ · ПРОКТОРИНГ ЖАНА ДЕҢГЭЭЛ АНЫКТОО',
      title: 'Веб-камера жана экран коргоосу бар онлайн-тест',
      rulesTitle: 'Сыноо тартиби:',
      rules: [
        'Веб-камера милдеттүү: система жүздүн бар-жогун, башты четке/артка бурууну, экинчи адамды жана камерага телефон көрүнгөнүн көзөмөлдөйт.',
        'Тест толук экран (Fullscreen) режиминде өтөт: башка вкладкага/терезеге өтүү жана толук экрандан чыгуу эреже бузуу болуп саналат.',
        'Скриншот (PrintScreen, Win+Shift+S), көчүрүү жана басып чыгаруу бөгөттөлөт; суроонун үстүнө аты-жөнүңүз жана ПИН жазылган суу белгиси коюлат.',
        'Убакыт чеги: {min} мүнөт. Өтүү босогосу: {pass}%. {maxV} жолу эреже бузулса тест автоматтык түрдө токтотулат.'
      ],
      btnEnableCam: '1. Камераны иштетүү',
      btnStartExam: '2. Толук экранда тестти баштоо →',
      camChecking: 'Камера иштетилүүдө...',
      camReady: 'Камера иштеди · Көзөмөл даяр',
      camOnlyReady: 'Камера иштеди · Экран көзөмөлү даяр',
      camError: 'Веб-камерага уруксат берилген жок же камера табылбады. Браузерден камерага уруксат берип, кайра басыңыз.',
      faceOk: 'Жүзүңүз көрүнүп турат',
      faceMissing: 'Жүзүңүз көрүнбөй калды!',
      faceMulti: 'Камерада 2+ адам көрүндү!',
      headTurned: 'Башты четке / артка бурдуңуз!',
      phoneSeen: 'Камерадан телефон байкалды!',
      violationsLabel: 'Эреже бузуу',
      timerLabel: 'Убакыт',
      shieldTitle: 'ЭКРАН ЖАБЫЛДЫ · ЭРЕЖЕ БУЗУЛДУ',
      shieldReturnBtn: 'Түшүндүм, тестке кайтуу (Толук экран)',
      shieldAutoStop: 'Эреже бузуу чегинен ашты! Тест автоматтык түрдө токтотулду.',
      timeUpMsg: 'Убакыт бүттү! Жооптор автоматтык түрдө жыйынтыкталды.',
      openCertBtn: 'Расмий Справканы / Сертификатты көрүү →',
      retryBtn: 'Экспериментти кайра тапшыруу',
      proctorSummary: 'Прокторинг',
      levelLabel: 'Деңгээл',
      reasonTab: 'Башка вкладкага же терезеге өтүү байкалды!',
      reasonFullscreen: 'Толук экрандан чыгууга тыюу салынат!',
      reasonShortcut: 'Скриншот, көчүрүү же басып чыгаруу аракети бөгөттөлдү!',
      reasonPhone: 'Веб-камерадан телефон байкалды! Экран жашырылды.',
      reasonFaceMissing: 'Камерадан жүзүңүз көрүнбөй калды!',
      reasonFaceMulti: 'Камерада башка адам пайда болду!',
      reasonHeadTurn: 'Экрандан башка жакты кароо / башты буруу байкалды!',
      finishBtn: 'Аяктоо жана справка алуу',
      nextBtn: 'Кийинки суроо →',
      questionOf: 'Суроо'
    };
  }

  function stopActiveSession() {
    if (!activeSession) return;
    var s = activeSession;
    activeSession = null;
    if (s.timerId) clearInterval(s.timerId);
    if (s.aiIntervalId) clearInterval(s.aiIntervalId);
    if (s.listeners) {
      s.listeners.forEach(function (entry) {
        entry.target.removeEventListener(entry.type, entry.fn, entry.opts);
      });
    }
    if (s.stream) {
      s.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
    }
    if (document.fullscreenElement && document.exitFullscreen) {
      try { document.exitFullscreen().catch(function () {}); } catch (e) {}
    }
  }

  async function loadVisionModels(onStatus) {
    try {
      var vision = await import(MEDIAPIPE_BUNDLE);
      var fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
      var faceLandmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numFaces: 3
      }).catch(function () {
        return vision.FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numFaces: 3
        });
      });
      var objectDetector = await vision.ObjectDetector.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: OBJECT_MODEL_URL, delegate: 'CPU' },
        runningMode: 'VIDEO',
        scoreThreshold: 0.62,
        categoryAllowlist: ['cell phone']
      }).catch(function () { return null; });
      if (onStatus) onStatus(true);
      return { faceLandmarker: faceLandmarker, objectDetector: objectDetector, aiReady: !!faceLandmarker };
    } catch (e) {
      if (onStatus) onStatus(false);
      return { faceLandmarker: null, objectDetector: null, aiReady: false };
    }
  }

  function analyzeHeadPose(landmarks) {
    if (!landmarks || landmarks.length < 264) return { ok: true };
    var nose = landmarks[1];
    var leftEye = landmarks[33];
    var rightEye = landmarks[263];
    var forehead = landmarks[10];
    var chin = landmarks[152];
    if (!nose || !leftEye || !rightEye || !forehead || !chin) return { ok: true };

    var minX = Math.min(leftEye.x, rightEye.x);
    var maxX = Math.max(leftEye.x, rightEye.x);
    var eyeSpan = maxX - minX;
    if (eyeSpan > 0.04) {
      var yawRatio = (nose.x - minX) / eyeSpan;
      if (yawRatio < 0.12 || yawRatio > 0.88) {
        return { ok: false, reason: 'headTurn' };
      }
    }
    var faceHeight = Math.abs(chin.y - forehead.y);
    if (faceHeight > 0.06) {
      var pitchRatio = (nose.y - Math.min(forehead.y, chin.y)) / faceHeight;
      if (pitchRatio < 0.18 || pitchRatio > 0.88) {
        return { ok: false, reason: 'headTurn' };
      }
    }
    return { ok: true };
  }

  function mount(opts) {
    stopActiveSession();

    var container = opts.container;
    var course = opts.course;
    var mod = opts.mod;
    var questions = opts.questions || [];
    var prog = opts.prog;
    var lang = opts.lang === 'ru' ? 'ru' : 'ky';
    var session = opts.session || {};
    var cfg = course.proctorExam || {};
    var t = getText(lang);
    var maxViolations = cfg.maxViolations || 3;
    var timeLimitSec = cfg.timeLimitSec || 300;
    var passPercent = cfg.passPercent || 51;

    function buildSpravkaHtml(res) {
      var title = lang === 'ru' ? 'СПРАВКА О РЕЗУЛЬТАТАХ ТЕСТИРОВАНИЯ' : 'ТЕСТИРЛӨӨ ЖЫЙЫНТЫГЫ БОЮНЧА МААЛЫМКАТ (СПРАВКА)';
      var ministry = lang === 'ru' ? 'МИНИСТЕРСТВО ПРОСВЕЩЕНИЯ КЫРГЫЗСКОЙ РЕСПУБЛИКИ' : 'КЫРГЫЗ РЕСПУБЛИКАСЫНЫН АГАРТУУ МИНИСТРЛИГИ';
      var institute = lang === 'ru' ? 'ЧУЙСКИЙ ОБЛАСТНОЙ ИНСТИТУТ ОБРАЗОВАНИЯ' : 'ЧҮЙ ОБЛУСТУК БИЛИМ БЕРҮҮ ИНСТИТУТУ';
      var courseTitle = (course.meta && course.meta[lang] && course.meta[lang].heroTitle) || '12 жылдык окуу (Тест)';
      var teacherName = session.name || (lang === 'ru' ? 'Слушатель' : 'Угуучу');
      var teacherMeta = [session.school || '', session.pin ? ('ПИН: ' + session.pin) : ''].filter(Boolean).join(' · ');
      var decisionText = res.passed
        ? (lang === 'ru' ? 'ДОПУЩЕН(А) К КУРСУ (' + passPercent + '%+ пройдено)' : 'КУРСКА КАТЫШУУГА УРУКСАТ БЕРИЛДИ (' + passPercent + '%+ өтүлдү)')
        : (lang === 'ru' ? 'НЕ ДОПУЩЕН(А) К КУРСУ' : 'КУРСКА КАТЫШУУГА УРУКСАТ БЕРИЛГЕН ЖОК');

      return '<div class="proctor-spravka" id="proctorSpravkaBox">' +
        '<div class="proctor-spravka-head">' +
          '<img src="../institute-logo.jpg?v=067db548" alt="" width="48" height="48">' +
          '<div><div class="proctor-spravka-min">' + esc(ministry) + '</div><div class="proctor-spravka-inst">' + esc(institute) + '</div></div>' +
        '</div>' +
        '<h4 class="proctor-spravka-title">' + esc(title) + '</h4>' +
        '<div class="proctor-spravka-rows">' +
          '<div><span>' + esc(lang === 'ru' ? 'ФИО:' : 'Аты-жөнү:') + '</span> <strong>' + esc(teacherName) + '</strong></div>' +
          (teacherMeta ? '<div><span>' + esc(lang === 'ru' ? 'Организация / ПИН:' : 'Мекеме / ПИН:') + '</span> <strong>' + esc(teacherMeta) + '</strong></div>' : '') +
          '<div><span>' + esc(lang === 'ru' ? 'Направление:' : 'Багыты:') + '</span> <strong>' + esc(courseTitle) + '</strong></div>' +
          '<div><span>' + esc(lang === 'ru' ? 'Балл:' : 'Балл:') + '</span> <strong>' + esc(res.pct + '% (' + res.score + ' / ' + res.total + ')') + '</strong></div>' +
          '<div><span>' + esc(t.levelLabel) + ':</span> <strong>' + esc(res.levelLabel) + '</strong></div>' +
          '<div><span>' + esc(t.proctorSummary) + ':</span> <strong>' + esc((res.cameraActive ? 'Камера + Экран' : 'Экран') + ' · ' + t.violationsLabel + ': ' + res.violations + '/' + maxViolations) + '</strong></div>' +
        '</div>' +
        '<div class="proctor-spravka-decision ' + (res.passed ? 'ok' : 'bad') + '">' + esc(decisionText) + '</div>' +
        '<div class="proctor-spravka-foot">' +
          '<div><div>' + esc(lang === 'ru' ? 'Директор ЧОИО' : 'ЧОББИ директору') + ': <strong>Султанов Р. К.</strong></div><div>' + esc(lang === 'ru' ? 'Дата:' : 'Датасы:') + ' ' + esc(res.date || new Date().toISOString().slice(0, 10)) + '</div></div>' +
          '<button type="button" class="btn secondary smallbtn no-print" id="printSpravkaBtn">' + esc(lang === 'ru' ? 'Распечатать справку' : 'Справканы басып чыгаруу') + '</button>' +
        '</div>' +
      '</div>';
    }

    function renderResult(res) {
      stopActiveSession();
      var badgeCls = res.passed ? 'ok' : 'bad';
      var logHtml = (res.violationLog && res.violationLog.length)
        ? '<ul class="proctor-log">' + res.violationLog.map(function (item) {
            return '<li><strong>' + esc(item.time) + '</strong> — ' + esc(item.reason) + '</li>';
          }).join('') + '</ul>'
        : '';

      container.innerHTML =
        '<div class="proctor-result-card">' +
          '<div class="notice ' + badgeCls + '" style="margin-top:0">' +
            '<div style="font-size:1.1rem;font-weight:800">' + esc(res.score + ' / ' + res.total + ' (' + res.pct + '%) · ' + res.levelLabel) + '</div>' +
            '<div style="margin-top:4px">' + esc(res.statusText) + '</div>' +
          '</div>' +
          '<div class="proctor-meta-grid">' +
            '<div><span>' + esc(t.levelLabel) + ':</span> <strong>' + esc(res.levelLabel) + '</strong></div>' +
            '<div><span>' + esc(t.violationsLabel) + ':</span> <strong>' + esc(res.violations + ' / ' + maxViolations) + '</strong></div>' +
            '<div><span>' + esc(t.proctorSummary) + ':</span> <strong>' + esc(res.cameraActive ? 'Камера + Экран' : 'Экран') + '</strong></div>' +
          '</div>' +
          logHtml +
          buildSpravkaHtml(res) +
          '<div style="margin:14px 0 0;display:flex;gap:10px;flex-wrap:wrap">' +
            (res.passed ? '<button type="button" class="btn gold smallbtn" id="openProctorCertBtn">' + esc(lang === 'ru' ? 'Открыть сертификат →' : 'Сертификатты көрүү →') + '</button>' : '') +
            '<button type="button" class="btn secondary smallbtn" id="retryProctorBtn">' + esc(t.retryBtn) + '</button>' +
          '</div>' +
        '</div>';

      var certBtn = document.getElementById('openProctorCertBtn');
      if (certBtn) {
        certBtn.addEventListener('click', function () {
          if (opts.onOpenCertificate) opts.onOpenCertificate();
        });
      }
      var printSprBtn = document.getElementById('printSpravkaBtn');
      if (printSprBtn) {
        printSprBtn.addEventListener('click', function () { global.print(); });
      }
      document.getElementById('retryProctorBtn').addEventListener('click', function () {
        renderGate();
      });
    }

    if (prog.proctorResult && !opts.forceGate) {
      renderResult(prog.proctorResult);
      return;
    }

    function renderGate() {
      stopActiveSession();
      var mins = Math.max(1, Math.round(timeLimitSec / 60));
      var rulesHtml = t.rules.map(function (r) {
        return '<li>' + esc(r.replace('{min}', mins).replace('{pass}', passPercent).replace('{maxV}', maxViolations)) + '</li>';
      }).join('');

      container.innerHTML =
        '<div class="proctor-gate">' +
          '<div class="card-kicker">' + esc(t.kicker) + '</div>' +
          '<h3 style="margin:4px 0 10px">' + esc(t.title) + '</h3>' +
          '<p style="font-weight:700;margin:0 0 6px">' + esc(t.rulesTitle) + '</p>' +
          '<ul class="proctor-rules">' + rulesHtml + '</ul>' +
          '<div class="proctor-cam-setup">' +
            '<div class="proctor-cam-preview-wrap">' +
              '<video id="proctorGateVideo" autoplay muted playsinline></video>' +
              '<div class="proctor-cam-placeholder" id="proctorCamPlaceholder">📷</div>' +
            '</div>' +
            '<div class="proctor-cam-actions">' +
              '<div id="proctorGateStatus" class="notice" style="margin:0">' + esc(lang === 'ru' ? 'Нажмите кнопку ниже, чтобы включить веб-камеру.' : 'Баштоо үчүн алгач төмөнкү баскычты басып веб-камераны күйгүзүңүз.') + '</div>' +
              '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">' +
                '<button type="button" class="btn smallbtn" id="enableCamBtn">' + esc(t.btnEnableCam) + '</button>' +
                '<button type="button" class="btn gold smallbtn" id="startProctorBtn" disabled>' + esc(t.btnStartExam) + '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      var streamRef = null;
      var modelsRef = { faceLandmarker: null, objectDetector: null, aiReady: false };

      document.getElementById('enableCamBtn').addEventListener('click', async function () {
        var btn = document.getElementById('enableCamBtn');
        var statusEl = document.getElementById('proctorGateStatus');
        var startBtn = document.getElementById('startProctorBtn');
        var videoEl = document.getElementById('proctorGateVideo');
        var phEl = document.getElementById('proctorCamPlaceholder');
        btn.disabled = true;
        statusEl.className = 'notice';
        statusEl.textContent = t.camChecking;

        try {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('No getUserMedia');
          }
          streamRef = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false
          });
          videoEl.srcObject = streamRef;
          await videoEl.play().catch(function () {});
          if (phEl) phEl.style.display = 'none';

          modelsRef = await loadVisionModels();
          statusEl.className = 'notice ok';
          statusEl.textContent = modelsRef.aiReady ? t.camReady : t.camOnlyReady;
          startBtn.disabled = false;
        } catch (err) {
          btn.disabled = false;
          statusEl.className = 'notice bad';
          statusEl.textContent = t.camError;
        }
      });

      document.getElementById('startProctorBtn').addEventListener('click', function () {
        if (!streamRef) return;
        startExam(streamRef, modelsRef);
      });
    }

    function startExam(stream, models) {
      var shuffled = buildShuffledQuestions(questions);
      var answers = [];
      var curIdx = 0;
      var remainingSec = timeLimitSec;
      var violations = 0;
      var violationLog = [];
      var shieldActive = false;
      var graceUntil = Date.now() + 3000;
      var missingFaceStreak = 0;
      var headTurnStreak = 0;
      var phoneStreak = 0;
      var multiFaceStreak = 0;
      var lastTs = -1;

      var watermarkLabel = [session.name || 'Мугалим', session.pin ? ('ПИН: ' + session.pin) : '', new Date().toISOString().slice(0, 10)].filter(Boolean).join(' · ');

      container.innerHTML =
        '<div class="proctor-stage" id="proctorStage">' +
          '<div class="proctor-watermark" aria-hidden="true">' +
            Array(12).fill('<span>' + esc(watermarkLabel) + '</span>').join('') +
          '</div>' +
          '<div class="proctor-topbar">' +
            '<div class="proctor-pill" id="proctorTimerPill">⏱ ' + esc(t.timerLabel) + ': <strong id="proctorTimerVal">' + formatTime(remainingSec) + '</strong></div>' +
            '<div class="proctor-pill" id="proctorViolPill">🛡 ' + esc(t.violationsLabel) + ': <strong id="proctorViolVal">0 / ' + maxViolations + '</strong></div>' +
            '<div class="proctor-pill ok" id="proctorAiPill">📷 ' + esc(t.faceOk) + '</div>' +
          '</div>' +
          '<div class="proctor-exam-layout">' +
            '<div class="proctor-q-col" id="proctorQMount"></div>' +
            '<div class="proctor-pip-col">' +
              '<div class="proctor-pip-box">' +
                '<video id="proctorLiveVideo" autoplay muted playsinline></video>' +
                '<div class="proctor-pip-caption">LIVE · КАМЕРА</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="proctor-shield" id="proctorShield" hidden>' +
            '<div class="proctor-shield-box">' +
              '<div class="proctor-shield-icon">⚠️</div>' +
              '<h3>' + esc(t.shieldTitle) + '</h3>' +
              '<p id="proctorShieldReason"></p>' +
              '<p id="proctorShieldCount" style="font-weight:800"></p>' +
              '<button type="button" class="btn gold smallbtn" id="proctorShieldBtn">' + esc(t.shieldReturnBtn) + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      var stageEl = document.getElementById('proctorStage');
      var liveVideo = document.getElementById('proctorLiveVideo');
      liveVideo.srcObject = stream;
      liveVideo.play().catch(function () {});

      if (stageEl.requestFullscreen) {
        stageEl.requestFullscreen().catch(function () {});
      }

      var listeners = [];
      function bind(target, type, fn, optsArg) {
        target.addEventListener(type, fn, optsArg);
        listeners.push({ target: target, type: type, fn: fn, opts: optsArg });
      }

      function finishExam(disqualified, autoMsg) {
        var score = 0;
        for (var i = 0; i < shuffled.length; i++) {
          if (answers[i] === shuffled[i].correct) score++;
        }
        var total = shuffled.length || 1;
        var pct = disqualified ? 0 : Math.round((score / total) * 100);
        var lvl = resolveLevel(cfg, lang, pct, disqualified);
        var resultObj = {
          score: disqualified ? 0 : score,
          total: total,
          pct: pct,
          passed: lvl.passed,
          levelLabel: lvl.levelLabel,
          statusText: autoMsg ? (autoMsg + ' ' + lvl.statusText) : lvl.statusText,
          violations: violations,
          violationLog: violationLog,
          disqualified: !!disqualified,
          date: new Date().toISOString().slice(0, 10),
          cameraActive: true,
          aiActive: !!models.aiReady
        };
        if (opts.onComplete) {
          opts.onComplete(resultObj);
        }
        renderResult(resultObj);
      }

      function triggerViolation(reasonText) {
        if (!activeSession || shieldActive) return;
        if (Date.now() < graceUntil) return;
        violations++;
        violationLog.push({ time: formatTime(timeLimitSec - remainingSec), reason: reasonText });
        var violVal = document.getElementById('proctorViolVal');
        if (violVal) violVal.textContent = violations + ' / ' + maxViolations;

        if (violations >= maxViolations) {
          finishExam(true, t.shieldAutoStop);
          return;
        }

        shieldActive = true;
        var shieldEl = document.getElementById('proctorShield');
        var reasonEl = document.getElementById('proctorShieldReason');
        var countEl = document.getElementById('proctorShieldCount');
        if (reasonEl) reasonEl.textContent = reasonText;
        if (countEl) countEl.textContent = t.violationsLabel + ': ' + violations + ' / ' + maxViolations;
        if (shieldEl) shieldEl.hidden = false;
      }

      document.getElementById('proctorShieldBtn').addEventListener('click', function () {
        shieldActive = false;
        graceUntil = Date.now() + 2500;
        missingFaceStreak = 0;
        headTurnStreak = 0;
        phoneStreak = 0;
        multiFaceStreak = 0;
        var shieldEl = document.getElementById('proctorShield');
        if (shieldEl) shieldEl.hidden = true;
        if (!document.fullscreenElement && stageEl.requestFullscreen) {
          stageEl.requestFullscreen().catch(function () {});
        }
      });

      bind(document, 'visibilitychange', function () {
        if (document.hidden) triggerViolation(t.reasonTab);
      });
      bind(global, 'blur', function () {
        setTimeout(function () {
          if (activeSession && !document.hasFocus()) triggerViolation(t.reasonTab);
        }, 250);
      });
      bind(document, 'fullscreenchange', function () {
        if (!document.fullscreenElement && activeSession && !shieldActive) {
          triggerViolation(t.reasonFullscreen);
        }
      });
      bind(stageEl, 'contextmenu', function (e) { e.preventDefault(); });
      bind(stageEl, 'copy', function (e) { e.preventDefault(); triggerViolation(t.reasonShortcut); });
      bind(stageEl, 'cut', function (e) { e.preventDefault(); });
      bind(document, 'keydown', function (e) {
        var key = (e.key || '').toLowerCase();
        var blockedCombo = (e.ctrlKey || e.metaKey) && (key === 'c' || key === 'p' || key === 's' || key === 'u' || (e.shiftKey && (key === 'i' || key === 'j' || key === 's')));
        if (e.key === 'PrintScreen' || e.key === 'F12' || blockedCombo) {
          e.preventDefault();
          triggerViolation(t.reasonShortcut);
        }
      });
      bind(document, 'keyup', function (e) {
        if (e.key === 'PrintScreen') {
          e.preventDefault();
          triggerViolation(t.reasonShortcut);
        }
      });

      var timerId = setInterval(function () {
        if (!activeSession) return;
        remainingSec--;
        var timerVal = document.getElementById('proctorTimerVal');
        var timerPill = document.getElementById('proctorTimerPill');
        if (timerVal) timerVal.textContent = formatTime(remainingSec);
        if (timerPill && remainingSec <= 60) timerPill.classList.add('warn');
        if (remainingSec <= 0) {
          finishExam(false, t.timeUpMsg);
        }
      }, 1000);

      var aiIntervalId = setInterval(function () {
        if (!activeSession || shieldActive || !liveVideo || liveVideo.readyState < 2) return;
        var now = performance.now();
        if (now <= lastTs) return;
        lastTs = now;
        var aiPill = document.getElementById('proctorAiPill');

        try {
          if (models.objectDetector) {
            var objRes = models.objectDetector.detectForVideo(liveVideo, now);
            var detections = (objRes && objRes.detections) || [];
            var foundPhone = false;
            for (var d = 0; d < detections.length; d++) {
              var cats = detections[d].categories || [];
              for (var c = 0; c < cats.length; c++) {
                if (cats[c].categoryName === 'cell phone' && cats[c].score >= 0.62) {
                  foundPhone = true;
                  break;
                }
              }
              if (foundPhone) break;
            }
            if (foundPhone) {
              phoneStreak++;
              if (aiPill) { aiPill.className = 'proctor-pill bad'; aiPill.textContent = '📱 ' + t.phoneSeen; }
              if (phoneStreak >= 2) {
                phoneStreak = 0;
                triggerViolation(t.reasonPhone);
              }
              return;
            }
            phoneStreak = 0;
          }

          if (models.faceLandmarker) {
            var faceRes = models.faceLandmarker.detectForVideo(liveVideo, now);
            var faces = (faceRes && faceRes.faceLandmarks) || [];
            if (faces.length === 0) {
              missingFaceStreak++;
              if (aiPill) { aiPill.className = 'proctor-pill warn'; aiPill.textContent = '📷 ' + t.faceMissing; }
              if (missingFaceStreak >= 5) {
                missingFaceStreak = 0;
                triggerViolation(t.reasonFaceMissing);
              }
              return;
            }
            missingFaceStreak = 0;
            if (faces.length > 1) {
              multiFaceStreak++;
              if (aiPill) { aiPill.className = 'proctor-pill bad'; aiPill.textContent = '👥 ' + t.faceMulti; }
              if (multiFaceStreak >= 2) {
                multiFaceStreak = 0;
                triggerViolation(t.reasonFaceMulti);
              }
              return;
            }
            multiFaceStreak = 0;
            var pose = analyzeHeadPose(faces[0]);
            if (!pose.ok) {
              headTurnStreak++;
              if (aiPill) { aiPill.className = 'proctor-pill warn'; aiPill.textContent = '👀 ' + t.headTurned; }
              if (headTurnStreak >= 4) {
                headTurnStreak = 0;
                triggerViolation(t.reasonHeadTurn);
              }
              return;
            }
            headTurnStreak = 0;
            if (aiPill) { aiPill.className = 'proctor-pill ok'; aiPill.textContent = '📷 ' + t.faceOk; }
          }
        } catch (err) {
          // Video frame timing hiccup; ignore safely
        }
      }, 750);

      activeSession = {
        timerId: timerId,
        aiIntervalId: aiIntervalId,
        listeners: listeners,
        stream: stream
      };

      function renderQuestion() {
        var qMount = document.getElementById('proctorQMount');
        if (!qMount) return;
        var cur = shuffled[curIdx];
        var chosen = answers[curIdx];
        var letters = ['A', 'B', 'C', 'D'];
        var pctDone = Math.round(((curIdx + 1) / shuffled.length) * 100);

        qMount.innerHTML =
          '<div class="between" style="margin-bottom:6px"><span><strong>' + esc(t.questionOf + ' ' + (curIdx + 1) + ' / ' + shuffled.length) + '</strong></span><span>' + pctDone + '%</span></div>' +
          '<div class="progress" style="margin-bottom:14px"><span style="width:' + pctDone + '%"></span></div>' +
          '<p style="font-size:1.08rem;font-weight:700;margin:0 0 14px">' + esc(cur.q) + '</p>' +
          '<div>' + cur.choices.map(function (ch, idx) {
            var cls = 'quiz-choice' + (chosen === idx ? ' selected' : '');
            return '<button type="button" class="' + cls + '" data-pchoice="' + idx + '"><strong>' + letters[idx] + '.</strong><span>' + esc(ch) + '</span></button>';
          }).join('') + '</div>' +
          '<div style="margin-top:14px;display:flex;justify-content:flex-end">' +
            '<button type="button" class="btn smallbtn" id="proctorNextBtn" ' + (chosen === undefined ? 'disabled' : '') + '>' +
              esc(curIdx + 1 < shuffled.length ? t.nextBtn : t.finishBtn) +
            '</button>' +
          '</div>';

        qMount.querySelectorAll('[data-pchoice]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            answers[curIdx] = Number(btn.getAttribute('data-pchoice'));
            renderQuestion();
          });
        });

        document.getElementById('proctorNextBtn').addEventListener('click', function () {
          if (curIdx + 1 < shuffled.length) {
            curIdx++;
            renderQuestion();
          } else {
            finishExam(false);
          }
        });
      }

      renderQuestion();
    }

    renderGate();
  }

  global.CHYI_PROCTOR_EXAM = {
    mount: mount,
    stop: stopActiveSession,
    analyzeHeadPose: analyzeHeadPose,
    resolveLevel: resolveLevel
  };
})(window);
