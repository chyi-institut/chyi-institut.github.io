(function (global) {
  'use strict';

  var ADMIN_CODE_DEFAULT = '2026';
  var ADMIN_AUTH_KEY = 'chyi_admin_unlocked';
  var LISTENER_PROFILE_KEY = 'chyi_listener_profile';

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
    var listenerProfile = readJSON(LISTENER_PROFILE_KEY, null);
    var rows = [];

    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (!k) continue;
      if (k.indexOf('altynkazyk12_') === 0 || k.indexOf('chyi_course_prog_') === 0) {
        var val = readJSON(k, null);
        if (val && val.proctorResult) {
          rows.push({
            name: (portalProfile && portalProfile.name) || (listenerProfile && listenerProfile.name) || 'Угуучу',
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
      listenerProfile: listenerProfile,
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

  function renderListenerPanel(mount) {
    var lang = getLang();
    var profile = readJSON(LISTENER_PROFILE_KEY, { name: '', org: '', direction: '', contact: '' });
    var stats = collectLocalStats();

    var t = lang === 'ru' ? {
      title: 'Кабинет слушателя',
      lead: 'Заполните данные слушателя, пройдите диагностический тест уровня и отслеживайте свои справки и сертификаты.',
      nameLbl: 'ФИО слушателя',
      orgLbl: 'Школа / Учреждение',
      dirLbl: 'Направление / Предмет',
      contactLbl: 'Телефон или Email',
      saveBtn: 'Сохранить данные',
      savedMsg: 'Данные слушателя сохранены.',
      testCardTitle: 'Диагностический тест уровня (51%+)',
      testCardDesc: 'Онлайн-тест с камерой для определения уровня и получения официальной справки.',
      testBtn: 'Пройти тест уровня →',
      coursesCardTitle: 'Онлайн-курсы института',
      coursesCardDesc: 'Откройте направления обучения и выберите нужный курс.',
      coursesBtn: 'Выбрать курс →',
      resultsTitle: 'Мои результаты и справки',
      empty: 'Вы ещё не проходили тестирование на этом устройстве.'
    } : {
      title: 'Угуучунун жеке кабинети',
      lead: 'Угуучунун маалыматын толтуруп, деңгээл аныктоочу тесттен өтүңүз жана справка, сертификаттарыңызды көзөмөлдөңүз.',
      nameLbl: 'Угуучунун аты-жөнү',
      orgLbl: 'Мектеп / Мекеме',
      dirLbl: 'Багыт / Предмет',
      contactLbl: 'Телефон же Email',
      saveBtn: 'Маалыматты сактоо',
      savedMsg: 'Угуучунун маалыматы сакталды.',
      testCardTitle: 'Деңгээл аныктоочу тест (51%+)',
      testCardDesc: 'Веб-камера көзөмөлү менен онлайн-тест тапшырып, расмий справка алыңыз.',
      testBtn: 'Тестти тапшыруу →',
      coursesCardTitle: 'Институттун онлайн курстары',
      coursesCardDesc: 'Окуу багыттарын ачып, өзүңүзгө керектүү курсту тандаңыз.',
      coursesBtn: 'Курс тандоо →',
      resultsTitle: 'Менин жыйынтыктарым жана справкаларым',
      empty: 'Бул түзмөктө азырынча тест тапшырыла элек.'
    };

    var resHtml = stats.rows.length
      ? stats.rows.map(function (r) {
          return '<div class="role-quick-card">' +
            '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center">' +
              '<strong>' + esc(r.course) + '</strong>' +
              '<span class="role-badge ' + (r.passed ? 'ok' : 'bad') + '">' + esc(r.score) + '</span>' +
            '</div>' +
            '<p>' + esc(r.status + ' · ' + r.date) + '</p>' +
            '<a class="button secondary" href="courses/12-zhyldyk-okuu.html">' + esc(t.testBtn) + '</a>' +
          '</div>';
        }).join('')
      : '<div class="portal-card"><p style="margin:0">' + esc(t.empty) + '</p></div>';

    mount.innerHTML =
      '<section class="wrap portal-section">' +
        '<div class="section-head"><h2 style="margin-top:0">' + esc(t.title) + '</h2><p>' + esc(t.lead) + '</p></div>' +
        '<form id="listenerProfileForm" class="portal-card" style="margin-bottom:18px">' +
          '<div class="field-grid">' +
            '<label><span>' + esc(t.nameLbl) + '</span><input id="lName" required value="' + esc(profile.name) + '"></label>' +
            '<label><span>' + esc(t.orgLbl) + '</span><input id="lOrg" required value="' + esc(profile.org) + '"></label>' +
            '<label><span>' + esc(t.dirLbl) + '</span><input id="lDir" value="' + esc(profile.direction) + '"></label>' +
            '<label><span>' + esc(t.contactLbl) + '</span><input id="lContact" value="' + esc(profile.contact) + '"></label>' +
          '</div>' +
          '<div class="portal-actions"><button class="button primary" type="submit">' + esc(t.saveBtn) + '</button><p id="listenerStatus" role="status"></p></div>' +
        '</form>' +
        '<div class="role-grid">' +
          '<div class="role-quick-card"><h3>' + esc(t.testCardTitle) + '</h3><p>' + esc(t.testCardDesc) + '</p><a class="button primary" href="courses/12-zhyldyk-okuu.html">' + esc(t.testBtn) + '</a></div>' +
          '<div class="role-quick-card"><h3>' + esc(t.coursesCardTitle) + '</h3><p>' + esc(t.coursesCardDesc) + '</p><a class="button secondary" href="index.html#directions">' + esc(t.coursesBtn) + '</a></div>' +
        '</div>' +
        '<h3>' + esc(t.resultsTitle) + '</h3>' +
        '<div class="role-grid">' + resHtml + '</div>' +
      '</section>';

    document.getElementById('listenerProfileForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var next = {
        name: (document.getElementById('lName').value || '').trim(),
        org: (document.getElementById('lOrg').value || '').trim(),
        direction: (document.getElementById('lDir').value || '').trim(),
        contact: (document.getElementById('lContact').value || '').trim()
      };
      localStorage.setItem(LISTENER_PROFILE_KEY, JSON.stringify(next));
      document.getElementById('listenerStatus').textContent = t.savedMsg;
    });
  }

  function initRoleCabinets() {
    var tabs = document.querySelectorAll('.role-tab[data-role]');
    var panels = {
      admin: document.getElementById('role-panel-admin'),
      teacher: document.getElementById('role-panel-teacher'),
      listener: document.getElementById('role-panel-listener')
    };
    if (!tabs.length || !panels.teacher) return;

    function updateTabLabels() {
      var lang = getLang();
      var labels = lang === 'ru' ? {
        admin: ['🏛 Администрация', 'Мониторинг, журнал и отчёты'],
        teacher: ['👩‍🏫 Учителя', 'Профиль АИС, 20 курсов и сертификат'],
        listener: ['🎓 Слушатели', 'Тест уровня, справка и обучение']
      } : {
        admin: ['🏛 Администрация', 'Мониторинг, журнал жана отчёттор'],
        teacher: ['👩‍🏫 Мугалимдер', 'АИС профили, 20 курс жана сертификат'],
        listener: ['🎓 Угуучулар', 'Деңгээл тести, справка жана окуу']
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
      var active = panels[role] ? role : 'teacher';
      tabs.forEach(function (btn) {
        btn.setAttribute('aria-selected', btn.getAttribute('data-role') === active ? 'true' : 'false');
      });
      Object.keys(panels).forEach(function (key) {
        if (panels[key]) panels[key].hidden = (key !== active);
      });
      if (active === 'admin' && panels.admin) renderAdminPanel(panels.admin);
      if (active === 'listener' && panels.listener) renderListenerPanel(panels.listener);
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
    activateRole(panels[urlRole] ? urlRole : 'teacher');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRoleCabinets);
  } else {
    initRoleCabinets();
  }
})(window);
