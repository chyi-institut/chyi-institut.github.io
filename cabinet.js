(function () {
  const form = document.querySelector('#profile-form');
  const status = document.querySelector('#profile-status');
  const list = document.querySelector('#course-list');
  const count = document.querySelector('#course-count');
  const certificate = document.querySelector('#certificate');
  const importStatus = document.querySelector('#import-status');
  const fields = {
    name: document.querySelector('#profile-name'),
    pin: document.querySelector('#profile-pin'),
    district: document.querySelector('#profile-district'),
    gender: document.querySelector('#profile-gender'),
    school: document.querySelector('#profile-school'),
    subject: document.querySelector('#profile-subject'),
    email: document.querySelector('#profile-email'),
  };
  let selectedCourseId = '';
  let profileMessage = '';

  function fillSelect(select, options, placeholder) {
    const current = select.value;
    select.replaceChildren(new Option(placeholder, ''));
    for (const option of options) select.add(option);
    if ([...select.options].some((option) => option.value === current)) select.value = current;
  }

  function fillProfileChoices() {
    const { districts, t, lang } = window.CHYI;
    fillSelect(
      fields.district,
      districts.map((item) => new Option(item[lang()], item.id)),
      t('choose'),
    );
    const subjects = (window.CHYI_DEPARTMENTS || []).flatMap((department) => department.courses);
    fillSelect(
      fields.subject,
      subjects.map((course) => new Option(course.title[lang()], course.id)),
      t('choose'),
    );
  }

  function applyProfile(profile) {
    fields.name.value = profile.name || '';
    if (fields.pin) fields.pin.value = profile.pin || '';
    if (fields.gender) {
      const pin = fields.pin ? window.CHYI.normalizePin(fields.pin.value) : '';
      fields.gender.value = profile.gender === 'f' || profile.gender === 'm' ? profile.gender : (/^[12]\d{13}$/.test(pin) ? (pin[0] === '1' ? 'f' : 'm') : '');
    }
    fields.district.value = profile.district || '';
    fields.school.value = profile.school || '';
    fields.subject.value = profile.subject || '';
    fields.email.value = profile.email || '';
  }

  function readForm() {
    return {
      name: fields.name.value.trim(),
      pin: fields.pin ? window.CHYI.normalizePin(fields.pin.value) : '',
      district: fields.district.value,
      gender: fields.gender ? fields.gender.value : undefined,
      school: fields.school.value.trim(),
      subject: fields.subject.value,
      email: fields.email.value.trim(),
    };
  }

  function renderCourses() {
    const { liveCourses, loadProgress, t, lang } = window.CHYI;
    const courses = liveCourses();
    const progress = loadProgress();
    count.textContent = `${t('courseCount')}: ${courses.length}`;
    list.replaceChildren(...courses.map((course) => {
      const record = progress[course.id] || {};
      const state = record.status || 'not_started';
      const card = document.createElement('article');
      card.className = 'tracker-card';
      card.dataset.course = course.id;

      const heading = document.createElement('h3');
      heading.textContent = course.title[lang()];

      const actions = document.createElement('div');
      actions.className = 'tracker-actions';

      const open = document.createElement('a');
      open.className = 'button secondary';
      open.href = window.CHYI.buildCourseLink ? window.CHYI.buildCourseLink(course.href) : window.CHYI.withLang(course.href);
      open.target = '_blank';
      open.rel = 'noopener';
      open.textContent = t('openCourse');

      const group = document.createElement('div');
      group.className = 'status-switch';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', t('statusLabel'));
      for (const [value, key] of [['not_started', 'statusNotStarted'], ['in_progress', 'statusInProgress'], ['completed', 'statusCompleted']]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.status = value;
        button.textContent = t(key);
        button.setAttribute('aria-pressed', String(state === value));
        group.append(button);
      }

      const preview = document.createElement('button');
      preview.type = 'button';
      preview.className = 'button primary';
      preview.dataset.preview = course.id;
      preview.textContent = t('showCert');

      actions.append(open, group, preview);
      card.append(heading, actions);

      if (record.certificateId) {
        const idLine = document.createElement('p');
        idLine.className = 'tracker-id';
        idLine.textContent = `${t('certIdLabel')} ${record.certificateId}`;
        card.append(idLine);
      }
      return card;
    }));
  }

  const CERT_PROGRAMS = {
    'pre-military': { ky: 'Аскерге чейинки даярдык предметин окутуунун теориясы жана методикасы', ru: 'Теория и методика преподавания допризывной подготовки молодёжи' },
    bashtalgyych: { ky: 'Башталгыч класстарда окутуунун теориясы жана методикасы', ru: 'Теория и методика обучения в начальных классах' },
    preschool: { ky: 'Мектепке чейинки билим берүүнүн жана тарбиялоонун теориясы жана методикасы', ru: 'Теория и методика дошкольного воспитания и развития детей' },
    inclusion: { ky: 'Инклюзивдик билим берүүнүн теориясы жана методикасы', ru: 'Теория и методика инклюзивного образования' },
    libraries: { ky: 'Мектеп китепкана ишинин теориясы, эсеби жана методикасы', ru: 'Теория, учёт и методика работы школьной библиотеки' },
  };

  function certProgram(course, language) {
    const preset = CERT_PROGRAMS[course.id];
    if (preset) return preset[language] || preset.ky;
    const title = course.title[language] || course.title.ky;
    return language === 'ru'
      ? `Теория и методика преподавания предмета „${title}“`
      : `${title} предметин окутуунун теориясы жана методикасы`;
  }

  function numericDate(iso) {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    return match ? `${match[3]}.${match[2]}.${match[1]}` : String(iso || '');
  }

  function renderCertificate() {
    const course = window.CHYI.courseById(selectedCourseId);
    if (!course) {
      certificate.hidden = true;
      return;
    }
    const progress = window.CHYI.loadProgress()[course.id] || {};
    const completed = progress.status === 'completed' && progress.certificateId;
    const profile = window.CHYI.loadProfile();
    const language = window.CHYI.lang();
    certificate.hidden = false;
    certificate.dataset.preview = completed ? 'false' : 'true';
    certificate.querySelector('[data-cert="name"]').textContent = profile.name || '—';
    certificate.querySelector('[data-cert="course"]').textContent = course.title[language];
    const maskedPin = window.CHYI.maskPin(profile.pin);
    const { t } = window.CHYI;
    const hours = Number(course.hours) || 72;
    const program = certProgram(course, language);
    certificate.querySelector('[data-cert="course"]').textContent = `«${program}»`;
    const lead = certificate.querySelector('[data-cert="lead"]');
    lead.textContent = t('certLead');
    lead.hidden = !lead.textContent;
    certificate.querySelector('[data-cert="text"]').textContent = t('certText').replace('{hours}', String(hours));
    certificate.querySelector('[data-cert="director"]').textContent = t('certDirectorName');
    const startIso = progress.started && progress.started !== progress.date ? progress.started : '';
    certificate.querySelector('[data-cert="start"]').textContent = completed && startIso ? numericDate(startIso) : '';
    certificate.querySelector('[data-cert="date"]').textContent = completed ? numericDate(progress.date) : '';
    certificate.querySelector('[data-cert="id"]').textContent = completed ? progress.certificateId : '';
    const note = certificate.querySelector('[data-cert="note"]');
    note.hidden = Boolean(completed);
    const print = certificate.querySelector('#print-certificate');
    print.disabled = !completed;
    const link = certificate.querySelector('#certificate-qr');
    const frame = link.querySelector('.qr-frame');
    frame.replaceChildren();
    if (!completed) {
      link.removeAttribute('href');
      link.removeAttribute('data-verify-url');
      return;
    }
    const record = {
      id: progress.certificateId,
      name: profile.name,
      courseId: course.id,
      issued: progress.date || window.CHYI.todayIso(),
      district: profile.district,
      school: profile.school,
      subject: profile.subject,
      email: profile.email,
      pin: maskedPin,
    };
    const absolute = window.CHYI.verifyUrl(record);
    const local = new URL(absolute);
    link.href = `verify.html${local.search}`;
    link.dataset.verifyUrl = absolute;
    try {
      frame.innerHTML = window.CHYI_QR.svg(absolute);
      const svg = frame.querySelector('svg');
      if (svg) svg.setAttribute('aria-label', window.CHYI.t('qrCaption'));
    } catch {
      frame.textContent = 'QR';
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const profile = readForm();
    if (fields.gender && !profile.gender && /^[12]\d{13}$/.test(profile.pin || '')) {
      profile.gender = profile.pin[0] === '1' ? 'f' : 'm';
      fields.gender.value = profile.gender;
    }
    if (fields.gender && !profile.gender) {
      profileMessage = '';
      status.textContent = window.CHYI.t('genderRequired');
      fields.gender.focus();
      return;
    }
    if (!profile.name || !profile.district || !profile.school || !profile.subject) {
      profileMessage = 'profileInvalid';
      status.textContent = window.CHYI.t(profileMessage);
      return;
    }
    const savedProfile = window.CHYI.loadProfile();
    const startingNewProfile = Boolean(window.CHYI_CABINET_NEW_REGISTRATION);
    const legacyUnchanged = !startingNewProfile && Boolean(savedProfile.name) && profile.pin === savedProfile.pin;
    if (!legacyUnchanged && !window.CHYI.isStrictPin(profile.pin)) {
      profileMessage = '';
      status.textContent = window.CHYI.lang() === 'ru'
        ? 'Неверный ПИН: 14 цифр, начинается с 1 или 2, затем дата рождения (ДДММГГГГ). Проверьте ПИН-код по документу.'
        : 'ПИН туура эмес: 14 цифра, 1 же 2 менен башталат, андан кийин туулган күнүңүз (ККААЖЖЖЖ). ПИН-кодду документиңизден текшерип жазыңыз.';
      if (fields.pin) fields.pin.focus();
      return;
    }
    if (profile.pin && !window.CHYI.isValidPin(profile.pin)) {
      profileMessage = 'pinInvalid';
      status.textContent = window.CHYI.t(profileMessage);
      if (fields.pin) fields.pin.focus();
      return;
    }
    if (profile.pin && (window.CHYI_PIN_CHECK_URL || window.AIS_MUGALIM_VERIFY_URL)) {
      status.textContent = window.CHYI.t('pinChecking');
      try {
        const check = await window.CHYI.verifyPinRemote(profile.pin);
        if (!check.allowed) {
          profileMessage = 'pinNotAllowed';
          status.textContent = window.CHYI.t(profileMessage);
          if (fields.pin) fields.pin.focus();
          return;
        }
        if (check.profile) {
          if (!profile.name && check.profile.name) profile.name = String(check.profile.name);
          if (!profile.school && check.profile.school) profile.school = String(check.profile.school);
          if (!profile.district && check.profile.district) profile.district = String(check.profile.district);
          applyProfile(profile);
        }
      } catch {
        profileMessage = 'pinCheckError';
        status.textContent = window.CHYI.t(profileMessage);
        return;
      }
    }
    const switchingProfile = Boolean(window.CHYI_CABINET_NEW_REGISTRATION);
    if (switchingProfile) {
      cabinetArchiveCurrent();
      const archive = cabinetJson('chyi_cabinet_accounts_v1', {});
      if (archive[profile.pin]) {
        cabinetRestore(archive[profile.pin], profile.pin);
        location.reload();
        return;
      }
      window.CHYI.saveProgress({});
      window.CHYI.saveBatch([]);
    } else {
      const before = window.CHYI.loadProfile();
      if (before.pin && profile.pin && before.pin !== profile.pin) {
        // Keep a copy of the previous profile and its cabinet data before changing identity.
        cabinetArchiveCurrent();
      }
    }
    window.CHYI.saveProfile(profile);
    cabinetRemember(profile);
    if (switchingProfile) {
      window.CHYI_CABINET_NEW_REGISTRATION = false;
      location.reload();
      return;
    }
    cabinetRenderAccess();
    if (fields.pin) fields.pin.value = profile.pin;
    profileMessage = 'saved';
    status.textContent = window.CHYI.t(profileMessage);
    renderCourses();
    if (selectedCourseId) renderCertificate();
  });

  list.addEventListener('click', (event) => {
    const statusButton = event.target.closest('[data-status]');
    const previewButton = event.target.closest('[data-preview]');
    const card = event.target.closest('[data-course]');
    if (!card) return;
    const courseId = card.dataset.course;
    if (statusButton) {
      const progress = window.CHYI.loadProgress();
      const current = progress[courseId] || {};
      const next = statusButton.dataset.status;
      const record = { ...current, status: next };
      if (next === 'in_progress' && !record.started) record.started = window.CHYI.todayIso();
      if (next === 'completed') {
        if (!record.certificateId) record.certificateId = window.CHYI.makeId(courseId);
        if (!record.date) record.date = window.CHYI.todayIso();
      }
      progress[courseId] = record;
      window.CHYI.saveProgress(progress);
      renderCourses();
      if (selectedCourseId === courseId) renderCertificate();
      return;
    }
    if (previewButton) {
      selectedCourseId = courseId;
      renderCertificate();
      certificate.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  document.querySelector('#print-certificate').addEventListener('click', () => {
    if (!document.querySelector('#print-certificate').disabled) window.print();
  });

  document.querySelector('#export-csv').addEventListener('click', () => {
    const profile = window.CHYI.loadProfile();
    const progress = window.CHYI.loadProgress();
    const colCount = window.CHYI.CSV_HEADERS.length;
    const rows = [];
    for (const course of window.CHYI.liveCourses()) {
      const record = progress[course.id];
      if (!record || (record.status !== 'completed' && record.status !== 'in_progress')) continue;
      rows.push([
        profile.name,
        window.CHYI.districtLabel(profile.district),
        profile.school,
        window.CHYI.courseTitle(profile.subject),
        profile.email,
        course.title[window.CHYI.lang()],
        window.CHYI.t(record.status === 'completed' ? 'statusCompleted' : 'statusInProgress'),
        record.status === 'completed' ? (record.certificateId || '') : '',
        record.date || '',
        profile.pin || '',
      ]);
    }
    for (const extra of window.CHYI.loadBatch()) {
      const cells = extra.slice(0, colCount);
      while (cells.length < colCount) cells.push('');
      rows.push(cells);
    }
    if (rows.length === 0) {
      rows.push([
        profile.name,
        window.CHYI.districtLabel(profile.district),
        profile.school,
        window.CHYI.courseTitle(profile.subject),
        profile.email,
        '',
        '',
        '',
        '',
        profile.pin || '',
      ]);
    }
    window.CHYI.downloadCsv('chyi-kurs-otchet.csv', window.CHYI.toCsv(rows));
  });

  document.querySelector('#import-csv').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const table = window.CHYI.parseCsv(await file.text());
    const header = (table[0] || []).map((cell) => cell.trim());
    const core = window.CHYI.CORE_CSV_HEADERS || window.CHYI.CSV_HEADERS.slice(0, 9);
    const colCount = window.CHYI.CSV_HEADERS.length;
    const matches = core.every((name, index) => header[index] === name);
    if (!matches) {
      importStatus.textContent = window.CHYI.t('importError');
      return;
    }
    const rows = table.slice(1).map((row) => {
      const cells = row.slice(0, colCount);
      while (cells.length < colCount) cells.push('');
      return cells.map((cell) => cell.trim());
    });
    window.CHYI.saveBatch(rows);
    importStatus.textContent = `${window.CHYI.t('imported')}: ${rows.length}`;
  });


  function cabinetJson(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || 'null');
      return value && typeof value === 'object' ? value : fallback;
    } catch { return fallback; }
  }
  function cabinetArchiveCurrent() {
    const current = window.CHYI.loadProfile();
    const id = current.pin || current.email || current.name;
    if (!id) return;
    const archive = cabinetJson('chyi_cabinet_accounts_v1', {});
    archive[id] = {
      profile: cabinetJson(window.CHYI.PROFILE_KEY, current),
      progress: window.CHYI.loadProgress(),
      batch: window.CHYI.loadBatch()
    };
    localStorage.setItem('chyi_cabinet_accounts_v1', JSON.stringify(archive));
  }
  function cabinetRestore(entry) {
    localStorage.setItem(window.CHYI.PROFILE_KEY, JSON.stringify(entry.profile || {}));
    window.CHYI.saveProgress(entry.progress || {});
    window.CHYI.saveBatch(entry.batch || []);
    cabinetRemember(entry.profile || {});
  }
  function cabinetRemember(profile) {
    try {
      const previous = cabinetJson('chyi_pin_auth_v1', null);
      const pin = window.CHYI.normalizePin(profile.pin);
      if (previous && previous.pin && previous.pin !== pin) {
        cabinetClearCourseSessions();
      }
      localStorage.removeItem('chyi_pin_logged_out_v1');
      localStorage.setItem('chyi_pin_auth_v1', JSON.stringify({
        active:true, pin, name:profile.name || '', school:profile.school || '',
        district:profile.district || '', subject:profile.subject || '',
        email:profile.email || '', account:pin || profile.email || ''
      }));
      if (pin) localStorage.setItem('chyi_pin_last_v1', pin);
    } catch { /* The saved cabinet profile remains available. */ }
  }
  function cabinetClearCourseSessions() {
    localStorage.setItem('chyi_pin_logout_generation_v1', String(Date.now()) + '-' + Math.random().toString(36).slice(2));
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && (key.endsWith(':pinremember') || key.endsWith(':pinremember-generation'))) localStorage.removeItem(key);
    }
    localStorage.removeItem('chyi_pin_auth_v1');
  }

  const cabinetPanel = document.querySelector('#role-panel-listener');
  const cabinetGate = document.createElement('section');
  cabinetGate.id = 'cabinet-pin-gate';
  cabinetGate.className = 'wrap portal-section no-print';
  cabinetGate.hidden = true;
  if (cabinetPanel) cabinetPanel.before(cabinetGate);

  const cabinetInfo = document.createElement('div');
  cabinetInfo.className = 'cabinet-pin-info';
  const cabinetInfoText = document.createElement('span');
  const cabinetLogout = document.createElement('button');
  cabinetLogout.type = 'button';
  cabinetLogout.id = 'cabinetPinLogout';
  cabinetLogout.className = 'button secondary';
  cabinetInfo.append(cabinetInfoText, cabinetLogout);
  const cabinetHeading = document.querySelector('#profile-title')?.closest('.section-head');
  if (cabinetHeading) cabinetHeading.after(cabinetInfo);
  else form.before(cabinetInfo);

  cabinetLogout.addEventListener('click', () => {
    cabinetArchiveCurrent();
    localStorage.setItem('chyi_pin_logged_out_v1', '1');
    cabinetClearCourseSessions();
    location.reload();
  });

  function cabinetFindProfile(pin) {
    const current = window.CHYI.loadProfile();
    if (current.pin === pin && current.name) return {current:true};
    const archive = cabinetJson('chyi_cabinet_accounts_v1', {});
    if (archive[pin]) return {archive:archive[pin]};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.endsWith('_users_v1')) continue;
      const users = cabinetJson(key, {});
      for (const record of Object.values(users)) {
        if (record && typeof record === 'object' && window.CHYI.normalizePin(record.pin) === pin && record.name) {
          const email = String(record.email || '');
          return {archive:{
            profile:{name:record.name, pin, district:record.district || '', school:record.school || '',
              subject:typeof record.subject === 'string' ? record.subject : '',
              email:email.includes('@') && !email.endsWith('@pin.chyi-institut.kg') ? email : ''},
            progress:{}, batch:[]
          }};
        }
      }
    }
    return null;
  }

  function cabinetRenderAccess() {
    const ru = window.CHYI.lang() === 'ru';
    const profile = window.CHYI.loadProfile();
    let signedOut = false;
    try { signedOut = localStorage.getItem('chyi_pin_logged_out_v1') === '1'; } catch {}
    const registering = Boolean(window.CHYI_CABINET_NEW_REGISTRATION);
    cabinetInfoText.textContent = ru ? 'Логин и пароль — ваш ПИН-код.' : 'Логин жана сыр сөз — сиздин ПИН-кодуңуз.';
    cabinetLogout.textContent = ru ? 'Выйти' : 'Чыгуу';
    cabinetLogout.hidden = !(profile.name || profile.pin) || registering;
    if (cabinetPanel) {
      for (const section of cabinetPanel.querySelectorAll(':scope > section')) {
        section.classList.toggle('cabinet-pin-hidden', signedOut && !(registering && section.contains(form)));
      }
    }
    cabinetGate.hidden = !signedOut || registering;
    if (cabinetGate.hidden) return;
    let last = '';
    try { last = localStorage.getItem('chyi_pin_last_v1') || profile.pin || ''; } catch {}
    const previousGateInput = cabinetGate.querySelector('#cabinet-pin-login');
    const value = previousGateInput ? previousGateInput.value : last;
    cabinetGate.innerHTML =
      '<form class="portal-card cabinet-pin-card" id="cabinet-pin-form">' +
      '<h2>' + (ru ? 'Вход в личный кабинет' : 'Жеке кабинетке кирүү') + '</h2>' +
      '<p class="cabinet-pin-message">' + (ru ? 'Логин и пароль — ваш ПИН-код.' : 'Логин жана сыр сөз — сиздин ПИН-кодуңуз.') + '</p>' +
      '<label class="cabinet-pin-label">' + (ru ? 'ПИН-код (14 цифр)' : 'ПИН-код (14 цифра)') +
      '<input id="cabinet-pin-login" type="text" inputmode="numeric" maxlength="19" autocomplete="username" required></label>' +
      '<p id="cabinet-pin-error" role="alert"></p>' +
      '<div class="portal-actions"><button type="submit" class="button primary">' + (ru ? 'Войти →' : 'Кирүү →') + '</button>' +
      '<button type="button" class="button secondary" id="cabinet-pin-register">' + (ru ? 'Зарегистрировать другого учителя' : 'Башка мугалимди каттоо') + '</button></div></form>';
    const input = cabinetGate.querySelector('#cabinet-pin-login');
    input.value = value;
    cabinetGate.querySelector('#cabinet-pin-form').addEventListener('submit', event => {
      event.preventDefault();
      const pin = window.CHYI.normalizePin(input.value);
      const error = cabinetGate.querySelector('#cabinet-pin-error');
      if (!window.CHYI.isStrictPin(pin)) {
        error.textContent = ru
          ? 'Неверный ПИН: 14 цифр, начинается с 1 или 2, затем дата рождения (ДДММГГГГ).'
          : 'ПИН туура эмес: 14 цифра, 1 же 2 менен башталат, андан кийин туулган күнүңүз (ККААЖЖЖЖ).';
        input.focus();
        return;
      }
      const found = cabinetFindProfile(pin);
      if (!found) {
        error.textContent = ru ? 'Этот ПИН не зарегистрирован в кабинете на этом устройстве. Войдите на странице курса или зарегистрируйтесь.'
          : 'Бул түзмөктөгү кабинетте бул ПИН катталган эмес. Курстун барагынан кириңиз же катталыңыз.';
        return;
      }
      if (found.current) cabinetRemember(window.CHYI.loadProfile());
      else {
        cabinetArchiveCurrent();
        cabinetRestore(found.archive);
      }
      location.reload();
    });
    cabinetGate.querySelector('#cabinet-pin-register').addEventListener('click', () => {
      window.CHYI_CABINET_NEW_REGISTRATION = true;
      applyProfile({});
      profileMessage = '';
      status.textContent = '';
      cabinetRenderAccess();
      if (fields.name) fields.name.focus();
    });
  }

  function refresh() {
    cabinetRenderAccess();
    const current = readForm();
    fillProfileChoices();
    applyProfile(current);
    renderCourses();
    renderCertificate();
    if (profileMessage) status.textContent = window.CHYI.t(profileMessage);
  }

  fillProfileChoices();
  applyProfile(window.CHYI.loadProfile());
  renderCourses();
  cabinetRenderAccess();
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  document.addEventListener('chyi-language', refresh);
}());

// Жынысы: ПИН жазылганда автоматтык тандалат (1 — аял, 2 — эркек), кол менен өзгөртсө болот.
(function () {
  const pinEl = document.querySelector('#profile-pin');
  const gEl = document.querySelector('#profile-gender');
  if (!pinEl || !gEl) return;
  gEl.addEventListener('change', () => { gEl.dataset.touched = '1'; });
  pinEl.addEventListener('input', () => {
    const pin = window.CHYI.normalizePin(pinEl.value);
    if (/^[12]\d{13}$/.test(pin) && (!gEl.dataset.touched || !gEl.value)) gEl.value = pin[0] === '1' ? 'f' : 'm';
  });
})();
