const questions = [
  {
    prompt: 'Класска жаңы окуучу келди. Кайсы кадам анын класска аралашуусуна жардам берет?',
    options: ['Класстын бардык эрежесин өз алдынча табышын күтүү', 'Аны классташтары менен тааныштырып, топтук ишке чакыруу', 'Тыныгууда аны жалгыз калтырууну баарына айтуу'],
    answer: 1,
    explanation: 'Тааныштыруу жана чогуу ишке катыштыруу жаңы окуучуга байланыш түзүүгө жардам берет.',
  },
  {
    prompt: 'Классташыңыздын сүрөтүн жалпы чатка жүктөрдөн мурун эмне кылуу туура?',
    options: ['Сүрөттү жүктөп, анан билдирүү жөнөтүү', 'Сүрөттүн сапатын гана текшерүү', 'Классташыңыздын макулдугун суроо'],
    answer: 2,
    explanation: 'Алдын ала макулдук суроо адамдын жеке жашоосун жана тандоосун урматтайт.',
  },
  {
    prompt: 'Мектеп кеңеши эки сунуштун бирин кантип адилет тандай алат?',
    options: ['Эки сунушту бирдей критерийлер менен талкуулап, добуш берүү', 'Биринчи айтылган сунушту дароо кабыл алуу', 'Сунуштарды бир эле окуучуга көрсөтүү'],
    answer: 0,
    explanation: 'Бирдей критерийлер жана ачык талкуу катышуучуларга чечимдин жүйөсүн түшүнүүгө шарт түзөт.',
  },
  {
    prompt: 'Кайсы сүйлөмдү факты катары текшерүүгө болот?',
    options: ['Китепкана мектептеги эң кооз жер', 'Китепкана дүйшөмбү күнү саат 09:00дө ачылат', 'Китепканада окуу баарынан кызык'],
    answer: 1,
    explanation: 'Ачылуу убактысын китепкананын иш графигинен же кызматкеринен тактоого болот.',
  },
  {
    prompt: 'Сабак болбойт деген автору белгисиз билдирүү келсе, алгач эмне кыласыз?',
    options: ['Баарына таратып, андан кийин текшерем', 'Билдирүүдөгү жооптордун санына таянам', 'Датасын карап, мектептин расмий каналы же класс жетекчи аркылуу тактайм'],
    answer: 2,
    explanation: 'Жаңылыктын датасын жана аны жарыялоого жооптуу булакты текшерүү жаңылыш маалыматты жайылтпоого жардам берет.',
  },
  {
    prompt: '600 сомдон жол киреге 200, окуу буюмуна 150 жана топтоого 100 сом бөлүндү. Канча сом калды?',
    options: ['150 сом', '250 сом', '350 сом'],
    answer: 0,
    explanation: 'Бөлүнгөн сумманын жалпысы 450 сом. 600 − 450 = 150 сом.',
  },
  {
    prompt: 'Кайсы тапшырма окуучунун маалыматты текшере алганын көрсөтөт?',
    options: ['Билдирүүнү дептерге көчүрүү', 'Эки булакты салыштырып, далилге таянып тыянак жазуу', 'Сүрөттү карап дароо божомол айтуу'],
    answer: 1,
    explanation: 'Булактарды салыштыруу жана тыянакты негиздөө окуучунун текшерүүнү кантип жүргүзгөнүн көрсөтөт.',
  },
  {
    prompt: 'Кайсы баалоо критерийи окуучуга эмнени жакшыртууну аныктоого жардам берет?',
    options: ['Иш жакшы жасалган', 'Окуучу көп сүйлөдү', 'Окуучу эки булакты атады жана тыянагын далил менен түшүндүрдү'],
    answer: 2,
    explanation: 'Так критерийде баалана турган иш көрсөтүлөт. Окуучу булак жетишпегенин же далил керек экенин көрө алат.',
  },
];

const quizCard = document.getElementById('quiz-card');
const quizForm = document.getElementById('quiz-form');
const questionCount = document.getElementById('question-count');
const progress = document.getElementById('question-progress');
const questionText = document.getElementById('question-text');
const options = document.getElementById('options');
const error = document.getElementById('quiz-error');
const previous = document.getElementById('previous-question');
const next = document.getElementById('next-question');
const result = document.getElementById('quiz-result');
const score = document.getElementById('score');
const review = document.getElementById('quiz-review');
const restart = document.getElementById('restart-quiz');
let currentQuestion = 0;
const answers = Array(questions.length).fill(null);

function showQuestion(moveFocus = true) {
  const question = questions[currentQuestion];
  questionCount.textContent = `${currentQuestion + 1} / ${questions.length}-суроо`;
  progress.value = currentQuestion + 1;
  questionText.textContent = question.prompt;
  const choices = question.options.map((option, index) => {
    const label = document.createElement('label');
    label.className = 'option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'answer';
    input.value = String(index);
    input.checked = answers[currentQuestion] === index;
    label.append(input, option);
    return label;
  });
  options.replaceChildren(...choices);
  error.textContent = '';
  previous.hidden = currentQuestion === 0;
  next.textContent = currentQuestion === questions.length - 1 ? 'Жыйынтыкты көрүү' : 'Кийинки суроо';
  if (moveFocus) questionText.focus();
}

function showResult() {
  let total = 0;
  const items = questions.map((question, index) => {
    const correct = answers[index] === question.answer;
    if (correct) total += 1;

    const item = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = question.prompt;
    const status = document.createElement('p');
    status.className = correct ? 'correct' : 'incorrect';
    status.textContent = `${correct ? 'Туура' : 'Туура эмес'}. Сиздин жообуңуз: ${question.options[answers[index]]}.`;
    const explanation = document.createElement('p');
    explanation.textContent = `Туура жооп: ${question.options[question.answer]}. ${question.explanation}`;
    item.append(title, status, explanation);
    return item;
  });

  review.replaceChildren(...items);
  score.textContent = `Жыйынтык — ${total} / ${questions.length} упай`;
  quizForm.hidden = true;
  progress.parentElement.hidden = true;
  result.hidden = false;
  score.focus();
}

quizForm.addEventListener('change', (event) => {
  answers[currentQuestion] = Number(event.target.value);
  error.textContent = '';
});

quizForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (answers[currentQuestion] === null) {
    error.textContent = 'Улантуу үчүн бир жоопту тандаңыз.';
    options.querySelector('input').focus();
    return;
  }

  if (currentQuestion === questions.length - 1) {
    showResult();
    return;
  }

  currentQuestion += 1;
  showQuestion();
});

previous.addEventListener('click', () => {
  currentQuestion -= 1;
  showQuestion();
});

restart.addEventListener('click', () => {
  currentQuestion = 0;
  answers.fill(null);
  result.hidden = true;
  quizForm.hidden = false;
  progress.parentElement.hidden = false;
  showQuestion();
});

progress.max = questions.length;
quizCard.hidden = false;
showQuestion(false);

const printLesson = document.getElementById('print-lesson');
printLesson.hidden = false;
printLesson.addEventListener('click', () => window.print());
