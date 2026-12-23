// Parametry jsou příklady požadavků, nikoli nabídka skladu nebo záruka kompatibility.
const categories = [
  [
    'pet',
    'PET lahve',
    'Lehké lahve v čirém nebo jantarovém provedení, objem 250 ml až 1 l. Osadíte je uzávěrem, rozprašovačem nebo dávkovací pumpou.',
  ],
  [
    'hdpe',
    'HDPE lahve',
    'Neprůhledné lahve s prostorem pro etiketu, objem 250 ml až 1 l. Závity 24/410 a 28/410.',
  ],
  ['kanystr', 'Kanystry', 'HDPE kanystry s madlem, objem 3 až 20 l. Závity DIN 45 a DIN 61.'],
  ['uzaver', 'Uzávěry', 'Šroubovací a odklápěcí uzávěry z PP pro lahve se závitem 24/410 a 28/410.'],
  [
    'sprej',
    'Rozprašovače',
    'Pistolové rozprašovače se závitem 28/410 a dávkovací pumpy se závitem 24/410 nebo 28/410.',
  ],
  ['doypack', 'Doypacky', 'Stojací sáčky se zipem v bílém nebo kraftovém provedení, objem 250 ml až 1 l.'],
];
// Klíč, název, fotografie, sortiment, produkty a údaje potřebné pro nacenění.
const markets = [
  [
    'kosmetika',
    'Kosmetika',
    'amber',
    'Lahve s pumpou a odklápěcí uzávěry pro krémy, mýdla a šampony.',
    ['pet-amber', 'pumpa', 'hdpe-oval', 'flip'],
    'Do poptávky uveďte hustotu náplně a požadovanou dávku na jeden stisk.',
  ],
  [
    'drogerie',
    'Drogerie',
    'clean',
    'Lahve, rozprašovače a kanystry pro čisticí prostředky.',
    ['hdpe', 'sprej', 'pet', 'kanystr'],
    'Do poptávky uveďte složení náplně a způsob aplikace.',
  ],
  [
    'potraviny',
    'Potraviny',
    'food',
    'Stojací sáčky se zipem pro kávu a další sypké směsi.',
    ['kraft', 'doypack'],
    'Do poptávky uveďte hmotnost náplně, dobu skladování a potřebné doklady pro styk s potravinami.',
  ],
  [
    'prumysl',
    'Průmysl',
    'expedice',
    'Kanystry, lahve a uzávěry pro technické kapaliny.',
    ['kanystr', 'kanystr-xl', 'hdpe', 'uzaver'],
    'Do poptávky uveďte složení náplně, způsob plnění a požadavky na certifikaci.',
  ],
];
const products = [
  [
    'pet',
    0,
    'PET lahev čirá',
    'PET',
    'Čirá',
    ['500 ml', '250 ml', '1 l'],
    '28/410',
    'Průhledná válcová lahev s kulatými rameny. Náplň zůstává viditelná a rovná stěna nabízí prostor pro etiketu.',
    ['Modrý uzávěr', 'Rozprašovač', 'Dávkovací pumpa', 'Bez uzávěru'],
  ],
  [
    'hdpe',
    1,
    'HDPE lahev kulatá',
    'HDPE',
    'Bílá',
    ['1 l', '500 ml', '750 ml'],
    '28/410',
    'Neprůhledná lahev se širokou plochou pro etiketu. Osadíte ji uzávěrem, rozprašovačem nebo dávkovací pumpou.',
    ['Bílý uzávěr', 'Rozprašovač', 'Dávkovací pumpa', 'Bez uzávěru'],
  ],
  [
    'kanystr',
    2,
    'Kanystr s madlem',
    'HDPE',
    'Natur',
    ['5 l', '3 l'],
    'DIN 45',
    'Kompaktní kanystr s integrovaným madlem a bočním prolisem pro ruční manipulaci při plnění i expedici.',
    ['Modrý uzávěr', 'Bez uzávěru'],
  ],
  [
    'uzaver',
    3,
    'Šroubovací uzávěr',
    'PP',
    'Modrá',
    ['28/410', '24/410'],
    '',
    'Vroubkovaný uzávěr pro lahve se závitem 24/410 nebo 28/410. Požadavek na těsnění uveďte v poznámce k poptávce.',
  ],
  [
    'sprej',
    4,
    'Pistolový rozprašovač',
    'Plast',
    'Černá',
    ['28/410'],
    '',
    'Rozprašovací hlavice s páčkou pro lahve se závitem 28/410. Délku sací trubičky upřesníme podle výšky lahve.',
  ],
  [
    'doypack',
    5,
    'Doypack se zipem',
    'Fólie',
    'Bílá',
    ['500 ml', '250 ml', '1 l'],
    'ZIP',
    'Stojací sáček s opakovaným zavíráním. Skladbu fólie upřesníme podle náplně a doby skladování.',
  ],
  [
    'pet-amber',
    0,
    'PET lahev jantarová',
    'PET',
    'Jantarová',
    ['250 ml', '500 ml'],
    '24/410',
    'Lahev v jantarovém odstínu s černou pumpou nebo uzávěrem. Požadovanou dávku na stisk uveďte v poznámce k poptávce.',
    ['Černá pumpa', 'Černý uzávěr', 'Bez uzávěru'],
  ],
  [
    'hdpe-oval',
    1,
    'HDPE lahev oválná',
    'HDPE',
    'Bílá',
    ['250 ml', '500 ml'],
    '24/410',
    'Lahev s plochým oválným profilem a odklápěcím víčkem pro dávkování jednou rukou.',
    ['Flip-top', 'Bez uzávěru'],
  ],
  [
    'kanystr-xl',
    2,
    'Kanystr s prolisy',
    'HDPE',
    'Natur',
    ['10 l', '20 l'],
    'DIN 61',
    'Velkoobjemový kanystr s horním madlem a prolisy. Požadavky na skladování a paletizaci uveďte v poznámce k poptávce.',
    ['Černý uzávěr', 'Bez uzávěru'],
  ],
  [
    'flip',
    3,
    'Uzávěr Flip-top',
    'PP',
    'Bílá',
    ['24/410', '28/410'],
    '',
    'Odklápěcí víčko se zavíracím trnem. Průměr dávkovacího otvoru upřesníme podle hustoty náplně.',
  ],
  [
    'pumpa',
    4,
    'Dávkovací pumpa',
    'Plast',
    'Bílá',
    ['28/410', '24/410'],
    '',
    'Pístový dávkovač se sací trubičkou. Dávku na stisk a délku trubičky upřesníme podle náplně a lahve.',
  ],
  [
    'kraft',
    5,
    'Doypack kraft',
    'Papír a fólie',
    'Přírodní',
    ['250 ml', '500 ml', '1 l'],
    'ZIP',
    'Stojací sáček s kraftovým povrchem a zipem. U sypkých náplní uveďte hmotnost i potřebný vnitřní objem.',
  ],
].map(([id, c, name, material, color, options, neck, desc, caps]) => ({
  id,
  c,
  name,
  material,
  color,
  options,
  neck,
  desc,
  caps,
  image: 'assets/' + id + '.webp',
  category: categories[c][0],
  label: [3, 4].includes(c) ? 'Závit' : 'Objem',
}));
const byId = (id) => products.find((p) => p.id === id);
const categoryName = (c) => (c === 4 ? 'Rozprašovače a pumpy' : categories[c][1]);
const specLine = (p, opt = p.options[0], cap = p.caps?.[0]) =>
  [opt, p.neck, p.color, cap].filter(Boolean).join(' · ');
const inMl = (v) => parseFloat(v) * (v.endsWith('ml') ? 1 : 1000);
// První volba v datech je výchozí. Objemy a závity vypisujeme vzestupně, uzávěry v původním pořadí.
const ascending = (opts) => {
  const list = [...opts];
  if (!list.every((v) => /^\d/.test(v))) return list;
  return list.sort((a, b) => (/ (ml|l)$/.test(a) ? inMl(a) - inMl(b) : a.localeCompare(b)));
};
// Jednopísmenné předložky a spojky nezůstanou na konci řádku. Druhý průchod řeší dvojice jako „i s“.
const tidy = (html) => {
  const glue = (text) => text.replace(/([\s>(])([aikosuvz]) (?=\S)/gi, '$1$2\u00a0');
  return html.replace(/>[^<]+/g, (text) => glue(glue(text)));
};
function categoryRange(c) {
  const rows = products.filter((p) => p.c === c);
  const opts = ascending(new Set(rows.flatMap((p) => p.options)));
  return rows[0].label === 'Závit' ? 'Závit ' + opts.join(' a ') : opts[0] + ' až ' + opts.at(-1);
}
const photo = (key, alt, cls = '') =>
  `<img class="${cls}" loading="lazy" decoding="async" alt="${alt}" width="1536" height="1024" src="assets/${key}.webp" srcset="assets/${key}-sm.webp 840w, assets/${key}.webp 1536w" sizes="(max-width:740px) 100vw, 52vw">`;
