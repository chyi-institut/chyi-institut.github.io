// Optional backend: set window.CERT_VERIFY_API_URL before this script.
// A JSON body { certificate: { id, holder, courseId, ... } } counts as a registry confirmation.
(function () {
  const form = document.querySelector('#verify-form');
  const input = document.querySelector('#cert-id');
  const stateEl = document.querySelector('#verify-state');
  const hintEl = document.querySelector('#verify-hint');
  const detailsEl = document.querySelector('#verify-details');

  function show(kind, record) {
    const idle = kind === 'idle';
    stateEl.hidden = idle;
    hintEl.hidden = idle || kind === 'enter';
    stateEl.dataset.state = kind;
    const titles = {
      registry: 'resultRegistry',
      qr: 'resultQr',
      missing: 'resultMissing',
      enter: 'resultEnter',
    };
    const hints = { registry: 'hintRegistry', qr: 'hintQr', missing: 'hintMissing' };
    stateEl.textContent = idle ? '' : window.CHYI.t(titles[kind]);
    hintEl.textContent = hints[kind] ? window.CHYI.t(hints[kind]) : '';
    detailsEl.replaceChildren();
    if (!record) return;
    const course = window.CHYI.courseTitle(record.courseId);
    const subject = window.CHYI.courseTitle(record.subject) || record.subject;
    const district = window.CHYI.districtLabel(record.district);
    const rows = [
      ['fieldId', record.id],
      ['fieldName', record.name],
      ['fieldPin', record.pin],
      ['fieldCourse', course || subject],
      ['fieldDistrict', district],
      ['fieldSchool', record.school],
      ['fieldSubject', subject && subject !== course ? subject : ''],
      ['fieldIssued', record.issued ? window.CHYI.formatDate(record.issued) : ''],
      ['fieldEmail', record.email],
    ];
    for (const [key, value] of rows) {
      if (!value) continue;
      const term = document.createElement('dt');
      term.textContent = window.CHYI.t(key);
      const description = document.createElement('dd');
      description.textContent = value;
      detailsEl.append(term, description);
    }
  }

  async function lookup(id, dataParam) {
    const clean = String(id || '').trim();
    if (!clean) {
      show(dataParam ? 'missing' : 'idle', null);
      return;
    }
    let registry = [];
    try {
      registry = await window.CHYI.loadRegistry();
    } catch {
      registry = [];
    }
    let apiRecord = null;
    if (window.CERT_VERIFY_API_URL) {
      try {
        apiRecord = await window.CHYI.loadApi(clean);
      } catch {
        apiRecord = null;
      }
    }
    const official = apiRecord || registry.find((item) => window.CHYI.sameId(item.id, clean));
    if (official) {
      show('registry', official);
      return;
    }
    const payload = window.CHYI.readPayload(dataParam);
    if (payload && window.CHYI.sameId(payload.id, clean)) {
      show('qr', payload);
      return;
    }
    show('missing', null);
  }

  function currentParams() {
    return new URL(location.href).searchParams;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const url = new URL(location.href);
    const id = input.value.trim();
    if (id) url.searchParams.set('id', id);
    else url.searchParams.delete('id');
    url.searchParams.delete('data');
    if (window.CHYI.lang() === 'ru') url.searchParams.set('lang', 'ru');
    else url.searchParams.delete('lang');
    history.replaceState(null, '', url);
    if (!id) show('enter', null);
    else lookup(id, null);
  });

  document.addEventListener('chyi-language', () => {
    const params = currentParams();
    input.value = params.get('id') || input.value;
    lookup(params.get('id') || '', params.get('data'));
  });

  const params = currentParams();
  if (params.get('id')) {
    input.value = params.get('id');
    lookup(params.get('id'), params.get('data'));
  } else {
    show('idle', null);
  }
}());
