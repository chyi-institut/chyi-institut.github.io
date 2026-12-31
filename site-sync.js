// Live content sync for chyi-institut.github.io (homepage + normative library).
// Reads from Apps Script Web App (if configured) or falls back to public Google Sheets gviz.
// If neither is available or a section is empty, existing static content stays untouched.
(function () {
  var CONTENT_SHEET_ID = '1sRhraYnTlHTsE4sICVN6W9SQK_a5vVZElanbqJOUIrA';
  var DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbwO-IPPgI-Oe0hm0iKqtNMy3YR-lqx3Jtpuiguzwa2tas_iVEEZDXW3HYyOw0a1udWfgQ/exec'; // Paste deployed AdminSite.gs Web App URL here once deployed

  function getApiUrl() {
    if (window.CHYI_ADMIN_API_URL) return String(window.CHYI_ADMIN_API_URL).trim();
    try {
      var saved = localStorage.getItem('chyi_admin_api_url');
      if (saved && /^https:\/\/script\.google\.com\//.test(saved.trim())) return saved.trim();
    } catch (e) {}
    return DEFAULT_API_URL;
  }

  function safeUrl(u) {
    if (!u) return '';
    try {
      var parsed = new URL(String(u).trim(), location.href);
      return /^https?:$/.test(parsed.protocol) ? parsed.href : '';
    } catch (e) {
      return '';
    }
  }

  function getLang() {
    return (document.documentElement.lang || 'ky').toLowerCase().startsWith('ru') ? 'ru' : 'ky';
  }

  var KY_MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  function formatDate(iso, lang) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m) return String(iso || '');
    var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (lang === 'ru') {
      try {
        return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
          .format(new Date(Date.UTC(y, mo - 1, d)));
      } catch (e) { return iso; }
    }
    return d + '-' + KY_MONTHS[mo - 1] + ', ' + y;
  }

  function isTruthy(v) {
    if (v === true || v === 1) return true;
    var s = String(v == null ? '' : v).trim().toLowerCase();
    return s === 'true' || s === '1' || s === 'yes' || s === 'ооба' || s === 'да';
  }

  function parseGvizTable(text) {
    var m = /google\.visualization\.Query\.setResponse\(([\s\S]*?)\);\s*$/.exec(text || '');
    if (!m) return [];
    var json = JSON.parse(m[1]);
    var table = json && json.table;
    if (!table || !table.cols || !table.rows) return [];
    var headers = table.cols.map(function (c) { return String(c.label || '').trim(); });
    var startIdx = 0;
    if (headers.every(function (h) { return !h; }) && table.rows.length) {
      headers = table.rows[0].c.map(function (cell) { return cell && cell.v != null ? String(cell.v).trim() : ''; });
      startIdx = 1;
    }
    var rows = [];
    for (var i = startIdx; i < table.rows.length; i++) {
      var cells = table.rows[i].c || [];
      var obj = {};
      var hasVal = false;
      for (var c = 0; c < headers.length; c++) {
        var h = headers[c];
        if (!h) continue;
        var cell = cells[c];
        var val = cell ? (cell.f != null ? cell.f : cell.v) : '';
        if (val == null) val = '';
        if (h === 'active' || h === 'visible') {
          obj[h] = val === '' ? true : isTruthy(val);
        } else {
          obj[h] = String(val).trim();
        }
        if (String(val).trim() !== '') hasVal = true;
      }
      if (hasVal) rows.push(obj);
    }
    return rows;
  }

  function fetchGvizTab(sheetName) {
    var url = 'https://docs.google.com/spreadsheets/d/' + CONTENT_SHEET_ID +
      '/gviz/tq?tqx=out:json&headers=1&sheet=' + encodeURIComponent(sheetName);
    return fetch(url, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(parseGvizTable)
      .catch(function () { return []; });
  }

  function fetchViaGviz() {
    return Promise.all([
      fetchGvizTab('Жарыялар'),
      fetchGvizTab('Иш-чаралар'),
      fetchGvizTab('Курстар'),
      fetchGvizTab('Ченемдик документтер'),
      fetchGvizTab('Байланыш')
    ]).then(function (res) {
      var contact = {};
      res[4].forEach(function (row) {
        if (row.key) contact[row.key] = { ky: row.value_ky || '', ru: row.value_ru || '' };
      });
      return {
        ok: true,
        source: 'gviz',
        news: res[0].filter(function (x) { return x.active && (x.title_ky || x.title_ru); }),
        events: res[1].filter(function (x) { return x.active && (x.title_ky || x.title_ru); }),
        courses: res[2].filter(function (x) { return x.course_id; }),
        normative: res[3].filter(function (x) { return x.active && x.title; }),
        contact: contact
      };
    });
  }

  var contentPromise = null;
  function loadContent() {
    if (contentPromise) return contentPromise;
    if (window.__CHYI_MOCK_CONTENT__) {
      contentPromise = Promise.resolve(window.__CHYI_MOCK_CONTENT__);
      return contentPromise;
    }
    var apiUrl = getApiUrl();
    if (apiUrl) {
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 6000) : null;
      contentPromise = fetch(apiUrl + (apiUrl.indexOf('?') === -1 ? '?' : '&') + 'action=public_site_content', {
        cache: 'no-cache',
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (data) {
          if (timer) clearTimeout(timer);
          if (data && data.ok) return data;
          return fetchViaGviz();
        })
        .catch(function () {
          if (timer) clearTimeout(timer);
          return fetchViaGviz();
        });
      return contentPromise;
    }
    contentPromise = fetchViaGviz();
    return contentPromise;
  }

  var lastData = null;

  function applyNews(news) {
    if (!Array.isArray(news) || !news.length) return;
    var grid = document.querySelector('#news .news-grid');
    if (!grid) return;
    var lang = getLang();
    if (!grid.dataset.staticSaved) {
      grid.dataset.staticSaved = '1';
      grid._staticCards = Array.from(grid.children).map(function (n) { return n.cloneNode(true); });
    }
    var frag = document.createDocumentFragment();
    news.forEach(function (item) {
      var title = (lang === 'ru' ? (item.title_ru || item.title_ky) : (item.title_ky || item.title_ru)) || '';
      var body = (lang === 'ru' ? (item.text_ru || item.text_ky) : (item.text_ky || item.text_ru)) || '';
      var source = (lang === 'ru' ? (item.source_ru || item.source_ky) : (item.source_ky || item.source_ru)) || '';
      var link = safeUrl(item.link_url);
      var imgUrl = safeUrl(item.image_url);
      if (!title) return;

      var card = document.createElement('article');
      card.className = 'news-card news-card-live';

      if (imgUrl) {
        var img = document.createElement('img');
        img.className = 'news-card-photo';
        img.src = imgUrl;
        img.alt = title;
        img.loading = 'eager';
        img.decoding = 'async';
        card.appendChild(img);
      }

      if (item.date) {
        var tm = document.createElement('time');
        tm.dateTime = item.date;
        tm.textContent = formatDate(item.date, lang);
        card.appendChild(tm);
      }

      var h3 = document.createElement('h3');
      if (link) {
        var a = document.createElement('a');
        a.href = link;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = title;
        h3.appendChild(a);
      } else {
        h3.textContent = title;
      }
      card.appendChild(h3);

      if (body) {
        var p = document.createElement('p');
        p.textContent = body;
        card.appendChild(p);
      }

      if (source) {
        var srcSpan = document.createElement('span');
        srcSpan.className = 'news-source marked-label';
        srcSpan.textContent = source;
        card.appendChild(srcSpan);
      }

      frag.appendChild(card);
    });
    if (grid._staticCards && news.length < 4) {
      grid._staticCards.slice(0, 4 - news.length).forEach(function (n) {
        frag.appendChild(n.cloneNode(true));
      });
    }
    grid.replaceChildren(frag);
  }

  function applyEvents(events) {
    if (!Array.isArray(events) || !events.length) return;
    var lang = getLang();
    var schedList = document.querySelector('#course-schedule-list');
    if (schedList) {
      var frag = document.createDocumentFragment();
      events.forEach(function (ev) {
        var title = (lang === 'ru' ? (ev.title_ru || ev.title_ky) : (ev.title_ky || ev.title_ru)) || '';
        var place = (lang === 'ru' ? (ev.place_ru || ev.place_ky) : (ev.place_ky || ev.place_ru)) || '';
        var link = safeUrl(ev.link_url);
        if (!title) return;
        var li = document.createElement('li');
        li.className = 'course-schedule-card';
        var h3 = document.createElement('h3');
        if (link) {
          var a = document.createElement('a');
          a.href = link;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = title;
          h3.appendChild(a);
        } else {
          h3.textContent = title;
        }
        li.appendChild(h3);
        if (ev.date) {
          var tm = document.createElement('time');
          tm.dateTime = ev.date;
          tm.textContent = formatDate(ev.date, lang);
          li.appendChild(tm);
        }
        if (place) {
          var pl = document.createElement('p');
          pl.className = 'event-place';
          pl.textContent = place;
          li.appendChild(pl);
        }
        frag.appendChild(li);
      });
      schedList.replaceChildren(frag);
    }
  }

  function applyCourses(overrides) {
    if (!Array.isArray(overrides) || !overrides.length || !Array.isArray(window.CHYI_DEPARTMENTS)) return;
    var byId = {};
    overrides.forEach(function (o) {
      if (o && o.course_id) byId[o.course_id] = o;
    });
    var lang = getLang();
    window.CHYI_DEPARTMENTS.forEach(function (dept) {
      if (!dept._origCourses) dept._origCourses = dept.courses.slice();
      dept.courses = dept._origCourses
        .filter(function (c) {
          var ov = byId[c.id];
          return !ov || ov.visible !== false;
        })
        .map(function (c) {
          var ov = byId[c.id];
          if (!ov) return c;
          return Object.assign({}, c, {
            href: ov.href ? safeUrl(ov.href) || c.href : c.href,
            title: {
              ky: ov.title_ky || c.title.ky,
              ru: ov.title_ru || c.title.ru
            },
            lead: {
              ky: ov.lead_ky || (c.lead && c.lead.ky) || '',
              ru: ov.lead_ru || (c.lead && c.lead.ru) || ''
            }
          });
        });
      var badge = document.querySelector('.direction-card[href="#dept-' + dept.id + '"] .direction-meta');
      if (badge) {
        badge.textContent = dept.courses.length + (lang === 'ru' ? ' курс.' : ' курс');
      }
    });
    window.dispatchEvent(new CustomEvent('chyi:courses-updated'));
  }

  function applyContact(contact) {
    if (!contact || typeof contact !== 'object') return;
    var lang = getLang();
    function pick(key) {
      var entry = contact[key];
      if (!entry) return '';
      return (lang === 'ru' ? (entry.ru || entry.ky) : (entry.ky || entry.ru)) || '';
    }
    var addr = pick('address');
    if (addr) {
      document.querySelectorAll('[data-t="streetAddress"]').forEach(function (el) { el.textContent = addr; });
    }
    var phone = pick('phone');
    var email = pick('email');
    var hours = pick('hours');
    var footerContact = document.querySelector('#contact .footer-grid > div:last-child');
    if (footerContact && (phone || email || hours)) {
      var box = footerContact.querySelector('.live-contact-extra');
      if (!box) {
        box = document.createElement('div');
        box.className = 'live-contact-extra';
        footerContact.appendChild(box);
      }
      var lines = [];
      if (phone) lines.push('📞 ' + phone);
      if (email) lines.push('✉️ ' + email);
      if (hours) lines.push('🕒 ' + hours);
      box.textContent = lines.join(' · ');
    }
  }

  function applyAll(data) {
    if (!data || !data.ok) return;
    lastData = data;
    applyNews(data.news);
    applyEvents(data.events);
    applyCourses(data.courses);
    applyContact(data.contact);
  }

  window.CHYI_SYNC = {
    contentSheetId: CONTENT_SHEET_ID,
    getApiUrl: getApiUrl,
    loadContent: loadContent,
    applyAll: applyAll,
    getNormativeDocs: function () {
      return loadContent().then(function (d) { return (d && d.normative) || []; }).catch(function () { return []; });
    }
  };

  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('[data-lang]')) {
      setTimeout(function () { if (lastData) applyAll(lastData); }, 40);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { loadContent().then(applyAll); });
  } else {
    loadContent().then(applyAll);
  }
})();
