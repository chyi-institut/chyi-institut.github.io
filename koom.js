const get = id => document.getElementById(id);
const storageKey = 'chyi.koom.progress.v1';
const sessionKey = 'chyi.koom.open.v1';
const passScore = 7;
const modules = [...document.querySelectorAll('details.module')];
const panels = [...document.querySelectorAll('.workspace-panels > .panel')];
const profileDialog = get('profile-dialog');
const errorMessage = 'Браузер маалыматты сактай алган жок. Сактагычтын жөндөөлөрүн текшерип, кайра аракет кылыңыз.';

function readCourse() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? { modules: {} };
  } catch {
    return { modules: {} };
  }
}

function updateCourse(change, error = get('storage-error')) {
  try {
    const data = readCourse();
    change(data);
    localStorage.setItem(storageKey, JSON.stringify(data));
    error.textContent = '';
    return true;
  } catch {
    error.textContent = errorMessage;
    return false;
  }
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function moduleResult(data, id) {
  return data.modules[id] ?? {};
}

function finished(result) {
  return Boolean(result.read && result.practice && result.best >= passScore);
}

function updateModule(id, changes, error) {
  const saved = updateCourse(data => Object.assign(data.modules[id] ??= {}, changes), error);
  if (saved) renderProgress();
  return saved;
}

function renderProgress() {
  const data = readCourse();
  if (!data.profile) return;
  get('sidebar-name').textContent = data.profile.name;
  get('sidebar-school').textContent = data.profile.school;
  get('result-owner').textContent = [data.profile.name, data.profile.school].filter(Boolean).join(' · ');

  const overview = [];
  const rows = [];
  let completed = 0;
  let nextModule;
  for (const lesson of modules) {
    const entry = moduleResult(data, lesson.id);
    const complete = finished(entry);
    if (complete) completed += 1;
    else nextModule ??= lesson;

    const summary = lesson.querySelector('summary');
    const title = summary.firstChild.textContent.trim();
    const label = complete ? 'Аякталды' : entry.read || entry.practice || entry.best != null ? 'Башталды' : 'Баштала элек';
    summary.querySelector('.module-status').textContent = label;
    const readButton = lesson.querySelector('.mark-read');
    readButton.disabled = Boolean(entry.read);
    readButton.textContent = entry.read ? 'Материал окулду' : 'Окулду деп белгилөө';

    const tile = element('li');
    const link = element('a');
    link.href = `#${lesson.id}`;
    link.append(element('strong', title), element('span', label));
    tile.append(link);
    overview.push(tile);

    const row = element('tr');
    const heading = element('th', title);
    heading.scope = 'row';
    row.append(heading,
      element('td', entry.read ? 'Окулду' : '—'),
      element('td', entry.practice ? 'Сакталды' : '—'),
      element('td', entry.best == null ? '—' : `${entry.best} / ${moduleQuestions[lesson.id].length}`),
      element('td', label));
    rows.push(row);
  }

  get('course-progress').value = completed;
  get('course-progress-text').textContent = `${completed} / ${modules.length}`;
  get('module-overview').replaceChildren(...overview);
  get('result-rows').replaceChildren(...rows);
  get('result-summary').textContent = completed === modules.length ? 'Алты модулдун баары аяктады.' : `Аяктаган модулдар: ${completed} / ${modules.length}.`;
  get('final-best').textContent = data.finalBest == null ? 'Жыйынтык тест тапшырыла элек.' : `Жыйынтык тесттин эң жакшы упайы: ${data.finalBest} / ${reviewQuestions.length}.`;
  const resume = get('continue-module');
  resume.href = nextModule ? `#${nextModule.id}` : '#results';
  resume.textContent = completed === modules.length ? 'Натыйжаларды көрүү' : completed ? 'Окууну улантуу' : 'Окууну баштоо';
}

function mountQuiz(card, questions, saveResult) {
  card.append(get('quiz-template').content.cloneNode(true));
  const part = name => card.querySelector(`[data-quiz="${name}"]`);
  const answers = Array(questions.length).fill(null);
  let current = 0;
  part('progress').max = questions.length;

  function showQuestion(focus = true) {
    const [prompt, choices] = questions[current];
    part('count').textContent = `${current + 1} / ${questions.length}-суроо`;
    part('progress').value = current + 1;
    part('question').textContent = prompt;
    part('options').replaceChildren(...choices.map((choice, index) => {
      const label = element('label', null, 'option');
      const radio = element('input');
      radio.type = 'radio';
      radio.name = 'answer';
      radio.value = String(index);
      radio.checked = answers[current] === index;
      label.append(radio, choice);
      return label;
    }));
    part('error').textContent = '';
    part('previous').hidden = current === 0;
    part('next').textContent = current === questions.length - 1 ? 'Жыйынтыкты көрүү' : 'Кийинки суроо';
    if (focus) part('question').focus();
  }

  function showResult() {
    let total = 0;
    const review = questions.map(([prompt, choices, correct, explanation], index) => {
      const isCorrect = answers[index] === correct;
      if (isCorrect) total += 1;
      const item = element('li');
      const result = isCorrect ? 'Туура' : 'Туура эмес';
      item.append(element('strong', prompt),
        element('p', `${result}. Сиздин жообуңуз: ${choices[answers[index]]}.`, isCorrect ? 'correct' : 'incorrect'),
        element('p', `Туура жооп: ${choices[correct]}. ${explanation}`));
      return item;
    });

    part('outcome').textContent = saveResult(total, part('outcome'));
    part('review').replaceChildren(...review);
    part('score').textContent = `Жыйынтык — ${total} / ${questions.length} упай`;
    part('form').hidden = true;
    part('progress').parentElement.hidden = true;
    part('result').hidden = false;
    part('score').focus();
  }

  part('form').addEventListener('change', event => {
    if (event.target.name !== 'answer') return;
    answers[current] = Number(event.target.value);
    part('error').textContent = '';
  });
  part('form').addEventListener('submit', event => {
    event.preventDefault();
    if (answers[current] === null) {
      part('error').textContent = 'Улантуу үчүн бир жоопту тандаңыз.';
      part('options').querySelector('input').focus();
      return;
    }
    if (current === questions.length - 1) {
      showResult();
      return;
    }
    current += 1;
    showQuestion();
  });
  part('previous').addEventListener('click', () => {
    current -= 1;
    showQuestion();
  });
  part('restart').addEventListener('click', () => {
    current = 0;
    answers.fill(null);
    part('result').hidden = true;
    part('form').hidden = false;
    part('progress').parentElement.hidden = false;
    showQuestion();
  });
  showQuestion(false);
  card.hidden = false;
}

function mountModule(lesson) {
  const body = lesson.querySelector('.module-body');
  lesson.querySelector('summary').append(element('span', null, 'module-status'));
  body.prepend(element('h3', 'Окуу материалы'));
  const readButton = element('button', 'Окулду деп белгилөө', 'button secondary mark-read');
  readButton.type = 'button';
  const readError = element('p', null, 'quiz-error');
  readError.setAttribute('role', 'alert');
  readButton.addEventListener('click', () => updateModule(lesson.id, { read: true }, readError));
  body.append(readButton, readError);

  const practice = element('form', null, 'module-practice');
  const label = element('label', 'Практикалык иштин жообу');
  const work = element('textarea');
  work.id = `${lesson.id}-work`;
  work.maxLength = 3000;
  work.rows = 5;
  work.required = true;
  work.value = moduleResult(readCourse(), lesson.id).practice ?? '';
  label.htmlFor = work.id;
  const practiceHint = element('p', 'Жогорудагы тапшырма боюнча классыңызга ылайык жооп жазыңыз. Окуучулардын аты-жөнүн жана башка жеке маалыматтарын кошпоңуз.', 'storage-note');
  work.setAttribute('aria-describedby', practiceHint.id = `${lesson.id}-hint`);
  const save = element('button', 'Ишти сактоо', 'button secondary');
  const feedback = element('p', null, 'practice-feedback');
  feedback.setAttribute('role', 'status');
  practice.append(label, practiceHint, work, save, feedback);
  practice.addEventListener('submit', event => {
    event.preventDefault();
    const answer = work.value.trim();
    if (!answer) {
      feedback.textContent = 'Адегенде жообуңузду жазыңыз.';
      work.focus();
      return;
    }
    if (updateModule(lesson.id, { practice: answer }, feedback)) feedback.textContent = 'Практикалык иш сакталды.';
  });
  work.addEventListener('input', () => { feedback.textContent = 'Өзгөртүүлөрдү сактоо үчүн «Ишти сактоо» баскычын басыңыз.'; });

  const quiz = element('div', null, 'module-quiz');
  quiz.append(element('h3', 'Модулдун тести'), element('p', '10 суроо. Өтүү үчүн кеминде 7 туура жооп керек.', 'storage-note'));
  const card = element('div', null, 'quiz-card');
  quiz.append(card);
  body.append(practice, quiz);
  mountQuiz(card, moduleQuestions[lesson.id], (total, error) => {
    const saved = updateCourse(data => {
      const entry = data.modules[lesson.id] ??= {};
      entry.best = Math.max(entry.best ?? 0, total);
    }, error);
    if (!saved) return errorMessage;
    renderProgress();
    const entry = moduleResult(readCourse(), lesson.id);
    if (finished(entry)) return 'Модуль аяктады. Эң жакшы упайыңыз кабинетте сакталды.';
    if (entry.best >= passScore) return 'Өтүү упайы топтолду. Модулду аяктоо үчүн окууну белгилеп, практикалык ишти сактаңыз.';
    return 'Упай сакталды. Өтүү үчүн тестти кайра тапшыра аласыз.';
  });
}

function requestedPanel() {
  const hash = location.hash.slice(1);
  return panels.some(panel => panel.id === hash) || modules.some(lesson => lesson.id === hash) ? hash : 'cabinet';
}

function showPanel(focus = false) {
  if (get('course-workspace').hidden) return;
  const route = requestedPanel();
  const lesson = modules.find(module => module.id === route);
  const panelId = lesson ? 'modules' : route;
  for (const panel of panels) panel.hidden = panel.id !== panelId;
  for (const link of document.querySelectorAll('[data-panel-link]')) {
    if (link.hash === `#${panelId}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (lesson) lesson.open = true;
  if (focus) {
    const target = lesson ? lesson.querySelector('summary') : get(panelId).querySelector('h2');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  }
}

function openCabinet() {
  try { sessionStorage.setItem(sessionKey, '1'); } catch { /* Use the current page session. */ }
  get('course-entry').hidden = true;
  get('course-workspace').hidden = false;
  get('course-sidebar').hidden = false;
  get('profile-button').hidden = false;
  renderProgress();
  showPanel(true);
}

function openProfile() {
  const profile = readCourse().profile;
  get('profile-title').textContent = profile ? 'Менин профилим' : 'Курска катталуу';
  get('profile-name').value = profile?.name ?? '';
  get('profile-school').value = profile?.school ?? '';
  get('profile-error').textContent = '';
  profileDialog.showModal();
  get('profile-name').focus();
}

get('profile-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = get('profile-name').value.trim();
  const school = get('profile-school').value.trim();
  if (!name) {
    get('profile-error').textContent = 'Аты-жөнүңүздү жазыңыз.';
    get('profile-name').focus();
    return;
  }
  if (updateCourse(data => { data.profile = { name, school }; }, get('profile-error'))) {
    profileDialog.close();
    openCabinet();
  }
});
get('profile-close').addEventListener('click', () => profileDialog.close());
get('profile-button').addEventListener('click', openProfile);
get('course-start').addEventListener('click', () => {
  if (readCourse().profile) openCabinet();
  else openProfile();
});
get('course-exit').addEventListener('click', () => {
  try { sessionStorage.removeItem(sessionKey); } catch { /* The page can still close the cabinet. */ }
  get('course-workspace').hidden = true;
  get('profile-button').hidden = true;
  get('course-entry').hidden = false;
  get('course-start').textContent = 'Окууну улантуу';
  history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  get('course-start').focus();
});

function printPanel(panelId) {
  document.body.dataset.printPanel = panelId;
  window.print();
}

window.addEventListener('hashchange', () => showPanel(true));
window.addEventListener('storage', event => { if (event.key === storageKey) renderProgress(); });
window.addEventListener('afterprint', () => { delete document.body.dataset.printPanel; });
get('print-lesson').hidden = false;
get('print-lesson').addEventListener('click', () => printPanel('lesson'));
get('print-results').addEventListener('click', () => printPanel('results'));

for (const lesson of modules) mountModule(lesson);
mountQuiz(get('final-quiz'), reviewQuestions, (total, error) => {
  const saved = updateCourse(data => { data.finalBest = Math.max(data.finalBest ?? 0, total); }, error);
  if (!saved) return errorMessage;
  renderProgress();
  return 'Эң жакшы упайыңыз «Натыйжалар» бөлүмүндө сакталды.';
});

get('course-workspace').hidden = true;
get('course-start').hidden = false;
if (readCourse().profile) {
  get('course-start').textContent = 'Окууну улантуу';
  let sessionOpen = false;
  try { sessionOpen = sessionStorage.getItem(sessionKey) === '1'; } catch { /* The entry remains available. */ }
  if (sessionOpen) openCabinet();
}
