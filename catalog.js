'use strict';
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
function findProduct(p, query) {
  const bag = normalize(
    [
      p.name,
      p.color,
      p.material,
      p.neck,
      categoryName(p.c),
      ...p.options,
      ...(p.caps || []),
      ...markets.filter((m) => m[4].includes(p.id)).map((m) => m[1]),
    ].join(' '),
  ).replaceAll(' ', '');
  return normalize(query)
    .split(/\s+/)
    .every((word) => bag.includes(word));
}
function searchField(id) {
  return `<label class="search-bar">${ico('search')}<input id="${id}" type="search" aria-label="Hledaný výraz" placeholder="Hledejte název, materiál nebo závit" autocomplete="off"></label>`;
}
const noHits = `<div class="no-hits"><h3>Takový obal jsme nenašli.</h3><p>Zkuste jiný výraz nebo popište, co potřebujete.</p><button class="btn secondary" data-ask>Vlastní zadání ${ico('arrow')}</button></div>`;
function openSearch() {
  dialog(
    `<h2 id="dialog-title">Vyhledat produkt</h2>${searchField('query')}<div class="matches"></div>`,
    'quick',
  );
  const q = $('#query');
  function update() {
    const hits = products.filter((p) => findProduct(p, q.value));
    $('.matches').innerHTML = hits.length
      ? hits
          .map(
            (p) =>
              `<button data-product="${p.id}"><img src="${p.image}" alt=""><span>${p.name}<small>${specLine(p)}</small></span>${ico('arrow')}</button>`,
          )
          .join('')
      : noHits;
  }
  q.oninput = update;
  q.onkeydown = (e) => {
    if (e.key === 'Enter') $('.matches button[data-product]')?.click();
  };
  update();
  q.focus();
}
const breadcrumb = (name) => `<div class="crumb"><a href="index.html">Úvod</a><span>/</span>${name}</div>`;
let listView = false;
function catalog(id) {
  const group = categories.find(([k]) => k === id);
  const market = markets.find(([k]) => k === id);
  const subset = market
    ? products.filter((p) => market[4].includes(p.id))
    : group
      ? products.filter((p) => p.category === id)
      : products;
  const filter = (label, key, opts) =>
    `<select id="${key}" aria-label="${label}"><option value="">${label}</option>${[...new Set(opts)]
      .filter(Boolean)
      .map((val) => `<option>${val}</option>`)
      .join('')}</select>`;
  main.innerHTML = `<div class="wrap catalog">${breadcrumb('Katalog')}
   <div class="section-head"><h1>${market ? market[1] : group ? categoryName(categories.indexOf(group)) : 'Katalog produktů'}<em>.</em></h1>
   <a class="btn secondary" href="konfigurator.html">${ico('cube')}3D konfigurátor</a></div>
   <p class="note">${market ? market[3] : 'Ukázky provedení pro velkoobchodní poptávku. Dostupnost a kompatibilitu je potřeba ověřit podle náplně.'}</p>
   <nav class="tabs" aria-label="Kategorie produktů">${[['', 'Vše'], ...categories, ...(market ? [market] : [])].map(([k, n]) => `<a href="katalog${k ? '-' + k : ''}.html" ${k === (group || market ? id : '') ? 'aria-current="page"' : ''}>${k === 'sprej' ? 'Rozprašovače a pumpy' : n}</a>`).join('')}</nav>
   <div class="filters">${searchField('in-catalog')}
      ${filter(
        'Materiál',
        'material',
        subset.map((p) => p.material),
      )}
      ${filter(
        'Objem',
        'volume',
        subset.filter((p) => p.label === 'Objem').flatMap((p) => p.options),
      )}
      ${filter(
        'Závit',
        'thread',
        subset.flatMap((p) => (p.label === 'Závit' ? p.options : p.neck === 'ZIP' ? '' : p.neck)),
      )}
      <button id="reset">Zrušit filtry</button>
   </div>
   <div class="compare-line"><span>Srovnejte až tři varianty</span><a class="text-link" href="srovnani.html" data-comparison>Porovnat obaly</a></div><div class="results"><span id="amount" role="status"></span><div><button class="plain" id="grid" aria-label="Mřížka">${ico('grid')}</button><button class="plain" id="list" aria-label="Seznam">${ico('list')}</button></div></div>
   <div id="results"></div>
   <div class="custom"><h2>Nenašli jste vhodný obal?</h2><button data-ask class="btn primary">Popsat vlastní zadání ${ico('arrow')}</button></div>
 </div>`;
  const vol = $('#volume'),
    th = $('#thread'),
    mat = $('#material'),
    query = $('#in-catalog');
  if (vol.length <= 1) vol.hidden = true;
  if (th.length <= 1) th.hidden = true;
  function update() {
    const hits = subset.filter(
      (p) =>
        findProduct(p, query.value) &&
        (!vol.value || p.options.includes(vol.value)) &&
        (!mat.value || mat.value === p.material) &&
        (!th.value || p.neck === th.value || p.options.includes(th.value)),
    );
    $('#amount').textContent = 'Počet výsledků: ' + hits.length;
    $('#results').className = listView ? 'products rows' : 'products';
    $('#results').innerHTML = hits.length ? hits.map(productCard).join('') : noHits;
    $('.custom').hidden = !hits.length;
    $('#list').setAttribute('aria-pressed', listView);
    $('#grid').setAttribute('aria-pressed', !listView);
    $('#reset').disabled = ![vol, th, mat, query].some((el) => el.value);
  }
  $('.filters').oninput = update;
  $('#reset').onclick = () => {
    [vol, th, mat, query].forEach((el) => (el.value = ''));
    update();
  };
  $('#grid').onclick = () => {
    listView = false;
    update();
  };
  $('#list').onclick = () => {
    listView = true;
    update();
  };
  update();
}
// The still remains usable while WebGL starts, on older devices or on context loss.
function initStudio(el) {
  let viewer;
  try {
    viewer = window.Highpack3D?.mount(el);
  } catch {
    el.classList.remove('ready');
  }
  const fallback = el.querySelector('.still');
  if (!viewer) {
    el.classList.add('still-only');
    const btn = el.querySelector('[data-tool="zoom"]');
    btn.onclick = () => {
      const on = el.classList.toggle('zoom');
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? 'Zmenšit náhled' : 'Zvětšit náhled');
    };
  }
  return (p, opt, cap, step = null) => {
    const image = variantImage(p, cap);
    if (fallback.getAttribute('src') !== image) fallback.src = image;
    fallback.alt = p.name + ' ' + specLine(p, opt, cap);
    el.querySelector('.studio-info span').textContent = [p.material, opt].join('  /  ');
    el.querySelector('.studio-info b').textContent = p.neck;
    el.querySelector('.studio-legend b').textContent = cap || p.name;
    el.querySelector('.studio-legend span').textContent = viewer
      ? '3D  /  Tažením otáčejte'
      : 'Ilustrační náhled';
    viewer?.set(p, opt, cap, step);
  };
}
const notice = `<p class="note">Ilustrační vyobrazení. Přesné provedení, cenu a kompatibilitu je potřeba potvrdit před objednávkou.</p>`;
function add(p, opt, cap, qty) {
  dismiss();
  Quote.add({
    id: p.id,
    name: p.name,
    image: variantImage(p, cap),
    spec: specLine(p, opt, cap),
    qty: Number(qty),
  });
}
function variantImage(p, cap) {
  const keys = {
    kanystr: ['kanystr', 'kanystr-open'],
    'kanystr-xl': ['kanystr-xl', 'kanystr-xl-open'],
    pet: ['pet', 'pet-spray', 'pet-pump', 'pet-open'],
    hdpe: ['hdpe', 'hdpe-spray', 'hdpe-pump', 'hdpe-open'],
    'pet-amber': ['pet-amber', 'amber-cap', 'amber-open'],
    'hdpe-oval': ['hdpe-oval', 'oval-open'],
  };
  const key = keys[p.id]?.[p.caps?.indexOf(cap)];
  return key ? 'assets/' + key + '.webp' : p.image;
}
function configure(params, share) {
  const bases = products.filter((p) => p.caps);
  let p = bases.find((p) => p.id === params.get('obal')) || bases[0];
  let opt = p.options.find((o) => o === params.get('opt')) || p.options[0];
  let cap = p.caps.find((c) => c === params.get('cap')) || p.caps[0];
  let qty = /^[1-9]\d{0,8}$/.test(params.get('ks')) ? params.get('ks') : 1000;
  let step = ['1', '2', '3'].includes(params.get('krok')) ? Number(params.get('krok')) - 1 : 0;
  main.innerHTML = `<section class="builder">
   <div class="config"><div class="model viewer">${viewerUI(p)}</div><div class="settings">
   <h1>Konfigurátor<em>.</em></h1>
   <nav aria-label="Kroky konfigurace"></nav><form id="wizard"></form>
   </div></div></section>`;
  const form = $('#wizard');
  const display = initStudio($('.model'));
  function updateURL() {
    const state = new URLSearchParams({ obal: p.id, opt, cap, krok: step + 1 });
    if (qty) state.set('ks', qty);
    if (location.protocol !== 'file:') history.replaceState(null, '', '?' + state);
    if ($('#shared')) $('#shared').hidden = true;
  }
  function preview() {
    updateURL();
    display(p, opt, cap, step);
  }
  function draw() {
    $('.config nav').innerHTML = ['Obal', 'Provedení', 'Množství']
      .map(
        (n, i) =>
          `<button type="button" data-step="${i}" ${i === step ? 'aria-current="step"' : ''}>0${i + 1} ${n}</button>`,
      )
      .join('');
    form.innerHTML =
      [
        `<h2>Vyberte obal</h2><div class="base-set">${bases.map((b) => `<label><input type="radio" name="base" value="${b.id}" ${p === b ? 'checked' : ''}><span><img src="${b.image}" alt="">${b.name}</span></label>`).join('')}</div><p class="note">Ilustrační modely. Příslušenství a sáčky najdete v <a href="katalog.html">katalogu</a>.</p>`,
        `<h2>Vyberte provedení</h2>${options('opt', 'Objem', p.options, opt)}${options('cap', 'Typ uzavření', p.caps, cap)}<p class="note">Požadovaný závit ${p.neck}. Náhled ukazuje vzorové provedení. Pro konkrétní kombinaci doporučujeme vyžádat vzorek.</p>`,
        `<h2>Vaše sestava</h2><dl>${[
          ['Obal', p.name],
          ['Objem', opt],
          ['Barva', p.color],
          ['Závit', p.neck],
          ['Uzavření', cap],
        ]
          .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
          .join('')}</dl>${qtyField(qty)}${notice}`,
      ][step] +
      `<div class="wizard-buttons">${step ? `<button type="button" data-step="${step - 1}" class="btn secondary">Zpět</button>` : ''}<button type="submit" class="btn primary">${step < 2 ? 'Pokračovat' : 'Přidat do poptávky'}${ico(step < 2 ? 'arrow' : 'plus')}</button></div>`;
    if (step === 2) {
      form.insertAdjacentHTML(
        'beforeend',
        '<button id="share-config" type="button" class="text-link">Kopírovat odkaz na sestavu</button><p class="note" role="status" id="shared" hidden></p>',
      );
      $('#share-config').onclick = () => {
        if (form.reportValidity()) share(location.href, $('#shared'));
      };
    }
    $('.config').dataset.phase = step;
    if (!reduced())
      form.animate?.(
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
    preview();
  }
  function next(i) {
    step = i;
    draw();
    form.querySelector('h2').setAttribute('tabindex', '-1');
    form.querySelector('h2').focus({ preventScroll: true });
    const mobile = matchMedia('(max-width:760px)').matches;
    const dest = $('.config');
    if (
      mobile ||
      dest.getBoundingClientRect().top < $('#head').offsetHeight ||
      dest.getBoundingClientRect().bottom > innerHeight
    )
      dest.scrollIntoView({ block: 'start', behavior: reduced() ? 'instant' : 'smooth' });
  }
  $('.config').onclick = (e) => {
    const b = e.target.closest('button[data-step]');
    if (b) next(+b.dataset.step);
  };
  form.oninput = ({ target: t }) => {
    if (t.name === 'base' && p.id !== t.value) {
      p = byId(t.value);
      opt = p.options[0];
      cap = p.caps[0];
    }
    if (t.name === 'opt') opt = t.value;
    if (t.name === 'cap') cap = t.value;
    if (t.name === 'qty') {
      qty = t.validity.valid ? t.valueAsNumber : '';
      updateURL();
      return;
    }
    preview();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (step < 2) next(step + 1);
    else add(p, opt, cap, form.elements.qty.value);
  };
  draw();
}
