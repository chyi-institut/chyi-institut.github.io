/**
 * Чүй облустук билим берүү институту — Админ панель жана Сайт мазмуну (Apps Script)
 *
 * Орнатуу (бир жолу):
 * 1. Google Drive'дагы «Сайт мазмуну — ЧОББИ» таблицасын ачыңыз.
 * 2. Жогорку менюдан: Кеңейтүүлөр (Расширения) → Apps Script.
 * 3. Бардык эски кодду өчүрүп, ушул файлдын кодун толугу менен чаптап, сактаңыз (Ctrl+S).
 * 4. Редактордо «setup» функциясын тандап, «Выполнить» (Run) басыңыз жана Google уруксатын бериңиз.
 *    Сыр сөз кийин Админ панелдеги «Биринчи жолу орнотуу» терезесинде орнотулат.
 * 5. Оң жогорку бурчта: Начать развёртывание (Deploy) → Новое развёртывание → Веб-приложение:
 *      - Запуск от имени: Мен (Me)
 *      - У кого есть доступ: Все (Anyone)
 *    → Развернуть → Уруксат берүү → чыккан Web App URL дарегин көчүрүп алыңыз.
  * 6. Ал шилтемени Админ панелдеги «Туташтыруу» бөлүмүнө чаптаңыз.
 * 7. Панелди биринчи ачканда дароо өзүңүздүн логиниңизди жана сыр сөзүңүздү орнотуңуз.
 */

// Редактордо биринчи жолу иштетүү үчүн: Google уруксат терезесин чыгарат.
// Таблицаларга жазбайт жана орнотулган админ маалыматын өзгөртпөйт.
function setup() {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var content = SpreadsheetApp.openById(CONTENT_SHEET_ID);
    var index = SpreadsheetApp.openById(COURSE_INDEX_SHEET_ID);
    var cache = CacheService.getScriptCache();
    cache.put('adm_setup_check', '1', 10);
    cache.remove('adm_setup_check');
    // Drive уруксатын алуу үчүн (сүрөт жүктөө): «ЧОББИ — Сайт сүрөттөрү» папкасын түзөт/текшерет.
    var imageFolder = getImageFolder_();
    var status = setupStatus_();
    Logger.log('Даяр: ' + content.getName() + '; ' + index.getName());
    Logger.log('Сүрөт папкасы: ' + imageFolder.getName());
    Logger.log(status.setupRequired ? 'Админ панелде биринчи жолу орнотуу керек.' : 'Админ мурунтан орнотулган.');
    return status;
  } finally {
    lock.releaseLock();
  }
}

var CONTENT_SHEET_ID = '1sRhraYnTlHTsE4sICVN6W9SQK_a5vVZElanbqJOUIrA';
var COURSE_INDEX_SHEET_ID = '1P6a-3I0ZwQ-_YUjvSL2HT85pn_ZnNY3o3XUvdtBynRo';
var SESSION_TTL_SEC = 21600; // 6 саат
var VALID_TEACHER_STATUSES = ['Каралууда', 'Уруксат берилди', 'Өчүрүлгөн'];

var TAB_SCHEMAS = {
  news: {
    sheet: 'Жарыялар',
    keyField: 'id',
    cols: ['id', 'active', 'date', 'title_ky', 'title_ru', 'text_ky', 'text_ru', 'image_url', 'link_url', 'source_ky', 'source_ru', 'updated_at', 'video_url']
  },
  events: {
    sheet: 'Иш-чаралар',
    keyField: 'id',
    cols: ['id', 'active', 'date', 'title_ky', 'title_ru', 'place_ky', 'place_ru', 'link_url', 'updated_at', 'image_url', 'video_url']
  },
  courses: {
    sheet: 'Курстар',
    keyField: 'course_id',
    cols: ['course_id', 'visible', 'department', 'title_ky', 'title_ru', 'lead_ky', 'lead_ru', 'href', 'updated_at']
  },
  normative: {
    sheet: 'Ченемдик документтер',
    keyField: 'id',
    cols: ['id', 'active', 'title', 'subject', 'type', 'date', 'number', 'language', 'url', 'note', 'updated_at']
  },
  contact: {
    sheet: 'Байланыш',
    keyField: 'key',
    cols: ['key', 'value_ky', 'value_ru', 'updated_at']
  },
  media: {
    sheet: 'Медиа',
    keyField: 'id',
    cols: ['id', 'type', 'title_ky', 'title_ru', 'url', 'image', 'date', 'visible', 'order', 'updated_at']
  }
};

var IMAGE_FOLDER_NAME = 'ЧОББИ — Сайт сүрөттөрү';
var IMAGE_FOLDER_PROP = 'SITE_IMAGE_FOLDER_ID';

function doGet(e) {
  var params = (e && e.parameter) || {};
  var action = String(params.action || 'public_site_content').trim();
  var callback = params.callback ? String(params.callback).replace(/[^a-zA-Z0-9_$.]/g, '') : '';
  var result;
  try {
    if (action === 'public_site_content') {
      result = getPublicSiteContent_();
    } else if (action === 'ping') {
      result = { ok: true, service: 'chyi-admin', time: new Date().toISOString() };
    } else {
      result = { ok: false, error: 'Unsupported GET action. Use POST for admin actions.' };
    }
  } catch (err) {
    result = { ok: false, error: String(err && err.message || err) };
  }
  return jsonOut_(result, callback);
}

function doPost(e) {
  var body = {};
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    body = JSON.parse(raw);
  } catch (err) {
    return jsonOut_({ ok: false, error: 'Invalid JSON body' });
  }
  var action = String(body.action || '').trim();
  var result;
  try {
    if (action === 'public_site_content') {
      result = getPublicSiteContent_();
    } else if (action === 'admin_setup_status') {
      result = setupStatus_();
    } else if (action === 'setup_admin') {
      result = setupAdmin_(body);
    } else if (action === 'admin_login') {
      result = adminLogin_(body.login, body.password);
    } else if (action === 'admin_logout') {
      result = adminLogout_(body.token);
    } else if (action === 'admin_verify') {
      var sess = requireSession_(body.token);
      result = { ok: true, login: sess.login, expiresAt: sess.expiresAt };
    } else if (action === 'admin_list_all') {
      requireSession_(body.token);
      result = adminListAll_();
    } else if (action === 'admin_save_item') {
      requireSession_(body.token);
      result = adminSaveItem_(body.section, body.item);
    } else if (action === 'admin_delete_item') {
      requireSession_(body.token);
      result = adminDeleteItem_(body.section, body.id, !!body.soft);
    } else if (action === 'admin_save_contact') {
      requireSession_(body.token);
      result = adminSaveContact_(body.items);
    } else if (action === 'admin_list_teachers') {
      requireSession_(body.token);
      result = adminListTeachers_();
    } else if (action === 'admin_set_teacher_status') {
      requireSession_(body.token);
      result = adminSetTeacherStatus_(body);
    } else if (action === 'admin_upload_image') {
      requireSession_(body.token);
      result = adminUploadImage_(body);
    } else if (action === 'admin_reports') {
      requireSession_(body.token);
      result = adminReports_(body);
    } else if (action === 'admin_journal_data') {
      requireSession_(body.token);
      result = journalData_();
    } else if (action === 'admin_journal_update') {
      var jsess = requireSession_(body.token);
      result = journalUpdate_(body, jsess.login);
    } else if (action === 'admin_change_password') {
      var s = requireSession_(body.token);
      result = adminChangePassword_(s.login, body.currentPassword, body.newPassword);
    } else {
      result = { ok: false, error: 'Unknown action: ' + action };
    }
  } catch (err) {
    result = { ok: false, error: String(err && err.message || err), code: err && err.code || '' };
  }
  return jsonOut_(result);
}

function jsonOut_(obj, callback) {
  var text = JSON.stringify(obj);
  if (callback) {
    return ContentService.createTextOutput(callback + '(' + text + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(text)
    .setMimeType(ContentService.MimeType.JSON);
}

function sha256Hex_(str) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(str || ''), Utilities.Charset.UTF_8);
  return bytes.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function timingSafeEq_(a, b) {
  a = String(a || '');
  b = String(b || '');
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function hasAdminPassword_(props) {
  return !!(props.getProperty('ADMIN_PASSWORD_HASH') || props.getProperty('ADMIN_PASSWORD'));
}

function setupStatus_() {
  return { ok: true, setupRequired: !hasAdminPassword_(PropertiesService.getScriptProperties()) };
}

function withAuthLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function storePassword_(props, password, login) {
  var salt = Utilities.getUuid() + Utilities.getUuid();
  var values = {
    ADMIN_PASSWORD_SALT: salt,
    ADMIN_PASSWORD_HASH: sha256Hex_(salt + ':' + String(password))
  };
  if (login) values.ADMIN_LOGIN = login;
  props.setProperties(values, false);
  if (props.getProperty('ADMIN_PASSWORD')) props.deleteProperty('ADMIN_PASSWORD');
}

function setupAdmin_(body) {
  return withAuthLock_(function () {
    var props = PropertiesService.getScriptProperties();
    if (hasAdminPassword_(props)) {
      var e = new Error('Админ мурунтан орнотулган. Логин жана сыр сөз менен кириңиз.');
      e.code = 'ALREADY_SETUP';
      throw e;
    }
    var login = String(body.login || '').trim().toLowerCase();
    var password = typeof body.password === 'string' ? body.password : '';
    if (!login || login.length > 100) {
      return { ok: false, error: 'Логинди жазыңыз (100 белгиге чейин).' };
    }
    if (!password.trim() || password.length < 8) {
      return { ok: false, error: 'Сыр сөз кеминде 8 белгиден турушу керек.' };
    }
    if (body.confirmPassword !== password) {
      return { ok: false, error: 'Сыр сөздөр бири-бирине дал келбейт.' };
    }
    storePassword_(props, password, login);
    return { ok: true, login: login };
  });
}

function verifyPassword_(inputPassword) {
  var props = PropertiesService.getScriptProperties();
  var storedHash = props.getProperty('ADMIN_PASSWORD_HASH');
  var storedPlain = props.getProperty('ADMIN_PASSWORD');
  var salt = props.getProperty('ADMIN_PASSWORD_SALT');
  if (!storedHash && !storedPlain) {
    throw new Error('Админ али орнотула элек. Баракты жаңыртып, «Биринчи жолу орнотуу» аркылуу орнотуңуз.');
  }
  if (storedHash) {
    var inputHash = salt ? sha256Hex_(salt + ':' + String(inputPassword || '')) : sha256Hex_(inputPassword);
    return timingSafeEq_(inputHash, storedHash.toLowerCase());
  }
  if (timingSafeEq_(String(inputPassword || ''), String(storedPlain))) {
    return withAuthLock_(function () {
      var p = PropertiesService.getScriptProperties();
      var plain = p.getProperty('ADMIN_PASSWORD');
      if (p.getProperty('ADMIN_PASSWORD_HASH')) {
        var s = p.getProperty('ADMIN_PASSWORD_SALT');
        var h = s ? sha256Hex_(s + ':' + String(inputPassword || '')) : sha256Hex_(inputPassword);
        return timingSafeEq_(h, p.getProperty('ADMIN_PASSWORD_HASH').toLowerCase());
      }
      if (plain && timingSafeEq_(String(inputPassword || ''), String(plain))) {
        storePassword_(p, String(inputPassword));
        return true;
      }
      return false;
    });
  }
  return false;
}

function adminLogin_(login, password) {
  var props = PropertiesService.getScriptProperties();
  var expectedLogin = (props.getProperty('ADMIN_LOGIN') || 'admin').trim().toLowerCase();
  var gotLogin = String(login || '').trim().toLowerCase();
  if (!gotLogin || !password) {
    return { ok: false, error: 'Логин жана сыр сөздү жазыңыз.' };
  }
  if (!timingSafeEq_(gotLogin, expectedLogin) || !verifyPassword_(password)) {
    return { ok: false, error: 'Логин же сыр сөз туура эмес.' };
  }
  var token = Utilities.getUuid().replace(/-/g, '') + sha256Hex_(Utilities.getUuid() + Date.now()).slice(0, 32);
  var expiresAt = new Date(Date.now() + SESSION_TTL_SEC * 1000).toISOString();
  var payload = JSON.stringify({ login: expectedLogin, expiresAt: expiresAt });
  CacheService.getScriptCache().put('adm_sess_' + token, payload, SESSION_TTL_SEC);
  return { ok: true, token: token, login: expectedLogin, expiresAt: expiresAt };
}

function adminLogout_(token) {
  if (token) CacheService.getScriptCache().remove('adm_sess_' + String(token));
  return { ok: true };
}

function requireSession_(token) {
  if (!token) {
    var e1 = new Error('Авторизация талап кылынат.');
    e1.code = 'UNAUTHORIZED';
    throw e1;
  }
  var raw = CacheService.getScriptCache().get('adm_sess_' + String(token));
  if (!raw) {
    var e2 = new Error('Сессиянын мөөнөтү бүттү. Кайра кириңиз.');
    e2.code = 'UNAUTHORIZED';
    throw e2;
  }
  return JSON.parse(raw);
}

function adminChangePassword_(login, currentPassword, newPassword) {
  return withAuthLock_(function () {
    var props = PropertiesService.getScriptProperties();
    var storedHash = props.getProperty('ADMIN_PASSWORD_HASH');
    var salt = props.getProperty('ADMIN_PASSWORD_SALT');
    var current = String(currentPassword || '');
    var valid = false;
    if (storedHash) {
      var h = salt ? sha256Hex_(salt + ':' + current) : sha256Hex_(current);
      valid = !!current && timingSafeEq_(h, storedHash.toLowerCase());
    } else {
      var plain = props.getProperty('ADMIN_PASSWORD');
      valid = !!current && !!plain && timingSafeEq_(current, plain);
    }
    if (!valid) {
      return { ok: false, error: 'Учурдагы сыр сөз туура эмес.' };
    }
    if (typeof newPassword !== 'string' || !newPassword.trim() || newPassword.length < 8) {
      return { ok: false, error: 'Жаңы сыр сөз кеминде 8 белгиден турушу керек.' };
    }
    storePassword_(props, newPassword);
    return { ok: true, message: 'Сыр сөз жаңыртылды.' };
  });
}

function getContentSpreadsheet_() {
  return SpreadsheetApp.openById(CONTENT_SHEET_ID);
}

function ensureTab_(ss, schema) {
  var sh = ss.getSheetByName(schema.sheet);
  if (!sh) {
    sh = ss.insertSheet(schema.sheet);
    sh.getRange(1, 1, 1, schema.cols.length).setValues([schema.cols]);
    sh.setFrozenRows(1);
    return sh;
  }
  // Жаңы мамычаларды барактын АЯГЫНА гана кошот (иретин өзгөртпөйт).
  var lastCol = sh.getLastColumn();
  if (lastCol < 1) {
    sh.getRange(1, 1, 1, schema.cols.length).setValues([schema.cols]);
    sh.setFrozenRows(1);
    return sh;
  }
  var header = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim(); });
  while (header.length && !header[header.length - 1]) header.pop();
  if (!header.length) {
    sh.getRange(1, 1, 1, schema.cols.length).setValues([schema.cols]);
    sh.setFrozenRows(1);
    return sh;
  }
  var missing = [];
  for (var c = 0; c < schema.cols.length; c++) {
    if (header.indexOf(schema.cols[c]) === -1) missing.push(schema.cols[c]);
  }
  // Бардык жетишпеген мамычалар схеманын аягында болсо гана кошулат.
  var tail = schema.cols.slice(schema.cols.length - missing.length);
  if (missing.length && missing.join('|') === tail.join('|')) {
    var start = header.length + 1;
    if (sh.getMaxColumns() < start + missing.length - 1) {
      sh.insertColumnsAfter(sh.getMaxColumns(), start + missing.length - 1 - sh.getMaxColumns());
    }
    sh.getRange(1, start, 1, missing.length).setValues([missing]).setFontWeight('bold');
  }
  return sh;
}

function isTruthy_(val) {
  if (val === true || val === 1) return true;
  var s = String(val === null || val === undefined ? '' : val).trim().toLowerCase();
  return s === 'true' || s === '1' || s === 'yes' || s === 'ооба' || s === 'да' || s === 'активдүү';
}

function readSectionRows_(ss, sectionKey) {
  var schema = TAB_SCHEMAS[sectionKey];
  if (!schema) throw new Error('Белгисиз бөлүм: ' + sectionKey);
  var sh = ensureTab_(ss, schema);
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return [];
  var values = sh.getRange(2, 1, lastRow - 1, schema.cols.length).getValues();
  var out = [];
  for (var i = 0; i < values.length; i++) {
    var r = values[i];
    var obj = {};
    var hasAny = false;
    for (var c = 0; c < schema.cols.length; c++) {
      var col = schema.cols[c];
      var v = r[c];
      if (v instanceof Date) {
        v = Utilities.formatDate(v, Session.getScriptTimeZone() || 'Asia/Bishkek', 'yyyy-MM-dd');
      }
      if (col === 'active' || col === 'visible') {
        obj[col] = v === '' ? true : isTruthy_(v);
      } else {
        obj[col] = v === null || v === undefined ? '' : String(v);
      }
      if (String(v || '').trim() !== '') hasAny = true;
    }
    if (hasAny && obj[schema.keyField]) out.push(obj);
  }
  return out;
}

function getPublicSiteContent_() {
  var ss = getContentSpreadsheet_();
  var news = readSectionRows_(ss, 'news').filter(function (x) { return x.active; });
  var events = readSectionRows_(ss, 'events').filter(function (x) { return x.active; });
  var courses = readSectionRows_(ss, 'courses');
  var normative = readSectionRows_(ss, 'normative').filter(function (x) { return x.active; });
  var media = readMediaRows_(ss).filter(function (x) { return x.visible; });
  var contactRows = readSectionRows_(ss, 'contact');
  var contact = {};
  for (var i = 0; i < contactRows.length; i++) {
    contact[contactRows[i].key] = { ky: contactRows[i].value_ky, ru: contactRows[i].value_ru };
  }
  news.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
  events.sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')); });
  return {
    ok: true,
    updatedAt: new Date().toISOString(),
    news: news,
    events: events,
    courses: courses,
    normative: normative,
    contact: contact,
    media: media
  };
}

function readMediaRows_(ss) {
  var rows = readSectionRows_(ss, 'media').filter(function (x) {
    return (x.url || x.image);
  });
  rows.forEach(function (x) {
    x.type = String(x.type || '').trim().toLowerCase();
    if (x.type !== 'video' && x.type !== 'image') x.type = 'image';
    if (x.type === 'image' && !x.url && x.image) x.url = x.image;
  });
  rows.sort(function (a, b) {
    var ao = a.order === '' ? Infinity : Number(a.order);
    var bo = b.order === '' ? Infinity : Number(b.order);
    if (isNaN(ao)) ao = Infinity;
    if (isNaN(bo)) bo = Infinity;
    if (ao !== bo) return ao - bo;
    return String(b.date || '').localeCompare(String(a.date || ''));
  });
  return rows;
}

function adminListAll_() {
  var ss = getContentSpreadsheet_();
  return {
    ok: true,
    news: readSectionRows_(ss, 'news'),
    events: readSectionRows_(ss, 'events'),
    courses: readSectionRows_(ss, 'courses'),
    normative: readSectionRows_(ss, 'normative'),
    contact: readSectionRows_(ss, 'contact'),
    media: readMediaRows_(ss)
  };
}

function adminSaveItem_(sectionKey, item) {
  var schema = TAB_SCHEMAS[sectionKey];
  if (!schema) throw new Error('Белгисиз бөлүм: ' + sectionKey);
  if (!item || typeof item !== 'object') throw new Error('Маалымат бош.');

  var ss = getContentSpreadsheet_();
  var sh = ensureTab_(ss, schema);
  var keyField = schema.keyField;
  var id = String(item[keyField] || '').trim();
  if (!id) {
    id = sectionKey + '_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    item[keyField] = id;
  }
  item.updated_at = new Date().toISOString();

  if (sectionKey === 'media') {
    item.type = String(item.type || '').trim().toLowerCase() === 'video' ? 'video' : 'image';
    if (item.type === 'image' && !String(item.url || '').trim() && String(item.image || '').trim()) item.url = item.image;
    if (!String(item.url || '').trim()) throw new Error(item.type === 'video' ? 'Видео шилтемесин жазыңыз.' : 'Сүрөт жүктөңүз же сүрөт шилтемесин жазыңыз.');
    ['url', 'image'].forEach(function (k) {
      var v = String(item[k] || '').trim();
      if (v && !/^https?:\/\//i.test(v)) throw new Error('Шилтеме https:// менен башталышы керек.');
      item[k] = v;
    });
  }

  var rowValues = schema.cols.map(function (col) {
    if (col === 'active' || col === 'visible') {
      return item[col] === false ? 'false' : 'true';
    }
    var v = item[col] === null || item[col] === undefined ? '' : String(item[col]);
    // Формула катары аткарылбашы үчүн
    if (v.charAt(0) === '=') v = "'" + v;
    return v;
  });

  var lastRow = sh.getLastRow();
  var existingRow = -1;
  if (lastRow >= 2) {
    var keys = sh.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < keys.length; i++) {
      if (String(keys[i][0]).trim() === id) {
        existingRow = i + 2;
        break;
      }
    }
  }

  if (existingRow > 0) {
    sh.getRange(existingRow, 1, 1, schema.cols.length).setValues([rowValues]);
  } else {
    sh.appendRow(rowValues);
  }
  return { ok: true, id: id, item: item };
}

function adminDeleteItem_(sectionKey, id, soft) {
  var schema = TAB_SCHEMAS[sectionKey];
  if (!schema) throw new Error('Белгисиз бөлүм: ' + sectionKey);
  id = String(id || '').trim();
  if (!id) throw new Error('ID көрсөтүлгөн жок.');
  var ss = getContentSpreadsheet_();
  var sh = ensureTab_(ss, schema);
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return { ok: false, error: 'Табылган жок.' };
  var keys = sh.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < keys.length; i++) {
    if (String(keys[i][0]).trim() === id) {
      var rowNum = i + 2;
      if (soft) {
        var flagIdx = schema.cols.indexOf('active');
        if (flagIdx < 0) flagIdx = schema.cols.indexOf('visible');
        if (flagIdx >= 0) {
          sh.getRange(rowNum, flagIdx + 1).setValue('false');
          return { ok: true, id: id, soft: true };
        }
      }
      sh.deleteRow(rowNum);
      return { ok: true, id: id };
    }
  }
  return { ok: false, error: 'Жазуу табылган жок.' };
}

function adminSaveContact_(items) {
  if (!items || typeof items !== 'object') throw new Error('Байланыш маалыматы бош.');
  var keys = Object.keys(items);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    var v = items[k] || {};
    adminSaveItem_('contact', { key: k, value_ky: v.ky || '', value_ru: v.ru || '' });
  }
  return { ok: true };
}

function extractSheetId_(url) {
  var m = /\/d\/([a-zA-Z0-9_-]+)/.exec(String(url || ''));
  return m ? m[1] : '';
}

function extractPinFromRow_(emailCell) {
  var s = String(emailCell || '').trim();
  var m = /(\d{14})/.exec(s);
  return m ? m[1] : s;
}

function adminListTeachers_() {
  var idxSs = SpreadsheetApp.openById(COURSE_INDEX_SHEET_ID);
  var idxSh = idxSs.getSheetByName('Курстар') || idxSs.getSheets()[0];
  var idxRows = idxSh.getDataRange().getValues();
  var teachers = [];
  var coursesMeta = [];

  for (var r = 1; r < idxRows.length; r++) {
    var row = idxRows[r];
    var num = String(row[0] || '').trim();
    if (!/^\d+$/.test(num)) continue;
    var dept = String(row[1] || '').trim();
    var courseName = String(row[2] || '').trim();
    var sheetId = extractSheetId_(row[4]);
    if (!sheetId) continue;
    coursesMeta.push({ name: courseName, dept: dept, spreadsheetId: sheetId });

    try {
      var cSs = SpreadsheetApp.openById(sheetId);
      var pSh = cSs.getSheetByName('Катышуучулар');
      if (!pSh) continue;
      var lastRow = pSh.getLastRow();
      if (lastRow < 2) continue;
      var genderCol = genderColumnIndex_(pSh);
      var numCols = Math.min(Math.max(pSh.getLastColumn(), 9), 12);
      if (genderCol >= 0) numCols = Math.max(numCols, genderCol + 1);
      var vals = pSh.getRange(2, 1, lastRow - 1, numCols).getValues();
      for (var i = 0; i < vals.length; i++) {
        var pr = vals[i];
        var name = String(pr[1] || '').trim();
        var schoolRaw = String(pr[2] || '').trim();
        var emailRaw = String(pr[3] || '').trim();
        if (!name && !emailRaw) continue;
        var regAt = pr[0] instanceof Date
          ? Utilities.formatDate(pr[0], Session.getScriptTimeZone() || 'Asia/Bishkek', 'yyyy-MM-dd HH:mm')
          : String(pr[0] || '');
        var district = '';
        var school = schoolRaw;
        var parts = schoolRaw.split(/\s+[—–-]\s+/);
        if (parts.length >= 2) {
          district = parts[0].trim();
          school = parts.slice(1).join(' — ').trim();
        }
        if (numCols >= 12 && pr[11]) district = String(pr[11]).trim();
        teachers.push({
          spreadsheetId: sheetId,
          rowIndex: i + 2,
          courseName: courseName,
          department: dept,
          registeredAt: regAt,
          name: name,
          district: district,
          school: school,
          schoolRaw: schoolRaw,
          pin: extractPinFromRow_(emailRaw),
          gender: (genderCol >= 0 ? genderFromCell_(pr[genderCol]) : '') || genderFromIdentifier_(emailRaw),
          emailRaw: emailRaw,
          completedModules: String(pr[4] || ''),
          avgScore: String(pr[5] || ''),
          status: String(pr[8] || 'Каралууда').trim() || 'Каралууда'
        });
      }
    } catch (err) {
      // Skip unreadable sheet
    }
  }

  return { ok: true, teachers: teachers, courses: coursesMeta };
}

function adminSetTeacherStatus_(body) {
  var sheetId = String(body.spreadsheetId || '').trim();
  var rowIndex = Number(body.rowIndex || 0);
  var status = String(body.status || '').trim();
  var pin = String(body.pin || '').trim();

  if (!sheetId || rowIndex < 2) throw new Error('Мугалимдин сабы көрсөтүлгөн жок.');
  if (VALID_TEACHER_STATUSES.indexOf(status) === -1) {
    throw new Error('Жараксыз абал: ' + status);
  }

  var ss = SpreadsheetApp.openById(sheetId);
  var sh = ss.getSheetByName('Катышуучулар');
  if (!sh) throw new Error('«Катышуучулар» барагы табылган жок.');

  var currentEmail = String(sh.getRange(rowIndex, 4).getValue() || '').trim();
  if (pin && extractPinFromRow_(currentEmail) !== pin) {
    throw new Error('Сап өзгөрүп кеткен. Тизмени жаңыртып кайра аракет кылыңыз.');
  }

  sh.getRange(rowIndex, 9).setValue(status);
  return { ok: true, spreadsheetId: sheetId, rowIndex: rowIndex, status: status };
}

/* ==================== IMAGE UPLOAD (Drive) ==================== */
function getImageFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty(IMAGE_FOLDER_PROP);
  if (id) {
    try {
      var existing = DriveApp.getFolderById(id);
      if (existing) return existing;
    } catch (e) {
      // Папка өчүрүлгөн болсо, кайра түзүлөт
    }
  }
  var folder = null;
  var it = DriveApp.getFoldersByName(IMAGE_FOLDER_NAME);
  if (it.hasNext()) folder = it.next();
  if (!folder) folder = DriveApp.createFolder(IMAGE_FOLDER_NAME);
  props.setProperty(IMAGE_FOLDER_PROP, folder.getId());
  return folder;
}

function adminUploadImage_(body) {
  var data = String(body.data || '');
  var comma = data.indexOf(',');
  if (/^data:/i.test(data) && comma !== -1) data = data.slice(comma + 1);
  data = data.replace(/\s+/g, '');
  if (!data) return { ok: false, error: 'Сүрөт маалыматы бош.' };
  if (data.length > 12 * 1024 * 1024) return { ok: false, error: 'Сүрөт өтө чоң (8 МБ чейин).' };

  var bytes;
  try {
    bytes = Utilities.base64Decode(data);
  } catch (e) {
    return { ok: false, error: 'Сүрөт маалыматын окуу мүмкүн болгон жок.' };
  }
  if (!bytes.length) return { ok: false, error: 'Сүрөт маалыматы бош.' };
  if (bytes.length > 8 * 1024 * 1024) return { ok: false, error: 'Сүрөт өтө чоң (8 МБ чейин).' };

  function b(i) { return bytes[i] < 0 ? bytes[i] + 256 : bytes[i]; }
  var mime = '';
  var ext = '';
  if (bytes.length > 3 && b(0) === 0xFF && b(1) === 0xD8 && b(2) === 0xFF) { mime = 'image/jpeg'; ext = 'jpg'; }
  else if (bytes.length > 8 && b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4E && b(3) === 0x47) { mime = 'image/png'; ext = 'png'; }
  else if (bytes.length > 12 && b(0) === 0x52 && b(1) === 0x49 && b(2) === 0x46 && b(3) === 0x46 && b(8) === 0x57 && b(9) === 0x45 && b(10) === 0x42 && b(11) === 0x50) { mime = 'image/webp'; ext = 'webp'; }
  if (!mime) return { ok: false, error: 'Файл сүрөт эмес. JPG, PNG же WEBP жүктөңүз.' };

  var base = String(body.name || 'image').replace(/\.[a-z0-9]+$/i, '').replace(/[^\w\-\u0400-\u04FF]+/g, '_').slice(0, 60) || 'image';
  var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Bishkek', 'yyyyMMdd_HHmmss');
  var folder = getImageFolder_();
  var file = folder.createFile(Utilities.newBlob(bytes, mime, 'chyi_' + stamp + '_' + base + '.' + ext));
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {
    return { ok: false, error: 'Сүрөт сакталды, бирок аны жалпыга ачуу мүмкүн болгон жок: ' + String(e && e.message || e), fileId: file.getId() };
  }
  var fileId = file.getId();
  return {
    ok: true,
    fileId: fileId,
    url: 'https://lh3.googleusercontent.com/d/' + fileId + '=w1600',
    thumbUrl: 'https://lh3.googleusercontent.com/d/' + fileId + '=w400'
  };
}


// ==================== ОТЧЁТТОР (LIVE REPORTS) ====================

var CHUY_DISTRICTS = [
  'Аламүдүн',
  'Жайыл',
  'Кемин',
  'Москва',
  'Панфилов',
  'Сокулук',
  'Ысык-Ата',
  'Чүй району',
  'Токмок шаары',
  'Бишкек шаары'
];
var DISTRICT_UNSPECIFIED = 'Район көрсөтүлгөн эмес';
var REPORT_CACHE_KEY = 'chyi_admin_reports_raw_v3'; // v2: gender / noCertReason / certIso
var REPORT_CACHE_TTL_SEC = 60;
var REPORT_INCOMPLETE_DAYS = 30;

function normalizeDistrict_(raw) {
  var s = String(raw || '').trim();
  if (!s) return DISTRICT_UNSPECIFIED;
  var low = s.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ');
  var aliases = [
    ['аламүдүн', 'Аламүдүн'], ['аламудун', 'Аламүдүн'], ['аламедин', 'Аламүдүн'],
    ['жайыл', 'Жайыл'], ['джайыл', 'Жайыл'], ['кара-балта', 'Жайыл'],
    ['кемин', 'Кемин'],
    ['москва', 'Москва'], ['москов', 'Москва'], ['беловод', 'Москва'],
    ['панфилов', 'Панфилов'], ['кайыңды', 'Панфилов'], ['каинды', 'Панфилов'],
    ['сокулук', 'Сокулук'],
    ['ысык-ата', 'Ысык-Ата'], ['ысыката', 'Ысык-Ата'], ['иссык-ата', 'Ысык-Ата'], ['кант', 'Ысык-Ата'],
    ['токмок', 'Токмок шаары'], ['токмак', 'Токмок шаары'],
    ['бишкек', 'Бишкек шаары'],
    ['чүй', 'Чүй району'], ['чуй', 'Чүй району']
  ];
  for (var i = 0; i < aliases.length; i++) {
    if (low.indexOf(aliases[i][0]) !== -1) return aliases[i][1];
  }
  return s;
}

function parseSheetDate_(val, tz) {
  if (!val) return { iso: '', display: '', ms: 0 };
  var d = null;
  if (val instanceof Date && !isNaN(val.getTime())) {
    d = val;
  } else {
    var s = String(val).trim();
    if (!s) return { iso: '', display: '', ms: 0 };
    var m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(s);
    if (m) {
      d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
    } else {
      var m2 = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(s);
      if (m2) {
        d = new Date(Number(m2[1]), Number(m2[2]) - 1, Number(m2[3]), Number(m2[4] || 0), Number(m2[5] || 0), Number(m2[6] || 0));
      } else {
        var parsed = new Date(s);
        if (!isNaN(parsed.getTime())) d = parsed;
      }
    }
  }
  if (!d || isNaN(d.getTime())) return { iso: '', display: String(val || ''), ms: 0 };
  var zone = tz || 'Asia/Bishkek';
  return {
    iso: Utilities.formatDate(d, zone, 'yyyy-MM-dd'),
    display: Utilities.formatDate(d, zone, 'yyyy-MM-dd HH:mm'),
    ms: d.getTime()
  };
}

function parseModuleRatio_(text) {
  var s = String(text || '').trim();
  var m = /^(\d+)\s*\/\s*(\d+)$/.exec(s);
  if (m) return { done: Number(m[1]), total: Number(m[2]) };
  var n = Number(s);
  if (isFinite(n) && s !== '') return { done: n, total: 6 };
  return { done: 0, total: 6 };
}

function readCourseProgressMap_(cSs, tz) {
  var map = {};
  var sh = cSs.getSheetByName('Прогресс');
  if (!sh) return map;
  var lastRow = sh.getLastRow();
  var lastCol = sh.getLastColumn();
  if (lastRow < 2 || lastCol < 3) return map;

  var headers = sh.getRange(1, 1, 1, lastCol).getValues()[0];
  function colIdx(exact, prefix, fallback) {
    for (var c = 0; c < headers.length; c++) {
      var h = String(headers[c] || '').trim();
      if (exact && h === exact) return c;
      if (prefix && h.indexOf(prefix) === 0) return c;
    }
    return fallback < lastCol ? fallback : -1;
  }

  var emailCol = colIdx('Электрондук почта', null, 2);
  var doneCol = colIdx('Бүткөн модулдар', null, 27);
  var avgCol = colIdx(null, 'Орточо %', 28);
  var stateCol = colIdx('Курстун абалы', null, 36);
  var certCol = colIdx('Сертификат', null, 37);
  var lastColIdx = colIdx('Акыркы аракет', null, 5);

  if (emailCol < 0) return map;
  var rows = sh.getRange(2, 1, lastRow - 1, lastCol).getValues();
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var emailRaw = String(r[emailCol] || '').trim();
    if (!emailRaw) continue;
    var certVal = certCol >= 0 ? r[certCol] : '';
    var certParsed = certVal ? parseSheetDate_(certVal, tz) : { iso: '', display: '', ms: 0 };
    var certStr = certParsed.iso || String(certVal || '').trim();
    var avgRaw = avgCol >= 0 ? r[avgCol] : '';
    var avgStr = avgRaw !== '' && avgRaw !== null && avgRaw !== undefined ? String(avgRaw).trim() : '';
    if (avgStr && !/%$/.test(avgStr) && isFinite(Number(avgStr))) avgStr = avgStr + '%';
    var entry = {
      doneText: doneCol >= 0 ? String(r[doneCol] || '').trim() : '',
      avgPct: avgStr,
      courseState: stateCol >= 0 ? String(r[stateCol] || '').trim() : '',
      certDate: certStr,
      lastActivity: lastColIdx >= 0 ? parseSheetDate_(r[lastColIdx], tz).display : ''
    };
    map[emailRaw.toLowerCase()] = entry;
    var pin = extractPinFromRow_(emailRaw);
    if (pin && pin !== emailRaw) map[pin.toLowerCase()] = entry;
  }
  return map;
}

// Жынысы ПИНдин биринчи цифрасынан: 1 — аял, 2 — эркек. ПИН таблицада ачык сакталса гана
// аныкталат; хэштелген псевдо-дарек (p…@pin.chyi-institut.kg) же кадимки email болсо '' (белгисиз).
// Каттоодо тандалган жынысы «Катышуучулар» барагынын «Жынысы» тилкесинде (адатта M).
function genderFromCell_(value) {
  var s = String(value || '').trim().toLowerCase();
  if (!s) return '';
  if (/^(f|female|аял|жен)/.test(s)) return 'f';
  if (/^(m|male|эркек|муж)/.test(s)) return 'm';
  return '';
}

/** «Жынысы» / «Пол» тилкесинин индекси (0дөн). Баш аталышы боюнча, болбосо M (13-тилке) «Жынысы» болсо. */
function genderColumnIndex_(pSh) {
  var lastCol = pSh.getLastColumn();
  if (lastCol < 1) return -1;
  var headers = pSh.getRange(1, 1, 1, lastCol).getValues()[0];
  for (var c = 0; c < headers.length; c++) {
    var h = String(headers[c] || '').trim().toLowerCase();
    if (h === 'жынысы' || h === 'пол' || h === 'gender') return c;
  }
  return -1;
}

function genderFromIdentifier_(emailRaw) {
  var s = String(emailRaw || '').trim().replace(/[\s-]+/g, '');
  var m = /^([12])\d{13}(?:@|$)/.exec(s);
  if (!m) return '';
  return m[1] === '1' ? 'f' : 'm';
}

function classifyReportStatus_(accessStatus, prog, completedModules, regMs, nowMs) {
  var st = String(accessStatus || '').trim();
  if (!st || st === 'Каралууда') return 'pending';
  if (st === 'Өчүрүлгөн') return 'no_cert';

  var hasCert = !!(prog && prog.certDate);
  var isFinished = !!(prog && prog.courseState === 'Бүттү');
  var ratio = parseModuleRatio_((prog && prog.doneText) || completedModules);
  var allDone = ratio.total > 0 && ratio.done >= ratio.total;
  if (hasCert || isFinished || allDone) return 'certified';

  if (regMs > 0 && (nowMs - regMs) > REPORT_INCOMPLETE_DAYS * 86400000) {
    return 'no_cert';
  }
  return 'studying';
}

function collectRawReportData_() {
  var tz = Session.getScriptTimeZone() || 'Asia/Bishkek';
  var nowMs = Date.now();
  var idxSs = SpreadsheetApp.openById(COURSE_INDEX_SHEET_ID);
  var idxSh = idxSs.getSheetByName('Курстар') || idxSs.getSheets()[0];
  var idxRows = idxSh.getDataRange().getValues();
  var coursesMeta = [];
  var enrollments = [];

  for (var r = 1; r < idxRows.length; r++) {
    var row = idxRows[r];
    var num = String(row[0] || '').trim();
    if (!/^\d+$/.test(num)) continue;
    var dept = String(row[1] || '').trim();
    var courseName = String(row[2] || '').trim();
    var sheetId = extractSheetId_(row[4]);
    if (!sheetId) continue;
    coursesMeta.push({ name: courseName, department: dept });

    try {
      var cSs = SpreadsheetApp.openById(sheetId);
      var pSh = cSs.getSheetByName('Катышуучулар');
      if (!pSh) continue;
      var lastRow = pSh.getLastRow();
      if (lastRow < 2) continue;

      var progMap = readCourseProgressMap_(cSs, tz);
      var genderCol = genderColumnIndex_(pSh);
      var numCols = Math.min(Math.max(pSh.getLastColumn(), 9), 12);
      if (genderCol >= 0) numCols = Math.max(numCols, genderCol + 1);
      var vals = pSh.getRange(2, 1, lastRow - 1, numCols).getValues();

      for (var i = 0; i < vals.length; i++) {
        var pr = vals[i];
        var name = String(pr[1] || '').trim();
        var schoolRaw = String(pr[2] || '').trim();
        var emailRaw = String(pr[3] || '').trim();
        if (!name && !emailRaw) continue;
        var storedGender = genderCol >= 0 ? genderFromCell_(pr[genderCol]) : '';

        var reg = parseSheetDate_(pr[0], tz);
        var districtRaw = '';
        var school = schoolRaw;
        var parts = schoolRaw.split(/\s+[—–-]\s+/);
        if (parts.length >= 2) {
          districtRaw = parts[0].trim();
          school = parts.slice(1).join(' — ').trim();
        }
        if (numCols >= 12 && pr[11]) districtRaw = String(pr[11]).trim();
        var district = normalizeDistrict_(districtRaw);

        var pin = extractPinFromRow_(emailRaw);
        var rawKey = (pin || emailRaw || name).toLowerCase();
        var teacherKey = sha256Hex_('rpt:' + rawKey).slice(0, 12);

        var prog = progMap[emailRaw.toLowerCase()] || (pin ? progMap[pin.toLowerCase()] : null) || null;
        var accessStatus = String(pr[8] || 'Каралууда').trim() || 'Каралууда';
        var completedModules = (prog && prog.doneText) || String(pr[4] || '').trim() || '0/6';
        var avgScore = (prog && prog.avgPct) || String(pr[5] || '').trim();
        var status = classifyReportStatus_(accessStatus, prog, completedModules, reg.ms, nowMs);
        var noCertReason = '';
        if (status === 'no_cert') noCertReason = accessStatus === 'Өчүрүлгөн' ? 'disabled' : 'expired';

        enrollments.push({
          k: teacherKey,
          name: name,
          district: district,
          school: school,
          course: courseName,
          department: dept,
          regIso: reg.iso,
          registeredAt: reg.display,
          status: status,
          accessStatus: accessStatus,
          completedModules: completedModules,
          avgScore: avgScore,
          certDate: (prog && prog.certDate) || '',
          courseState: (prog && prog.courseState) || '',
          gender: storedGender || genderFromIdentifier_(emailRaw),
          noCertReason: noCertReason,
          certIso: (prog && prog.certDate) || ''
        });
      }
    } catch (err) {
      // Skip unreadable sheet
    }
  }

  return {
    generatedAt: Utilities.formatDate(new Date(nowMs), tz, 'yyyy-MM-dd HH:mm'),
    courses: coursesMeta,
    enrollments: enrollments
  };
}

function pickUniqueStatus_(prev, next) {
  var rank = { certified: 4, studying: 3, pending: 2, no_cert: 1 };
  if (!prev) return next;
  return (rank[next] || 0) > (rank[prev] || 0) ? next : prev;
}

function emptyCounts_() {
  return { total: 0, studying: 0, certified: 0, no_cert: 0, pending: 0 };
}

function adminReports_(body) {
  body = body || {};
  var forceRefresh = !!body.refresh;
  var cache = CacheService.getScriptCache();
  var raw = null;
  var fromCache = false;

  if (!forceRefresh) {
    try {
      var cached = cache.get(REPORT_CACHE_KEY);
      if (cached) {
        raw = JSON.parse(cached);
        fromCache = true;
      }
    } catch (e) {}
  }

  if (!raw) {
    raw = collectRawReportData_();
    try {
      var serialized = JSON.stringify(raw);
      if (serialized.length < 95000) {
        cache.put(REPORT_CACHE_KEY, serialized, REPORT_CACHE_TTL_SEC);
      }
    } catch (e) {}
  }

  var dateFrom = String(body.dateFrom || '').trim();
  var dateTo = String(body.dateTo || '').trim();
  var filterDistrict = String(body.district || '').trim();
  var filterCourse = String(body.course || '').trim();

  var filtered = [];
  for (var i = 0; i < raw.enrollments.length; i++) {
    var e = raw.enrollments[i];
    if (filterDistrict && e.district !== filterDistrict) continue;
    if (filterCourse && e.course !== filterCourse) continue;
    if (dateFrom && (!e.regIso || e.regIso < dateFrom)) continue;
    if (dateTo && (!e.regIso || e.regIso > dateTo)) continue;
    filtered.push(e);
  }

  // Ordered district list: canonical 10 + any extra + unspecified (if present)
  var districtOrder = CHUY_DISTRICTS.slice();
  var hasUnspecified = false;
  for (var dIdx = 0; dIdx < filtered.length; dIdx++) {
    var dName = filtered[dIdx].district;
    if (dName === DISTRICT_UNSPECIFIED) {
      hasUnspecified = true;
    } else if (districtOrder.indexOf(dName) === -1) {
      districtOrder.push(dName);
    }
  }
  if (hasUnspecified) districtOrder.push(DISTRICT_UNSPECIFIED);

  var enrollSummary = emptyCounts_();
  var globalUniqueStatus = {};

  var byDistrictMap = {};
  var districtUniqueStatus = {};
  for (var di = 0; di < districtOrder.length; di++) {
    var dn = districtOrder[di];
    byDistrictMap[dn] = {
      district: dn,
      total: 0, studying: 0, certified: 0, no_cert: 0, pending: 0,
      uniqueTotal: 0, uniqueStudying: 0, uniqueCertified: 0, uniqueNoCert: 0, uniquePending: 0
    };
    districtUniqueStatus[dn] = {};
  }

  var byCourseMap = {};
  var courseOrder = [];
  for (var ci = 0; ci < raw.courses.length; ci++) {
    var cm = raw.courses[ci];
    if (!byCourseMap[cm.name]) {
      courseOrder.push(cm.name);
      byCourseMap[cm.name] = {
        course: cm.name,
        department: cm.department,
        total: 0, studying: 0, certified: 0, no_cert: 0, pending: 0
      };
    }
  }

  var matrixCounts = {};
  var teachersOut = [];

  // v4 кошумчалары: жынысы (жеке мугалимдер боюнча), «ала алган жок» себептери, ушул айдагы сертификаттар.
  var tzNow = Session.getScriptTimeZone() || 'Asia/Bishkek';
  var thisMonth = Utilities.formatDate(new Date(), tzNow, 'yyyy-MM');
  var genderByKey = {};
  var districtGender = {};
  var courseGender = {};
  var noCertDisabled = 0, noCertExpired = 0, certifiedThisMonth = 0;
  function genderBucket_(map, key) {
    if (!map[key]) map[key] = {};
    return map[key];
  }

  for (var j = 0; j < filtered.length; j++) {
    var row = filtered[j];
    enrollSummary.total++;
    enrollSummary[row.status]++;
    globalUniqueStatus[row.k] = pickUniqueStatus_(globalUniqueStatus[row.k], row.status);

    var dObj = byDistrictMap[row.district];
    if (dObj) {
      dObj.total++;
      dObj[row.status]++;
      districtUniqueStatus[row.district][row.k] = pickUniqueStatus_(districtUniqueStatus[row.district][row.k], row.status);
    }

    if (!byCourseMap[row.course]) {
      courseOrder.push(row.course);
      byCourseMap[row.course] = {
        course: row.course,
        department: row.department,
        total: 0, studying: 0, certified: 0, no_cert: 0, pending: 0
      };
    }
    var cObj = byCourseMap[row.course];
    cObj.total++;
    cObj[row.status]++;

    if (!matrixCounts[row.district]) matrixCounts[row.district] = {};
    matrixCounts[row.district][row.course] = (matrixCounts[row.district][row.course] || 0) + 1;

    if (row.gender) genderByKey[row.k] = row.gender;
    else if (!genderByKey[row.k]) genderByKey[row.k] = '';
    genderBucket_(districtGender, row.district)[row.k] = row.gender || genderBucket_(districtGender, row.district)[row.k] || '';
    genderBucket_(courseGender, row.course)[row.k] = row.gender || genderBucket_(courseGender, row.course)[row.k] || '';
    if (row.status === 'no_cert') {
      if (row.noCertReason === 'disabled') noCertDisabled++; else noCertExpired++;
    }
    if (row.status === 'certified' && row.certIso && String(row.certIso).slice(0, 7) === thisMonth) certifiedThisMonth++;

    teachersOut.push({
      gender: row.gender || '',
      noCertReason: row.noCertReason || '',
      name: row.name,
      district: row.district,
      school: row.school,
      course: row.course,
      department: row.department,
      registeredAt: row.registeredAt,
      status: row.status,
      accessStatus: row.accessStatus,
      completedModules: row.completedModules,
      avgScore: row.avgScore,
      certDate: row.certDate,
      courseState: row.courseState
    });
  }

  var uniqueSummary = emptyCounts_();
  for (var gk in globalUniqueStatus) {
    if (!Object.prototype.hasOwnProperty.call(globalUniqueStatus, gk)) continue;
    uniqueSummary.total++;
    uniqueSummary[globalUniqueStatus[gk]]++;
  }

  function countGender_(bucket) {
    var out = { female: 0, male: 0, unknown: 0 };
    for (var key in bucket) {
      if (!Object.prototype.hasOwnProperty.call(bucket, key)) continue;
      if (bucket[key] === 'f') out.female++;
      else if (bucket[key] === 'm') out.male++;
      else out.unknown++;
    }
    return out;
  }
  var genderSummary = countGender_(genderByKey);

  var byDistrict = [];
  for (var k = 0; k < districtOrder.length; k++) {
    var dKey = districtOrder[k];
    var dRow = byDistrictMap[dKey];
    var uMap = districtUniqueStatus[dKey];
    for (var uk in uMap) {
      if (!Object.prototype.hasOwnProperty.call(uMap, uk)) continue;
      dRow.uniqueTotal++;
      var us = uMap[uk];
      if (us === 'studying') dRow.uniqueStudying++;
      else if (us === 'certified') dRow.uniqueCertified++;
      else if (us === 'no_cert') dRow.uniqueNoCert++;
      else if (us === 'pending') dRow.uniquePending++;
    }
    dRow.gender = countGender_(districtGender[dKey] || {});
    byDistrict.push(dRow);
  }

  var byCourse = [];
  for (var m = 0; m < courseOrder.length; m++) {
    var cRow = byCourseMap[courseOrder[m]];
    cRow.gender = countGender_(courseGender[cRow.course] || {});
    byCourse.push(cRow);
  }

  var matrixRows = [];
  for (var mr = 0; mr < districtOrder.length; mr++) {
    var md = districtOrder[mr];
    matrixRows.push({
      district: md,
      counts: matrixCounts[md] || {},
      total: byDistrictMap[md].total
    });
  }

  return {
    ok: true,
    generatedAt: raw.generatedAt,
    fromCache: fromCache,
    incompleteDays: REPORT_INCOMPLETE_DAYS,
    districts: districtOrder,
    courses: raw.courses,
    filters: {
      dateFrom: dateFrom,
      dateTo: dateTo,
      district: filterDistrict,
      course: filterCourse
    },
    summary: {
      enrollments: enrollSummary,
      uniqueTeachers: uniqueSummary
    },
    details: {
      gender: genderSummary,
      noCertDisabled: noCertDisabled,
      noCertExpired: noCertExpired,
      certifiedThisMonth: certifiedThisMonth,
      thisMonth: thisMonth,
      approved: enrollSummary.studying + enrollSummary.certified + noCertExpired
    },
    byDistrict: byDistrict,
    byCourse: byCourse,
    matrix: {
      districts: districtOrder,
      courses: courseOrder,
      rows: matrixRows
    },
    teachers: teachersOut,
    rules: {
      ky: 'Сертификат алды — бардык 6 модулду бүтүргөн же «Прогресс» барагында сертификат катталгандар. Окуп жатат — уруксат берилип, акыркы 30 күндө окуп жаткандар. Сертификат ала алган жок — «Өчүрүлгөн» же катталганына 30 күндөн ашып, бирок курсту бүтүрбөгөндөр. Күтүүдө — администрациянын уруксатын күтүп жаткандар.',
      ru: 'Получили сертификат — завершили все 6 модулей или имеют отметку сертификата на листе «Прогресс». Обучаются — допущены и проходят курс в течение последних 30 дней. Не получили сертификат — статус «Өчүрүлгөн» или прошло более 30 дней с регистрации без завершения курса. Ожидают — ждут допуска администрации.'
    }
  };
}

// ======================================================================
// «Электрондук журнал» — журналдын базасын («Электрондук журнал — База») түз окуйт/жазат.
// Булак: «Синхрондоо (тех.)» барагы, ар бир мугалим — бир JSON (json … json_8 тилкелери).
// «Угуучулар», «Катышуу» ж.б. барактар — журнал сервери ушул JSON'дон кайра түзгөн көрүнүштөр,
// ошондуктан аларга жазбайбыз: кийинки сактоодо кайра жазылмак. Өзгөртүүлөр JSON'го жазылат,
// журнал сервери кийинки сактоодо/каттоодо көрүнүш барактарын жаңыртат.
// ======================================================================
var JOURNAL_SHEET_ID = '1fdM1bW8iePDcCww3SDG1DEtqEt1vPCDbVZb4R9qGb7s';
var JOURNAL_SYNC_SHEET = 'Синхрондоо (тех.)';
var JOURNAL_ACTIVITY_SHEET = 'Аракеттер';
var JOURNAL_CHUNKS = 8;
var JOURNAL_CHUNK_SIZE = 45000;

var JOURNAL_DISTRICTS = {
  oktyabr: 'Октябрь (Бишкек)', birinchi_may: 'Биринчи май (Бишкек)', sverdlov: 'Свердлов (Бишкек)', lenin: 'Ленин (Бишкек)',
  alamudun: 'Аламедин', jaiyl: 'Жайыл', kemin: 'Кемин', moscow: 'Москва', sokuluk: 'Сокулук', chui_tokmok: 'Чүй-Токмок',
  ysyk_ata: 'Ысык-Ата', panfilov: 'Панфилов'
};
var JOURNAL_SUBJECTS = {
  history: 'Тарых', kyrgyz: 'Кыргыз тили жана адабияты', russian: 'Орус тили жана адабияты', foreign: 'Чет тили',
  math: 'Математика', informatics: 'Информатика', physics: 'Физика', chemistry: 'Химия', biology: 'Биология',
  geography: 'География', primary: 'Башталгыч класстар', preschool: 'Бала бакча тарбиячылары', pe: 'Дене тарбия',
  art: 'Сүрөт искусство жана технология', music: 'Музыка', military: 'Аскерге чейинки даярдык',
  inclusive: 'Инклюзивдик билим берүү', library: 'Китепкана башчылары', admin: 'Мектеп жетекчилери / Администрация',
  other: 'Санариптештирүү / Башка', all: 'Баары (Админ)'
};


var JOURNAL_SETTINGS_SHEET = 'Журнал жөндөө';

function journalIsoDate_(v) {
  if (v instanceof Date && !isNaN(v.getTime())) return Utilities.formatDate(v, 'Asia/Bishkek', 'yyyy-MM-dd');
  var t = String(v || '').trim();
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
  if (m) return m[1] + '-' + m[2] + '-' + m[3];
  m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  return '';
}
function journalToday_() { return Utilities.formatDate(new Date(), 'Asia/Bishkek', 'yyyy-MM-dd'); }
function journalUntilActive_(until) {
  if (until === undefined || until === null || String(until).trim() === '') return true;
  var t = new Date(until).getTime();
  if (isNaN(t)) return true;
  return t > Date.now();
}
function readJournalLockPolicy_(ss) {
  var sh = ss.getSheetByName(JOURNAL_SETTINGS_SHEET);
  if (!sh || sh.getLastRow() < 1) return { autoLockPast: true };
  var vals = sh.getRange(1, 1, sh.getLastRow(), Math.max(2, sh.getLastColumn())).getValues();
  var auto = true;
  vals.forEach(function (row) {
    if (String(row[0] || '').trim() === 'autoLockPast') {
      var v = String(row[1] || '').trim().toLowerCase();
      auto = !(v === 'false' || v === '0' || v === 'off' || v === 'жок');
    }
  });
  return { autoLockPast: auto };
}
function writeJournalLockPolicy_(ss, autoLockPast) {
  var sh = ss.getSheetByName(JOURNAL_SETTINGS_SHEET);
  if (!sh) sh = ss.insertSheet(JOURNAL_SETTINGS_SHEET);
  var last = sh.getLastRow();
  if (last >= 1) {
    var vals = sh.getRange(1, 1, last, 1).getValues();
    for (var i = 0; i < vals.length; i++) {
      if (String(vals[i][0] || '').trim() === 'autoLockPast') {
        sh.getRange(i + 1, 2).setValue(autoLockPast ? 'true' : 'false');
        return;
      }
    }
  }
  sh.appendRow(['autoLockPast', autoLockPast ? 'true' : 'false']);
}
function journalOpenEntry_(course, date) {
  var list = Array.isArray(course && course.openDates) ? course.openDates : [];
  for (var i = 0; i < list.length; i++) {
    var item = list[i];
    if (typeof item === 'string' || typeof item === 'number') {
      if (journalIsoDate_(item) === date) return { until: '' };
    } else if (item && journalIsoDate_(item.date) === date) return { until: item.until || '' };
  }
  return null;
}
function journalDateLocked_(course, date, policy, today) {
  var d = journalIsoDate_(date);
  if (!d || !course) return false;
  var closed = (Array.isArray(course.closedDates) ? course.closedDates : []).map(journalIsoDate_);
  if (closed.indexOf(d) >= 0) return true;
  var op = journalOpenEntry_(course, d);
  if (op && journalUntilActive_(op.until)) return false;
  if ((course.allPastOpen === true || course.allPastOpen === 'true') && journalUntilActive_(course.allPastOpenUntil) && d < today) return false;
  if (!policy || policy.autoLockPast !== false) return d < today;
  return false;
}
function journalLastDate_(course) {
  var end = journalIsoDate_(course && course.endDate);
  if (end) return end;
  var ds = ((course && course.dates) || []).map(journalIsoDate_).filter(Boolean).sort();
  return ds.length ? ds[ds.length - 1] : '';
}
function journalGradesLocked_(course, policy, today) {
  if (!course) return false;
  if (course.gradesClosed === true || course.gradesClosed === 'true') return true;
  if ((course.gradesOpen === true || course.gradesOpen === 'true') && journalUntilActive_(course.gradesOpenUntil)) return false;
  if (policy && policy.autoLockPast === false) return false;
  var last = journalLastDate_(course);
  return !!last && last < today;
}
function journalRemoveOpenDate_(course, date) {
  course.openDates = (Array.isArray(course.openDates) ? course.openDates : []).filter(function (item) {
    var d = (typeof item === 'string' || typeof item === 'number') ? journalIsoDate_(item) : journalIsoDate_(item && item.date);
    return d !== date;
  });
}
function journalRemoveClosedDate_(course, date) {
  course.closedDates = (Array.isArray(course.closedDates) ? course.closedDates : []).map(journalIsoDate_).filter(function (d) { return d && d !== date; });
}
function journalNormUntil_(v) {
  var t = String(v || '').trim();
  if (!t) return '';
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(t)) return t + ':00+06:00';
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t + 'T23:59:59+06:00';
  var d = new Date(t);
  if (isNaN(d.getTime())) throw new Error('Мөөнөт туура эмес');
  return d.toISOString();
}

function journalHeaderMap_(sh) {
  var lastCol = Math.max(sh.getLastColumn(), 1);
  var hdr = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim().toLowerCase(); });
  var map = {};
  hdr.forEach(function (h, i) { if (h && map[h] === undefined) map[h] = i; });
  return { map: map, lastCol: lastCol, hdr: hdr };
}

function journalReadUsers_(ss) {
  var sh = ss.getSheetByName(JOURNAL_SYNC_SHEET);
  var users = [];
  if (!sh || sh.getLastRow() < 2) return { users: users, sheet: sh };
  var hm = journalHeaderMap_(sh);
  var userCol = hm.map['username'] !== undefined ? hm.map['username'] : 0;
  var jsonCols = [];
  for (var c = 0; c < hm.hdr.length; c++) if (/^json(_\d+)?$/.test(hm.hdr[c])) jsonCols.push(c);
  if (!jsonCols.length) for (var k = 5; k < Math.min(hm.lastCol, 5 + JOURNAL_CHUNKS); k++) jsonCols.push(k);
  var vals = sh.getRange(2, 1, sh.getLastRow() - 1, hm.lastCol).getValues();
  vals.forEach(function (row, i) {
    var uname = String(row[userCol] || '').trim().toLowerCase();
    var raw = jsonCols.map(function (c) { return String(row[c] || ''); }).join('');
    if (!uname || !raw) return;
    try {
      var obj = JSON.parse(raw);
      if (obj && typeof obj === 'object') users.push({ username: uname, row: i + 2, data: obj, jsonCols: jsonCols, userCol: userCol });
    } catch (err) {}
  });
  return { users: users, sheet: sh };
}

function journalWriteUser_(sh, entry) {
  var t = entry.data;
  var hm = journalHeaderMap_(sh);
  var width = sh.getLastColumn();
  var row = sh.getRange(entry.row, 1, 1, width).getValues()[0];
  var set = function (name, value) { if (hm.map[name] !== undefined) row[hm.map[name]] = value; };
  set('fullname', t.fullName || '');
  set('role', t.role || 'teacher');
  set('subjectid', t.subjectId || (t.role === 'admin' ? 'all' : 'other'));
  set('updatedat', t.updatedAt || new Date().toISOString());
  var json = JSON.stringify(t);
  if (json.length > JOURNAL_CHUNK_SIZE * entry.jsonCols.length) throw new Error('Журналдын көлөмү өтө чоң');
  entry.jsonCols.forEach(function (c, i) { row[c] = json.slice(i * JOURNAL_CHUNK_SIZE, (i + 1) * JOURNAL_CHUNK_SIZE); });
  sh.getRange(entry.row, 1, 1, width).setValues([row]);
}

function journalLog_(ss, actionName, actor, courseLabel, details) {
  try {
    var sh = ss.getSheetByName(JOURNAL_ACTIVITY_SHEET);
    if (!sh) return;
    var hm = journalHeaderMap_(sh);
    var row = new Array(Math.max(sh.getLastColumn(), 5)).fill('');
    var vals = [Utilities.formatDate(new Date(), 'Asia/Bishkek', 'yyyy-MM-dd HH:mm:ss'), actionName, actor, courseLabel, details];
    var names = ['убактысы (бишкек)', 'аракет', 'колдонуучу / мугалим', 'курс', 'толук маалымат'];
    var any = false;
    names.forEach(function (n, i) { if (hm.map[n] !== undefined) { row[hm.map[n]] = vals[i]; any = true; } });
    if (!any) for (var i = 0; i < 5; i++) row[i] = vals[i];
    sh.appendRow(row);
  } catch (err) {}
}

function journalGender_(v) {
  var s = String(v || '').trim().toLowerCase();
  if (/^(f|female|аял|жен)/.test(s)) return 'Аял';
  if (/^(m|male|эркек|муж)/.test(s)) return 'Эркек';
  return '';
}

function journalNum_(v) {
  if (v === null || v === undefined || String(v).trim() === '') return '';
  var n = Number(String(v).replace(',', '.'));
  return isNaN(n) ? '' : n;
}

function journalGrade_(s) {
  var ts = journalNum_(s.testScore), ls = journalNum_(s.lessonScore), score = journalNum_(s.totalScore);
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

function journalAccountStatus_(u) {
  if (u.blocked === true || u.blocked === 'true') return 'blocked';
  if (u.role === 'admin' && (u.adminApproval === 'pending' || u.adminApproval === 'rejected')) return u.adminApproval;
  return 'active';
}

function journalData_() {
  var ss;
  try { ss = SpreadsheetApp.openById(JOURNAL_SHEET_ID); } catch (err) {
    return { ok: false, error: 'Журналдын базасы ачылган жок: ' + String(err && err.message || err) };
  }
  var read = journalReadUsers_(ss);
  var accounts = [];
  var groups = [];
  read.users.forEach(function (entry) {
    var u = entry.data;
    var uname = String(u.username || entry.username).trim().toLowerCase();
    var courses = Array.isArray(u.courses) ? u.courses : [];
    accounts.push({
      username: uname,
      fullName: String(u.fullName || ''),
      position: String(u.position || ''),
      role: u.role === 'admin' ? 'admin' : 'teacher',
      subjectId: String(u.subjectId || ''),
      subject: JOURNAL_SUBJECTS[u.subjectId] || String(u.subjectId || ''),
      status: journalAccountStatus_(u),
      courses: courses.length,
      listeners: courses.reduce(function (n, c) { return n + ((c && c.listeners) || []).length; }, 0),
      updatedAt: String(u.updatedAt || ''),
      createdAt: String(u.createdAt || '')
    });
    courses.forEach(function (c) {
      if (!c) return;
      var dates = Array.isArray(c.dates) ? c.dates.map(function (d) { return d instanceof Date ? Utilities.formatDate(d, 'Asia/Bishkek', 'yyyy-MM-dd') : String(d || ''); }) : [];
      var subjId = c.subjectId || c.subject || (u.subjectId && u.subjectId !== 'all' ? u.subjectId : 'other');
      var listeners = (Array.isArray(c.listeners) ? c.listeners : []).map(function (s, i) {
        s = s || {};
        var marks = Array.isArray(s.marks) ? s.marks : [];
        var plus = 0, absent = 0, excused = 0;
        dates.forEach(function (_d, di) {
          var m = String(marks[di] || '').trim();
          if (m === '+' || m === '1' || m === '✓') plus++;
          else if (m === 'ж' || m === 'н') absent++;
          else if (m === 'с') excused++;
        });
        var marked = plus + absent + excused;
        var g = journalGrade_(s);
        var dk = String(s.district || '');
        return {
          id: String(s.id || ('idx_' + i)),
          name: String(s.name || ''),
          phone: String(s.phone || ''),
          districtKey: dk,
          district: JOURNAL_DISTRICTS[dk] || dk,
          school: String(s.school || ''),
          gender: journalGender_(s.gender),
          status: s.adminStatus === 'removed' ? 'removed' : 'active',
          registeredAt: String(s.registeredAt || ''),
          marks: dates.map(function (_d, di) { return String(marks[di] || ''); }),
          present: plus, absent: absent, excused: excused,
          attendancePct: marked ? Math.round(plus / marked * 100) : '',
          testScore: journalNum_(s.testScore),
          lessonScore: journalNum_(s.lessonScore),
          totalScore: g.score,
          level: g.level
        };
      });
      groups.push({
        key: uname + '::' + String(c.id || ''),
        teacherUsername: uname,
        teacherName: String(c.curator || u.fullName || uname),
        accountName: String(u.fullName || uname),
        courseId: String(c.id || ''),
        tabName: String(c.tabName || '1 курс'),
        courseTitle: String(c.courseTitle || ''),
        subjectId: String(subjId || ''),
        subject: JOURNAL_SUBJECTS[subjId] || String(subjId || ''),
        startDate: String(c.startDate || ''),
        endDate: String(c.endDate || ''),
        status: c.status === 'completed' ? 'completed' : 'active',
        dates: dates,
        updatedAt: String(c.updatedAt || u.updatedAt || ''),
        openDates: Array.isArray(c.openDates) ? c.openDates : [],
        closedDates: Array.isArray(c.closedDates) ? c.closedDates : [],
        allPastOpen: c.allPastOpen === true || c.allPastOpen === 'true',
        allPastOpenUntil: String(c.allPastOpenUntil || ''),
        gradesOpen: c.gradesOpen === true || c.gradesOpen === 'true',
        gradesOpenUntil: String(c.gradesOpenUntil || ''),
        gradesClosed: c.gradesClosed === true || c.gradesClosed === 'true',
        listeners: listeners
      });
    });
  });
  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    syncSheetFound: !!read.sheet,
    accounts: accounts,
    groups: groups,
    districts: JOURNAL_DISTRICTS,
    subjects: JOURNAL_SUBJECTS,
    lockPolicy: readJournalLockPolicy_(ss),
    today: journalToday_()
  };
}

function journalFindListener_(course, id) {
  var list = course.listeners || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i] && String(list[i].id || ('idx_' + i)) === String(id)) return list[i];
  }
  return null;
}

function journalCreateAccount_(ss, read, body, actor) {
  var uname = String(body.username || '').trim().toLowerCase();
  var fullName = String(body.fullName || '').trim();
  var pw = String(body.password || '');
  var role = String(body.role || 'teacher');
  var subjectId = String(body.subjectId || '').trim();
  if (!fullName) return { ok: false, error: 'Ф.И.О. жазыңыз' };
  if (/^[=+@-]/.test(fullName)) return { ok: false, error: 'Ф.И.О. туура эмес' };
  if (!/^[a-z0-9_.-]{3,32}$/.test(uname)) return { ok: false, error: 'Логин 3–32 белгиден турушу керек: латын тамгалары, сандар, _, . же -' };
  if (pw.length < 4) return { ok: false, error: 'Сыр сөз кеминде 4 белгиден турушу керек' };
  if (role !== 'teacher' && role !== 'admin') return { ok: false, error: 'Ролу туура эмес' };
  if (subjectId && !Object.prototype.hasOwnProperty.call(JOURNAL_SUBJECTS, subjectId)) return { ok: false, error: 'Предмет табылган жок' };

  var headers = ['username', 'fullName', 'role', 'subjectId', 'updatedAt', 'json', 'json_2', 'json_3', 'json_4', 'json_5', 'json_6', 'json_7', 'json_8'];
  var sh = read.sheet || ss.getSheetByName(JOURNAL_SYNC_SHEET);
  if (!sh) sh = ss.insertSheet(JOURNAL_SYNC_SHEET);
  if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, headers.length).setValues([headers]);

  var exists = false;
  read.users.forEach(function (e) {
    if (e.username === uname || String(e.data.username || '').trim().toLowerCase() === uname) exists = true;
  });
  [sh, ss.getSheetByName('Teachers_JSON')].forEach(function (sheet) {
    if (!sheet || sheet.getLastRow() < 2) return;
    var h = journalHeaderMap_(sheet);
    var col = h.map['username'] !== undefined ? h.map['username'] : 0;
    sheet.getRange(2, col + 1, sheet.getLastRow() - 1, 1).getValues().forEach(function (r) {
      if (String(r[0] || '').trim().toLowerCase() === uname) exists = true;
    });
  });
  if (exists) return { ok: false, code: 'USER_EXISTS', error: 'Бул логин мурунтан эле бар' };

  var nowIso = new Date().toISOString();
  var u = {
    username: uname,
    fullName: fullName.slice(0, 160),
    position: 'Куратор',
    role: role,
    subjectId: subjectId || (role === 'admin' ? 'all' : ''),
    pinHash: sha256Hex_(pw),
    createdAt: nowIso,
    createdBy: 'admin',
    updatedAt: nowIso,
    blocked: false,
    courses: []
  };
  if (role === 'admin') u.adminApproval = 'approved';

  var hm = journalHeaderMap_(sh);
  var width = Math.max(sh.getLastColumn(), headers.length);
  var row = new Array(width).fill('');
  var set = function (name, value) {
    if (hm.map[name] === undefined) throw new Error('Журнал таблицасында мамыча жок: ' + name);
    row[hm.map[name]] = value;
  };
  set('username', uname);
  set('fullname', u.fullName);
  set('role', u.role);
  set('subjectid', u.subjectId || 'other');
  set('updatedat', nowIso);
  set('json', JSON.stringify(u));

  var target = sh.getLastRow() + 1;
  if (target > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), target - sh.getMaxRows());
  var range = sh.getRange(target, 1, 1, width);
  // Store the new row as plain text so numeric logins keep leading zeros.
  range.setNumberFormat('@');
  range.setValues([row]);
  journalLog_(ss, 'Жаңы аккаунт админ панелден ачылды', 'Админ панель (' + (actor || 'admin') + ')', '—',
    'Аккаунт: ' + uname + ' · ' + u.fullName + ' · ' + (role === 'admin' ? 'Администратор' : 'Мугалим'));
  SpreadsheetApp.flush();
  var fresh = journalData_();
  fresh.changed = { op: 'create_account', username: uname };
  return fresh;
}

function journalUpdate_(body, actor) {
  var op = String(body.op || '');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.openById(JOURNAL_SHEET_ID);
    var read = journalReadUsers_(ss);
    if (op === 'create_account') return journalCreateAccount_(ss, read, body, actor);
    if (op === 'setLockPolicy') {
      var on = !(body.autoLockPast === false || body.autoLockPast === 'false' || body.autoLockPast === 0 || body.autoLockPast === '0');
      writeJournalLockPolicy_(ss, on);
      journalLog_(ss, 'Өткөн күндөрдү автоматтык жабуу', 'Админ панель (' + (actor || 'admin') + ')', '—', on ? 'Күйгүзүлдү' : 'Өчүрүлдү');
      var pol = journalData_();
      pol.changed = { op: op, autoLockPast: on };
      return pol;
    }
    var uname = String(body.username || '').trim().toLowerCase();
    var entry = null;
    read.users.forEach(function (e) { if (e.username === uname || String(e.data.username || '').toLowerCase() === uname) entry = e; });
    if (!entry) return { ok: false, error: 'Журнал аккаунту табылган жок' };
    var u = entry.data;
    var nowIso = new Date().toISOString();
    var who = 'Админ панель (' + (actor || 'admin') + ')';
    var label = '—';
    var detail = '';
    var actionName = '';


    if (op === 'setDateLock' || op === 'openPast' || op === 'closeAll' || op === 'setGradesLock') {
      var courseL = null;
      (u.courses || []).forEach(function (c) { if (c && String(c.id || '') === String(body.courseId || '')) courseL = c; });
      if (!courseL) return { ok: false, error: 'Курс табылган жок' };
      var until = '';
      try { until = journalNormUntil_(body.until); } catch (err) { return { ok: false, error: String(err.message || err) }; }
      label = (courseL.tabName || 'Курс') + (courseL.courseTitle ? ' — ' + courseL.courseTitle : '');
      var todayL = journalToday_();
      if (op === 'setDateLock') {
        var dateL = journalIsoDate_(body.date);
        if (!dateL) return { ok: false, error: 'Күн табылган жок' };
        var wantLocked = body.locked === true || body.locked === 'true';
        journalRemoveOpenDate_(courseL, dateL);
        journalRemoveClosedDate_(courseL, dateL);
        if (wantLocked) {
          courseL.closedDates = Array.isArray(courseL.closedDates) ? courseL.closedDates : [];
          courseL.closedDates.push(dateL);
          actionName = 'Күн жабылды';
        } else {
          courseL.openDates = Array.isArray(courseL.openDates) ? courseL.openDates : [];
          courseL.openDates.push(until ? { date: dateL, until: until } : { date: dateL });
          actionName = 'Күн ачылды';
        }
        detail = dateL + (until && !wantLocked ? ' · чейин: ' + until : '');
      } else if (op === 'openPast') {
        courseL.allPastOpen = true;
        courseL.allPastOpenUntil = until;
        var pastClosed = (Array.isArray(courseL.closedDates) ? courseL.closedDates : []).map(journalIsoDate_);
        courseL.closedDates = pastClosed.filter(function (d) { return d && d >= todayL; });
        actionName = 'Бардык өткөн күндөр ачылды';
        detail = until ? 'чейин: ' + until : 'мөөнөтсүз';
      } else if (op === 'closeAll') {
        courseL.allPastOpen = false;
        courseL.allPastOpenUntil = '';
        courseL.openDates = [];
        courseL.gradesOpen = false;
        courseL.gradesOpenUntil = '';
        courseL.gradesClosed = true;
        var all = [];
        (courseL.dates || []).forEach(function (d) { var iso = journalIsoDate_(d); if (iso && all.indexOf(iso) < 0) all.push(iso); });
        courseL.closedDates = all;
        actionName = 'Бардык күндөр жабылды';
        detail = 'Күндөр: ' + all.length;
      } else {
        var gLocked = body.locked === true || body.locked === 'true';
        if (gLocked) {
          courseL.gradesClosed = true;
          courseL.gradesOpen = false;
          courseL.gradesOpenUntil = '';
          actionName = 'Баалар жабылды';
        } else {
          courseL.gradesClosed = false;
          courseL.gradesOpen = true;
          courseL.gradesOpenUntil = until;
          actionName = 'Баалар ачылды';
        }
        detail = until && !gLocked ? 'чейин: ' + until : '';
      }
      courseL.updatedAt = nowIso;
      u.updatedAt = nowIso;
      journalWriteUser_(read.sheet, entry);
      journalLog_(ss, actionName, who, label, detail);
      var freshL = journalData_();
      freshL.changed = { op: op, username: uname, courseId: String(body.courseId || '') };
      return freshL;
    }
    if (op === 'block' || op === 'unblock' || op === 'approve' || op === 'reject' || op === 'resetPassword') {
      if (op === 'block') { u.blocked = true; actionName = 'Аккаунт бөгөттөлдү'; }
      if (op === 'unblock') { u.blocked = false; actionName = 'Аккаунт бөгөттөн чыгарылды'; }
      if (op === 'approve') { u.adminApproval = 'approved'; actionName = 'Администратор аккаунту бекитилди'; }
      if (op === 'reject') { u.adminApproval = 'rejected'; actionName = 'Администратор аккаунту четке кагылды'; }
      if (op === 'resetPassword') {
        var pw = String(body.password || '');
        if (pw.length < 4) return { ok: false, error: 'Сыр сөз кеминде 4 белгиден турушу керек' };
        u.pinHash = sha256Hex_(pw);
        u.pinAdminSet = true;
        actionName = 'Сыр сөз админ панелден жаңыртылды';
      }
      detail = 'Аккаунт: ' + uname;
    } else {
      var course = null;
      (u.courses || []).forEach(function (c) { if (c && String(c.id || '') === String(body.courseId || '')) course = c; });
      if (!course) return { ok: false, error: 'Курс табылган жок' };
      course.listeners = Array.isArray(course.listeners) ? course.listeners : [];
      label = (course.tabName || 'Курс') + (course.courseTitle ? ' — ' + course.courseTitle : '');
      var s = null;
      if (op !== 'addListener') {
        s = journalFindListener_(course, body.listenerId);
        if (!s) return { ok: false, error: 'Угуучу табылган жок' };
      }
      if (op === 'addListener') {
        var nm = String(body.name || '').trim();
        if (!nm) return { ok: false, error: 'Ф.И.О. жазыңыз' };
        s = {
          id: 'stu_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          name: nm.slice(0, 160),
          phone: String(body.phone || '').trim().slice(0, 40),
          district: String(body.district || '').trim(),
          school: String(body.school || '').trim().slice(0, 180),
          gender: journalGender_(body.gender),
          registeredAt: nowIso,
          marks: (course.dates || []).map(function () { return ''; }),
          testScore: '', lessonScore: '', totalScore: '',
          addedBy: 'admin'
        };
        course.listeners.push(s);
        actionName = 'Угуучу админ панелден кошулду';
        detail = nm;
      } else if (op === 'editListener') {
        var newName = String(body.name || '').trim();
        if (!newName) return { ok: false, error: 'Ф.И.О. жазыңыз' };
        s.name = newName.slice(0, 160);
        s.phone = String(body.phone || '').trim().slice(0, 40);
        s.district = String(body.district || '').trim();
        s.school = String(body.school || '').trim().slice(0, 180);
        s.gender = journalGender_(body.gender);
        actionName = 'Угуучунун маалыматы түзөтүлдү';
        detail = s.name;
      } else if (op === 'removeListener' || op === 'restoreListener') {
        s.adminStatus = op === 'removeListener' ? 'removed' : '';
        actionName = op === 'removeListener' ? 'Угуучу чыгарылды (белгиленди)' : 'Угуучу кайра киргизилди';
        detail = String(s.name || '');
      } else if (op === 'mark') {
        var di = Number(body.dayIndex);
        if (!isFinite(di) || di < 0 || di >= (course.dates || []).length) return { ok: false, error: 'Күн табылган жок' };
        var mv = String(body.mark || '');
        if (['', '+', 'ж', 'с'].indexOf(mv) === -1) return { ok: false, error: 'Белги туура эмес' };
        s.marks = Array.isArray(s.marks) ? s.marks : [];
        while (s.marks.length < (course.dates || []).length) s.marks.push('');
        s.marks[di] = mv;
        actionName = 'Жоктоо админ панелден өзгөртүлдү';
        detail = String(s.name || '') + ' · ' + String((course.dates || [])[di] || '') + ' · ' + (mv || '—');
      } else if (op === 'grade') {
        var fields = ['testScore', 'lessonScore', 'totalScore'];
        for (var f = 0; f < fields.length; f++) {
          var key = fields[f];
          if (body[key] === undefined) continue;
          var raw = String(body[key]).trim();
          if (raw === '') { s[key] = ''; continue; }
          var n = Number(raw.replace(',', '.'));
          if (!isFinite(n) || n < 0 || n > 100) return { ok: false, error: 'Баа 0–100 аралыгында болушу керек' };
          s[key] = n;
        }
        actionName = 'Баа админ панелден коюлду';
        detail = String(s.name || '');
      } else {
        return { ok: false, error: 'Белгисиз аракет: ' + op };
      }
      course.updatedAt = nowIso;
    }
    u.updatedAt = nowIso;
    journalWriteUser_(read.sheet, entry);
    journalLog_(ss, actionName, who, label, detail);
    var fresh = journalData_();
    fresh.changed = { op: op, username: uname };
    return fresh;
  } finally {
    lock.releaseLock();
  }
}
