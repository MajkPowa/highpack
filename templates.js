'use strict';
const paths = {
  cube: 'm12 2 9 5v10l-9 5-9-5V7z M12 22V12L3 7 M12 12l9-5 M7.5 4.5l9 5',
  rotate: 'M4 13c-3-3 1-7 8-7s10 3 10 6-4 5-10 5H5m4-4-4 4 4 4',
  explode: 'm2 8 10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5',
  light: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z M12 3v18',
  play: 'M7 4v16l13-8z',
  pause: 'M8 5v14 M16 5v14',
  descend: 'M12 3v18m-7-7 7 7 7-7',

  arrow: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  up: 'M12 20V4m-7 7 7-7 7 7',
  jump: 'M5 19 19 5M6 5h13v13',
  down: 'm6 9 6 6 6-6',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  close: 'm5 5 14 14M19 5 5 19',
  menu: 'M3 6h18M3 12h18M3 18h18',
  file: 'M14 2H5v20h14V7l-5-5Zm0 0v6h5M9 12h6m-6 4h6',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  config:
    'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  tick: 'm4 12 5 5L20 6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M4 5h16M4 12h16M4 19h16',
  zoom: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6',
};
const ico = (k, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;

const catLinks = categories
  .map(([id, n], i) => `<a href="katalog-${id}.html">${categoryName(i)}</a>`)
  .join('');

const categoryCards = () =>
  categories
    .map(
      (
        [id, n],
        i,
      ) => `<a class="category" href="katalog-${id}.html" ${i === 4 ? 'aria-label="Rozprašovače a pumpy"' : ''}>
 <span>${n}${ico('jump', 18)}</span><div><img src="assets/${id}.webp" alt=""></div></a>`,
    )
    .join('');
function routeURL(route) {
  if (route.startsWith('katalog/')) return route.replace('/', '-') + '.html';
  if (['kontakt', 'katalog', 'konfigurator'].includes(route)) return route + '.html';
  return 'index.html#' + route;
}
const go = (href, text, extra = 'primary') =>
  `<a href="${routeURL(href)}" class="btn ${extra}">${text} ${ico('arrow')}</a>`;
const link = (href, text) => go(href, text, 'text-link');
const slides = ['Čiré PET lahve', 'Nasazení uzávěru', 'Uzavřené lahve'];
function hero() {
  return `<section class="hero" aria-label="Obaly na výrobní lince">
 <div class="film" aria-hidden="true">${slides.map((_, i) => `<div class="reel ${!i ? 'on' : ''}"><img ${!i ? 'fetchpriority="high"' : 'fetchpriority="low"'} src="assets/line-${i + 1}.webp" alt=""><video muted playsinline preload="none" data-src="assets/line-${i + 1}.mp4"></video></div>`).join('')}</div>
 <div class="wrap headline">
   <div class="eyebrow">Velkoobchod s obaly <span></span> CZ / SK</div>
   <h1>Obaly pro <span>vaši výrobu.</span></h1>
   <p>Lahve, kanystry, sáčky a uzávěry pro výrobce<br class="desk"> a distributory v Česku a na Slovensku.</p>
   <div class="ctas">${go('katalog', 'Prohlédnout katalog')}<a class="btn glass" href="konfigurator.html">${ico('cube')} 3D konfigurátor</a></div>
 </div>
 <div class="wrap film-controls">
   <div class="reel-nav"><button class="round" id="autoplay" aria-label="Pozastavit přehrávání">${ico('pause')}</button>
   <span id="current">01</span><div class="film-meter">${slides.map((label, i) => `<button data-index="${i}" aria-label="${label}"><i></i></button>`).join('')}</div><span>03</span></div>
   <a class="explore" href="#sestava" aria-label="Prozkoumat lahev">${ico('descend', 24)}</a>
   <div class="reel-nav"><span id="shot-label">${slides[0]}</span><button class="round" data-slide="-1" aria-label="Předchozí záběr">${ico('back')}</button><button class="round" data-slide="1" aria-label="Další záběr">${ico('arrow')}</button></div>
 </div></section>`;
}
function sequence(ship = false) {
  const key = ship ? 'ship' : 'pet';
  return `<div class="movie"><img loading="lazy" src="assets/${key}-still.webp" alt="${ship ? 'Kanystry na přepravní paletě' : 'Čirá PET lahev s modrým uzávěrem'}">
 <canvas width="1152" height="1152" aria-hidden="true"></canvas>
 ${ship ? '' : `<div class="soft-shadow"></div><div class="callouts"><a href="obal-uzaver.html">Uzávěr ${ico('jump', 14)}</a><a href="obal-pet.html">Závit 28/410 ${ico('jump', 14)}</a></div>`}
 </div>`;
}
function story(ship = false) {
  const scenes = ship
    ? [
        [
          'Od vzorku <br>po paletu.',
          'Před větším odběrem si vyžádejte vzorek. Ověřte, jak se obal plní, uzavírá a přepravuje.',
          '<button class="btn" data-next>Ukázat balení ' + ico('descend') + '</button>',
        ],
        [
          'Více kusů. <br>Jedna dodávka.',
          'K různým objemům kanystrů můžete přidat i další typy obalů. Vše zahrňte do jedné poptávky.',
          '<button class="btn" data-next>Celá paleta ' + ico('descend') + '</button>',
        ],
        [
          'Pravidelný <br>odběr.',
          'Kolik kusů budete potřebovat, jak často a kam je budeme zavážet? Připojte i první termín dodání.',
          '<a class="btn primary" href="katalog-kanystr.html">Prohlédnout kanystry ' + ico('arrow') + '</a>',
        ],
      ]
    : [
        [
          'Vše začíná <br>lahví.',
          'Prohlédněte si čirou PET lahev od její siluety až po závit pod víčkem.',
          '<button class="btn primary" data-next>Prozkoumat hrdlo ' + ico('descend') + '</button>',
        ],
        [
          'Záleží na <br>závitu.',
          'Hrdlo a uzávěr musí mít stejný závit. Těsnost ověřte na vzorku se svou náplní.',
          '<button class="btn primary" data-next>Nasadit uzávěr ' + ico('descend') + '</button>',
        ],
        [
          'Vaše <br>sestava.',
          'Čirá PET lahev, 500 ml, modrý uzávěr. Upravte množství nebo si v konfigurátoru vyberte jiné provedení.',
          `<form action="konfigurator.html"><input type="hidden" name="obal" value="pet"><input type="hidden" name="krok" value="3"><label><input aria-label="Počet kusů" type="number" name="ks" value="1000" min="1" max="999999999" required> ks</label><button class="btn primary">Pokračovat ${ico('arrow')}</button></form>`,
        ],
      ];
  return `<section class="reveal ${ship ? 'trade' : 'pet-show'}" id="${ship ? 'velkoobchod' : 'sestava'}" data-sequence="${ship ? 'ship' : 'pet'}">
 <div class="sticky"><div class="wrap story">
 <div class="story-copy"><div class="kicker">${ship ? 'Velkoobchod / CZ + SK' : 'PET / 500 ml'}</div>
 ${scenes.map(([h, p, cta], i) => `<div class="chapter" ${i ? 'hidden' : ''}><h2>${h.slice(0, -1)}<em>.</em></h2><p>${p}</p>${cta}</div>`).join('')}</div>
 ${sequence(ship)}
 <div class="deck">
 <button class="round" data-play aria-label="Přehrát ukázku">${ico('play')}</button>
 <div class="rail"><input type="range" min="0" max="1000" step="1" value="0" aria-label="Pozice v animaci – ${ship ? 'dodávka' : 'lahev'}">
 <div class="steps">${(ship ? ['Kanystr', 'Balení', 'Paleta'] : ['Lahev', 'Hrdlo', 'Sestava']).map((name, i) => `<button data-jump="${i}">0${i + 1} &nbsp; ${name}</button>`).join('')}</div></div></div>
 ${ship ? '<button data-ask class="under">Poptat dodávky ' + ico('jump', 16) + '</button>' : '<button class="under" data-light>' + ico('light', 18) + ' Světlo <b>Auto</b></button>'}
 </div></div></section>`;
}
function assortment() {
  return `<section class="showroom" id="produkty"><div class="wrap">
 <div class="section-head"><h2>Typy obalů<em>.</em></h2>${link('katalog', 'Celý katalog')}</div>
 <div class="collection"><div class="selection">${categories.map(([id, n], i) => `<button data-category="${i}" aria-pressed="${!i}"><small>0${i + 1}</small>${i === 4 ? 'Rozprašovače a pumpy' : n} ${ico('arrow', 25)}</button>`).join('')}</div>
 <div class="showcase">${displaySet(0)}</div></div></div></section>`;
}
function displaySet(i) {
  const [id, name] = categories[i],
    pair = products.filter((p) => p.c === i);
  const [title, tint] = [
    ['PET', '#dce9fc'],
    ['HDPE', '#d3e2e4'],
    ['HDPE', '#dde3ee'],
    ['PP', '#caddff'],
    ['28/410', '#e3e3ed'],
    ['ZIP', '#eee5d9'],
  ][i];
  return `<a class="exhibit" style="--tint:${tint}" href="katalog-${id}.html">
 <span aria-hidden="true" class="material">${title}</span><span class="ground"></span>
 <img class="mate" src="${pair[1].image}" alt="" loading="lazy"><img class="star" src="${pair[0].image}" alt="" loading="lazy">
 <img class="front" src="${pair[1].image}" alt="" loading="lazy">
 <span class="caption">${name} <span class="round">${ico('jump', 22)}</span></span></a>`;
}
function viewerUI(p) {
  const tool = (name, label) =>
    `<button type="button" class="round" data-tool="${name}" title="${label}" aria-label="${label}">${ico(name, 19)}</button>`;
  return `<div class="orbit"><div class="floor-shadow"></div><img class="still" src="${p.image}" alt="${p.name}">
 <canvas tabindex="-1" aria-label="3D náhled. Tahem nebo šipkami otáčíte, Home obnoví pohled."></canvas></div>
 <div class="studio-info"><span></span><b></b></div>
 <div class="viewer-actions">${tool('rotate', 'Otáčet model')}${tool('explode', 'Rozložit sestavu')}${tool('zoom', 'Přiblížit detail')}${tool('light', 'Změnit osvětlení')}</div>
 <div class="studio-legend"><span>Ilustrační náhled</span><b></b></div>`;
}
function marketDetail(index) {
  const [id, n, img, copy, items] = markets[index];
  return `<div class="market-art">${photo(img, 'Ukázka obalů – ' + n)}</div><div class="market-bottom"><div><h3>${n}</h3><p>${copy}</p></div>${link('katalog/' + id, 'Vybrat obaly')}</div>`;
}
function home() {
  const faq = [
    [
      'Jak zjistím cenu a minimální odběr?',
      'Vyberte provedení a zadejte požadované množství v kusech. Do poznámky doplňte četnost odběru a místo dodání. Cena a minimální odběr se ověřují jednotlivě pro každou variantu.',
    ],
    [
      'Mohu kombinovat různé produkty?',
      'Ano, přidejte do jedné poptávky více typů obalů i samostatné příslušenství. Množství můžete upravit u každé položky zvlášť.',
    ],
    [
      'Jak ověřit, že uzávěr bude pasovat?',
      'Uveďte celý rozměr závitu lahve i uzávěru, například 28/410. Před velkým odběrem si vyžádejte vzorek a ověřte těsnost, dávkování i chování s konkrétní náplní.',
    ],
    [
      'Co když potřebuji jinou variantu?',
      'Ve vlastní poptávce popište materiál, objem, barvu, požadované množství a náplň. Do připraveného e-mailu můžete připojit nákres nebo fotografii současného obalu.',
    ],
    [
      'Jak poptávku předám?',
      'V přehledu poptávky doplňte firmu a kontaktní e-mail. Otevřete připravenou zprávu, zkontrolujte údaje a odešlete ji na info@highpack.cz. Vlastní kopii získáte přes Tisk / PDF.',
    ],
  ];
  return (
    hero() +
    story() +
    assortment() +
    `
   <section class="wrap markets" id="odvetvi">
    <div class="market-left"><h2>Podle odvětví</h2>
      ${markets.map(([, n], i) => `<button data-market="${i}" aria-pressed="${i === 0}"><small>0${i + 1}</small>${n}${ico('arrow', 24)}</button>`).join('')}
    </div>
    <div id="industry" aria-live="polite">${marketDetail(0)}</div>
   </section>
   ${story(true)}
   <section class="wrap about" id="o-nas"><div class="kicker">O HIGHpack</div>
    <div><h2>Obaly pro výrobu i distribuci.</h2><p>HIGHpack se zaměřuje na velkoobchodní dodávky obalů pro české a slovenské firmy. V jednom katalogu si vyberete lahve, kanystry, sáčky i příslušenství a připravíte společné zadání pro nacenění.</p>
    <p class="note">Vyobrazení a parametry slouží jako příklady. Dostupnost, minimální odběr a vhodnost pro konkrétní náplň je potřeba potvrdit před objednávkou.</p></div></section>
   <section id="otazky" class="wrap faq"><h2>Časté dotazy</h2><div>${faq.map(([q, a]) => `<details><summary>${q}${ico('plus')}</summary><p>${a}</p></details>`).join('')}</div></section>`
  );
}

function productCard(p) {
  return `<div class="tile"><a class="prod" data-item="${p.id}" href="obal-${p.id}.html">
 <span class="product-photo" style="view-transition-name:pack-${p.id}"><img loading="lazy" src="${p.image}" alt=""></span>
 <span class="prod-name"><strong>${p.name}</strong><span>${p.options.join(' / ')}</span></span>
 <span class="prod-meta">${[p.material, p.neck, p.color].filter(Boolean).join(' · ')}</span>
 <span class="open-prod">${ico('arrow')}</span></a><button type="button" class="pick" data-compare="${p.id}" aria-pressed="false">+ Porovnat</button></div>`;
}

const qtyField = (qty = 1000) =>
  `<label class="amount"><strong>Počet kusů</strong><input type="number" value="${qty}" inputmode="numeric" min="1" step="1" max="999999999" name="qty" required></label>`;
const options = (name, label, opts, selected) =>
  `<fieldset class="choices"><legend>${label}</legend>${opts.map((o) => `<label><input type="radio" name="${name}" value="${o}" ${selected === o ? 'checked' : ''}><span>${o}</span></label>`).join('')}</fieldset>`;
