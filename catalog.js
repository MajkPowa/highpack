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
const noHits = `<div class="no-hits"><h3>Tomuto zadání neodpovídá žádný obal.</h3><p>Upravte hledání, nebo nám popište, co potřebujete.</p><button class="btn secondary" data-ask>Poslat vlastní zadání ${ico('arrow')}</button></div>`;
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
  main.innerHTML = tidy(`<div class="wrap catalog">${breadcrumb('Katalog')}
   <h1>${market ? market[1] : group ? categoryName(categories.indexOf(group)) : 'Katalog obalů'}<em>.</em></h1>
   <p class="lead">${market ? market[3] + ' ' + market[5] : group ? group[2] : catalogLead}</p>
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
        ascending(subset.filter((p) => p.label === 'Objem').flatMap((p) => p.options)),
      )}
      ${filter(
        'Závit',
        'thread',
        subset.flatMap((p) => (p.label === 'Závit' ? p.options : p.neck === 'ZIP' ? '' : p.neck)),
      )}
   </div>
   <div class="results"><span id="amount" role="status"></span><button id="reset" class="text-link" hidden>Zrušit filtry</button></div>
   <div id="results"></div>
   <div class="custom"><div><h2>Nenašli jste vhodný obal?</h2><p>Popište náplň, objem a množství. Ověříme možnosti mimo katalog.</p></div><button data-ask class="btn primary">Poslat vlastní zadání ${ico('arrow')}</button></div>
 </div>`);
  const vol = $('#volume'),
    th = $('#thread'),
    mat = $('#material'),
    query = $('#in-catalog');
  // Filtr s jedinou hodnotou výběr nezužuje.
  for (const f of [vol, th, mat]) f.hidden = f.length <= 2;
  function update() {
    const hits = subset.filter(
      (p) =>
        findProduct(p, query.value) &&
        (!vol.value || p.options.includes(vol.value)) &&
        (!mat.value || mat.value === p.material) &&
        (!th.value || p.neck === th.value || p.options.includes(th.value)),
    );
    $('#amount').textContent = 'Počet obalů: ' + hits.length;
    $('#results').className = 'products';
    $('#results').innerHTML = hits.length ? hits.map(productCard).join('') : noHits;
    $('.custom').hidden = !hits.length;
    $('#reset').hidden = ![vol, th, mat, query].some((el) => el.value);
  }
  $('.filters').oninput = update;
  $('#reset').onclick = () => {
    [vol, th, mat, query].forEach((el) => (el.value = ''));
    update();
    query.focus();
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
  return (p, opt, cap) => {
    const image = variantImage(p, cap);
    if (fallback.getAttribute('src') !== image) fallback.src = image;
    fallback.alt = p.name + ' ' + specLine(p, opt, cap);
    viewer?.set(p, opt, cap);
  };
}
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
function configure(params) {
  const bases = products.filter((p) => p.caps);
  let p = bases.find((p) => p.id === params.get('obal')) || bases[0];
  let opt = p.options.find((o) => o === params.get('opt')) || p.options[0];
  let cap = p.caps.find((c) => c === params.get('cap')) || p.caps[0];
  const qty = /^[1-9]\d{0,8}$/.test(params.get('ks')) ? params.get('ks') : 1000;
  main.innerHTML = tidy(`<section class="builder">
   <div class="config"><div class="model viewer">${viewerUI(p)}</div><div class="settings">
   <h1>Sestavte si obal<em>.</em></h1>
   <form id="wizard">
    <fieldset class="base-set"><legend>Obal</legend>${bases.map((b) => `<label><input type="radio" name="base" value="${b.id}" ${p === b ? 'checked' : ''}><span><img src="${b.image}" alt="">${b.name}</span></label>`).join('')}</fieldset>
    <div id="variant"></div>
    <div class="order-line">${qtyField(qty)}<button class="btn primary">Přidat do poptávky ${ico('plus')}</button></div>
    ${offerNote}
   </form></div></div></section>`);
  const form = $('#wizard');
  const display = initStudio($('.model'));
  function variants() {
    $('#variant').innerHTML =
      options('opt', 'Objem', p.options, opt) + options('cap', 'Uzavření, závit ' + p.neck, p.caps, cap);
  }
  function preview() {
    const state = new URLSearchParams({ obal: p.id, opt, cap });
    const { qty } = form.elements;
    if (qty.validity.valid) state.set('ks', qty.value);
    if (location.protocol !== 'file:') history.replaceState(null, '', '?' + state);
    display(p, opt, cap);
  }
  form.oninput = ({ target: t }) => {
    if (t.name === 'base') {
      p = byId(t.value);
      opt = p.options[0];
      cap = p.caps[0];
      variants();
    }
    if (t.name === 'opt') opt = t.value;
    if (t.name === 'cap') cap = t.value;
    preview();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    add(p, opt, cap, form.elements.qty.value);
  };
  variants();
  preview();
}
