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
function changeSlide(step) {
  if (!$('#showcase') || $('#showcase .previous')) return;
  slide = (slide + step + slides.length) % slides.length;
  const holder = $('#showcase');
  const ghost = holder.firstElementChild;
  holder.insertAdjacentHTML('beforeend', slideContent());
  if (reduced()) {
    ghost.remove();
  } else {
    ghost.inert = true;
    ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.add('previous');
    const incoming = holder.lastElementChild;
    const edge = step > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
    const motion = incoming.animate(
      [
        { clipPath: edge, opacity: 1 },
        { clipPath: 'inset(0 0 0 0)', opacity: 1 },
      ],
      { duration: 570, easing: 'cubic-bezier(.68,.02,.15,1)' },
    );
    motion.onfinish = motion.oncancel = () => ghost.remove();
  }
  $('#current').textContent = '0' + (slide + 1);
  $('.meter div').style.transform = `translateX(${slide * 100}%)`;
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
      ? `<div class="categories">${categoryCards()}</div>${link('katalog', 'Prohlédnout celý katalog')}`
      : type === 'odvetvi'
        ? `<div class="mini-markets">${markets.map(([id, n, img]) => `<a href="katalog-${id}.html">${photo(img, '')}<span>${n}${ico('jump', 17)}</span></a>`).join('')}</div>`
        : `<div class="mobile-links">${[
            ['katalog', 'Katalog produktů'],
            ['odvetvi', 'Odvětví'],
            ['konfigurator', 'Konfigurátor'],
            ['velkoobchod', 'Velkoobchod'],
            ['o-nas', 'O nás'],
            ['kontakt', 'Kontakt'],
            ['otazky', 'Časté dotazy'],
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
    `<h2 id="dialog-title">Soukromí a lokální data</h2><p>Položky poptávky se ukládají do tohoto prohlížeče, pokud to umožňuje. Odebráním všech položek je vymažete. Kontaktní údaje ve formuláři zůstanou v paměti pouze po dobu otevření stránky.</p><p>V okně tisku si můžete poptávku uložit do PDF. Při přípravě e-mailu předáte vyplněné údaje výchozí poštovní aplikaci. Zprávu pro info@highpack.cz odešlete po kontrole v poštovní aplikaci. Tento web nemá analytické ani reklamní sledování.</p>`,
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
  else if (d.slide) changeSlide(Number(d.slide));
  else if (d.market) {
    $$('[data-market]').forEach((el) => el.setAttribute('aria-pressed', el === b));
    $('#industry').innerHTML = marketDetail(d.market);
  } else if (d.product && byId(d.product)) location.href = 'obal-' + d.product + '.html';
  else if ('search' in d) openSearch();
  else if ('cart' in d) Quote.open();
  else if ('ask' in d) {
    dismiss();
    b.closest('.trade') ? Quote.repeat() : Quote.ask();
  } else if ('dismiss' in d) panel.close();
  else if ('privacy' in d) privacy();
  else if ('top' in d) window.scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' });
});
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !mega.hidden) {
    $('[data-nav][aria-expanded=true]')?.focus();
    menu(null);
  }
  if (e.target.closest('.hero') && ['ArrowRight', 'ArrowLeft'].includes(e.key))
    changeSlide(e.key === 'ArrowRight' ? 1 : -1);
});
$('#head').addEventListener('focusout', (e) => {
  if (!mega.hidden && e.relatedTarget && !$('#head').contains(e.relatedTarget)) menu(null);
});
matchMedia('(max-width:970px)').addEventListener('change', () => menu(null));
let touch;
document.addEventListener(
  'touchstart',
  (e) => {
    touch = e.target.closest('.hero') ? e.touches[0] : null;
  },
  { passive: true },
);
document.addEventListener(
  'touchend',
  (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX,
      dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) changeSlide(dx < 0 ? 1 : -1);
    touch = null;
  },
  { passive: true },
);
