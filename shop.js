(function browserFeatures() {
  'use strict';
  const productURL = (id) => 'obal-' + id + '.html';
  const body = document.body,
    type = body.dataset.view,
    id = body.dataset.key;
  const params = new URLSearchParams(location.search);
  function product() {
    const p = byId(id),
      form = $('#product-form'),
      photo = $('.detail-photo'),
      display = initStudio(photo);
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
      display(p, opt, cap);
      const n = choices.qty.valueAsNumber;
      const q = new URLSearchParams({ opt });
      if (cap) q.set('cap', cap);
      if (choices.qty.validity.valid) q.set('ks', n);
      if (location.protocol !== 'file:') history.replaceState(null, '', '?' + q);
    }
    form.oninput = preview;
    form.onsubmit = (e) => {
      e.preventDefault();
      add(p, choices.opt.value, choices.cap?.value, choices.qty.value);
    };
    preview();
  }
  if (type === 'product') product();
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
    }
    new MutationObserver(filtered).observe(box, { childList: true });
    filtered();
  }
  if (type === 'builder') configure(params);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload();
  });
  if (location.hash === '#poptavka') Quote.open();
})();
