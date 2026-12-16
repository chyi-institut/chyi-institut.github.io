/* Колдонуучу колдонмосу: басып чыгаруу жана «Бул бетте» тизмеси */
(() => {
  const body = document.body;
  const toc = document.getElementById('guide-toc');
  const mobile = window.matchMedia('(max-width: 60rem)');
  const sections = [...document.querySelectorAll('.guide-section')];

  // Телефондо «Бул бетте» тизмеси жабык турат
  function syncToc() { if (toc) toc.open = !mobile.matches; }
  syncToc();
  mobile.addEventListener?.('change', syncToc);
  toc?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { if (mobile.matches) toc.open = false; }));

  // Бүт баракты басып чыгаруу
  function printAll() {
    body.classList.remove('print-one');
    sections.forEach((s) => s.classList.remove('print-target'));
    window.print();
  }
  // Бир бөлүмдү гана басып чыгаруу
  function printSection(section) {
    body.classList.add('print-one');
    sections.forEach((s) => s.classList.toggle('print-target', s === section));
    window.print();
  }
  document.getElementById('guide-print')?.addEventListener('click', printAll);
  document.querySelectorAll('[data-print]').forEach((btn) => btn.addEventListener('click', () => {
    const section = btn.closest('.guide-section');
    if (section) printSection(section); else printAll();
  }));
  window.addEventListener('afterprint', () => {
    body.classList.remove('print-one');
    sections.forEach((s) => s.classList.remove('print-target'));
  });
  // Басып чыгарууда FAQ жооптору ачык болсун
  let closedBefore = [];
  window.addEventListener('beforeprint', () => {
    closedBefore = [...document.querySelectorAll('.guide-faq details:not([open])')];
    closedBefore.forEach((d) => { d.open = true; });
  });
  window.addEventListener('afterprint', () => { closedBefore.forEach((d) => { d.open = false; }); closedBefore = []; });

  // Учурдагы бөлүмдү «Бул бетте» тизмесинде белгилөө
  const links = [...document.querySelectorAll('[data-toc]')];
  function mark(id) {
    links.forEach((a) => {
      if (a.dataset.toc === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window && sections.length) {
    const seen = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
      const visible = [...seen.entries()].filter(([, v]) => v !== null).sort((a, b) => a[1] - b[1]);
      if (visible.length) mark(visible[0][0]);
    }, { rootMargin: '-10% 0px -60% 0px' });
    sections.forEach((s) => io.observe(s));
  }
  function scrollToHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ block: 'start' });
  }
  // Шилтемедеги #бөлүм боюнча ошол бөлүмгө жеткирүү (сүрөттөр жүктөлгөндөн кийин да)
  scrollToHash();
  window.addEventListener('load', () => setTimeout(scrollToHash, 50));
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash) mark(hash);
  window.addEventListener('hashchange', () => mark(decodeURIComponent(location.hash.slice(1))));
})();

// Электрондук журнал: «?» шилтемеси тандалган өтмөккө жараша колдонмонун бөлүмүн ачат
(() => {
  const help = document.getElementById('journal-help');
  if (!help) return;
  const enroll = document.getElementById('tab-enroll-btn');
  const update = () => {
    const isListener = enroll && enroll.getAttribute('aria-selected') === 'true';
    help.href = isListener ? 'guide.html#listener' : 'guide.html#teacher';
    const label = isListener ? 'Колдонмо: угуучу үчүн' : 'Колдонмо: мугалим үчүн';
    help.title = label;
    help.setAttribute('aria-label', label);
  };
  document.querySelector('.j-tabs-pill')?.addEventListener('click', () => setTimeout(update, 0));
  window.addEventListener('load', () => setTimeout(update, 0));
  update();
})();

// Администратор киргенде жумушчу панелдеги «?» администратор бөлүмүн ачат
(() => {
  const help = document.getElementById('journal-help-ws');
  const filter = document.getElementById('admin-subject-filter');
  if (!help || !filter) return;
  const update = () => {
    const admin = !filter.hidden;
    help.href = admin ? 'guide.html#admin' : 'guide.html#teacher';
    const label = admin ? 'Колдонмо: администратор үчүн' : 'Колдонмо: мугалим үчүн';
    help.title = label;
    help.setAttribute('aria-label', label);
  };
  new MutationObserver(update).observe(filter, { attributes: true, attributeFilter: ['hidden'] });
  update();
})();
