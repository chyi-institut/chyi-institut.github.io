/**
 * Google Apps Script сервер-база (GitHub Pages chyi-institut.github.io үчүн).
 * Мугалимдердин журналдары, угуучулардын өз алдынча катталуусу, жоктоо, жүктөм жана экзамен баалары
 * бир Google Таблицада сакталат.
 */

const SHEET_TEACHERS = 'Teachers_JSON';
const SHEET_SUMMARY = 'Жалпы_отчет';

function getOrCreateSheet(ss, name) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  return sh;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function readAllUsers(ss) {
  const sh = getOrCreateSheet(ss, SHEET_TEACHERS);
  const lastRow = sh.getLastRow();
  const users = {};
  if (lastRow >= 2) {
    const values = sh.getRange(2, 1, lastRow - 1, 5).getValues();
    values.forEach(function (row) {
      const username = String(row[0] || '').trim();
      const rawJson = String(row[4] || '');
      if (!username || !rawJson) return;
      try { users[username] = JSON.parse(rawJson); } catch (err) {}
    });
  }
  return users;
}

function writeUserRow(ss, teacher) {
  const sh = getOrCreateSheet(ss, SHEET_TEACHERS);
  if (sh.getLastRow() === 0) {
    sh.appendRow(['username', 'fullName', 'role', 'updatedAt', 'json']);
  }
  const username = String(teacher.username).trim().toLowerCase();
  const lastRow = sh.getLastRow();
  let targetRow = -1;
  if (lastRow >= 2) {
    const usernames = sh.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < usernames.length; i += 1) {
      if (String(usernames[i][0]).trim().toLowerCase() === username) {
        targetRow = i + 2;
        break;
      }
    }
  }
  const row = [username, teacher.fullName || '', teacher.role || 'teacher', teacher.updatedAt || new Date().toISOString(), JSON.stringify(teacher)];
  if (targetRow > 0) sh.getRange(targetRow, 1, 1, 5).setValues([row]);
  else sh.appendRow(row);
  refreshSummarySheet(ss, sh);
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'listTeachers';
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const users = readAllUsers(ss);

  if (action === 'publicCourses') {
    const courses = [];
    Object.keys(users).forEach(function (uname) {
      const u = users[uname];
      (u.courses || []).forEach(function (c) {
        if ((c.status || 'active') !== 'completed') {
          courses.push({
            teacherUsername: u.username,
            curatorName: c.curator || u.fullName,
            courseId: c.id,
            tabName: c.tabName || '1 курс',
            courseTitle: c.courseTitle || '',
          });
        }
      });
    });
    return jsonResponse({ ok: true, courses: courses });
  }

  return jsonResponse({ ok: true, users: users });
}

function doPost(e) {
  const raw = e && e.postData && e.postData.contents;
  if (!raw) return jsonResponse({ ok: false, error: 'Empty body' });
  const body = JSON.parse(raw);
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  if (body.action === 'registerListener') {
    const users = readAllUsers(ss);
    const uname = String(body.teacherUsername || '').trim().toLowerCase();
    const user = users[uname];
    if (!user) return jsonResponse({ ok: false, error: 'Курс табылган жок' });
    const course = (user.courses || []).filter(function (c) { return c.id === body.courseId; })[0];
    if (!course) return jsonResponse({ ok: false, error: 'Курс табылган жок' });
    if (course.status === 'completed') return jsonResponse({ ok: false, error: 'Курс аяктаган' });

    course.listeners = course.listeners || [];
    const name = String(body.fullName || '').trim();
    const district = String(body.district || '').trim();
    const school = String(body.school || '').trim();
    if (!name || !district || !school) return jsonResponse({ ok: false, error: 'Толук толтуруңуз' });

    const exists = course.listeners.some(function (s) {
      return String(s.name || '').trim().toLowerCase() === name.toLowerCase() &&
        String(s.school || '').trim().toLowerCase() === school.toLowerCase();
    });
    if (!exists) {
      const marks = (course.dates || []).map(function () { return ''; });
      course.listeners.push({
        id: 'stu_' + Date.now() + '_' + (course.listeners.length + 1),
        name: name,
        district: district,
        school: school,
        registeredAt: new Date().toISOString(),
        marks: marks,
        testScore: '',
        lessonScore: '',
        totalScore: '',
      });
      const counts = {};
      course.listeners.forEach(function (s) {
        if (s.district) counts[s.district] = (counts[s.district] || 0) + 1;
      });
      course.districtsDone = counts;
      user.updatedAt = new Date().toISOString();
      writeUserRow(ss, user);
    }
    return jsonResponse({ ok: true });
  }

  if (body.action === 'saveTeacher' && body.teacher && body.teacher.username) {
    const teacher = body.teacher;
    const users = readAllUsers(ss);
    const existing = users[String(teacher.username).trim().toLowerCase()];
    if (existing) {
      const srvMap = {};
      (existing.courses || []).forEach(function (c) { srvMap[c.id] = c; });
      (teacher.courses || []).forEach(function (ic) {
        const sc = srvMap[ic.id];
        if (sc) {
          const seen = {};
          (ic.listeners || []).forEach(function (s) { seen[s.id] = true; });
          (sc.listeners || []).forEach(function (s) {
            if (!seen[s.id]) {
              const marks = (ic.dates || []).map(function () { return ''; });
              ic.listeners = ic.listeners || [];
              ic.listeners.push(Object.assign({}, s, { marks: marks }));
            }
          });
        }
      });
    }
    teacher.updatedAt = new Date().toISOString();
    writeUserRow(ss, teacher);
    return jsonResponse({ ok: true, teacher: teacher });
  }

  return jsonResponse({ ok: false, error: 'Unknown action' });
}

function refreshSummarySheet(ss, teachersSheet) {
  const summary = getOrCreateSheet(ss, SHEET_SUMMARY);
  summary.clearContents();
  summary.appendRow(['Мугалим', 'Курс барагы', 'Курстун аталышы', 'Абалы', 'Угуучулар', 'Жүктөм (саат)', 'Жаңыртылды']);
  const lastRow = teachersSheet.getLastRow();
  if (lastRow < 2) return;
  const rows = teachersSheet.getRange(2, 1, lastRow - 1, 5).getValues();
  const out = [];
  rows.forEach(function (r) {
    try {
      const t = JSON.parse(String(r[4] || '{}'));
      (t.courses || []).forEach(function (c) {
        const cnt = (c.listeners || []).length;
        const w = c.workload || {};
        const hrs = Number(w.lectureDone || 0) + Number(w.practicalDone || 0) + Number(w.leadershipDone || 0) + (cnt / 2);
        if (c.courseTitle || cnt > 0 || hrs > 0) {
          out.push([t.fullName || '', c.tabName || '', c.courseTitle || '', c.status || 'active', cnt, hrs, t.updatedAt || '']);
        }
      });
    } catch (err) {}
  });
  if (out.length > 0) summary.getRange(2, 1, out.length, 7).setValues(out);
}
