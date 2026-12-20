(function browserFeatures() {
  'use strict';
  const productURL = (id) => 'obal-' + id + '.html';
  const body = document.body,
    type = body.dataset.view,
    id = body.dataset.key;
  const params = new URLSearchParams(location.search);
  const picks = 'highpack.compare.1';
  const valid = (ids) => [...new Set(ids.filter((id) => byId(id)))].slice(0, 3);
  let selected = [];
  try {
    const rows = JSON.parse(sessionStorage.getItem(picks));
    if (Array.isArray(rows)) selected = valid(rows);
  } catch {}
  if (type === 'compare' && params.has('obal')) selected = valid(params.getAll('obal'));
  const compareURL = () =>
    'srovnani.html' + (selected.length ? '?' + selected.map((id) => 'obal=' + id).join('&') : '');
  function sync() {
    try {
      sessionStorage.setItem(picks, JSON.stringify(selected));
    } catch {}
    for (const b of $$('[data-compare]')) {
      const isOn = selected.includes(b.dataset.compare);
      b.setAttribute('aria-pressed', String(isOn));
      b.textContent = isOn ? '✓ Ve srovnání' : '+ Porovnat';
      b.setAttribute(
        'aria-label',
        (isOn ? 'Odebrat ze srovnání – ' : 'Porovnat – ') + byId(b.dataset.compare).name,
      );
      b.disabled = !isOn && selected.length === 3;
    }
    const line = $('.compare-line');
    if (line) {
      line.classList.toggle('has-selection', selected.length > 0);
      line.querySelector('span').textContent = selected.length
        ? selected.map((k) => byId(k).name).join(' · ')
        : 'Vyberte až tři produkty';
    }
    for (const a of $$('[data-comparison]')) {
      a.href = compareURL();
      a.textContent = 'Srovnání (' + selected.length + '/3)';
    }
  }
  function comparison() {
    const items = selected.map(byId);
    const features = [
      ['Materiál', (p) => p.material],
      ['Barva', (p) => p.color],
      ['Objem', (p) => (p.label === 'Objem' ? p.options.join(' / ') : '—')],
      ['Závit', (p) => (p.label === 'Závit' ? p.options.join(' / ') : p.neck === 'ZIP' ? '—' : p.neck)],
      ['Uzavření', (p) => p.caps?.join(', ') || (p.neck === 'ZIP' ? 'Zip' : '—')],
    ];
    $('#comparison').innerHTML = items.length
      ? `<div class="table-wrap" tabindex="0" role="region" aria-label="Parametry vybraných obalů"><table><thead><tr><th scope="col">Provedení</th>${items.map((p) => `<th scope="col"><a href="${productURL(p.id)}"><img src="${p.image}" alt="">${p.name}</a></th>`).join('')}</tr></thead><tbody>${features.map(([label, read]) => `<tr><th scope="row">${label}</th>${items.map((p) => `<td>${read(p)}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">Upravit</th>${items.map((p) => `<td><a class="text-link" href="${productURL(p.id)}">Vybrat variantu</a><button type="button" class="cut" data-cut="${p.id}">Odebrat</button></td>`).join('')}</tr></tbody></table></div>`
      : '<p>V katalogu vyberte až tři produkty tlačítkem Porovnat.</p>';
    if (location.protocol !== 'file:') history.replaceState(null, '', compareURL());
    if (items.length) {
      const box = $('#comparison');
      const table = box.querySelector('.table-wrap');
      table.style.setProperty('--cols', items.length);
      for (const b of box.querySelectorAll('[data-cut]'))
        b.setAttribute('aria-label', 'Odebrat – ' + byId(b.dataset.cut).name);
      box.insertAdjacentHTML(
        'beforeend',
        '<button id="share-comparison" class="text-link">Kopírovat odkaz na srovnání</button><p class="note" role="status" id="shared" hidden></p>',
      );
      $('#share-comparison').onclick = () => share(location.href, $('#shared'));
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-compare],[data-cut]');
    if (!b) return;
    const id = b.dataset.compare || b.dataset.cut;
    selected = selected.includes(id) ? selected.filter((i) => i !== id) : valid([...selected, id]);
    if (type === 'compare') {
      comparison();
      ($('#comparison [data-cut]') || $('.catalog .primary')).focus({ preventScroll: true });
    }
    sync();
  });
  async function share(text, box) {
    box.hidden = false;
    try {
      await navigator.clipboard.writeText(text);
      box.textContent = 'Odkaz je ve schránce.';
    } catch {
      const input = document.createElement('input');
      input.readOnly = true;
      input.value = text;
      input.setAttribute('aria-label', 'Zkopírujte odkaz');
      box.replaceChildren(input);
      input.select();
    }
  }
  function product() {
    const p = byId(id),
      form = $('#product-form'),
      photo = $('.detail-photo'),
      img = photo.querySelector('img');
    const choices = form.elements;
    for (const [key, allowed] of [
      ['opt', p.options],
      ['cap', p.caps || []],
    ]) {
      const value = params.get(key);
      if (allowed.includes(value)) {
        const control = Array.from(form.querySelectorAll(`input[name="${key}"]`)).find(
          (i) => i.value === value,
        );
        if (control) control.checked = true;
      }
    }
    const qty = Number(params.get('ks'));
    if (Number.isSafeInteger(qty) && qty > 0 && qty <= 999999999) choices.qty.value = qty;
    function preview() {
      const opt = choices.opt.value,
        cap = choices.cap?.value;
      const art = variantImage(p, cap);
      if (img.getAttribute('src') !== art) {
        img.src = art;
        if (!reduced() && img.animate)
          img.animate(
            [
              { opacity: 0.25, transform: 'translateY(12px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 280 },
          );
      }
      img.alt = p.name + ' ' + specLine(p, opt, cap);
      const n = choices.qty.valueAsNumber;
      const q = new URLSearchParams({ opt });
      if (cap) q.set('cap', cap);
      if (choices.qty.validity.valid) q.set('ks', n);
      if (location.protocol !== 'file:') history.replaceState(null, '', '?' + q);
      if (p.caps)
        for (const a of $$('.links a[href^="konfigurator.html"]')) {
          a.href = 'konfigurator.html?obal=' + id + '&krok=2&' + q;
        }
      $('#spec').textContent = [
        specLine(p, opt, cap),
        choices.qty.validity.valid ? n.toLocaleString('cs-CZ') + ' ks' : '',
      ]
        .filter(Boolean)
        .join(' · ');
      $('#shared').hidden = true;
      $('#variant-caption').textContent =
        cap === 'Bez uzávěru' && id.startsWith('kanystr')
          ? 'Ilustrační snímek s uzávěrem. Do poptávky přidáme samotný kanystr.'
          : 'Ilustrační zobrazení. Dostupnost a vhodnost pro náplň ověříme před objednávkou.';
    }
    photo.onclick = () => {
      const on = photo.classList.toggle('zoom');
      photo.setAttribute('aria-pressed', on);
      photo.setAttribute('aria-label', on ? 'Zmenšit náhled' : 'Zvětšit náhled');
    };
    form.oninput = preview;
    form.onsubmit = (e) => {
      e.preventDefault();
      add(p, choices.opt.value, choices.cap?.value, choices.qty.value);
    };
    $('#share-variant').onclick = () => {
      if (form.reportValidity()) share(location.href, $('#shared'));
    };
    preview();
  }
  if (type === 'product') product();
  if (type === 'compare') comparison();
  if (type === 'catalog') {
    catalog(id);
    const box = $('#results');
    const filters = ['material', 'volume', 'thread', 'in-catalog'].map((k) => $('#' + k));
    for (const f of filters) if (params.has(f.id)) f.value = params.get(f.id).slice(0, 100);
    $('.filters').dispatchEvent(new Event('input', { bubbles: true }));
    function filtered() {
      const query = new URLSearchParams();
      for (const f of filters) if (f.value) query.set(f.id, f.value);
      const qs = query.toString();
      if (location.protocol !== 'file:')
        history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
      for (const a of box.querySelectorAll('[data-item]')) {
        const p = byId(a.dataset.item);
        const option = filters
          .slice(1, 3)
          .map((f) => f.value)
          .find((x) => p.options.includes(x));
        a.href = productURL(p.id) + (option ? '?opt=' + encodeURIComponent(option) : '');
      }
      sync();
    }
    new MutationObserver(filtered).observe(box, { childList: true });
    filtered();
  }
  if (type === 'builder') configure(params, share);
  sync();
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload();
  });
  if (location.hash === '#poptavka') Quote.open();
  if ('IntersectionObserver' in window && !reduced()) {
    const show = new IntersectionObserver(
      (rows) => {
        for (const r of rows)
          if (r.isIntersecting) {
            show.unobserve(r.target);
            r.target.animate?.(
              [
                { opacity: 0, transform: 'translateY(22px)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 530, easing: 'cubic-bezier(.22,.75,.19,1)' },
            );
          }
      },
      { threshold: 0.08 },
    );
    for (const el of $$('.range .category,.feature-text,.trade-photo,.market-art,.recommend,.buy-step'))
      show.observe(el);
  }
})();
