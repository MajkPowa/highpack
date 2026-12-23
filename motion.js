'use strict';
(() => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x) => Math.min(1, Math.max(0, x)),
    smooth = (x) => x * x * (3 - 2 * x);
  const ramp = (x, a, b) => smooth(clamp((x - a) / (b - a)));
  const saveData = !!navigator.connection?.saveData;
  const header = $('#head'),
    hero = $('.hero');
  // Tři záběry výrobní linky se plynule střídají na pozadí. Při omezeném pohybu zůstává snímek.
  function initHero() {
    const reels = $$('.reel'),
      videos = $$('.reel video'),
      duration = 4900;
    let index = 0,
      visible = true,
      timers = [];
    const active = () => visible && !document.hidden && !reduced() && !saveData;
    function load(i) {
      const v = videos[i % videos.length];
      if (!v.src) {
        v.muted = true;
        v.src = v.dataset.src;
        v.preload = 'auto';
      }
      return v;
    }
    function run() {
      timers.forEach(clearTimeout);
      videos.forEach((v, i) => {
        if (i !== index || !active()) v.pause();
      });
      if (!active()) return;
      const v = load(index);
      v.play().catch(() => {
        /* The poster and the timer work without a decoder. */
      });
      const rest = Math.max(800, duration - v.currentTime * 1000);
      timers = [setTimeout(() => load(index + 1), rest * 0.5), setTimeout(next, rest)];
    }
    function next() {
      index = (index + 1) % videos.length;
      reels.forEach((reel, i) => reel.classList.toggle('on', i === index));
      if (videos[index].readyState) videos[index].currentTime = 0;
      run();
    }
    videos.forEach((v) => v.addEventListener('playing', () => v.classList.add('visible')));
    mq.addEventListener('change', run);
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
    run();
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
      previous = 0,
      rendered = -1,
      lastMix = -1;
    const light = (x) => (isPet ? ramp(x, 0.215, 0.456) - ramp(x, 0.681, 0.918) : 1);
    function load() {
      if (loading || reduced() || saveData) return loading;
      loading = fetch('assets/' + id + '.bin', { priority: 'low' })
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
    function draw() {
      job = 0;
      const n = Math.round(t * limit);
      const mix = light(t);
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
    };
  }
  function initStory(el) {
    const ship = el.dataset.sequence === 'ship',
      screen = el.querySelector('.sticky'),
      chapters = [...el.querySelectorAll('.chapter')],
      shadow = el.querySelector('.soft-shadow'),
      cuts = ship ? [0.31, 0.72] : [0.33, 0.815];
    let job = 0,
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
    function sync() {
      job = 0;
      const extent = el.offsetHeight - screen.offsetHeight;
      const pinned = extent > 10 && !reduced();
      el.classList.toggle('static', !pinned);
      const t = pinned
        ? clamp((header.offsetHeight - el.getBoundingClientRect().top) / extent)
        : Number(ship);
      const step = cuts.filter((c) => t >= c).length;
      chapters.forEach((c, i) => c.classList.toggle('on', i === step));
      movie.paint(t);
    }
    function schedule() {
      if (observed && !job) job = requestAnimationFrame(sync);
    }
    new IntersectionObserver(
      ([entry]) => {
        observed = entry.isIntersecting;
        if (observed) {
          movie.load();
          sync();
        }
      },
      { rootMargin: '65% 0px' },
    ).observe(el);
    mq.addEventListener('change', () => {
      if (observed) movie.load();
      sync();
    });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    sync();
  }
  $$('.reveal').forEach(initStory);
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
      '.showroom .category,.ordering li,.market,.about>div,.faq details,.buy-step,.foot-top,.recommend',
    ))
      show.observe(el);
  }
})();
