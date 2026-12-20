'use strict';
let changeSlide = () => {};
(() => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x) => Math.min(1, Math.max(0, x)),
    smooth = (x) => x * x * (3 - 2 * x);
  const ramp = (x, a, b) => smooth(clamp((x - a) / (b - a)));
  const saveData = !!navigator.connection?.saveData;
  const header = $('#head'),
    hero = $('.hero');
  function initHero() {
    const reels = $$('.reel'),
      videos = $$('.reel video'),
      buttons = $$('[data-index]'),
      play = $('#autoplay');
    let index = 0,
      elapsed = 0,
      start = 0,
      raf,
      visible = true,
      playing = !reduced() && !saveData;
    const duration = 4900;
    const active = () => playing && visible && !document.hidden;
    function load(i) {
      const v = videos[i];
      if (!v.src) {
        v.muted = true;
        v.src = v.dataset.src;
        v.preload = 'auto';
      }
      return v;
    }
    function run() {
      cancelAnimationFrame(raf);
      for (const [i, v] of videos.entries()) if (i !== index || !active()) v.pause();
      if (active()) {
        const v = load(index);
        v.play().catch(() => {
          /* The poster and scene clock work without a decoder. */
        });
        start = performance.now() - elapsed;
        raf = requestAnimationFrame(tick);
      }
    }
    function tick(now) {
      elapsed = Math.max(0, now - start);
      if (elapsed >= duration) {
        select(index + 1);
        return;
      }
      if (elapsed > duration * 0.57 && !saveData) load((index + 1) % videos.length);
      buttons[index].style.setProperty('--played', elapsed / duration);
      raf = requestAnimationFrame(tick);
    }
    function select(i) {
      elapsed = 0;
      index = (i + videos.length) % videos.length;
      $('#shot-label').textContent = slides[index];
      $('#current').textContent = '0' + (index + 1);
      buttons.forEach((b, k) => {
        b.setAttribute('aria-pressed', String(k === index));
        b.style.setProperty('--played', Number(k < index || (!playing && k === index)));
        reels[k].classList.toggle('on', index === k);
      });
      if (videos[index].readyState) videos[index].currentTime = 0;
      run();
    }
    function reflect() {
      play.setAttribute('aria-label', playing ? 'Pozastavit přehrávání' : 'Přehrát záběry z výroby');
      play.innerHTML = ico(playing ? 'pause' : 'play', 19);
    }
    buttons.forEach((b, i) => (b.onclick = () => select(i)));
    videos.forEach((v) => v.addEventListener('playing', () => v.classList.add('visible')));
    changeSlide = (step) => select(index + step);
    play.onclick = () => {
      playing = !playing;
      reflect();
      run();
    };
    mq.addEventListener('change', () => {
      playing = !reduced() && !saveData;
      reflect();
      run();
    });
    const sync = () => header.classList.toggle('solid', scrollY > 45);
    window.addEventListener('scroll', sync, { passive: true });
    sync();
    document.addEventListener('visibilitychange', run);
    new IntersectionObserver(([e]) => {
      if (visible !== e.isIntersecting) {
        visible = e.isIntersecting;
        run();
      }
    }).observe(hero);
    reflect();
    select(0);
  }
  if (hero) initHero();

  // Each pack has a little-endian offset table and independent WebP frames.
  // Request one archive per scene. Keep a small window of decoded images around the playhead.
  function sequence(stage, id, onPaint) {
    const movie = stage.querySelector('.movie'),
      poster = movie.querySelector('img'),
      canvas = movie.querySelector('canvas'),
      ctx = canvas.getContext('2d', { alpha: false });
    const isPet = id === 'pet',
      limit = isPet ? 107 : 83;
    const frames = new Map();
    let data,
      offsets,
      loading,
      job = 0,
      t = 0,
      mode = 0,
      lightTween,
      previous = 0,
      rendered = -1,
      lastMix = -1;
    const light = (x) =>
      !isPet || mode === 2 ? 1 : mode === 1 ? 0 : ramp(x, 0.215, 0.456) - ramp(x, 0.681, 0.918);
    function load(force = false) {
      if (loading || (!force && (reduced() || saveData))) return loading;
      loading = fetch('assets/' + id + '.bin', { priority: force ? 'high' : 'low' })
        .then((r) => {
          if (!r.ok) throw Error();
          return r.arrayBuffer();
        })
        .then((b) => {
          offsets = new DataView(b);
          data = b;
          queue();
          return true;
        })
        .catch(() => {
          loading = null;
          return false;
        });
      return loading;
    }
    function queue() {
      if (job) return;
      job = requestAnimationFrame(draw);
    }
    function frame(n) {
      let img = frames.get(n);
      if (img) {
        frames.delete(n);
        frames.set(n, img);
        return img;
      }
      const blob = new Blob(
        [
          new Uint8Array(
            data,
            offsets.getUint32(4 * n, true),
            offsets.getUint32(4 * n + 4, true) - offsets.getUint32(4 * n, true),
          ),
        ],
        { type: 'image/webp' },
      );
      img = new Image();
      const url = URL.createObjectURL(blob);
      img.onload = () => {
        URL.revokeObjectURL(url);
        if (frames.has(n)) queue();
      };
      img.onerror = () => URL.revokeObjectURL(url);
      img.decoding = 'async';
      img.src = url;
      frames.set(n, img);
      if (frames.size > (innerWidth < 761 ? 12 : 20)) frames.delete(frames.keys().next().value);
      return img;
    }
    function draw(now) {
      job = 0;
      const n = Math.round(t * limit);
      let mix = light(t);
      if (lightTween) {
        const p = clamp((now - lightTween.start) / 440);
        mix = lightTween.from + (mix - lightTween.from) * smooth(p);
        if (p < 1) queue();
        else lightTween = null;
      }
      if (!data) {
        const j = t < 0.31 ? 0 : t < 0.78 ? 1 : 2;
        const key = ['still', 'mid', 'end'][j];
        if (poster.dataset.key !== key) {
          poster.src = 'assets/' + id + '-' + key + '.webp';
          poster.dataset.key = key;
        }
        onPaint?.([0, 0.56, 1][j], isPet ? +(j === 1) : 1);
        return;
      }
      if (rendered === n && lastMix === mix) return;
      const front = !isPet || mix < 1 ? frame(n) : null,
        back = isPet && mix > 0 ? frame(n + 108) : null;
      const direction = n >= previous ? 1 : -1;
      previous = n;
      if (!reduced())
        for (let j = 1; j <= 3; j++) {
          const i = n + direction * j;
          if (i < 0 || i > limit) break;
          const shade = light(i / limit);
          if (shade < 1 || !isPet) frame(i);
          if (shade > 0 && isPet) frame(i + 108);
        }
      if ([front, back].some((img) => img && (!img.complete || !img.naturalWidth))) return;
      ctx.globalAlpha = 1;
      if (front) ctx.drawImage(front, 0, 0, 1152, 1152);
      if (back) {
        ctx.globalAlpha = mix;
        ctx.drawImage(back, 0, 0, 1152, 1152);
      }
      rendered = n;
      lastMix = mix;
      canvas.dataset.frame = n;
      movie.classList.add('rendered');
      onPaint?.(t, mix);
    }
    return {
      load,
      paint(pos) {
        t = pos;
        queue();
      },
      relight() {
        load(true);
        const from = light(t);
        mode = (mode + 1) % 3;
        if (!reduced()) lightTween = { from, start: performance.now() };
        queue();
        return ['Auto', 'Světlé', 'Tmavé'][mode];
      },
    };
  }
  function initStory(el) {
    const ship = el.dataset.sequence === 'ship',
      screen = el.querySelector('.sticky'),
      chaps = [...el.querySelectorAll('.chapter')];
    const play = el.querySelector('[data-play]'),
      rail = el.querySelector('input[type=range]'),
      stops = [...el.querySelectorAll('[data-jump]')];
    const shadow = el.querySelector('.soft-shadow');
    const points = [0, ship ? 0.49 : 0.56, 1];
    let position = 0,
      current = -1,
      job = 0,
      playing = false,
      updating = 0,
      version = 0,
      observed = false;
    const movie = sequence(el, ship ? 'ship' : 'pet', (t, blend) => {
      if (!ship) {
        const bg = [231, 239, 248].map((c, i) => Math.round(c + ([16, 19, 24][i] - c) * blend));
        screen.style.backgroundColor = 'rgb(' + bg.join(',') + ')';
        screen.classList.toggle('night', blend > 0.5);
        shadow.style.opacity = (1 - ramp(t, 0.08, 0.23) + ramp(t, 0.9, 0.99)) * (1 - blend);
        el.classList.toggle('macro', t >= 0.46 && t <= 0.65);
      }
    });
    function update(t) {
      position = t;
      const step = t < (ship ? 0.31 : 0.33) ? 0 : t < (ship ? 0.72 : 0.815) ? 1 : 2;
      if (current !== step) {
        const keepFocus = el.querySelector('.chapter:focus-within');
        current = step;
        chaps.forEach((c, i) => (c.hidden = i !== step));
        stops.forEach((b, i) => b.setAttribute('aria-current', i === step ? 'step' : 'false'));
        if (keepFocus && keepFocus.hidden) stops[current].focus({ preventScroll: true });
      }
      const v = Math.round(t * 1000);
      rail.value = v;
      rail.setAttribute('aria-valuetext', stops[step].textContent + ' · ' + Math.round(v / 10) + ' %');
      rail.style.setProperty('--played', v / 10 + '%');
      movie.paint(reduced() ? points[step] : t);
    }
    const bar = () => header.offsetHeight;
    const extent = () => el.offsetHeight - screen.offsetHeight;
    const pinned = () => extent() > 10 && !reduced();
    function sync() {
      updating = 0;
      if (pinned()) update(clamp((bar() - el.getBoundingClientRect().top) / extent()));
      else update(position);
    }
    function scroll() {
      if (observed && !updating) updating = requestAnimationFrame(sync);
    }
    function jump(t) {
      if (pinned())
        window.scrollTo({
          top: window.scrollY + el.getBoundingClientRect().top - bar() + extent() * t,
          behavior: 'instant',
        });
      update(t);
    }
    function stop() {
      version++;
      cancelAnimationFrame(job);
      playing = false;
      play.innerHTML = ico('play', 18);
      play.setAttribute('aria-label', reduced() ? 'Další pohled' : 'Přehrát ukázku');
    }
    async function move(to, auto = false) {
      stop();
      const token = version;
      if (reduced()) {
        jump(to);
        return;
      }
      if (auto && position > 0.99) jump(0);
      const from = position;
      playing = true;
      play.innerHTML = ico('pause', 18);
      play.setAttribute('aria-label', 'Pozastavit');
      await movie.load(true);
      if (version !== token) return;
      const start = performance.now(),
        duration = auto ? (ship ? 4600 : 5100) * (1 - from) : 480 + 2350 * Math.abs(to - from);
      function tick(now) {
        const p = clamp((now - start) / duration);
        jump(from + (to - from) * (auto ? p : smooth(p)));
        if (p < 1) job = requestAnimationFrame(tick);
        else stop();
      }
      job = requestAnimationFrame(tick);
    }
    rail.oninput = () => {
      stop();
      movie.load(true);
      jump(rail.valueAsNumber / 1000);
    };
    stops.forEach((s, i) => (s.onclick = () => move(points[i])));
    el.querySelectorAll('[data-next]').forEach((b, i) => (b.onclick = () => move(points[i + 1])));
    play.onclick = () => (playing ? stop() : move(reduced() ? points[(current + 1) % 3] : 1, true));
    const light = el.querySelector('[data-light]');
    if (light)
      light.onclick = () => {
        light.querySelector('b').textContent = movie.relight();
      };
    const cancel = (e) => {
      if (playing && !play.contains(e.target)) stop();
    };
    for (const ev of ['wheel', 'touchstart', 'pointerdown', 'keydown'])
      window.addEventListener(ev, cancel, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
    });
    mq.addEventListener('change', () => {
      stop();
      sync();
      if (observed) movie.load();
    });
    new IntersectionObserver(
      ([entry]) => {
        observed = entry.isIntersecting;
        if (observed) {
          movie.load();
          sync();
        }
      },
      { rootMargin: ship ? '65% 0px' : '0px' },
    ).observe(el);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll);
    stop();
    sync();
  }
  $$('.reveal').forEach(initStory);
  const preview = $('.dispatch-preview');
  if (preview) {
    const film = sequence(preview, 'ship'),
      btn = preview.querySelector('button');
    let t = 1,
      playing = false,
      job = 0;
    film.paint(1);
    function stop() {
      playing = false;
      cancelAnimationFrame(job);
      btn.setAttribute('aria-label', 'Přehrát balení na paletu');
      btn.innerHTML = ico('play');
    }
    btn.onclick = async () => {
      if (playing) {
        stop();
        return;
      }
      if (t >= 1) t = 0;
      playing = true;
      btn.setAttribute('aria-label', 'Zastavit přehrávání');
      btn.innerHTML = ico('pause');
      await film.load(true);
      if (!playing) return;
      const start = performance.now() - t * 4500;
      function tick(now) {
        t = clamp((now - start) / 4500);
        film.paint(t);
        if (t < 1) job = requestAnimationFrame(tick);
        else stop();
      }
      job = requestAnimationFrame(tick);
    };
  }
  const stage = $('.showcase');
  if (stage) {
    let selected = 0;
    const buttons = $$('[data-category]');
    function swap(i) {
      if (i === selected) return;
      const dir = i > selected ? 1 : -1;
      selected = i;
      buttons.forEach((button, j) => button.setAttribute('aria-pressed', String(j === i)));
      for (const old of stage.querySelectorAll('.out')) old.remove();
      const prev = stage.firstElementChild;
      prev.classList.add('out');
      prev.inert = true;
      stage.insertAdjacentHTML('beforeend', displaySet(i));
      if (reduced()) {
        prev.remove();
        return;
      }
      const next = stage.lastElementChild;
      const options = { duration: 970, easing: 'cubic-bezier(.76,.025,.14,1)' };
      next.animate(
        [{ clipPath: dir === 1 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }],
        options,
      ).onfinish = () => prev.remove();
      for (const [i, n] of [40, 30, 55, 15, 75].entries()) {
        next.children[i].animate([{ translate: dir * n + '% 0' }, { translate: '0 0' }], options);
        prev.children[i].animate([{ translate: '0 0' }, { translate: -dir * n + '% 0' }], options);
      }
    }
    buttons.forEach((b, i) => (b.onclick = () => swap(i)));
    let x, y;
    stage.ontouchstart = (e) => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    };
    stage.ontouchend = (e) => {
      const dx = e.changedTouches[0].clientX - x;
      if (Math.abs(dx) > Math.max(50, Math.abs(e.changedTouches[0].clientY - y) * 1.5))
        swap((selected + (dx < 0 ? 1 : 5)) % 6);
    };
  }
  if (!reduced()) {
    const show = new IntersectionObserver((rows) => {
      for (const r of rows)
        if (r.isIntersecting) {
          show.unobserve(r.target);
          if (!reduced())
            r.target.animate(
              [
                { opacity: 0.06, transform: 'translateY(25px)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 720, easing: 'cubic-bezier(.2,.8,.14,1)' },
            );
        }
    });
    for (const el of $$(
      '.market-left,.market-bottom,.selection,.about>div,.faq details,.buy-step,.foot-top,.recommend',
    ))
      show.observe(el);
  }
})();
