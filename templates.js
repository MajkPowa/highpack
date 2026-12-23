'use strict';
const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  down: 'm6 9 6 6 6-6',
  plus: 'M5 12h14M12 5v14',
  close: 'm5 5 14 14M19 5 5 19',
  menu: 'M3 6h18M3 12h18M3 18h18',
  file: 'M14 2H5v20h14V7l-5-5Zm0 0v6h5M9 12h6m-6 4h6',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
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
      ([id], i) => `<a class="category" href="katalog-${id}.html">
 <span class="category-name">${categoryName(i)}<small>${categoryRange(i)}</small></span><div><img src="assets/${id}.webp" alt="" loading="lazy"></div></a>`,
    )
    .join('');
const marketCards = (detail = false) =>
  markets
    .map(
      ([id, name, img, copy]) =>
        `<a class="market" href="katalog-${id}.html">${photo(img, '')}<strong>${name}${ico('arrow', 18)}</strong>${detail ? `<span>${copy}</span>` : ''}</a>`,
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
function hero() {
  return `<section class="hero" aria-label="Velkoobchod s obaly">
 <div class="film" aria-hidden="true">${[1, 2, 3].map((n) => `<div class="reel ${n === 1 ? 'on' : ''}"><img fetchpriority="${n === 1 ? 'high' : 'low'}" src="assets/line-${n}.webp" alt=""><video muted playsinline preload="none" data-src="assets/line-${n}.mp4"></video></div>`).join('')}</div>
 <div class="wrap headline">
   <div class="eyebrow">Velkoobchod s obaly <span></span> CZ / SK</div>
   <h1>Obaly pro <span>vaši výrobu.</span></h1>
   <p>Lahve, kanystry, uzávěry a sáčky pro výrobce a distributory. Vyberte provedení, zadejte množství a my vám připravíme cenovou nabídku.</p>
   <div class="ctas">${go('katalog', 'Vybrat obaly')}<button class="btn glass" data-ask>Poslat poptávku</button></div>
 </div></section>`;
}
function sequence(ship = false) {
  const key = ship ? 'ship' : 'pet';
  return `<div class="movie"><img loading="lazy" src="assets/${key}-still.webp" alt="${ship ? 'Kanystry na přepravní paletě' : 'Čirá PET lahev s modrým uzávěrem'}">
 <canvas width="1152" height="1152" aria-hidden="true"></canvas>
 ${ship ? '' : `<div class="soft-shadow"></div><div class="callouts" aria-hidden="true"><span>Uzávěr</span><span>Závit 28/410</span></div>`}
 </div>`;
}
// Snímky i texty řídí posouvání stránky. Bez animace se kapitoly zobrazí pod sebou.
function story(ship = false) {
  const chapters = ship
    ? [
        [
          'Od vzorku po paletu',
          'Před větším odběrem si vyžádejte vzorek. Plnění, uzavření i přepravu vyzkoušíte na vlastním výrobku.',
        ],
        [
          'Více druhů, jedna dodávka',
          'Kanystry, lahve i uzávěry zahrnete do jedné poptávky. Dopravu naceníme podle místa vykládky.',
        ],
        [
          'Pravidelný odběr',
          'Uveďte měsíční spotřebu a četnost závozů. Nabídku připravíme na celý plánovaný objem.',
        ],
      ]
    : [
        [
          'Obal podle náplně',
          'Materiál, objem i barvu vybíráte podle toho, co plníte a jak výrobek skladujete.',
        ],
        [
          'Závit, který sedí',
          'U lahví i uzávěrů uvádíme závit, například 28/410. Oba díly ho musí mít stejný. Těsnost ověříte na vzorku.',
        ],
        [
          'Lahev i s uzávěrem',
          'Celou sestavu poptáte najednou. V konfigurátoru zvolíte objem a uzavření a výsledek hned vidíte.',
        ],
      ];
  return `<section class="reveal ${ship ? 'trade' : 'pet-show'}" id="${ship ? 'velkoobchod' : 'sestava'}" data-sequence="${ship ? 'ship' : 'pet'}">
 <div class="sticky"><div class="wrap story">
 <div class="story-copy"><div class="chapters">${chapters.map(([h, p], i) => `<div class="chapter ${i ? '' : 'on'}"><h2>${h}<em>.</em></h2><p>${p}</p></div>`).join('')}</div>
 ${ship ? `<button class="btn light" data-ask>Poptat pravidelné dodávky ${ico('arrow')}</button>` : go('konfigurator', 'Sestavit obal')}</div>
 ${sequence(ship)}
 </div></div></section>`;
}
function ordering() {
  const steps = [
    [
      'Vyberte obaly',
      'U každého produktu zvolíte objem, uzavření a počet kusů. Do jedné poptávky přidáte více položek.',
    ],
    [
      'Pošlete poptávku',
      'Doplníte firmu, e-mail a místo dodání. Hotovou poptávku odešlete ze svého e-mailu.',
    ],
    [
      'Potvrďte nabídku',
      'Ověříme dostupnost a vhodnost pro vaši náplň. Pak vám pošleme ceny, minimální odběr a termín dodání.',
    ],
  ];
  return `<section class="ordering" id="objednavka"><div class="wrap">
 <h2>Jak objednat<em>.</em></h2>
 <ol>${steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
 </div></section>`;
}
function viewerUI(p) {
  return `<div class="orbit"><div class="floor-shadow"></div><img class="still" src="${p.image}" alt="${p.name}">
 <canvas tabindex="-1" aria-label="3D náhled. Tahem nebo šipkami otáčíte, Home obnoví pohled."></canvas></div>
 <span class="viewer-hint" aria-hidden="true">Tažením otočíte</span>
 <button type="button" class="round" data-tool="zoom" title="Přiblížit detail" aria-label="Přiblížit detail">${ico('zoom', 19)}</button>`;
}
function home() {
  const faq = [
    [
      'Jak zjistím cenu a minimální odběr?',
      'Vyberte provedení, zadejte počet kusů a pošlete poptávku. Cenu i minimální odběr vám potvrdíme v nabídce pro každou položku zvlášť. Pomůže, když uvedete četnost odběru a místo dodání.',
    ],
    [
      'Mohu v jedné poptávce kombinovat různé produkty?',
      'Ano. Přidejte libovolné lahve, kanystry, sáčky i samostatné uzávěry a u každé položky nastavte vlastní množství.',
    ],
    [
      'Jak ověřím, že uzávěr bude pasovat?',
      'Lahev i uzávěr musí mít stejné označení závitu, například 28/410. Před velkým odběrem si vyžádejte vzorek a vyzkoušejte těsnost a dávkování se svou náplní.',
    ],
    [
      'Co když potřebuji provedení, které v katalogu není?',
      'Pošlete nám vlastní zadání. Popište náplň, materiál, objem, barvu a množství. K e-mailu můžete připojit výkres nebo fotografii současného obalu.',
    ],
    [
      'Je poptávka závazná?',
      'Ne. Poptávkou žádáte o cenovou nabídku. O objednávce rozhodnete až podle potvrzené ceny, množství a termínu.',
    ],
  ];
  return `${hero()}
   <section class="wrap showroom" id="produkty">
    <div class="section-head"><h2>Sortiment<em>.</em></h2>${link('katalog', 'Celý katalog')}</div>
    <div class="categories">${categoryCards()}</div></section>
   ${ordering()}
   ${story()}
   <section class="wrap markets" id="odvetvi"><h2>Obaly podle odvětví<em>.</em></h2>
    <div class="market-grid">${marketCards(true)}</div></section>
   ${story(true)}
   <section class="wrap about" id="o-nas"><h2>O společnosti</h2>
    <div><p>HIGHpack se zaměřuje na velkoobchodní dodávky obalů pro české a slovenské firmy. Lahve, kanystry, sáčky i příslušenství poptáte na jednom místě a dostanete společnou nabídku.</p>
    <p class="note">Vyobrazení a parametry na webu jsou ilustrační. Dostupnost, minimální odběr a vhodnost pro konkrétní náplň potvrdíme v nabídce.</p></div></section>
   <section id="otazky" class="wrap faq"><h2>Časté dotazy</h2><div>${faq.map(([q, a]) => `<details><summary>${q}${ico('plus')}</summary><p>${a}</p></details>`).join('')}</div></section>`;
}

function productCard(p) {
  return `<div class="tile"><a class="prod" data-item="${p.id}" href="obal-${p.id}.html">
 <span class="product-photo" style="view-transition-name:pack-${p.id}"><img loading="lazy" src="${p.image}" alt=""></span>
 <span class="prod-name"><strong>${p.name}</strong><span>${ascending(p.options).join(' / ')}</span></span>
 <span class="prod-meta">${[p.material, p.neck, p.color].filter(Boolean).join(' · ')}</span></a></div>`;
}

const qtyField = (qty = 1000) =>
  `<label class="amount"><strong>Počet kusů</strong><input type="number" value="${qty}" inputmode="numeric" min="1" step="1" max="999999999" name="qty" required></label>`;
const options = (name, label, opts, selected) =>
  `<fieldset class="choices"><legend>${label}</legend>${ascending(opts).map((o) => `<label><input type="radio" name="${name}" value="${o}" ${selected === o ? 'checked' : ''}><span>${o}</span></label>`).join('')}</fieldset>`;
const catalogLead =
  'Vyberte obal, nastavte provedení a počet kusů a přidejte ho do poptávky. Cenu, minimální odběr a dostupnost potvrdíme v nabídce.';
const offerNote =
  '<p class="note">Poptávka je nezávazná. Cenu, minimální odběr a vhodnost pro vaši náplň potvrdíme v nabídce. Vyobrazení je ilustrační.</p>';
