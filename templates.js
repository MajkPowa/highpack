'use strict';
const paths = {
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
const slides = [
  {
    art: 'hero',
    eyebrow: 'Velkoobchod s obaly',
    heading: 'Obaly pro<br>vaši výrobu',
    intro:
      'PET a HDPE lahve, kanystry, uzávěry a doypacky pro výrobce a distributory v Česku a na Slovensku.',
    cta: ['katalog', 'Prohlédnout katalog'],
    alt: 'Kanystr, doypack, jantarová lahev s pumpou a čirá PET lahev s uzávěry',
    spots: [
      [20, 49, 'kanystr'],
      [64, 64, 'pet-amber'],
      [82, 36, 'pet'],
    ],
  },
  {
    art: 'amber',
    eyebrow: 'Obaly pro kosmetiku',
    heading: 'Dávka po<br>dávce',
    intro: 'Vyberte lahev pro jemné sérum i husté mýdlo. V poptávce upřesněte objem a způsob dávkování.',
    cta: ['katalog/kosmetika', 'Obaly pro kosmetiku'],
    alt: 'Tři jantarové lahve s černým dávkovačem',
    spots: [[48, 52, 'pet-amber']],
  },
  {
    art: 'macro',
    eyebrow: 'Uzávěry a příslušenství',
    heading: 'Záleží na<br>každém závitu',
    intro: 'Spojte lahev se správným typem uzávěru. Začněte rozměrem hrdla a způsobem použití.',
    cta: ['katalog/uzaver', 'Vybrat uzávěr'],
    alt: 'Makro detail modrého víčka nad hrdlem čiré lahve',
    spots: [
      [48, 32, 'uzaver'],
      [50, 66, 'pet'],
    ],
  },
];
let slide = 0;
function slideContent() {
  const s = slides[slide];
  return `<div class="scene ${s.art}">
  <div class="stage">
    <picture><source media="(max-width:760px)" srcset="assets/${s.art}-mobile.webp"><img src="assets/${s.art}-wide.webp" fetchpriority="high" alt="${s.alt}"></picture>
    <div class="pins">${s.spots.map(([x, y, id]) => `<button style="left:${x}%;top:${y}%" class="pin" data-product="${id}" aria-label="Detail – ${byId(id).name}">${ico('plus', 18)}<span>${byId(id).name}</span></button>`).join('')}</div>
  </div>
  <div class="wrap pitch">
    <div class="kicker">${s.eyebrow}</div>
    <h1>${s.heading}<em>.</em></h1>
    <p>${s.intro}</p>
    <div class="ctas">${go(...s.cta)}<a class="btn secondary" href="konfigurator.html">${ico('config')}Konfigurátor</a></div>
  </div></div>`;
}
function hero() {
  return `<section class="hero" aria-roledescription="karusel" aria-label="Nabídka obalů">
   <div id="showcase" aria-live="polite">${slideContent()}</div>
   <div class="slide-controls">
    <button class="round" data-slide="-1" aria-label="Předchozí snímek">${ico('back')}</button>
    <button class="round" data-slide="1" aria-label="Další snímek">${ico('arrow')}</button>
    <span id="current">0${slide + 1}</span><div class="meter"><div style="transform:translateX(${slide * 100}%)"></div></div><span>03</span>
   </div></section>`;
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
    `<section class="wrap range" id="produkty">
     <div class="section-head"><h2>Typy obalů</h2>${link('katalog', 'Celý katalog')}</div>
     <div class="categories">${categoryCards()}</div>
   </section>
   <section class="wrap feature" id="sestava">
     <div class="technical">${photo('macro', 'Detail závitu a odděleného uzávěru')}
       <button class="pin" style="top:27%;left:50%" data-product="uzaver" aria-label="Detail uzávěru">${ico('plus')}<span>Uzávěr</span></button>
       <button class="pin" style="top:69%;left:47%" data-product="pet" aria-label="Detail lahve">${ico('plus')}<span>Lahev</span></button>
     </div>
     <div class="feature-text"><div class="kicker">Konfigurátor</div><h2>Sestavte si<br>vlastní obal<em>.</em></h2>
       <p>Začněte tvarem lahve nebo kanystru. Zvolte objem, uzávěr a počet kusů. Celou sestavu pak přidáte do jedné poptávky.</p>
       ${go('konfigurator', 'Spustit konfigurátor')}</div>
   </section>
   <section class="wrap markets" id="odvetvi">
    <div class="market-left"><h2>Podle odvětví</h2>
      ${markets.map(([, n], i) => `<button data-market="${i}" aria-pressed="${i === 0}"><small>0${i + 1}</small>${n}${ico('arrow', 24)}</button>`).join('')}
    </div>
    <div id="industry" aria-live="polite">${marketDetail(0)}</div>
   </section>
   <section class="trade" id="velkoobchod"><div class="wrap">
    <div class="trade-photo">${photo('expedice', 'Ilustrační paleta kanystrů ve skladu')}</div>
    <div class="trade-text"><div class="kicker">Velkoobchod</div><h2>Od vzorku<br>po paletu<em>.</em></h2>
      <p>Plánujete první sérii, nebo pravidelné dodávky pro výrobu? Do poptávky uveďte předpokládanou spotřebu a místa vykládky.</p>
      <button class="btn primary" data-ask>Poptat pravidelné dodávky ${ico('arrow')}</button></div>
   </div></section>
   <section class="wrap about" id="o-nas"><div class="kicker">O HIGHpack</div>
    <div><h2>Obaly pro výrobu i distribuci.</h2><p>HIGHpack se zaměřuje na velkoobchodní dodávky obalů pro české a slovenské firmy. V jednom katalogu si vyberete lahve, kanystry, sáčky i příslušenství a připravíte společné zadání pro nacenění.</p>
    <p class="note">Vyobrazení a parametry slouží jako příklady. Dostupnost, minimální odběr a vhodnost pro konkrétní náplň je potřeba potvrdit před objednávkou.</p></div></section>
   <section id="otazky" class="wrap faq"><h2>Časté dotazy</h2><div>${faq.map(([q, a]) => `<details><summary>${q}${ico('plus')}</summary><p>${a}</p></details>`).join('')}</div></section>`
  );
}

function productCard(p) {
  return `<div class="tile"><a class="prod" data-item="${p.id}" href="obal-${p.id}.html">
 <span class="product-photo"><img loading="lazy" src="${p.image}" alt=""></span>
 <span class="prod-name"><strong>${p.name}</strong><span>${p.options.join(' / ')}</span></span>
 <span class="prod-meta">${[p.material, p.neck, p.color].filter(Boolean).join(' · ')}</span>
 <span class="open-prod">${ico('arrow')}</span></a><button type="button" class="pick" data-compare="${p.id}" aria-pressed="false">+ Porovnat</button></div>`;
}

const qtyField = (qty = 1000) =>
  `<label class="amount"><strong>Počet kusů</strong><input type="number" value="${qty}" inputmode="numeric" min="1" step="1" max="999999999" name="qty" required></label>`;
const options = (name, label, opts, selected) =>
  `<fieldset class="choices"><legend>${label}</legend>${opts.map((o) => `<label><input type="radio" name="${name}" value="${o}" ${selected === o ? 'checked' : ''}><span>${o}</span></label>`).join('')}</fieldset>`;
