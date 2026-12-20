(() => {
  'use strict';
  function init() {
    const key = 'HIGHpack.catalog.quote.v2';
    const max = 999999999;
    const validQty = (n) => Number.isSafeInteger(n) && n > 0 && n <= max;
    const escape = (s) =>
      String(s).replace(
        /[&<>"']/g,
        (c) =>
          ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
          })[c],
      );
    const icon = (path) =>
      `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
    const close = icon('<path d="M6 6l12 12M18 6 6 18"/>');
    const remove = icon('<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7"/>');
    const save = icon('<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>');
    const mail = icon('<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>');
    const copy = icon('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16H3V3h13v1"/>');
    const list = icon(
      '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2h6v4H9zM9 11h6m-6 4h4"/>',
    );
    let items = [];
    let custom = false;
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(stored))
        items = stored.filter(
          (item) =>
            item &&
            validQty(item.qty) &&
            ['id', 'name', 'spec', 'image'].every((k) => typeof item[k] === 'string'),
        );
    } catch {
      /* Storage can be disabled for local files. */
    }

    const panel = document.createElement('dialog');
    panel.className = 'hpq';
    panel.setAttribute('aria-labelledby', 'hpq-title');
    panel.innerHTML = `
      <div class="hpq-top"><h2 id="hpq-title">Moje poptávka</h2>
      <button type="button" class="hpq-icon" aria-label="Zavřít poptávku" autofocus>${close}</button></div>
      <form class="hpq-form">
        <div class="hpq-content">
          <div class="hpq-empty">
            ${list}<h3>Začněte výběrem obalu</h3>
            <p>Vyberte provedení a množství. Do jedné poptávky můžete přidat více produktů.</p>
            <a class="hpq-action hpq-main" href="katalog.html">Prohlédnout katalog</a>
            <button type="button" class="hpq-link" data-hpq-ask>Chci popsat vlastní zadání</button>
          </div>
          <div class="hpq-body">
            <section class="hpq-items">
              <div class="hpq-rows"></div>
              <a class="hpq-link" href="katalog.html">+ Přidat další produkt</a>
            </section>
            <div class="hpq-fields">
              <h3>Údaje pro nabídku</h3>
              <label>Firma<input required name="firm" autocomplete="organization" maxlength="160" placeholder="Název společnosti"></label>
              <label>E-mail<input required type="email" name="email" autocomplete="email" maxlength="254" placeholder="jmeno@firma.cz"></label>
              <label class="hpq-wide">Typ odběru<select name="supply"><option>Jednorázový odběr</option><option>Opakované dodávky</option><option>Vzorky před sérií</option><option>Rámcová objednávka</option></select></label><label class="hpq-wide">Místo dodání <small>(volitelné)</small><input name="destination" maxlength="180" placeholder="Město, PSČ a země"></label>
              <label class="hpq-wide"><span class="hpq-caption"></span><textarea rows="3" name="note" maxlength="1800"></textarea></label>
              <p class="hpq-wide hpq-info">Připravíme e-mail pro <a href="mailto:info@highpack.cz">info@highpack.cz</a>. Po kontrole jej odešlete ve své poštovní aplikaci.</p>
              <textarea class="hpq-wide hpq-fallback" hidden readonly aria-label="Text ke zkopírování" rows="6"></textarea>
            </div>
          </div>
        </div>
        <div class="hpq-bottom">
          <div role="status" aria-live="polite"></div>
          <button type="submit" class="hpq-action" value="save">${save} Tisk / PDF</button>
          <button type="submit" class="hpq-action" value="copy">${copy} Kopírovat text</button>
          <button type="submit" class="hpq-action hpq-main" value="mail">${mail} Otevřít e-mail</button>
        </div>
      </form>`;
    document.body.append(panel);
    const $ = (sel) => panel.querySelector(sel);
    const form = $('form');
    const fields = form.elements;
    const status = $('[role=status]');
    const fallback = $('.hpq-fallback');
    const refresh = () => {
      document.querySelectorAll('[data-count]').forEach((n) => (n.textContent = items.length));
      try {
        localStorage.setItem(key, JSON.stringify(items));
      } catch {}
    };
    function render() {
      const empty = !items.length && !custom;
      $('.hpq-empty').hidden = !empty;
      $('.hpq-body').hidden = $('.hpq-bottom').hidden = empty;
      $('.hpq-items').hidden = !items.length;
      fields.note.required = !items.length && custom;
      fields.note.setCustomValidity('');
      $('.hpq-caption').textContent = fields.note.required ? 'Co potřebujete?' : 'Poznámka (volitelné)';
      fields.note.placeholder = fields.note.required
        ? 'Typ obalu, náplň, objem a počet kusů'
        : 'Náplň, termín, pravidelnost odběru nebo požadavek na vzorky';
      status.textContent = '';
      fallback.hidden = true;
      $('.hpq-rows').innerHTML = items
        .map(
          ({ name, spec, image, qty }, i) => `
        <div class="hpq-row">
          ${/^assets\/[a-z0-9-]+\.webp$/i.test(image) ? `<img alt="" src="${escape(image)}">` : '<span></span>'}
          <div><strong>${escape(name)}</strong><p>${escape(spec)}</p>
          <label><input aria-label="Počet kusů – ${escape(name)}" required data-hpq-qty="${i}" type="number" inputmode="numeric" min="1" max="${max}" step="1" value="${qty}"> ks</label></div>
          <button type="button" class="hpq-icon" data-hpq-remove="${i}" aria-label="Odebrat ${escape(name)}">${remove}</button>
        </div>`,
        )
        .join('');
      refresh();
    }
    function show(ask = false) {
      custom = ask;
      render();
      if (!panel.open) panel.showModal();
      $('.hpq-content').scrollTop = 0;
      if (ask) fields.note.focus();
    }
    $('.hpq-top button').onclick = () => panel.close();
    panel.onclick = (e) => {
      if (e.target.closest('a')) panel.close();
      if (e.target === panel && e.clientX < panel.getBoundingClientRect().left) panel.close();
      if (e.target.closest('[data-hpq-ask]')) show(true);
      const btn = e.target.closest('[data-hpq-remove]');
      if (btn) {
        const i = Number(btn.dataset.hpqRemove);
        items.splice(i, 1);
        custom = Boolean(fields.note.value.trim());
        render();
        (
          $(`[data-hpq-remove="${Math.min(i, items.length - 1)}"]`) ||
          (custom ? fields.note : $('.hpq-empty a'))
        ).focus();
      }
    };
    form.oninput = ({ target }) => {
      status.textContent = '';
      fallback.hidden = true;
      target.setCustomValidity('');
      if (target.hasAttribute('data-hpq-qty') && validQty(target.valueAsNumber)) {
        items[target.dataset.hpqQty].qty = target.valueAsNumber;
        refresh();
      }
    };
    form.onchange = ({ target }) => {
      if (target.hasAttribute('data-hpq-qty') && !validQty(target.valueAsNumber)) {
        target.value = items[target.dataset.hpqQty].qty;
        status.textContent = 'Zadejte celý počet kusů od 1 do 999 999 999. Zůstalo původní množství.';
      }
    };

    const format = (n) => n.toLocaleString('cs-CZ');
    function documentHTML({ firm, email, destination, note }, rows) {
      const date = new Date().toLocaleDateString('cs-CZ');
      return `<!doctype html><html lang="cs"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Poptávka – ${escape(firm)} | HIGHpack</title>
      <style>
        body{max-width:840px;margin:6vw auto;padding:0 5%;font:16px/1.5 Arial,sans-serif;color:#0b1423;overflow-wrap:anywhere}
        header{border-bottom:3px solid #124ff5;padding-bottom:20px;display:flex;justify-content:space-between}
        header b{color:#124ff5;letter-spacing:-.05em;font-size:21px}
        h1{font-size:clamp(26px,4vw,36px);margin:38px 0 20px;letter-spacing:-.04em}
        table{width:100%;margin:36px 0;border-collapse:collapse;table-layout:fixed}
        th,td{border-bottom:1px solid #d6deea;padding:12px 4px;vertical-align:top;text-align:left}
        th{font-size:13px;color:#425066}td:last-child,th:last-child{width:26%;text-align:right}
        p{white-space:pre-wrap}button{background:#124ff5;border:0;border-radius:6px;color:white;font:inherit;padding:12px 18px;cursor:pointer}
        @media print{body{padding:0;margin:0;font-size:11pt}button{display:none}tr{break-inside:avoid}}
      </style><body><header><b>HIGHpack</b><time>${date}</time></header>
      <h1>Žádost o cenovou nabídku</h1>
      <strong>${escape(firm)}</strong><br>${escape(email)}
      ${destination ? '<p>Místo dodání – ' + escape(destination) + '</p>' : ''}
      ${rows.length ? `<table><thead><tr><th>Produkt a požadované provedení</th><th>Množství</th></tr></thead><tbody>${rows.map((r) => `<tr><td><strong>${escape(r.name)}</strong><br>${escape(r.spec)}</td><td>${format(r.qty)} ks</td></tr>`).join('')}</tbody></table>` : ''}
      ${note ? '<h2>Upřesnění</h2><p>' + escape(note) + '</p>' : ''}
      <p>Prosíme o ověření dostupnosti, vhodnosti a kompatibility obalů a o nabídku s jednotkovými cenami, minimálním odběrem a termínem dodání.</p>
      <button onclick="window.print()">Tisk / uložit jako PDF</button></body></html>`;
    }
    form.onsubmit = async (e) => {
      e.preventDefault();
      for (const f of [fields.firm, fields.note]) {
        if (f.required && !f.value.trim()) {
          f.setCustomValidity('Vyplňte prosím tento údaj.');
          f.reportValidity();
          return;
        }
      }
      const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
      data.note = [data.supply, data.note].filter(Boolean).join('\n');
      const { firm, email, destination, note } = data;
      const subject = 'Poptávka obalů – ' + firm;
      const message = [
        'Dobrý den,',
        'prosíme o cenovou nabídku obalů pro společnost ' + firm + '.',
        items.map((r) => `• ${r.name} — ${r.spec} — ${format(r.qty)} ks`).join('\n'),
        destination && 'Místo dodání – ' + destination,
        note,
        'Prosíme o ověření dostupnosti, vhodnosti a kompatibility, jednotkové ceny, minimální odběr a termín dodání.',
        'Děkujeme.\n' + firm + '\n' + email,
      ]
        .filter(Boolean)
        .join('\n\n');
      fallback.hidden = true;
      switch (e.submitter?.value) {
        case 'copy':
          try {
            await navigator.clipboard.writeText(message);
            status.textContent = 'Text poptávky je ve schránce.';
          } catch {
            fallback.value = message;
            fallback.hidden = false;
            fallback.focus();
            fallback.select();
            status.textContent = 'Zkopírujte označený text ručně.';
          }
          break;
        case 'mail': {
          const link =
            'mailto:info@highpack.cz?subject=' +
            encodeURIComponent(subject) +
            '&body=' +
            encodeURIComponent(message);
          if (link.length > 2000) {
            fallback.value = message;
            fallback.hidden = false;
            fallback.focus();
            fallback.select();
            status.textContent = 'Zkopírujte dlouhou poptávku do e-mailu pro info@highpack.cz.';
            return;
          }
          status.textContent =
            'Pokud se pošta neotevřela, zkopírujte text a odešlete jej na info@highpack.cz.';
          location.href = link;
          break;
        }
        default: {
          const sheet = document.createElement('iframe');
          sheet.title = 'Tisk poptávky';
          sheet.style.cssText = 'position:fixed;left:-200vw;top:0;width:800px;height:900px;border:0';
          sheet.onload = () => {
            const w = sheet.contentWindow;
            w.addEventListener('afterprint', () => sheet.remove(), { once: true });
            w.focus();
            w.print();
            setTimeout(() => sheet.remove(), 120000);
          };
          sheet.srcdoc = documentHTML(data, items);
          document.body.append(sheet);
          status.textContent = 'V okně tisku můžete vybrat uložení do PDF.';
        }
      }
    };
    window.Quote = {
      open: () => show(),
      ask: () => show(true),
      repeat: () => {
        fields.supply.value = 'Opakované dodávky';
        show(true);
      },
      add({ id, name, image, spec, qty }) {
        if (!validQty(qty)) throw new RangeError('Neplatné množství.');
        const existing = items.find((row) => row.id === id && row.spec === spec);
        if (existing && !validQty(existing.qty + qty)) {
          show();
          status.textContent = 'Položku nelze přidat. Maximální množství je 999 999 999 ks.';
          return;
        }
        if (existing) existing.qty += qty;
        else items.push({ id, name, image, spec, qty });
        show();
        status.textContent = existing
          ? 'Množství stejné varianty jsme sečetli.'
          : 'Položka přidána do poptávky.';
      },
    };
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
