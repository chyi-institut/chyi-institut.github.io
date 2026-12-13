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
    if (!profile.name || !profile.district || !profile.school || !profile.subject) {
      profileMessage = 'profileInvalid';
      status.textContent = window.CHYI.t(profileMessage);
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
    window.CHYI.saveProfile(profile);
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

  function refresh() {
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
  document.addEventListener('chyi-language', refresh);
}());
