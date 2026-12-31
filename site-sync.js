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
      fetchGvizTab('Байланыш'),
      fetchGvizTab('Медиа')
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
        contact: contact,
        media: (res[5] || []).filter(function (x) { return x.visible !== false && (x.url || x.image); })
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

  /* ==================== MEDIA: images, videos, gallery ==================== */
  var MEDIA_CSS = [
    '.chyi-video{position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#171236;margin:.2rem 0}',
    '.chyi-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}',
    '.chyi-video-vertical{aspect-ratio:9/16;max-width:340px;margin-inline:auto}',
    '.chyi-video-instagram{aspect-ratio:4/5;max-width:420px;margin-inline:auto;background:#fff}',
    '.chyi-video-play{position:absolute;inset:0;width:100%;height:100%;border:0;padding:0;cursor:pointer;background:linear-gradient(135deg,#3b2888,#573fd4);display:grid;place-items:center;color:#fff}',
    '.chyi-video-play img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
    '.chyi-video-play .chyi-play-ico{position:relative;z-index:1;width:62px;height:44px;border-radius:12px;background:rgba(20,12,50,.78);display:grid;place-items:center;transition:transform .15s,background .15s}',
    '.chyi-video-play:hover .chyi-play-ico,.chyi-video-play:focus-visible .chyi-play-ico{transform:scale(1.08);background:#e62117}',
    '.chyi-video-play .chyi-play-ico svg{width:24px;height:24px;fill:#fff;margin-left:3px}',
    '.chyi-video-play .chyi-video-provider{position:absolute;left:10px;bottom:10px;z-index:1;padding:3px 10px;border-radius:999px;background:rgba(20,12,50,.72);font-size:.78rem;font-weight:700}',
    '.chyi-video-link{display:inline-flex;align-items:center;gap:6px;font-weight:700;color:#3b2888;text-decoration:none;padding:8px 14px;border-radius:999px;background:#eeebff}',
    '.chyi-video-link:hover{text-decoration:underline}',
    '.news-card-live .news-card-photo{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;display:block}',
    '.event-card-photo{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;display:block}',
    '.media-gallery-section[hidden]{display:none!important}',
    '.media-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:1.3rem}',
    '.media-tile{margin:0;display:flex;flex-direction:column;gap:.55rem;background:#fff;border:1px solid rgba(59,40,136,.1);border-radius:22px;padding:10px;box-shadow:0 4px 16px rgba(38,25,96,.06);min-width:0}',
    '.media-tile-btn{position:relative;display:block;width:100%;padding:0;border:0;border-radius:14px;overflow:hidden;background:#eceaf6;cursor:zoom-in;aspect-ratio:4/3}',
    '.media-tile-btn img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .25s}',
    '.media-tile-btn:hover img{transform:scale(1.04)}',
    '.media-tile .chyi-video{border-radius:14px;margin:0}',
    '.media-tile-video-thumb{position:relative;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#171236}',
    '.media-tile figcaption{padding:0 6px 4px;font-weight:700;color:#171236;font-size:.95rem;line-height:1.35}',
    '.media-tile-meta{display:block;font-weight:500;color:#565078;font-size:.82rem;margin-top:2px}',
    '.media-lightbox{border:0;padding:0;background:transparent;max-width:min(96vw,1400px);max-height:96vh;overflow:visible}',
    '.media-lightbox::backdrop{background:rgba(12,8,30,.86)}',
    '.media-lightbox-inner{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}',
    '.media-lightbox img{max-width:min(96vw,1400px);max-height:86vh;border-radius:14px;display:block;object-fit:contain}',
    '.media-lightbox-cap{color:#fff;font-weight:600;text-align:center;max-width:90vw}',
    '.media-lightbox-close{position:absolute;top:-14px;right:-14px;width:42px;height:42px;border-radius:50%;border:0;background:#ffc71f;color:#171236;font-size:1.3rem;font-weight:800;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.3)}',
    '@media (max-width:900px){.media-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '@media (max-width:560px){.media-grid{grid-template-columns:1fr;gap:14px}.media-lightbox-close{top:6px;right:6px}}'
  ].join('');

  function ensureMediaCss() {
    if (document.getElementById('chyi-media-css')) return;
    var st = document.createElement('style');
    st.id = 'chyi-media-css';
    st.textContent = MEDIA_CSS;
    document.head.appendChild(st);
  }

  function driveImageUrl(u, size) {
    var s = String(u || '').trim();
    var m = /drive\.google\.com\/(?:file\/d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=|thumbnail\?(?:[^#]*&)?id=)([a-zA-Z0-9_-]{10,})/.exec(s);
    if (m) return 'https://lh3.googleusercontent.com/d/' + m[1] + '=w' + (size || 1600);
    return s;
  }

  function imageUrl(u, size) {
    return safeUrl(driveImageUrl(u, size));
  }

  function parseVideoLink(raw) {
    var s = safeUrl(raw);
    if (!s) return null;
    var u;
    try { u = new URL(s); } catch (e) { return null; }
    var host = u.hostname.replace(/^(www|m|mobile|web)\./, '').toLowerCase();
    var path = u.pathname;
    var m;
    if (host === 'youtu.be') {
      m = /^\/([A-Za-z0-9_-]{11})/.exec(path);
      if (m) return { provider: 'youtube', id: m[1] };
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      m = /^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})/.exec(path);
      var v = u.searchParams.get('v');
      if (!m && v && /^[A-Za-z0-9_-]{11}$/.test(v)) m = [null, v];
      if (m) return { provider: 'youtube', id: m[1], vertical: /^\/shorts\//.test(path) };
    }
    if (host === 'instagram.com' || host === 'instagr.am') {
      m = /^\/(?:[A-Za-z0-9_.]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/.exec(path);
      if (m) return { provider: 'instagram', id: m[2], kind: m[1] === 'reels' ? 'reel' : m[1] };
    }
    if (host === 'tiktok.com') {
      m = /\/video\/(\d+)/.exec(path) || /^\/(?:embed(?:\/v2)?|v)\/(\d+)/.exec(path);
      if (m) return { provider: 'tiktok', id: m[1] };
    }
    if (host === 'facebook.com' || host === 'fb.watch' || host === 'fb.com') {
      return { provider: 'facebook', id: s };
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      m = /\/(?:video\/)?(\d+)/.exec(path);
      if (m) return { provider: 'vimeo', id: m[1] };
    }
    return { provider: 'link', id: '', href: s };
  }

  function videoEmbedSrc(info) {
    if (info.provider === 'youtube') return 'https://www.youtube-nocookie.com/embed/' + info.id + '?autoplay=1&rel=0';
    if (info.provider === 'instagram') return 'https://www.instagram.com/' + info.kind + '/' + info.id + '/embed/';
    if (info.provider === 'tiktok') return 'https://www.tiktok.com/embed/v2/' + info.id;
    if (info.provider === 'facebook') return 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(info.id) + '&show_text=false&autoplay=true';
    if (info.provider === 'vimeo') return 'https://player.vimeo.com/video/' + info.id + '?autoplay=1';
    return '';
  }

  var PROVIDER_NAMES = { youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', vimeo: 'Vimeo' };

  function makeIframe(src, title) {
    var f = document.createElement('iframe');
    f.src = src;
    f.title = title || 'Video';
    f.loading = 'lazy';
    f.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    return f;
  }

  // Returns a DOM node for a video link, or null if no link.
  function videoNode(raw, title, poster) {
    var info = parseVideoLink(raw);
    if (!info) return null;
    ensureMediaCss();
    var lang = getLang();
    if (info.provider === 'link') {
      var a = document.createElement('a');
      a.className = 'chyi-video-link';
      a.href = info.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = lang === 'ru' ? 'Смотреть видео ↗' : 'Видеону көрүү ↗';
      return a;
    }
    var box = document.createElement('div');
    box.className = 'chyi-video chyi-video-' + info.provider + (info.vertical || info.provider === 'tiktok' ? ' chyi-video-vertical' : '');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chyi-video-play';
    btn.setAttribute('aria-label', (lang === 'ru' ? 'Смотреть видео' : 'Видеону көрүү') + (title ? ': ' + title : ''));
    var thumb = imageUrl(poster, 800) || (info.provider === 'youtube' ? 'https://i.ytimg.com/vi/' + info.id + '/hqdefault.jpg' : '');
    if (thumb) {
      var im = document.createElement('img');
      im.src = thumb;
      im.alt = '';
      im.loading = 'lazy';
      im.decoding = 'async';
      btn.appendChild(im);
    }
    var ico = document.createElement('span');
    ico.className = 'chyi-play-ico';
    ico.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
    btn.appendChild(ico);
    var pv = document.createElement('span');
    pv.className = 'chyi-video-provider';
    pv.textContent = '▶ ' + PROVIDER_NAMES[info.provider];
    btn.appendChild(pv);
    btn.addEventListener('click', function () {
      box.replaceChildren(makeIframe(videoEmbedSrc(info), title || PROVIDER_NAMES[info.provider]));
    });
    box.appendChild(btn);
    return box;
  }

  function openLightbox(src, caption) {
    ensureMediaCss();
    var dlg = document.getElementById('chyi-media-lightbox');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'chyi-media-lightbox';
      dlg.className = 'media-lightbox';
      dlg.innerHTML = '<div class="media-lightbox-inner"><button type="button" class="media-lightbox-close" aria-label="Жабуу">✕</button><img alt=""><div class="media-lightbox-cap"></div></div>';
      document.body.appendChild(dlg);
      dlg.querySelector('.media-lightbox-close').addEventListener('click', function () { dlg.close(); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', function () { dlg.querySelector('img').removeAttribute('src'); });
    }
    var img = dlg.querySelector('img');
    img.src = src;
    img.alt = caption || '';
    var cap = dlg.querySelector('.media-lightbox-cap');
    cap.textContent = caption || '';
    cap.hidden = !caption;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else window.open(src, '_blank', 'noopener');
  }

  function ensureMediaSection() {
    var sec = document.getElementById('media-gallery');
    if (sec) return sec;
    var news = document.getElementById('news');
    if (!news || !news.parentNode) return null;
    sec = document.createElement('section');
    sec.className = 'media-gallery-section section';
    sec.id = 'media-gallery';
    sec.hidden = true;
    sec.setAttribute('aria-labelledby', 'media-gallery-title');
    sec.innerHTML = '<div class="wrap"><div class="section-head"><span class="eyebrow" data-media-eyebrow>Галерея</span><h2 id="media-gallery-title">Медиа / Галерея</h2></div><div class="media-grid" id="media-grid"></div></div>';
    news.parentNode.insertBefore(sec, news.nextSibling);
    return sec;
  }

  function applyMedia(media) {
    var isHome = !!document.getElementById('news');
    if (!isHome) return;
    var items = Array.isArray(media) ? media.filter(function (m) {
      if (!m || m.visible === false) return false;
      var s = String(m.visible == null ? '' : m.visible).trim().toLowerCase();
      if (s === 'false' || s === '0') return false;
      return !!(m.url || m.image);
    }) : [];
    var sec = document.getElementById('media-gallery');
    if (!items.length) {
      if (sec) { sec.hidden = true; var g = sec.querySelector('#media-grid'); if (g) g.replaceChildren(); }
      return;
    }
    sec = ensureMediaSection();
    if (!sec) return;
    ensureMediaCss();
    var lang = getLang();
    sec.querySelector('[data-media-eyebrow]').textContent = lang === 'ru' ? 'Фото и видео' : 'Сүрөт жана видео';
    sec.querySelector('#media-gallery-title').textContent = lang === 'ru' ? 'Медиа / Галерея' : 'Медиа / Галерея';
    var grid = sec.querySelector('#media-grid');
    var frag = document.createDocumentFragment();
    items.forEach(function (m) {
      var type = String(m.type || '').toLowerCase() === 'video' ? 'video' : 'image';
      var title = (lang === 'ru' ? (m.title_ru || m.title_ky) : (m.title_ky || m.title_ru)) || '';
      var fig = document.createElement('figure');
      fig.className = 'media-tile media-tile-' + type;
      if (type === 'image') {
        var src = imageUrl(m.url || m.image, 1600);
        if (!src) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'media-tile-btn';
        b.setAttribute('aria-label', (lang === 'ru' ? 'Открыть изображение' : 'Сүрөттү чоңойтуу') + (title ? ': ' + title : ''));
        var im = document.createElement('img');
        im.src = imageUrl(m.url || m.image, 800);
        im.alt = title;
        im.loading = 'lazy';
        im.decoding = 'async';
        b.appendChild(im);
        b.addEventListener('click', function () { openLightbox(src, title); });
        fig.appendChild(b);
      } else {
        var node = videoNode(m.url, title, m.image);
        if (!node) return;
        fig.appendChild(node);
      }
      if (title || m.date) {
        var cap = document.createElement('figcaption');
        cap.textContent = title;
        if (m.date) {
          var meta = document.createElement('span');
          meta.className = 'media-tile-meta';
          meta.textContent = formatDate(m.date, lang);
          cap.appendChild(meta);
        }
        fig.appendChild(cap);
      }
      frag.appendChild(fig);
    });
    grid.replaceChildren(frag);
    sec.hidden = !grid.children.length;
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
      var imgUrl = imageUrl(item.image_url, 1200);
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

      var newsVideo = item.video_url ? videoNode(item.video_url, title) : null;
      if (newsVideo) card.appendChild(newsVideo);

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
        var evImg = imageUrl(ev.image_url, 800);
        if (evImg) {
          var eim = document.createElement('img');
          eim.className = 'event-card-photo';
          eim.src = evImg;
          eim.alt = title;
          eim.loading = 'lazy';
          eim.decoding = 'async';
          li.appendChild(eim);
        }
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
        var evVideo = ev.video_url ? videoNode(ev.video_url, title) : null;
        if (evVideo) li.appendChild(evVideo);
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
    applyMedia(data.media);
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
