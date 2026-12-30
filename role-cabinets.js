(function (global) {
  'use strict';

  var ADMIN_CODE_DEFAULT = '2026';
  var ADMIN_AUTH_KEY = 'chyi_admin_unlocked';
  var TRAINER_PROFILE_KEY = 'chyi_trainer_profile';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getLang() {
    var pressed = document.querySelector('.languages button[aria-pressed="true"]');
    return pressed && pressed.getAttribute('data-language') === 'ru' ? 'ru' : 'ky';
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function collectLocalStats() {
    var depts = Array.isArray(global.CHYI_DEPARTMENTS) ? global.CHYI_DEPARTMENTS : [];
    var allCourses = [];
    depts.forEach(function (d) {
      (d.courses || []).forEach(function (c) { allCourses.push(c); });
    });
    var liveCourses = allCourses.filter(function (c) { return !!c.href; });

    var portalProfile = readJSON('chyi_portal_profile_v1', null) || readJSON('chyi_teacher_profile', null);
    var trainerProfile = readJSON(TRAINER_PROFILE_KEY, null);
    var rows = [];

    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (!k) continue;
      if (k.indexOf('altynkazyk12_') === 0 || k.indexOf('chyi_course_prog_') === 0) {
        var val = readJSON(k, null);
        if (val && val.proctorResult) {
          rows.push({
            name: (portalProfile && portalProfile.name) || 'Угуучу (мектеп мугалими)',
            course: '12 жылдык окуу (Тест)',
            score: val.proctorResult.pct + '% (' + val.proctorResult.score + '/' + val.proctorResult.total + ')',
            status: val.proctorResult.levelLabel || (val.proctorResult.passed ? 'Өттү' : 'Өткөн жок'),
            passed: !!val.proctorResult.passed,
            date: val.proctorResult.date || '—'
          });
        }
      }
    }

    return {
      deptCount: depts.length,
      courseCount: allCourses.length,
      liveCount: liveCourses.length,
      portalProfile: portalProfile,
      trainerProfile: trainerProfile,
      rows: rows
    };
  }

  function renderAdminPanel(mount) {
    var lang = getLang();
    var unlocked = sessionStorage.getItem(ADMIN_AUTH_KEY) === '1';
    var t = lang === 'ru' ? {
      gateTitle: 'Вход в кабинет администрации',
      gateLead: 'Введите код доступа администратора ЧОИО (демо-код: 2026).',
      codeLabel: 'Код доступа',
      unlockBtn: 'Войти в кабинет',
      wrongCode: 'Неверный код доступа.',
      note: 'Примечание: на статическом сайте здесь отображаются данные с этого устройства и сводка портала. Полный реестр хранится в Google Таблицах института.',
      title: 'Кабинет администрации ЧОИО',
      logout: 'Выйти',
      mDepts: 'Учебных направлений',
      mCourses: 'Всего курсов в каталоге',
      mLive: 'Активных онлайн-курсов',
      mLocal: 'Результатов на устройстве',
      qJournal: 'Электронный журнал',
      qJournalDesc: 'Учёт посещаемости, нагрузки и экзаменов.',
      qVerify: 'Проверка сертификатов',
      qVerifyDesc: 'Проверка подлинности по номеру или QR-коду.',
      qMonitor: 'Районный мониторинг',
      qMonitorDesc: 'Рейтинг и статистика повышения квалификации по районам.',
      qOpen: 'Открыть →',
      regTitle: 'Локальный реестр результатов и профилей',
      exportCsv: 'Скачать отчёт (CSV)',
      printBtn: 'Печать',
      colName: 'ФИО',
      colCourse: 'Курс / Тест',
      colScore: 'Балл',
      colStatus: 'Статус',
      colDate: 'Дата',
      empty: 'На этом устройстве пока нет сохранённых результатов тестирования.'
    } : {
      gateTitle: 'Администрация кабинетине кирүү',
      gateLead: 'ЧОББИ администраторунун кирүү кодун жазыңыз (сыноо коду: 2026).',
      codeLabel: 'Кирүү коду',
      unlockBtn: 'Кабинетке кирүү',
      wrongCode: 'Кирүү коду туура эмес.',
      note: 'Эскертүү: статикалык сайтта бул жерде ушул түзмөктөгү жыйынтыктар жана порталдын жалпы маалыматы көрсөтүлөт. Толук база институттун Google Таблицасында сакталат.',
      title: 'ЧОББИ Администрациясынын кабинети',
      logout: 'Чыгуу',
      mDepts: 'Окуу багыттары',
      mCourses: 'Каталогдогу жалпы курстар',
      mLive: 'Ачык онлайн курстар',
      mLocal: 'Бул түзмөктөгү жыйынтыктар',
      qJournal: 'Электрондук журнал',
      qJournalDesc: 'Катышуу, жүктөм жана экзамендерди көзөмөлдөө.',
      qVerify: 'Сертификат текшерүү',
      qVerifyDesc: 'Номер же QR-код аркылуу сертификаттын аныктыгын текшерүү.',
      qMonitor: 'Райондук мониторинг',
      qMonitorDesc: 'Райондор боюнча курстардын аткарылышы жана рейтинги.',
      qOpen: 'Ачуу →',
      regTitle: 'Жергиликтүү жыйынтыктар реестри',
      exportCsv: 'Отчётту жүктөө (CSV)',
      printBtn: 'Басып чыгаруу',
      colName: 'Аты-жөнү',
      colCourse: 'Курс / Тест',
      colScore: 'Балл',
      colStatus: 'Статус',
      colDate: 'Датасы',
      empty: 'Бул түзмөктө азырынча сакталган тест жыйынтыктары жок.'
    };

    if (!unlocked) {
      mount.innerHTML =
        '<section class="wrap portal-section">' +
          '<div class="portal-card admin-gate-box">' +
            '<h2 style="margin-top:0">' + esc(t.gateTitle) + '</h2>' +
            '<p class="ais-note" style="margin-top:0">' + esc(t.gateLead) + '</p>' +
            '<form id="adminGateForm">' +
              '<label style="display:block;margin-bottom:12px"><span>' + esc(t.codeLabel) + '</span>' +
              '<input id="adminCodeInput" type="password" placeholder="2026" required style="width:100%;margin-top:6px"></label>' +
              '<div id="adminGateErr" style="color:#9b1c1c;font-weight:700;margin-bottom:10px"></div>' +
              '<button type="submit" class="button primary">' + esc(t.unlockBtn) + '</button>' +
            '</form>' +
          '</div>' +
        '</section>';
      document.getElementById('adminGateForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var val = (document.getElementById('adminCodeInput').value || '').trim();
        if (val === ADMIN_CODE_DEFAULT || val === 'CHOBBI-ADMIN') {
          sessionStorage.setItem(ADMIN_AUTH_KEY, '1');
          renderAdminPanel(mount);
        } else {
          document.getElementById('adminGateErr').textContent = t.wrongCode;
        }
      });
      return;
    }

    var stats = collectLocalStats();
    var rowsHtml = stats.rows.length
      ? stats.rows.map(function (r) {
          return '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.course) + '</td><td><strong>' + esc(r.score) + '</strong></td>' +
            '<td><span class="role-badge ' + (r.passed ? 'ok' : 'bad') + '">' + esc(r.status) + '</span></td><td>' + esc(r.date) + '</td></tr>';
        }).join('')
      : '<tr><td colspan="5">' + esc(t.empty) + '</td></tr>';

    mount.innerHTML =
      '<section class="wrap portal-section">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">' +
          '<h2 style="margin:0">' + esc(t.title) + '</h2>' +
          '<button type="button" class="button secondary" id="adminLogoutBtn">' + esc(t.logout) + '</button>' +
        '</div>' +
        '<div class="role-metrics">' +
          '<div class="role-metric-card"><div class="role-metric-val">' + esc(stats.deptCount) + '</div><div class="role-metric-lbl">' + esc(t.mDepts) + '</div></div>' +
          '<div class="role-metric-card alt"><div class="role-metric-val">' + esc(stats.courseCount) + '</div><div class="role-metric-lbl">' + esc(t.mCourses) + '</div></div>' +
          '<div class="role-metric-card warm"><div class="role-metric-val">' + esc(stats.liveCount) + '</div><div class="role-metric-lbl">' + esc(t.mLive) + '</div></div>' +
          '<div class="role-metric-card"><div class="role-metric-val">' + esc(stats.rows.length) + '</div><div class="role-metric-lbl">' + esc(t.mLocal) + '</div></div>' +
        '</div>' +
        '<div class="role-grid">' +
          '<div class="role-quick-card"><h3>' + esc(t.qJournal) + '</h3><p>' + esc(t.qJournalDesc) + '</p><a class="button secondary" href="journal.html">' + esc(t.qOpen) + '</a></div>' +
          '<div class="role-quick-card"><h3>' + esc(t.qVerify) + '</h3><p>' + esc(t.qVerifyDesc) + '</p><a class="button secondary" href="verify.html">' + esc(t.qOpen) + '</a></div>' +
          '<div class="role-quick-card"><h3>' + esc(t.qMonitor) + '</h3><p>' + esc(t.qMonitorDesc) + '</p><a class="button secondary" href="index.html#training-monitoring">' + esc(t.qOpen) + '</a></div>' +
        '</div>' +
        '<div class="portal-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">' +
            '<h3 style="margin:0">' + esc(t.regTitle) + '</h3>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="button secondary" id="adminExportBtn">' + esc(t.exportCsv) + '</button>' +
              '<button type="button" class="button secondary" id="adminPrintBtn">' + esc(t.printBtn) + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="role-table-wrap"><table class="role-table"><thead><tr>' +
            '<th>' + esc(t.colName) + '</th><th>' + esc(t.colCourse) + '</th><th>' + esc(t.colScore) + '</th><th>' + esc(t.colStatus) + '</th><th>' + esc(t.colDate) + '</th>' +
          '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>' +
          '<p class="ais-note" style="margin-top:12px">' + esc(t.note) + '</p>' +
        '</div>' +
      '</section>';

    document.getElementById('adminLogoutBtn').addEventListener('click', function () {
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
      renderAdminPanel(mount);
    });
    document.getElementById('adminPrintBtn').addEventListener('click', function () { global.print(); });
    document.getElementById('adminExportBtn').addEventListener('click', function () {
      var csv = '\uFEFF' + [t.colName, t.colCourse, t.colScore, t.colStatus, t.colDate].join(',') + '\n' +
        stats.rows.map(function (r) {
          return [r.name, r.course, r.score, r.status, r.date].map(function (v) {
            return '"' + String(v || '').replace(/"/g, '""') + '"';
          }).join(',');
        }).join('\n');
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'chobbi-admin-report.csv';
      a.click();
    });
  }

  function renderTrainerPanel(mount) {
    var lang = getLang();
    var profile = readJSON(TRAINER_PROFILE_KEY, { name: '', dept: '', subject: '', roleTitle: '' });
    var stats = collectLocalStats();

    var t = lang === 'ru' ? {
      title: 'Кабинет тренера ЧОИО',
      lead: 'Рабочее пространство преподавателей и тренеров Чуйского областного института образования: журнал, учебные модули и мониторинг слушателей.',
      nameLbl: 'ФИО тренера',
      deptLbl: 'Кафедра / Отдел ЧОИО',
      subjLbl: 'Преподаваемый предмет / направление',
      roleLbl: 'Должность',
      saveBtn: 'Сохранить профиль тренера',
      savedMsg: 'Профиль тренера сохранён.',
      qJournalTitle: 'Электронный журнал тренера',
      qJournalDesc: 'Учёт посещаемости слушателей, учебной нагрузки и экзаменов.',
      qJournalBtn: 'Открыть журнал →',
      qCoursesTitle: 'Учебные материалы и 21 курс',
      qCoursesDesc: 'Просмотр лекций, методик, практических заданий и тестов по направлениям.',
      qCoursesBtn: 'Открыть курсы →',
      qTestTitle: 'Диагностический тест уровня (51%+)',
      qTestDesc: 'Пробный тест с веб-камерой и выдачей справки для слушателей.',
      qTestBtn: 'Открыть тест →',
      qMonTitle: 'Мониторинг и рейтинг районов',
      qMonDesc: 'Сводка прохождения курсов школьными учителями по районам.',
      qMonBtn: 'Смотреть мониторинг →'
    } : {
      title: 'ЧОББИ тренеринин жеке кабинети',
      lead: 'Чүй облустук билим берүү институтунда иштеген тренерлер жана окутуучулар үчүн жумушчу бөлүм: журнал, окуу модулдары жана угуучулардын мониторинги.',
      nameLbl: 'Тренердин аты-жөнү',
      deptLbl: 'ЧОББИ кафедрасы / бөлүмү',
      subjLbl: 'Окуткан предмети / багыты',
      roleLbl: 'Кызматы',
      saveBtn: 'Тренер профилин сактоо',
      savedMsg: 'Тренердин профили сакталды.',
      qJournalTitle: 'Тренердин электрондук журналы',
      qJournalDesc: 'Угуучулардын катышуусун, окуу жүктөмүн жана экзамендерди жүргүзүү.',
      qJournalBtn: 'Журналды ачуу →',
      qCoursesTitle: 'Окуу материалдары (' + stats.courseCount + ' курс)',
      qCoursesDesc: 'Багыттар боюнча лекцияларды, усулдук колдонмолорду жана тесттерди көрүү.',
      qCoursesBtn: 'Курстарды ачуу →',
      qTestTitle: 'Деңгээл аныктоочу тест (51%+)',
      qTestDesc: 'Угуучулар үчүн веб-камера көзөмөлү бар тест жана справка берүү үлгүсү.',
      qTestBtn: 'Тестти көрүү →',
      qMonTitle: 'Райондук мониторинг жана рейтинг',
      qMonDesc: 'Мектеп мугалимдеринин (угуучулардын) курстардан өтүү статистикасы.',
      qMonBtn: 'Мониторингди көрүү →'
    };

    mount.innerHTML =
      '<section class="wrap portal-section">' +
        '<div class="section-head"><h2 style="margin-top:0">' + esc(t.title) + '</h2><p>' + esc(t.lead) + '</p></div>' +
        '<form id="trainerProfileForm" class="portal-card" style="margin-bottom:18px">' +
          '<div class="field-grid">' +
            '<label><span>' + esc(t.nameLbl) + '</span><input id="tName" required value="' + esc(profile.name) + '"></label>' +
            '<label><span>' + esc(t.deptLbl) + '</span><input id="tDept" required value="' + esc(profile.dept) + '"></label>' +
            '<label><span>' + esc(t.subjLbl) + '</span><input id="tSubj" value="' + esc(profile.subject) + '"></label>' +
            '<label><span>' + esc(t.roleLbl) + '</span><input id="tRole" value="' + esc(profile.roleTitle) + '"></label>' +
          '</div>' +
          '<div class="portal-actions"><button class="button primary" type="submit">' + esc(t.saveBtn) + '</button><p id="trainerStatus" role="status"></p></div>' +
        '</form>' +
        '<div class="role-grid">' +
          '<div class="role-quick-card"><h3>' + esc(t.qJournalTitle) + '</h3><p>' + esc(t.qJournalDesc) + '</p><a class="button primary" href="journal.html">' + esc(t.qJournalBtn) + '</a></div>' +
          '<div class="role-quick-card"><h3>' + esc(t.qCoursesTitle) + '</h3><p>' + esc(t.qCoursesDesc) + '</p><a class="button secondary" href="index.html#directions">' + esc(t.qCoursesBtn) + '</a></div>' +
          '<div class="role-quick-card"><h3>' + esc(t.qTestTitle) + '</h3><p>' + esc(t.qTestDesc) + '</p><a class="button secondary" href="courses/12-zhyldyk-okuu.html">' + esc(t.qTestBtn) + '</a></div>' +
          '<div class="role-quick-card"><h3>' + esc(t.qMonTitle) + '</h3><p>' + esc(t.qMonDesc) + '</p><a class="button secondary" href="index.html#training-monitoring">' + esc(t.qMonBtn) + '</a></div>' +
        '</div>' +
      '</section>';

    document.getElementById('trainerProfileForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var next = {
        name: (document.getElementById('tName').value || '').trim(),
        dept: (document.getElementById('tDept').value || '').trim(),
        subject: (document.getElementById('tSubj').value || '').trim(),
        roleTitle: (document.getElementById('tRole').value || '').trim()
      };
      localStorage.setItem(TRAINER_PROFILE_KEY, JSON.stringify(next));
      document.getElementById('trainerStatus').textContent = t.savedMsg;
    });
  }

  function initRoleCabinets() {
    var tabs = document.querySelectorAll('.role-tab[data-role]');
    var panels = {
      admin: document.getElementById('role-panel-admin'),
      teacher: document.getElementById('role-panel-teacher'),
      listener: document.getElementById('role-panel-listener')
    };
    if (!tabs.length || !panels.listener) return;

    function updateTabLabels() {
      var lang = getLang();
      var labels = lang === 'ru' ? {
        admin: ['🏛 Администрация', 'Мониторинг, журнал и отчёты'],
        teacher: ['👩‍🏫 Тренеры', 'Тренеры ЧОИО: журнал и курсы'],
        listener: ['🎓 Слушатели', 'Учителя школ: АИС профиль, курсы и сертификат']
      } : {
        admin: ['🏛 Администрация', 'Мониторинг, журнал жана отчёттор'],
        teacher: ['👩‍🏫 Тренерлер', 'ЧОББИде иштеген тренерлер: журнал, курстар'],
        listener: ['🎓 Угуучулар', 'Мектеп мугалимдери: АИС профили, курстар, сертификат']
      };
      tabs.forEach(function (btn) {
        var r = btn.getAttribute('data-role');
        if (labels[r]) {
          btn.querySelector('.role-tab-title').textContent = labels[r][0];
          btn.querySelector('.role-tab-sub').textContent = labels[r][1];
        }
      });
    }

    function activateRole(role) {
      var active = panels[role] ? role : 'listener';
      tabs.forEach(function (btn) {
        btn.setAttribute('aria-selected', btn.getAttribute('data-role') === active ? 'true' : 'false');
      });
      Object.keys(panels).forEach(function (key) {
        if (panels[key]) panels[key].hidden = (key !== active);
      });
      if (active === 'admin' && panels.admin) renderAdminPanel(panels.admin);
      if (active === 'teacher' && panels.teacher) renderTrainerPanel(panels.teacher);
    }

    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activateRole(btn.getAttribute('data-role'));
      });
    });

    document.querySelectorAll('.languages button').forEach(function (langBtn) {
      langBtn.addEventListener('click', function () {
        setTimeout(function () {
          updateTabLabels();
          var sel = document.querySelector('.role-tab[aria-selected="true"]');
          if (sel) activateRole(sel.getAttribute('data-role'));
        }, 20);
      });
    });

    var urlRole = new URLSearchParams(global.location.search).get('role');
    updateTabLabels();
    activateRole(panels[urlRole] ? urlRole : 'listener');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRoleCabinets);
  } else {
    initRoleCabinets();
  }
})(window);
