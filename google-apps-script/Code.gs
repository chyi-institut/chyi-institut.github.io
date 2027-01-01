/**
 * Google Apps Script сервер-база (https://chyi-institut.github.io/journal.html үчүн).
 * Мугалимдердин катталуусу, угуучулардын өз алдынча катталуусу, күнүмдүк жоктоо,
 * темалар, жүктөм, жыйынтык баалары жана бардык кыймыл-аракеттер (Аракеттер журналы)
 * Google Таблицага синхрондук түрдө жазылып турат.
 */

// Журналдын булут базасы: "Электрондук журнал — База" Google Таблицасы (Drive папкасында).
// Скрипт таблицага байланган (Extensions → Apps Script) болсо да, өзүнчө (script.google.com) болсо да иштейт.
const SPREADSHEET_ID = '1fdM1bW8iePDcCww3SDG1DEtqEt1vPCDbVZb4R9qGb7s';

function getDb() {
  if (SPREADSHEET_ID) {
    try { return SpreadsheetApp.openById(SPREADSHEET_ID); } catch (err) {}
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

const MAX_JSON_CHUNKS = 8;
const JSON_CHUNK_SIZE = 45000;

const SHEET_SUMMARY = 'Жалпы_отчет';
const SHEET_LISTENERS = 'Угуучулар';
const SHEET_ATTENDANCE = 'Катышуу';
const SHEET_TOPICS = 'Темалар';
const SHEET_WORKLOAD = 'Жүктөм';
const SHEET_ACTIVITY = 'Аракеттер';
const SHEET_SYNC = 'Синхрондоо (тех.)';
const LEGACY_SHEET_TEACHERS = 'Teachers_JSON';

const HEADERS = {
  [SHEET_SUMMARY]: ['Мугалим', 'Предмет / Багыт', 'Курс', 'Курстун аталышы', 'Башталышы', 'Аякташы', 'Абалы', 'Угуучулар', 'Орточо катышуу (%)', 'Жүктөм (саат)', 'Жаңыртылды'],
  [SHEET_LISTENERS]: ['Катталган убакыт', 'Мугалим', 'Предмет / Багыт', 'Курс', 'Курстун аталышы', 'Ф.И.О.', 'Телефон', 'Район', 'Мектеп', 'Катышты (+)', 'Жок (ж)', 'Себептүү (с)', 'Катышуу (%)', 'Тест', 'Конспект', 'Жалпы балл', 'Деңгээли', 'Жынысы'],
  [SHEET_ATTENDANCE]: ['Күнү', 'Мугалим', 'Предмет / Багыт', 'Курс', 'Курстун аталышы', 'Ф.И.О.', 'Район', 'Мектеп', 'Белги'],
  [SHEET_TOPICS]: ['Мугалим', 'Предмет / Багыт', 'Курс', 'Күнү', 'Тема', 'Лекция (саат)', 'Практика (саат)', 'Окутуучу', 'Колу'],
  [SHEET_WORKLOAD]: ['Мугалим', 'Предмет / Багыт', 'Курс', 'Курстун аталышы', 'Лекция (план)', 'Лекция (факт)', 'Практ. (план)', 'Практ. (факт)', 'Жетектөө (план)', 'Жетектөө (факт)', 'Консульт. (план)', 'Консульт. (факт)', 'Жалпы (план)', 'Жалпы (факт)'],
  [SHEET_ACTIVITY]: ['Убактысы (Бишкек)', 'Аракет', 'Колдонуучу / Мугалим', 'Курс', 'Толук маалымат'],
  [SHEET_SYNC]: ['username', 'fullName', 'role', 'subjectId', 'updatedAt', 'json', 'json_2', 'json_3', 'json_4', 'json_5', 'json_6', 'json_7', 'json_8'],
};

const DISTRICTS_MAP = {
  oktyabr: 'Октябрь (Бишкек)',
  birinchi_may: 'Биринчи май (Бишкек)',
  sverdlov: 'Свердлов (Бишкек)',
  lenin: 'Ленин (Бишкек)',
  alamudun: 'Аламедин',
  jaiyl: 'Жайыл',
  kemin: 'Кемин',
  moscow: 'Москва',
  sokuluk: 'Сокулук',
  chui_tokmok: 'Чүй-Токмок',
  ysyk_ata: 'Ысык-Ата',
  panfilov: 'Панфилов',
};

const SUBJECTS_MAP = {
  history: 'Тарых',
  kyrgyz: 'Кыргыз тили жана адабияты',
  russian: 'Орус тили жана адабияты',
  foreign: 'Чет тили',
  math: 'Математика',
  informatics: 'Информатика',
  physics: 'Физика',
  chemistry: 'Химия',
  biology: 'Биология',
  geography: 'География',
  primary: 'Башталгыч класстар',
  preschool: 'Бала бакча тарбиячылары',
  pe: 'Дене тарбия',
  art: 'Сүрөт искусство жана технология',
  music: 'Музыка',
  military: 'Аскерге чейинки даярдык',
  inclusive: 'Инклюзивдик билим берүү',
  library: 'Китепкана башчылары',
  admin: 'Мектеп жетекчилери / Администрация',
  other: 'Санариптештирүү / Башка',
  all: 'Баары (Админ)',
};

function nowBishkek() {
  return Utilities.formatDate(new Date(), 'Asia/Bishkek', 'yyyy-MM-dd HH:mm:ss');
}

function formatBishkekTs(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return Utilities.formatDate(d, 'Asia/Bishkek', 'yyyy-MM-dd HH:mm:ss');
  } catch (err) {
    return String(iso || '');
  }
}

function numOrEmpty(val) {
  if (val === null || val === undefined || String(val).trim() === '') return '';
  const n = Number(String(val).replace(',', '.'));
  return isNaN(n) ? '' : n;
}

function numOrZero(val) {
  const n = numOrEmpty(val);
  return n === '' ? 0 : n;
}

function districtLabel(key) {
  return DISTRICTS_MAP[key] || key || '';
}

function subjectLabel(id) {
  return SUBJECTS_MAP[id] || id || SUBJECTS_MAP.other;
}

function evalGradeInfo(stu) {
  const ts = numOrEmpty(stu.testScore);
  const ls = numOrEmpty(stu.lessonScore);
  let score = numOrEmpty(stu.totalScore);
  if (score === '') {
    if (ts !== '' && ls !== '') score = Math.round(((ts + ls) / 2) * 10) / 10;
    else if (ts !== '') score = ts;
    else if (ls !== '') score = ls;
  }
  if (score === '') return { score: '', level: '' };
  if (score >= 85) return { score: score, level: 'эң жакшы' };
  if (score >= 70) return { score: score, level: 'жакшы' };
  if (score >= 50) return { score: score, level: 'канаат.' };
  return { score: score, level: 'начар' };
}

function getOrCreateSheet(ss, name) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  ensureHeaderRow(sh, name);
  return sh;
}

function ensureHeaderRow(sh, name) {
  const hdr = HEADERS[name];
  if (!hdr || !hdr.length) return;
  const needInit = sh.getLastRow() === 0;
  if (needInit) {
    sh.appendRow(hdr);
  } else {
    const first = sh.getRange(1, 1, 1, hdr.length).getValues()[0];
    if (first.map(String).join('|') !== hdr.join('|')) {
      sh.getRange(1, 1, 1, hdr.length).setValues([hdr]);
    }
  }
  try {
    sh.setFrozenRows(1);
    const rng = sh.getRange(1, 1, 1, hdr.length);
    rng.setBackground('#175E96');
    rng.setFontColor('#FFFFFF');
    rng.setFontWeight('bold');
  } catch (err) {}
}

function writeSheetTable(ss, name, rows) {
  const sh = getOrCreateSheet(ss, name);
  const hdr = HEADERS[name];
  sh.clearContents();
  sh.getRange(1, 1, 1, hdr.length).setValues([hdr]);
  if (rows.length > 0) {
    sh.getRange(2, 1, rows.length, hdr.length).setValues(rows);
  }
  try {
    sh.setFrozenRows(1);
    const rng = sh.getRange(1, 1, 1, hdr.length);
    rng.setBackground('#175E96');
    rng.setFontColor('#FFFFFF');
    rng.setFontWeight('bold');
  } catch (err) {}
}

function appendActivityLog(ss, actionName, actor, courseLabel, details) {
  const sh = getOrCreateSheet(ss, SHEET_ACTIVITY);
  sh.appendRow([
    nowBishkek(),
    actionName || '',
    actor || '',
    courseLabel || '',
    details || '',
  ]);
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function readJsonRowsFromSheet(sh, jsonCol) {
  const out = {};
  if (!sh) return out;
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return out;
  // Google Sheets уячасы 50 000 белгиден ашпайт, ошондуктан JSON бир нече мамычага бөлүнүп сакталат.
  const lastCol = Math.max(jsonCol, Math.min(sh.getLastColumn(), jsonCol + MAX_JSON_CHUNKS - 1));
  const values = sh.getRange(2, 1, lastRow - 1, lastCol).getValues();
  values.forEach(function (row) {
    const username = String(row[0] || '').trim().toLowerCase();
    let rawJson = '';
    for (let c = jsonCol - 1; c < lastCol; c += 1) rawJson += String(row[c] || '');
    if (!username || !rawJson) return;
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed && parsed.username) out[username] = parsed;
    } catch (err) {}
  });
  return out;
}

function readAllUsers(ss) {
  const sh = getOrCreateSheet(ss, SHEET_SYNC);
  const users = readJsonRowsFromSheet(sh, 6);
  // Read & migrate legacy Teachers_JSON rows if present and not yet in SHEET_SYNC
  const legacySh = ss.getSheetByName(LEGACY_SHEET_TEACHERS);
  if (legacySh) {
    const legacyUsers = readJsonRowsFromSheet(legacySh, 5);
    let migrated = false;
    Object.keys(legacyUsers).forEach(function (uname) {
      if (!users[uname]) {
        users[uname] = legacyUsers[uname];
        writeUserRowOnly(ss, legacyUsers[uname]);
        migrated = true;
      }
    });
    if (migrated) refreshAllReports(ss, users);
  }
  return users;
}

function writeUserRowOnly(ss, teacher) {
  const sh = getOrCreateSheet(ss, SHEET_SYNC);
  const username = String(teacher.username).trim().toLowerCase();
  const lastRow = sh.getLastRow();
  let targetRow = -1;
  if (lastRow >= 2) {
    const usernames = sh.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < usernames.length; i += 1) {
      if (String(usernames[i][0] || '').trim().toLowerCase() === username) {
        targetRow = i + 2;
        break;
      }
    }
  }
  const subj = teacher.subjectId || (teacher.role === 'admin' ? 'all' : 'other');
  const json = JSON.stringify(teacher);
  if (json.length > JSON_CHUNK_SIZE * MAX_JSON_CHUNKS) throw new Error('Журналдын көлөмү өтө чоң');
  const row = [
    username,
    teacher.fullName || '',
    teacher.role || 'teacher',
    subj,
    teacher.updatedAt || new Date().toISOString(),
  ];
  for (let i = 0; i < MAX_JSON_CHUNKS; i += 1) row.push(json.slice(i * JSON_CHUNK_SIZE, (i + 1) * JSON_CHUNK_SIZE));
  const width = 5 + MAX_JSON_CHUNKS;
  if (targetRow > 0) sh.getRange(targetRow, 1, 1, width).setValues([row]);
  else sh.appendRow(row);
}

function courseSubjectId(user, course) {
  if (course && course.subjectId) return course.subjectId;
  if (course && course.subject) return course.subject;
  if (user && user.subjectId && user.subjectId !== 'all') return user.subjectId;
  if (user && user.subject && user.subject !== 'all') return user.subject;
  return 'other';
}

function refreshAllReports(ss, users) {
  const summaryRows = [];
  const listenerRows = [];
  const attendanceRows = [];
  const topicRows = [];
  const workloadRows = [];

  Object.keys(users).sort().forEach(function (uname) {
    const t = users[uname];
    (t.courses || []).forEach(function (c) {
      const subjId = courseSubjectId(t, c);
      const subjText = subjectLabel(subjId);
      const curator = c.curator || t.fullName || uname;
      const tabName = c.tabName || '1 курс';
      const title = c.courseTitle || '';
      const statusText = c.status === 'completed' ? 'Аяктады' : 'Ачык';
      const listeners = c.listeners || [];
      const dates = c.dates || [];

      let coursePlus = 0;
      let courseMarked = 0;

      listeners.forEach(function (s) {
        const marks = s.marks || [];
        let plus = 0;
        let absent = 0;
        let excused = 0;
        marks.forEach(function (m, di) {
          if (m === '+') plus += 1;
          else if (m === 'ж' || m === 'н') absent += 1;
          else if (m === 'с') excused += 1;
          if (m) {
            attendanceRows.push([
              dates[di] || ('Күн ' + (di + 1)),
              curator,
              subjText,
              tabName,
              title,
              s.name || '',
              districtLabel(s.district),
              s.school || '',
              m,
            ]);
          }
        });
        const marked = plus + absent + excused;
        coursePlus += plus;
        courseMarked += marked;
        const pct = marked > 0 ? Math.round((plus / marked) * 100) : '';
        const g = evalGradeInfo(s);
        listenerRows.push([
          formatBishkekTs(s.registeredAt),
          curator,
          subjText,
          tabName,
          title,
          s.name || '',
          s.phone || '',
          districtLabel(s.district),
          s.school || '',
          plus,
          absent,
          excused,
          pct,
          numOrEmpty(s.testScore),
          numOrEmpty(s.lessonScore),
          g.score,
          g.level,
          genderLabel_(s.gender),
        ]);
      });

      let distDoneSum = 0;
      const distDoneObj = c.districtsDone || {};
      Object.keys(distDoneObj).forEach(function (k) { distDoneSum += numOrZero(distDoneObj[k]); });
      const effectiveListeners = Math.max(distDoneSum, listeners.length);

      const w = c.workload || {};
      const lecP = numOrZero(w.lecturePlan);
      const lecD = numOrZero(w.lectureDone);
      const prP = numOrZero(w.practicalPlan);
      const prD = numOrZero(w.practicalDone);
      const leadP = numOrZero(w.leadershipPlan);
      const leadD = numOrZero(w.leadershipDone);
      const consP = numOrZero(w.consultationPlan);
      const consD = Math.round((effectiveListeners / 2) * 10) / 10;
      const wlPlanTotal = lecP + prP + leadP + consP;
      const wlDoneTotal = lecD + prD + leadD + consD;

      let hasTopics = false;
      (c.disciplines || []).forEach(function (d) {
        if (d.topic || d.date || numOrEmpty(d.lecHours) !== '' || numOrEmpty(d.prHours) !== '' || d.signed) {
          hasTopics = true;
          topicRows.push([
            curator,
            subjText,
            tabName,
            d.date || '',
            d.topic || '',
            numOrEmpty(d.lecHours),
            numOrEmpty(d.prHours),
            d.teacher || curator,
            d.signed || '',
          ]);
        }
      });

      const hasActivity = !!(title || listeners.length > 0 || wlDoneTotal > 0 || hasTopics || c.status === 'completed' || c.updatedAt);
      if (hasActivity) {
        const avgPct = courseMarked > 0 ? Math.round((coursePlus / courseMarked) * 100) : '';
        summaryRows.push([
          curator,
          subjText,
          tabName,
          title,
          c.startDate || '',
          c.endDate || '',
          statusText,
          listeners.length,
          avgPct,
          wlDoneTotal,
          formatBishkekTs(c.updatedAt || t.updatedAt),
        ]);
        workloadRows.push([
          curator,
          subjText,
          tabName,
          title,
          lecP,
          lecD,
          prP,
          prD,
          leadP,
          leadD,
          consP,
          consD,
          wlPlanTotal,
          wlDoneTotal,
        ]);
      }
    });
  });

  writeSheetTable(ss, SHEET_SUMMARY, summaryRows);
  writeSheetTable(ss, SHEET_LISTENERS, listenerRows);
  writeSheetTable(ss, SHEET_ATTENDANCE, attendanceRows);
  writeSheetTable(ss, SHEET_TOPICS, topicRows);
  writeSheetTable(ss, SHEET_WORKLOAD, workloadRows);
}

function summarizeTeacherChanges(ss, existing, incoming) {
  const actor = incoming.fullName || incoming.username || '';
  if (!existing) {
    appendActivityLog(ss, 'Жаңы мугалим катталды', actor, '—', 'Предмет: ' + subjectLabel(incoming.subjectId));
    return;
  }
  const oldMap = {};
  (existing.courses || []).forEach(function (c) { oldMap[c.id] = c; });
  let loggedAny = false;

  (incoming.courses || []).forEach(function (nc) {
    const oc = oldMap[nc.id];
    const cLabel = (nc.tabName || 'Курс') + (nc.courseTitle ? ' — ' + nc.courseTitle : '');
    if (!oc) {
      appendActivityLog(ss, 'Жаңы курс ачылды', actor, cLabel, 'Предмет: ' + subjectLabel(courseSubjectId(incoming, nc)));
      loggedAny = true;
      return;
    }
    if ((oc.status || 'active') !== (nc.status || 'active')) {
      appendActivityLog(ss, nc.status === 'completed' ? 'Курс аяктады' : 'Курс кайра ачылды', actor, cLabel, 'Абалы: ' + (nc.status === 'completed' ? 'Аяктады' : 'Ачык'));
      loggedAny = true;
    }
    const oldCount = (oc.listeners || []).length;
    const newCount = (nc.listeners || []).length;
    if (oldCount !== newCount) {
      appendActivityLog(ss, 'Угуучулар жаңыртылды', actor, cLabel, 'Угуучулар саны: ' + oldCount + ' → ' + newCount);
      loggedAny = true;
    }
    const oldMarks = JSON.stringify((oc.listeners || []).map(function (s) { return [s.id, s.marks]; }));
    const newMarks = JSON.stringify((nc.listeners || []).map(function (s) { return [s.id, s.marks]; }));
    if (oldMarks !== newMarks) {
      appendActivityLog(ss, 'Жоктоо жаңыртылды', actor, cLabel, 'Катышуу белгилери жазылды');
      loggedAny = true;
    }
    const oldScores = JSON.stringify((oc.listeners || []).map(function (s) { return [s.id, s.testScore, s.lessonScore, s.totalScore]; }));
    const newScores = JSON.stringify((nc.listeners || []).map(function (s) { return [s.id, s.testScore, s.lessonScore, s.totalScore]; }));
    if (oldScores !== newScores) {
      appendActivityLog(ss, 'Жыйынтык баалары жаңыртылды', actor, cLabel, 'Тест / конспект / балл коюлду');
      loggedAny = true;
    }
    if (JSON.stringify(oc.disciplines || []) !== JSON.stringify(nc.disciplines || [])) {
      appendActivityLog(ss, 'Темалар жаңыртылды', actor, cLabel, 'Өтүлгөн сабактар жаңыртылды');
      loggedAny = true;
    }
    if (JSON.stringify(oc.workload || {}) !== JSON.stringify(nc.workload || {}) || JSON.stringify(oc.hoursGrid || []) !== JSON.stringify(nc.hoursGrid || [])) {
      appendActivityLog(ss, 'Жүктөм жаңыртылды', actor, cLabel, 'Окуу жүктөмү / саат сеткасы');
      loggedAny = true;
    }
    if ((oc.courseTitle || '') !== (nc.courseTitle || '') || (oc.startDate || '') !== (nc.startDate || '') || (oc.endDate || '') !== (nc.endDate || '')) {
      appendActivityLog(ss, 'Курс маалыматы жаңыртылды', actor, cLabel, (nc.startDate || '') + ' – ' + (nc.endDate || ''));
      loggedAny = true;
    }
  });

  if (!loggedAny) {
    appendActivityLog(ss, 'Журнал сакталды', actor, '—', 'Мугалимдин маалыматы жаңыртылды');
  }
}


const LOCK_WAIT_MS = 10000;

/** Бир жолу иштетилет: бардык баракчаларды даярдайт (Apps Script редакторунда "setupSheets" функциясын Run кылыңыз). */
function setupSheets() {
  const ss = getDb();
  [SHEET_SUMMARY, SHEET_LISTENERS, SHEET_ATTENDANCE, SHEET_TOPICS, SHEET_WORKLOAD, SHEET_ACTIVITY, SHEET_SYNC].forEach(function (name) {
    getOrCreateSheet(ss, name);
  });
  refreshAllReports(ss, readAllUsers(ss));
  return { ok: true, sheets: Object.keys(HEADERS) };
}

function normUsername(v) {
  return String(v || '').trim().toLowerCase();
}

function countDistricts(course) {
  const counts = {};
  (course.listeners || []).forEach(function (s) {
    if (s.district) counts[s.district] = (counts[s.district] || 0) + 1;
  });
  return counts;
}

function publicCourseList(users) {
  const courses = [];
  Object.keys(users).forEach(function (uname) {
    const u = users[uname];
    (u.courses || []).forEach(function (c) {
      if ((c.status || 'active') !== 'completed') {
        const subjId = courseSubjectId(u, c);
        courses.push({
          teacherUsername: u.username,
          curatorName: c.curator || u.fullName,
          courseId: c.id,
          tabName: c.tabName || '1 курс',
          courseTitle: c.courseTitle || '',
          subject: c.subject || u.subject || (subjId === 'other' ? '' : subjId),
          subjectId: subjId,
          subjectLabel: subjectLabel(subjId),
          listenersCount: (c.listeners || []).length,
        });
      }
    });
  });
  return courses;
}


// ===== Өткөн күндөрдү жабуу (администрация башкарат) =====
const JOURNAL_SETTINGS_SHEET = 'Журнал жөндөө';
const JOURNAL_LOCK_KEYS = ['openDates', 'closedDates', 'allPastOpen', 'allPastOpenUntil', 'gradesOpen', 'gradesOpenUntil', 'gradesClosed'];

function journalIsoDate_(v) {
  if (v instanceof Date && !isNaN(v.getTime())) return Utilities.formatDate(v, 'Asia/Bishkek', 'yyyy-MM-dd');
  const t = String(v || '').trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
  if (m) return m[1] + '-' + m[2] + '-' + m[3];
  m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  return '';
}

function journalToday_() {
  return Utilities.formatDate(new Date(), 'Asia/Bishkek', 'yyyy-MM-dd');
}

function journalUntilActive_(until) {
  if (until === undefined || until === null || String(until).trim() === '') return true;
  const t = new Date(until).getTime();
  if (isNaN(t)) return true;
  return t > Date.now();
}

function readJournalLockPolicy_(ss) {
  const sh = ss.getSheetByName(JOURNAL_SETTINGS_SHEET);
  if (!sh || sh.getLastRow() < 1) return { autoLockPast: true };
  const vals = sh.getRange(1, 1, sh.getLastRow(), Math.max(2, sh.getLastColumn())).getValues();
  let auto = true;
  vals.forEach(function (row) {
    if (String(row[0] || '').trim() === 'autoLockPast') {
      const v = String(row[1] || '').trim().toLowerCase();
      auto = !(v === 'false' || v === '0' || v === 'off' || v === 'жок');
    }
  });
  return { autoLockPast: auto };
}

function journalOpenEntry_(course, date) {
  const list = Array.isArray(course && course.openDates) ? course.openDates : [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (typeof item === 'string' || typeof item === 'number') {
      if (journalIsoDate_(item) === date) return { until: '' };
    } else if (item && journalIsoDate_(item.date) === date) {
      return { until: item.until || '' };
    }
  }
  return null;
}

function journalDateLocked_(course, date, policy, today) {
  const d = journalIsoDate_(date);
  if (!d || !course) return false;
  const closed = (Array.isArray(course.closedDates) ? course.closedDates : []).map(journalIsoDate_);
  if (closed.indexOf(d) >= 0) return true;
  const op = journalOpenEntry_(course, d);
  if (op && journalUntilActive_(op.until)) return false;
  if ((course.allPastOpen === true || course.allPastOpen === 'true') && journalUntilActive_(course.allPastOpenUntil) && d < today) return false;
  if (!policy || policy.autoLockPast !== false) return d < today;
  return false;
}

function journalLastDate_(course) {
  const end = journalIsoDate_(course && course.endDate);
  if (end) return end;
  const ds = ((course && course.dates) || []).map(journalIsoDate_).filter(Boolean).sort();
  return ds.length ? ds[ds.length - 1] : '';
}

function journalGradesLocked_(course, policy, today) {
  if (!course) return false;
  if (course.gradesClosed === true || course.gradesClosed === 'true') return true;
  if ((course.gradesOpen === true || course.gradesOpen === 'true') && journalUntilActive_(course.gradesOpenUntil)) return false;
  if (policy && policy.autoLockPast === false) return false;
  const last = journalLastDate_(course);
  return !!last && last < today;
}

function journalRealSubject_(id) {
  return !!id && id !== 'all' && Object.prototype.hasOwnProperty.call(SUBJECTS_MAP, id);
}

function journalMarkAt_(s, i) {
  return String((s && s.marks && s.marks[i]) || '');
}

function journalTopicLocked_(course, row, policy, today) {
  const d = journalIsoDate_(row && row.date);
  return !!d && journalDateLocked_(course, d, policy, today);
}

/** Окутуучу сактаганда жабык күндөрдүн белгилерин жана жабык бааларды сервердеги мааниге кайтарат. */
function enforceJournalLocks_(existing, teacher, policy) {
  const today = journalToday_();
  let changed = false;
  const storedCourses = Array.isArray(existing.courses) ? existing.courses : [];
  const incoming = Array.isArray(teacher.courses) ? teacher.courses : [];
  const storedById = {};
  storedCourses.forEach(function (c) { if (c && c.id) storedById[String(c.id)] = c; });
  const incomingIds = {};
  incoming.forEach(function (c) { if (c && c.id) incomingIds[String(c.id)] = true; });

  storedCourses.forEach(function (sc) {
    if (!sc || !sc.id || incomingIds[String(sc.id)]) return;
    const lockedDay = (sc.dates || []).some(function (d) { return journalDateLocked_(sc, d, policy, today); });
    if (lockedDay || journalGradesLocked_(sc, policy, today)) {
      incoming.push(JSON.parse(JSON.stringify(sc)));
      incomingIds[String(sc.id)] = true;
      changed = true;
    }
  });
  teacher.courses = incoming;

  const accountSubject = existing.subjectId;
  const scopeSubjects = existing.role !== 'admin' && journalRealSubject_(accountSubject);

  incoming.forEach(function (ic, idx) {
    if (!ic) return;
    const sc = ic.id ? storedById[String(ic.id)] : null;
    if (scopeSubjects) {
      const subj = courseSubjectId(existing, sc || ic);
      if (journalRealSubject_(subj) && subj !== accountSubject) {
        if (sc) incoming[idx] = JSON.parse(JSON.stringify(sc));
        else incoming[idx] = null;
        changed = true;
        return;
      }
    }
    if (!sc) {
      JOURNAL_LOCK_KEYS.forEach(function (k) { delete ic[k]; });
      (ic.dates || []).forEach(function (d, di) {
        if (!journalDateLocked_(ic, d, policy, today)) return;
        (ic.listeners || []).forEach(function (s) {
          if (s && journalMarkAt_(s, di) !== '') { s.marks[di] = ''; changed = true; }
        });
      });
      if (journalGradesLocked_(ic, policy, today)) {
        (ic.listeners || []).forEach(function (s) {
          if (!s) return;
          ['testScore', 'lessonScore', 'totalScore'].forEach(function (k) {
            if (s[k] !== '' && s[k] !== undefined && s[k] !== null) { s[k] = ''; changed = true; }
          });
        });
      }
      if (Array.isArray(ic.disciplines)) {
        const before = ic.disciplines.length;
        ic.disciplines = ic.disciplines.filter(function (row) { return !journalTopicLocked_(ic, row, policy, today); });
        if (ic.disciplines.length !== before) changed = true;
      }
      return;
    }

    JOURNAL_LOCK_KEYS.forEach(function (k) {
      if (sc[k] !== undefined) ic[k] = JSON.parse(JSON.stringify(sc[k]));
      else delete ic[k];
    });
    if (scopeSubjects && sc.subjectId) ic.subjectId = sc.subjectId;

    ic.dates = Array.isArray(ic.dates) ? ic.dates : [];
    ic.listeners = Array.isArray(ic.listeners) ? ic.listeners : [];
    const storedDates = Array.isArray(sc.dates) ? sc.dates : [];

    storedDates.forEach(function (sd, si) {
      if (!journalDateLocked_(sc, sd, policy, today)) return;
      const iso = journalIsoDate_(sd);
      let ii = -1;
      for (let k = 0; k < ic.dates.length; k++) if (journalIsoDate_(ic.dates[k]) === iso) { ii = k; break; }
      if (ii < 0) {
        ic.dates.push(sd);
        ii = ic.dates.length - 1;
        ic.listeners.forEach(function (s) {
          if (!s) return;
          s.marks = Array.isArray(s.marks) ? s.marks : [];
          while (s.marks.length < ic.dates.length) s.marks.push('');
        });
        changed = true;
      }
      const inById = {};
      ic.listeners.forEach(function (s) { if (s && s.id) inById[String(s.id)] = s; });
      (sc.listeners || []).forEach(function (ss) {
        if (!ss || !ss.id) return;
        let target = inById[String(ss.id)];
        if (!target) {
          target = JSON.parse(JSON.stringify(ss));
          target.marks = ic.dates.map(function (d) {
            let src = '';
            storedDates.forEach(function (x, xi) { if (journalIsoDate_(x) === journalIsoDate_(d)) src = journalMarkAt_(ss, xi); });
            return String(src || '');
          });
          ic.listeners.push(target);
          inById[String(ss.id)] = target;
          changed = true;
        }
        target.marks = Array.isArray(target.marks) ? target.marks : [];
        while (target.marks.length < ic.dates.length) target.marks.push('');
        const want = journalMarkAt_(ss, si);
        if (String(target.marks[ii] || '') !== want) { target.marks[ii] = want; changed = true; }
      });
    });

    const storedIso = {};
    storedDates.forEach(function (d) { const iso = journalIsoDate_(d); if (iso) storedIso[iso] = true; });
    ic.dates.forEach(function (d, di) {
      const iso = journalIsoDate_(d);
      if (!iso || storedIso[iso]) return;
      if (!journalDateLocked_(sc, d, policy, today)) return;
      ic.listeners.forEach(function (s) {
        if (s && journalMarkAt_(s, di) !== '') { s.marks[di] = ''; changed = true; }
      });
    });

    if (journalGradesLocked_(sc, policy, today)) {
      const inById = {};
      ic.listeners.forEach(function (s) { if (s && s.id) inById[String(s.id)] = s; });
      (sc.listeners || []).forEach(function (ss) {
        if (!ss || !ss.id) return;
        const target = inById[String(ss.id)];
        if (!target) return;
        ['testScore', 'lessonScore', 'totalScore'].forEach(function (k) {
          const a = target[k] === undefined || target[k] === null ? '' : target[k];
          const b = ss[k] === undefined || ss[k] === null ? '' : ss[k];
          if (String(a) !== String(b)) { target[k] = ss[k] === undefined ? '' : ss[k]; changed = true; }
        });
      });
      ic.listeners.forEach(function (s) {
        if (!s || !s.id) return;
        const known = (sc.listeners || []).some(function (ss) { return ss && String(ss.id) === String(s.id); });
        if (known) return;
        ['testScore', 'lessonScore', 'totalScore'].forEach(function (k) {
          if (s[k] !== '' && s[k] !== undefined && s[k] !== null) { s[k] = ''; changed = true; }
        });
      });
    }

    const storedTopics = Array.isArray(sc.disciplines) ? sc.disciplines : [];
    const topics = Array.isArray(ic.disciplines) ? ic.disciplines : [];
    const storedTopicById = {};
    storedTopics.forEach(function (row) { if (row && row.id) storedTopicById[String(row.id)] = row; });
    const kept = [];
    const seenTopic = {};
    topics.forEach(function (row) {
      if (!row) return;
      const st = row.id ? storedTopicById[String(row.id)] : null;
      if (st && journalTopicLocked_(sc, st, policy, today)) {
        kept.push(JSON.parse(JSON.stringify(st)));
        seenTopic[String(st.id)] = true;
        if (JSON.stringify(row) !== JSON.stringify(st)) changed = true;
        return;
      }
      if (st && journalTopicLocked_(sc, row, policy, today)) {
        kept.push(JSON.parse(JSON.stringify(st)));
        seenTopic[String(st.id)] = true;
        changed = true;
        return;
      }
      if (!st && journalTopicLocked_(sc, row, policy, today)) { changed = true; return; }
      kept.push(row);
      if (row.id) seenTopic[String(row.id)] = true;
    });
    storedTopics.forEach(function (st) {
      if (!st || !st.id || seenTopic[String(st.id)]) return;
      if (journalTopicLocked_(sc, st, policy, today)) {
        kept.push(JSON.parse(JSON.stringify(st)));
        changed = true;
      }
    });
    if (Array.isArray(sc.disciplines) || Array.isArray(ic.disciplines)) ic.disciplines = kept;
  });

  teacher.courses = incoming.filter(Boolean);
  return changed;
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'listTeachers';
  if (action === 'ping' || action === 'health') {
    return jsonResponse({ ok: true, service: 'chyi-journal', storage: 'google-sheets', updatedAt: new Date().toISOString() });
  }
  const ss = getDb();
  const users = readAllUsers(ss);
  if (action === 'publicCourses') {
    return jsonResponse({ ok: true, courses: publicCourseList(users) });
  }
  return jsonResponse({ ok: true, users: users, lockPolicy: readJournalLockPolicy_(ss) });
}

/** Жынысы: «Аял» / «Эркек» (ru: Женский / Мужской, f / m). Белгисиз болсо ''. */
function genderLabel_(value) {
  const s = String(value || '').trim().toLowerCase();
  if (/^(f|female|аял|жен)/.test(s)) return 'Аял';
  if (/^(m|male|эркек|муж)/.test(s)) return 'Эркек';
  return '';
}

function handleRegisterListener(ss, body) {
  const users = readAllUsers(ss);
  const uname = normUsername(body.teacherUsername);
  const user = users[uname];
  if (!user) return { ok: false, error: 'Курс табылган жок' };
  const course = (user.courses || []).filter(function (c) { return c.id === body.courseId; })[0];
  if (!course) return { ok: false, error: 'Курс табылган жок' };
  if (course.status === 'completed') return { ok: false, error: 'Бул курс аяктаган' };

  const name = String(body.fullName || '').trim();
  const phone = String(body.phone || '').trim();
  const district = String(body.district || '').trim();
  const school = String(body.school || '').trim();
  if (!name || !district || !school) return { ok: false, error: 'Толук толтуруңуз' };
  const gender = genderLabel_(body.gender);
  course.listeners = course.listeners || [];

  const cInfo = {
    tabName: course.tabName || '1 курс',
    courseTitle: course.courseTitle || '',
    curator: course.curator || user.fullName || uname,
    startDate: course.startDate || '',
    endDate: course.endDate || '',
    subjectId: courseSubjectId(user, course),
  };

  const dup = course.listeners.filter(function (s) {
    return String(s.name || '').trim().toLowerCase() === name.toLowerCase() &&
      String(s.school || '').trim().toLowerCase() === school.toLowerCase();
  })[0];
  if (dup) {
    if ((phone && !dup.phone) || (gender && !dup.gender)) {
      if (phone && !dup.phone) dup.phone = phone;
      if (gender && !dup.gender) dup.gender = gender;
      writeUserRowOnly(ss, user);
      users[uname] = user;
      refreshAllReports(ss, users);
    }
    return { ok: true, alreadyRegistered: true, listenerId: dup.id, listener: dup, courseId: course.id, courseInfo: cInfo };
  }

  const nowIso = new Date().toISOString();
  const listenerId = 'stu_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const listener = {
    id: listenerId,
    name: name,
    phone: phone,
    district: district,
    school: school,
    gender: gender,
    registeredAt: nowIso,
    marks: (course.dates || []).map(function () { return ''; }),
    testScore: '',
    lessonScore: '',
    totalScore: '',
  };
  const subj = String(body.subject || body.subjectId || '').trim();
  if (subj) listener.subject = subj;
  course.listeners.push(listener);
  course.districtsDone = countDistricts(course);
  course.updatedAt = nowIso;
  user.updatedAt = nowIso;
  writeUserRowOnly(ss, user);
  users[uname] = user;
  refreshAllReports(ss, users);
  const cLabel = (course.tabName || 'Курс') + (course.courseTitle ? ' — ' + course.courseTitle : '');
  appendActivityLog(ss, 'Угуучу катталды', name + (phone ? ' · ' + phone : '') + ' (' + school + ')', cLabel, 'Мугалим: ' + cInfo.curator + ' · Район: ' + districtLabel(district));
  return { ok: true, listenerId: listenerId, listener: listener, courseId: course.id, courseInfo: cInfo };
}

function handleSaveTeacher(ss, body) {
  const users = readAllUsers(ss);
  const teacher = JSON.parse(JSON.stringify(body.teacher));
  const uname = normUsername(teacher.username);
  teacher.username = uname;
  const existing = users[uname];
  if (!existing) {
    return { ok: false, code: 'SELF_REGISTRATION_DISABLED', error: 'Аккаунтту институттун администрациясы ачып берет. / Аккаунт создаёт администрация института.' };
  }
  const prevSaveAt = (existing && existing.lastTeacherSaveAt) || '';
  const lockChanged = enforceJournalLocks_(existing, teacher, readJournalLockPolicy_(ss));

  if (existing) {
    // Админ панелден коюлган аккаунт абалы (бөгөт, админди бекитүү, сыр сөздү жаңыртуу) эски кардар сактаганда жоголбосун.
    ['createdAt', 'createdBy'].forEach(function (k) {
      if (existing[k] !== undefined) teacher[k] = existing[k];
    });
    ['blocked', 'adminApproval'].forEach(function (k) {
      if (existing[k] !== undefined && teacher[k] === undefined) teacher[k] = existing[k];
    });
    if (existing.pinAdminSet) {
      teacher.pinAdminSet = true;
      if (existing.pinHash) teacher.pinHash = existing.pinHash;
    }
    // Предмет сакталсын (клиент жибербей калса)
    if (!teacher.subjectId && existing.subjectId) teacher.subjectId = existing.subjectId;
    if (!teacher.subject && existing.subject) teacher.subject = existing.subject;
    const srvMap = {};
    (existing.courses || []).forEach(function (c) { srvMap[c.id] = c; });
    (teacher.courses || []).forEach(function (ic) {
      const sc = srvMap[ic.id];
      if (!sc) return;
      // Админ панелден кошулган угуучу жана «чыгарылды» белгиси сакталсын.
      const srvListeners = {};
      (sc.listeners || []).forEach(function (x) { if (x && x.id) srvListeners[x.id] = x; });
      (ic.listeners || []).forEach(function (x) {
        const sx = x && srvListeners[x.id];
        if (!sx) return;
        if (sx.adminStatus !== undefined && x.adminStatus === undefined) x.adminStatus = sx.adminStatus;
        if (sx.gender && !x.gender) x.gender = sx.gender;
      });
      const incomingIds = {};
      (ic.listeners || []).forEach(function (x) { if (x && x.id) incomingIds[x.id] = true; });
      (sc.listeners || []).forEach(function (x) {
        if (x && x.addedBy === 'admin' && x.id && !incomingIds[x.id]) {
          ic.listeners = ic.listeners || [];
          ic.listeners.push(Object.assign({}, x, { marks: (ic.dates || []).map(function (_d, di) { return (x.marks && x.marks[di]) || ''; }) }));
        }
      });
      if (!ic.subjectId && sc.subjectId) ic.subjectId = sc.subjectId;
      if (!ic.subject && sc.subject) ic.subject = sc.subject;
      // Башка түзмөктөн өзү катталган жаңы угуучулар жоголбосун
      const seen = {};
      (ic.listeners || []).forEach(function (s) { seen[s.id] = true; });
      (sc.listeners || []).forEach(function (s) {
        if (!seen[s.id] && (!prevSaveAt || (s.registeredAt && s.registeredAt > prevSaveAt))) {
          const marks = (ic.dates || []).map(function (_d, di) { return (s.marks && s.marks[di]) || ''; });
          ic.listeners = ic.listeners || [];
          ic.listeners.push(Object.assign({}, s, { marks: marks }));
        }
      });
      const counts = countDistricts(ic);
      if (Object.keys(counts).length > 0) ic.districtsDone = counts;
    });
  }

  const nowIso = new Date().toISOString();
  teacher.updatedAt = nowIso;
  teacher.lastTeacherSaveAt = nowIso;
  summarizeTeacherChanges(ss, existing, teacher);
  writeUserRowOnly(ss, teacher);
  users[uname] = teacher;
  refreshAllReports(ss, users);
  const out = { ok: true, teacher: teacher, courses: teacher.courses || [], lockPolicy: readJournalLockPolicy_(ss) };
  if (lockChanged) {
    out.lockRejected = true;
    out.lockNotice = 'Жабык күндөрдөгү өзгөртүүлөр сакталган жок. Ачуу үчүн администрацияга кайрылыңыз. / Изменения в закрытых днях не сохранены. Чтобы открыть день, обратитесь к администрации.';
  }
  return out;
}

function handleRegisterTeacher(ss, body) {
  // Эски кэштелген баракчалар да өз алдынча аккаунт ача албайт.
  return { ok: false, code: 'SELF_REGISTRATION_DISABLED', error: 'Аккаунтту институттун администрациясы ачып берет. / Аккаунт создаёт администрация института.' };
}

function doPost(e) {
  const raw = e && e.postData && e.postData.contents;
  if (!raw) return jsonResponse({ ok: false, error: 'Empty body' });
  let body;
  try { body = JSON.parse(raw); } catch (err) { return jsonResponse({ ok: false, error: 'Bad JSON' }); }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(LOCK_WAIT_MS);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Сервер бош эмес, бир аздан кийин кайра аракет кылыңыз' });
  }
  try {
    const ss = getDb();
    if (body.action === 'registerListener') return jsonResponse(handleRegisterListener(ss, body));
    if (body.action === 'registerTeacher') return jsonResponse(handleRegisterTeacher(ss, body));
    if (body.action === 'saveTeacher' && body.teacher && body.teacher.username) return jsonResponse(handleSaveTeacher(ss, body));
    return jsonResponse({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}
