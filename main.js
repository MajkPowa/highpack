'use strict';
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const main = $('#obsah'),
  panel = $('#panel'),
  mega = $('#mega');
$$('[data-icon]').forEach((n) => (n.outerHTML = ico(n.dataset.icon)));
for (const a of $$('.links a')) {
  if (a.pathname === location.pathname && !a.hash) a.setAttribute('aria-current', 'page');
}
if (['product', 'catalog'].includes(document.body.dataset.view)) {
  $('[data-nav="produkty"]').classList.add('active');
}
function menu(type) {
  $$('[data-nav]').forEach((b) => b.setAttribute('aria-expanded', b.dataset.nav === type));
  mega.hidden = !type;
  if (!type) {
    mega.innerHTML = '';
    return;
  }
  let content =
    type === 'produkty'
      ? `<div class="categories">${categoryCards()}</div>${link('katalog', 'Celý katalog')}`
      : type === 'odvetvi'
        ? `<div class="market-grid">${marketCards()}</div>`
        : `<div class="mobile-links">${[
            ['katalog', 'Katalog obalů'],
            ['konfigurator', 'Konfigurátor'],
            ['objednavka', 'Jak objednat'],
            ['odvetvi', 'Obaly podle odvětví'],
            ['otazky', 'Časté dotazy'],
            ['kontakt', 'Kontakt'],
          ]
            .map(([id, n]) => link(id, n))
            .join('')}</div>`;
  mega.innerHTML = `<div class="wrap">${content}</div>`;
}
function dialog(content, cls) {
  panel.className = cls;
  panel.innerHTML = `<button class="round exit" aria-label="Zavřít" data-dismiss>${ico('close')}</button>${content}`;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function dismiss() {
  if (panel.open) panel.close();
  menu(null);
}
function privacy() {
  dialog(
    `<h2 id="dialog-title">Ochrana soukromí</h2><p>Položky poptávky se ukládají pouze do vašeho prohlížeče, pokud to umožňuje. Vymažete je odebráním z poptávky. Kontaktní údaje ve formuláři zůstanou v paměti jen po dobu otevření stránky.</p><p>Při odeslání se vyplněné údaje předají vaší poštovní aplikaci. Zprávu pro info@highpack.cz odesíláte sami. Web nepoužívá analytické ani reklamní sledování.</p>`,
    'legal',
  );
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button,a');
  if (!e.target.closest('#mega,[data-nav]') && !mega.hidden) menu(null);
  if (e.target === panel) {
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) panel.close();
  }
  if (!b) return;
  const d = b.dataset;
  if (b.matches('a[href^="#"], #mega a')) {
    dismiss();
    if (b.hash === '#obsah') main.focus();
  } else if (d.nav) menu(b.getAttribute('aria-expanded') === 'true' ? null : d.nav);
  else if (d.product && byId(d.product)) location.href = 'obal-' + d.product + '.html';
  else if ('search' in d) openSearch();
  else if ('cart' in d) Quote.open();
  else if ('ask' in d) {
    dismiss();
    b.closest('.trade') ? Quote.repeat() : Quote.ask();
  } else if ('dismiss' in d) panel.close();
  else if ('privacy' in d) privacy();
});
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !mega.hidden) {
    $('[data-nav][aria-expanded=true]')?.focus();
    menu(null);
  }
});
$('#head').addEventListener('focusout', (e) => {
  if (!mega.hidden && e.relatedTarget && !$('#head').contains(e.relatedTarget)) menu(null);
});
matchMedia('(max-width:970px)').addEventListener('change', () => menu(null));
