/* Ченемдик база: data/normative-docs.json файлынан документтерди окуп көрсөтөт */
(() => {
  const DATA_URL = 'data/normative-docs.json';
  const $ = (id) => document.getElementById(id);
  const state = { q: '', type: '', subject: '', year: '', lang: '', sort: 'new' };
  let docs = [];

  const FOLDER_ICONS = {
    'Жалпы ченемдер': '⚖️', 'Мамлекеттик тил': '🗣️', 'Жалпы билим берүү': '🏫',
    'Башталгыч билим берүү': '🧒', 'Мектепке чейинки билим берүү': '🧸', 'Окуу пландары': '🗓️',
    'Тарых жана коом таануу': '🏛️', 'Мугалимдердин квалификациясын жогорулатуу': '📈',
    'Санариптештирүү': '💻', 'Инклюзивдик билим берүү': '🤝', 'Китепкана': '📚'
  };
  const MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];

  const norm = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[«»"'“”„]/g, '').replace(/\s+/g, ' ').trim();
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => { try { const x = new URL(String(u), location.href); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
  const yearOf = (d) => (d.date && /^\d{4}/.test(d.date)) ? d.date.slice(0, 4) : '';

  function formatDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return iso || '';
    return `${Number(m[3])}-${MONTHS[Number(m[2]) - 1]}, ${m[1]}-жыл`;
  }

  function fillSelect(sel, values, allLabel) {
    const cur = sel.value;
    sel.innerHTML = `<option value="">${esc(allLabel)}</option>` + values.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
    if (values.includes(cur)) sel.value = cur;
  }

  function uniq(arr) { return [...new Set(arr.filter(Boolean))]; }

  function renderFolders() {
    const counts = new Map();
    docs.forEach((d) => counts.set(d.subject || 'Башка', (counts.get(d.subject || 'Башка') || 0) + 1));
    const grid = $('nb-folder-grid');
    grid.innerHTML = [...counts.entries()].map(([name, n]) => `
      <button type="button" class="nb-folder${state.subject === name ? ' is-active' : ''}" data-subject="${esc(name)}" aria-pressed="${state.subject === name}">
        <span class="nb-folder-icon" aria-hidden="true">${FOLDER_ICONS[name] || '📁'}</span>
        <span class="nb-folder-name">${esc(name)}</span>
        <span class="nb-folder-count">${n} документ</span>
      </button>`).join('');
    $('nb-all').hidden = !state.subject;
  }

  function matches(d) {
    if (state.type && d.type !== state.type) return false;
    if (state.subject && (d.subject || 'Башка') !== state.subject) return false;
    if (state.year === 'none' ? !!yearOf(d) : (state.year && yearOf(d) !== state.year)) return false;
    if (state.lang && d.language !== state.lang) return false;
    if (state.q) {
      const hay = norm([d.title, d.type, d.subject, d.issuer, d.number, d.date, yearOf(d), d.language, d.note].join(' '));
      if (!norm(state.q).split(' ').every((w) => hay.includes(w))) return false;
    }
    return true;
  }

  function sorted(list) {
    const byTitle = (a, b) => a.title.localeCompare(b.title, 'ky');
    if (state.sort === 'title') return list.sort(byTitle);
    const key = (d) => d.date || '';
    return list.sort((a, b) => {
      if (!key(a) && key(b)) return 1;
      if (key(a) && !key(b)) return -1;
      const c = key(a).localeCompare(key(b));
      return (state.sort === 'old' ? c : -c) || byTitle(a, b);
    });
  }

  function card(d) {
    const url = safeUrl(d.url);
    const file = safeUrl(d.fileUrl);
    const meta = [
      d.issuer && ['Кабыл алган орган', d.issuer],
      d.number && ['Номери', d.number],
      d.date && ['Датасы', formatDate(d.date)],
      d.language && ['Тили', d.language]
    ].filter(Boolean);
    const ext = file ? (file.split('?')[0].split('.').pop() || '').toUpperCase() : '';
    return `<li class="nb-card">
      <div class="nb-card-tags"><span class="nb-tag nb-tag-type">${esc(d.type || 'Документ')}</span><span class="nb-tag">${esc(d.subject || 'Башка')}</span></div>
      <h3 class="nb-card-title">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(d.title)}</a>` : esc(d.title)}</h3>
      ${meta.length ? `<dl class="nb-meta">${meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
      ${d.note ? `<p class="nb-card-note">${esc(d.note)}</p>` : ''}
      <div class="nb-card-actions">
        ${url ? `<a class="button primary compact nb-open" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Ачуу <span aria-hidden="true">↗</span><span class="nb-sr"> (жаңы өтмөктө)</span></a>` : ''}
        ${file ? `<a class="button secondary compact nb-file" href="${esc(file)}" target="_blank" rel="noopener noreferrer">Файл${ext ? ' (' + esc(ext) + ')' : ''} <span aria-hidden="true">⬇</span></a>` : ''}
        ${url ? `<span class="nb-print-url nb-print-only">${esc(url)}</span>` : ''}
      </div>
    </li>`;
  }

  function render() {
    const list = sorted(docs.filter(matches));
    $('nb-list').innerHTML = list.map(card).join('');
    $('nb-empty').hidden = list.length !== 0;
    const parts = [];
    if (state.subject) parts.push(`папка: ${state.subject}`);
    if (state.q) parts.push(`издөө: «${state.q}»`);
    $('nb-count').textContent = `Табылды: ${list.length} / ${docs.length} документ${parts.length ? ' (' + parts.join(', ') + ')' : ''}`;
    $('nb-print-info').textContent = $('nb-count').textContent;
    $('nb-results-title').textContent = state.subject ? state.subject : 'Документтер';
    renderFolders();
  }

  function syncControls() {
    $('nb-q').value = state.q;
    $('nb-type').value = state.type;
    $('nb-subject').value = state.subject;
    $('nb-year').value = state.year;
    $('nb-lang').value = state.lang;
    $('nb-sort').value = state.sort;
  }

  function bind() {
    $('nb-q').addEventListener('input', (e) => { state.q = e.target.value; render(); });
    [['nb-type', 'type'], ['nb-subject', 'subject'], ['nb-year', 'year'], ['nb-lang', 'lang'], ['nb-sort', 'sort']].forEach(([id, key]) => {
      $(id).addEventListener('change', (e) => { state[key] = e.target.value; render(); });
    });
    $('nb-folder-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('.nb-folder');
      if (!btn) return;
      state.subject = state.subject === btn.dataset.subject ? '' : btn.dataset.subject;
      syncControls();
      render();
      document.querySelector('.nb-tools').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('nb-all').addEventListener('click', () => { state.subject = ''; syncControls(); render(); });
    $('nb-reset').addEventListener('click', () => {
      Object.assign(state, { q: '', type: '', subject: '', year: '', lang: '', sort: 'new' });
      syncControls(); render();
    });
    $('nb-print').addEventListener('click', () => window.print());
  }

  async function load() {
    try {
      const res = await fetch(DATA_URL + '?v=' + Date.now(), { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      docs = (Array.isArray(data) ? data : data.documents || []).filter((d) => d && d.title);
      if (window.CHYI_SYNC && typeof window.CHYI_SYNC.getNormativeDocs === 'function') {
        try {
          const liveDocs = await window.CHYI_SYNC.getNormativeDocs();
          if (Array.isArray(liveDocs) && liveDocs.length) {
            const byId = new Map(docs.map((d) => [d.id, d]));
            const extra = [];
            liveDocs.forEach((ld) => {
              if (!ld || !ld.title) return;
              if (ld.id && byId.has(ld.id)) {
                Object.assign(byId.get(ld.id), ld);
              } else {
                extra.push(ld);
              }
            });
            docs = [...extra, ...docs];
          }
        } catch (e) {}
      }
      const types = uniq([...(data.types || []), ...docs.map((d) => d.type)]).filter((t) => docs.some((d) => d.type === t));
      fillSelect($('nb-type'), types, 'Бардык түрлөр');
      fillSelect($('nb-subject'), uniq(docs.map((d) => d.subject || 'Башка')), 'Бардык багыттар');
      const years = uniq(docs.map(yearOf)).sort().reverse();
      fillSelect($('nb-year'), years, 'Бардык жылдар');
      if (docs.some((d) => !yearOf(d))) $('nb-year').insertAdjacentHTML('beforeend', '<option value="none">Датасы көрсөтүлгөн эмес</option>');
      fillSelect($('nb-lang'), uniq(docs.map((d) => d.language)), 'Бардык тилдер');
      if (data.updated) $('nb-updated').textContent = 'Тизме жаңыртылган: ' + formatDate(data.updated);
      bind();
      render();
    } catch (err) {
      $('nb-error').hidden = false;
      console.error('normative:', err);
    }
  }

  load();
})();
