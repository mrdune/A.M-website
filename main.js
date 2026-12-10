/* Aisha Makeover: motion and interaction. No libraries. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const root = document.documentElement, body = document.body;

  const hero = $('.hero'), heroSticky = $('.hero-sticky'), heroWord = $('.hero-word');
  const bridal = $('.bridal'), track = $('.bridal-track'), bridalBar = $('.bridal-bar');
  const shootStage = $('.shoot-stage'), shots = $$('.shot');
  const rows = $$('.credits dl > div');
  const mq = $('.marquee-track');
  const steps = $('.steps'), qText = $('.q-text'), foot = $('.foot'), footWord = $('.foot-word');
  const fl = $('.float-img'), flPh = $('.float-img .ph');

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  let W = root.clientWidth, H = innerHeight, HS = H, r0 = 0;
  const M = {};                       // cached positions, so the frame loop never forces layout
  const mouse = { x: W / 2, y: H / 2, sx: W / 2, sy: H / 2, moved: false };
  let scrollY = window.scrollY, lastY = scrollY, vel = 0;

  /* ---------- sizing: one radius, the card's diamond, sets the scale of the hero ---------- */
  function measure() {
    // the hero's own box, not the window: a reserved scrollbar gutter makes the two differ
    const box = heroSticky.getBoundingClientRect();
    W = box.width || root.clientWidth; H = innerHeight; HS = box.height || H;
    r0 = Math.round(Math.min(HS * .37, W * .44));
    root.style.setProperty('--r0', r0 + 'px');
  }
  const ringStep = () => Math.max(20, r0 * .095);
  const ringCount = () => Math.ceil(((W + HS) / 2 + 80 - r0) / ringStep());
  const ringAlpha = k => Math.max(.04, .3 - k * .26);
  measure();

  /* ---------- loader: draws the front of the card ---------- */
  const loader = $('#loader'), ldSvg = $('.ld-diamonds');
  let builtFor = '';
  function buildLoader() {
    const key = W + 'x' + HS;
    if (key === builtFor) return;     // rebuilding would restart the drawing
    builtFor = key;
    ldSvg.setAttribute('viewBox', `${-W / 2} ${-HS / 2} ${W} ${HS}`);
    const d = r => `M0 ${-r}L${r} 0L0 ${r}L${-r} 0Z`;
    const step = ringStep(), n = ringCount();
    let html = '';
    for (let i = 1; i <= n; i++)
      html += `<path pathLength="1" d="${d(r0 + step * .6 + i * step)}" style="--i:${i - 1};opacity:${ringAlpha(i / n).toFixed(3)}"/>`;
    html += `<path class="core-track" d="${d(r0)}"/><path class="core" pathLength="1" d="${d(r0)}"/>`;
    ldSvg.innerHTML = html;
  }
  buildLoader();

  // While the loader is up the page stays put. Scrolling is held by ignoring the input rather than
  // by hiding the scrollbar, so nothing shifts sideways when the loader lifts.
  const hold = new AbortController();
  ['wheel', 'touchmove'].forEach(type => addEventListener(type, e => e.preventDefault(), { passive: false, signal: hold.signal }));
  addEventListener('keydown', e => { if ([' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) e.preventDefault(); }, { signal: hold.signal });

  // The diamond's outline is the progress bar. It closes when the page and its typefaces are in.
  const t0 = performance.now(), MIN = reduced ? 400 : 3000, TEXT = reduced ? 300 : 2900;
  let loaded = false, left = false, fontsT = 0, prog = 0, shown = 0, burstT = -1e9;
  const spark = $('.ld-spark');
  const faces = ['500 1em "Cormorant Garamond"', '300 1em "Cormorant Garamond"', '400 1em "Cormorant Garamond"', 'italic 400 1em "Cormorant Garamond"', '1em "Tenor Sans"'];
  // The font stylesheet is attached here rather than in the head, so the loader can start
  // drawing at once on a slow connection. The wordmark waits for its typefaces.
  const fontCss = new Promise(done => {
    const pre = $('link[rel="preload"][as="style"]');
    if (!pre) return done();
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = pre.href;
    link.onload = link.onerror = () => done();
    document.head.appendChild(link);
  });
  const fontsReady = Promise.race([
    fontCss.then(() => document.fonts && document.fonts.load ? Promise.all(faces.map(f => document.fonts.load(f))).catch(() => {}) : null),
    new Promise(r => setTimeout(r, 2500))
  ]);
  fontsReady.then(() => { fontsT = performance.now(); root.classList.add('fonts-ready'); resize(); });
  const pageLoaded = new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }));
  Promise.race([Promise.all([fontsReady, pageLoaded]), new Promise(r => setTimeout(r, 7000))]).then(() => { loaded = true; resize(); });

  (function tick() {
    const now = performance.now();
    const p = (!fontsT || !loaded) ? Math.min((now - t0) / MIN, .7) : (now - t0) / (Math.max(t0 + MIN, fontsT + TEXT) - t0);
    prog = Math.max(prog, Math.min(p, 1));
    shown = reduced ? prog : shown + (prog - shown) * .16;   // eased, so a late jump in progress still draws smoothly
    if (prog >= 1 && shown > .998) shown = 1;
    loader.style.setProperty('--load', shown.toFixed(4));
    // where the tip of the line is on the diamond: top, right, bottom, left, top
    const pts = [[0, -r0], [r0, 0], [0, r0], [-r0, 0], [0, -r0]];
    const side = Math.min(3, shown * 4 | 0), u = shown * 4 - side;
    spark.style.transform = `translate(${lerp(pts[side][0], pts[side + 1][0], u).toFixed(1)}px,${lerp(pts[side][1], pts[side + 1][1], u).toFixed(1)}px) rotate(45deg)`;
    if (shown >= 1) { loader.classList.add('is-done'); setTimeout(leave, reduced ? 0 : 380); return; }
    requestAnimationFrame(tick);
  })();
  function leave() {
    if (left) return; left = true;
    hold.abort();
    burstT = performance.now() + 150;   // a wave of light runs out through the rings as the loader lifts
    loader.classList.add('is-done', 'is-leaving');
    body.classList.remove('is-loading'); body.classList.add('is-ready');
    setTimeout(() => loader.classList.add('is-gone'), reduced ? 0 : 1300);
  }

  /* ---------- hero field: the card's nested diamonds, alive ---------- */
  const cv = $('.field'), ctx = cv.getContext('2d');
  let dpr = 1, heroP = 0;
  function sizeCanvas() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(HS * dpr);
  }
  function drawField(time) {
    const cx = W / 2, cy = HS / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, HS);
    const max = (W + HS) / 2 + 80, step = ringStep(), n = ringCount();
    const live = fine && mouse.moved;
    const mx = live ? mouse.sx - cx : 0, my = live ? mouse.sy - cy : 0;
    const wave = reduced ? -1e6 : ((time * .00012) % 1) * max * 1.3;
    const bt = (time - burstT) / 1800, burstR = !reduced && bt > 0 && bt < 1 ? r0 + easeOut(bt) * max : -1e6;
    for (let i = 1; i <= n; i++) {
      const r = r0 + step * .6 + i * step, k = i / n;
      // each ring leans a little further toward the pointer: a shallow tunnel
      const ox = cx + mx * k * .14, oy = cy + my * k * .14;
      let near = 0;
      if (live) { const dist = Math.abs(Math.abs(mouse.sx - ox) + Math.abs(mouse.sy - oy) - r); near = Math.exp(-(dist * dist) / 9000); }
      const glow = Math.min(1, near + Math.exp(-Math.pow(r - burstR, 2) / 26000) * (1 - bt) * 1.1);
      const pulse = Math.exp(-Math.pow(r - wave, 2) / 12000) * .2;
      const a = Math.min(1, ringAlpha(k) + glow * .6 + pulse);
      ctx.strokeStyle = `rgba(${224 + glow * 22 | 0},${182 + glow * 44 | 0},${74 + glow * 86 | 0},${a.toFixed(3)})`;
      ctx.lineWidth = 1 + glow * .8;
      ctx.beginPath();
      ctx.moveTo(ox, oy - r); ctx.lineTo(ox + r, oy); ctx.lineTo(ox, oy + r); ctx.lineTo(ox - r, oy); ctx.closePath();
      ctx.stroke();
    }
  }

  /* ---------- hero: scrolling opens the diamond like an aperture ---------- */
  function updateHero() {
    const target = clamp(scrollY / M.heroSpan);
    heroP = reduced || Math.abs(target - heroP) < .0004 ? target : lerp(heroP, target, .14);
    const p = heroP, s = heroSticky.style;
    const rMax = (W + HS) / 2 * 1.04;
    s.setProperty('--p', p.toFixed(4));
    s.setProperty('--r', lerp(r0, rMax, easeInOut(clamp(p / .72))).toFixed(1) + 'px');
    s.setProperty('--word', (1 - clamp((p - .04) / .22)).toFixed(3));
    s.setProperty('--photo', clamp((p - .08) / .4).toFixed(3));
    s.setProperty('--say', clamp((p - .5) / .25).toFixed(3));
    if (fine && !reduced && mouse.moved) {   // the mark drifts against the rings for depth
      heroWord.style.setProperty('--tx', (-(mouse.sx / W - .5) * 14).toFixed(2));
      heroWord.style.setProperty('--ty', (-(mouse.sy / H - .5) * 10).toFixed(2));
    }
  }

  /* ---------- cursor ---------- */
  const cursor = $('.cursor'), cRing = $('.cursor-ring'), cDot = $('.cursor-dot'), cLabel = $('.cursor-label');
  const ring = { x: mouse.x, y: mouse.y };
  const customCursor = fine && !reduced;
  if (customCursor) {
    body.classList.add('has-cursor');
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('a,button,input,select,textarea,[data-cursor]');
      const lab = t && t.closest('[data-cursor]');
      cursor.classList.toggle('is-active', !!t);
      cursor.classList.toggle('is-label', !!lab);
      cursor.classList.toggle('is-dark', !!(t && t.closest('.btn')));
      if (lab) cLabel.textContent = lab.dataset.cursor;
    });
    document.addEventListener('mouseleave', () => cursor.classList.remove('is-live'));
  }
  addEventListener('pointermove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (!mouse.moved) { mouse.moved = true; ring.x = mouse.sx = mouse.x; ring.y = mouse.sy = mouse.y; flPos.x = mouse.x; flPos.y = mouse.y; }
    if (customCursor && e.pointerType === 'mouse') cursor.classList.add('is-live');
  }, { passive: true });

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduced) $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const b = el.getBoundingClientRect();
      el.style.transform = `translate(${((e.clientX - b.left - b.width / 2) * .28).toFixed(1)}px,${((e.clientY - b.top - b.height / 2) * .4).toFixed(1)}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform .7s cubic-bezier(.16,1,.3,1), color .5s';
      el.style.transform = '';
      setTimeout(() => el.style.transition = '', 700);
    });
  });

  /* ---------- services: a portrait follows the pointer ---------- */
  const flPos = { x: 0, y: 0 };
  if (fine && !reduced) $$('.disc a').forEach(a => {
    a.addEventListener('pointerenter', () => { flPh.dataset.tone = a.dataset.tone; fl.classList.add('is-on'); });
    a.addEventListener('pointerleave', () => fl.classList.remove('is-on'));
  });

  /* ---------- bridal: vertical scroll drives a sideways walk ---------- */
  let bridalSpan = 0, bridalOn = false, bx = 0;
  function sizeBridal() {
    bridalOn = W > 900 && !reduced;
    bridal.classList.toggle('is-pinned', bridalOn);
    if (!bridalOn) { bridal.style.height = ''; track.style.transform = ''; return; }
    bridalSpan = Math.max(1, track.scrollWidth - W);
    bridal.style.height = (bridalSpan + H) + 'px';
  }
  function updateBridal() {
    if (!bridalOn) return;
    const target = clamp((scrollY - M.bridalTop) / bridalSpan) * bridalSpan;
    bx = Math.abs(target - bx) < .2 ? target : lerp(bx, target, .12);
    track.style.transform = `translate3d(${-bx.toFixed(1)}px,0,0)`;
    bridalBar.style.setProperty('--bp', (bx / bridalSpan).toFixed(4));
  }
  // keyboard: bring a focused item in the row into view by scrolling the page to where it sits
  track.addEventListener('focusin', e => {
    if (!bridalOn || !e.target.matches(':focus-visible')) return;
    const x = e.target.getBoundingClientRect().left + bx;
    window.scrollTo({ top: M.bridalTop + clamp((x - W * .35) / bridalSpan) * bridalSpan });
  });

  /* ---------- photoshoot: prints drift at different depths ---------- */
  function updateShoot() {
    if (W <= 900 || reduced) return;
    const top = M.stageTop - scrollY;
    if (top + M.stageH < -300 || top > H + 300) return;
    const c = (top + M.stageH / 2 - H / 2) / H;
    const nx = mouse.moved ? mouse.sx / W - .5 : 0, ny = mouse.moved ? mouse.sy / H - .5 : 0;
    shots.forEach(s => {
      const d = +s.dataset.depth;
      s.style.transform = `translate3d(${(-nx * d * 34).toFixed(1)}px,${(c * d * 150 - ny * d * 26).toFixed(1)}px,0)`;
    });
  }

  /* ---------- credits: the row at eye level is lit ---------- */
  function updateCredits() {
    if (reduced) return;
    M.rows.forEach((mid, i) => {
      const y = mid - scrollY;
      if (y < -120 || y > H + 120) return;
      rows[i].style.setProperty('--o', lerp(1, .42, clamp(Math.abs(y - H * .5) / (H * .34))).toFixed(3));
    });
  }

  /* ---------- marquee: scroll speed pushes it along ---------- */
  let mqx = 0, mqHalf = 1;
  function updateMarquee() {
    if (reduced) return;
    mqx -= .7 + Math.abs(vel) * .35;
    if (-mqx >= mqHalf) mqx += mqHalf;
    mq.style.transform = `translate3d(${mqx.toFixed(1)}px,0,0)`;
  }

  /* ---------- process line, client words and footer mark, tied to scroll ---------- */
  let qWords = [];
  if (!reduced) {
    qText.innerHTML = qText.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
    qWords = $$('span', qText);
  }
  const through = (top, h, a, b) => clamp((H * a - (top - scrollY)) / (H * (a - b) + h * .5));
  function updateText() {
    if (reduced) return;
    steps.style.setProperty('--sp', through(M.stepsTop, M.stepsH, .85, .55).toFixed(3));
    const q = through(M.qTop, M.qH, .9, .45) * (qWords.length + 2);
    qWords.forEach((w, i) => w.style.setProperty('--o', lerp(.16, 1, clamp(q - i)).toFixed(2)));
    const ft = M.footTop - scrollY;
    if (ft < H) footWord.style.setProperty('--fp', clamp((H - ft) / (M.footWordH * 1.1)).toFixed(3));
  }

  /* ---------- booking card tilts like a card in the hand ---------- */
  const card = $('.book-card');
  if (fine && !reduced) {
    const flat = () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); };
    card.addEventListener('pointermove', e => {
      if (card.contains(document.activeElement)) return;   // hold still while someone is typing
      const b = card.getBoundingClientRect();
      card.style.setProperty('--ry', (((e.clientX - b.left) / b.width - .5) * 3).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-((e.clientY - b.top) / b.height - .5) * 3).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', flat);
    card.addEventListener('focusin', flat);
  }

  /* ---------- headings rise out of a mask, once, as they come into view ---------- */
  let risers = [];
  if (!reduced) risers = $$('.chapter,.index-title,.book-title').map(el => { el.classList.add('rise'); return { el, top: 1e9 }; });
  function updateRisers() {
    for (let i = risers.length; i--;) if (risers[i].top - scrollY < H * .86) { risers[i].el.classList.add('in'); risers.splice(i, 1); }
  }

  /* ---------- nav ---------- */
  const nav = $('.nav'), toggle = $('.nav-toggle'), menu = $('.menu');
  function updateNav() {
    nav.classList.toggle('is-solid', scrollY > M.heroH - H * 1.2);
    const down = scrollY > lastY + 2, up = scrollY < lastY - 2;
    if (scrollY < H * .5 || up) nav.classList.remove('is-hidden');
    else if (down && !body.classList.contains('menu-open')) nav.classList.add('is-hidden');
  }
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', !open);
    if (open) nav.classList.remove('is-hidden');
  }
  toggle.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // in-page links: the bridal section is taller than it looks, so scroll by measured position
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    setMenu(false);
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: reduced ? 'auto' : 'smooth' });
  }));

  /* ---------- booking form: opens the visitor's email app with the request written out ---------- */
  const form = $('.form'), msg = $('.form-msg');
  const TO = 'you@email.com';
  const today = new Date();
  form.elements.date.min = new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.addEventListener('input', e => { e.target.classList.remove('is-bad'); e.target.removeAttribute('aria-invalid'); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const req = $$('[required]', form), bad = req.filter(f => !f.value.trim());
    req.forEach(f => { f.classList.toggle('is-bad', bad.includes(f)); f.setAttribute('aria-invalid', bad.includes(f)); });
    if (bad.length) {
      const names = bad.map(f => f.dataset.need);
      msg.textContent = `Still needed: ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]}.`;
      bad[0].focus();
      return;
    }
    const f = form.elements;
    const lines = [`Name: ${f.name.value}`, `Phone: ${f.phone.value}`, `Occasion: ${f.occasion.value}`, `Date: ${f.date.value}`, f.msg.value && `Notes: ${f.msg.value}`].filter(Boolean);
    location.href = `mailto:${TO}?subject=${encodeURIComponent(`Date request: ${f.occasion.value}, ${f.date.value}`)}&body=${encodeURIComponent(lines.join('\n'))}`;
    msg.textContent = `Your email app should open with the request written out. If it doesn't, write to ${TO}.`;
  });

  /* ---------- layout cache ---------- */
  const docTop = el => el.getBoundingClientRect().top + window.scrollY;
  function measureLayout() {
    M.heroH = hero.offsetHeight;
    M.heroSpan = Math.max(1, M.heroH - H);
    M.bridalTop = docTop(bridal);
    M.stageTop = docTop(shootStage); M.stageH = shootStage.offsetHeight;
    M.rows = rows.map(r => docTop(r) + r.offsetHeight / 2);
    M.stepsTop = docTop(steps); M.stepsH = steps.offsetHeight;
    M.qTop = docTop(qText); M.qH = qText.offsetHeight;
    M.footTop = docTop(foot); M.footWordH = footWord.offsetHeight;
    M.flH = fl.offsetHeight;
    risers.forEach(r => r.top = docTop(r.el));
    mqHalf = Math.max(1, mq.scrollWidth / 2 + parseFloat(getComputedStyle(mq).columnGap || 0) / 2);
  }
  function resize() {
    measure(); sizeCanvas(); sizeBridal();
    if (W <= 900) shots.forEach(s => s.style.transform = '');
    if (!left) buildLoader();
    measureLayout();
  }
  addEventListener('resize', resize);
  if ('ResizeObserver' in window) {   // anything that changes the page's height moves the cached positions
    let queued = false;
    new ResizeObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; measureLayout(); }); }).observe(body);
  }

  /* ---------- frame loop ---------- */
  let foilX = .5;
  function frame(time) {
    scrollY = window.scrollY;
    vel = lerp(vel, scrollY - lastY, .2);
    mouse.sx = lerp(mouse.sx, mouse.x, .09); mouse.sy = lerp(mouse.sy, mouse.y, .09);

    updateHero();
    if (heroP < .8 && scrollY < M.heroH) drawField(time);
    updateNav(); updateBridal(); updateShoot(); updateCredits(); updateMarquee(); updateText(); updateRisers();

    if (customCursor) {
      ring.x = lerp(ring.x, mouse.x, .16); ring.y = lerp(ring.y, mouse.y, .16);
      cDot.style.transform = `translate(${mouse.x}px,${mouse.y}px) rotate(45deg)`;
      cRing.style.transform = `translate(${ring.x.toFixed(1)}px,${ring.y.toFixed(1)}px)`;
    }
    if (fine && !reduced) {
      flPos.x = lerp(flPos.x, mouse.x, .1); flPos.y = lerp(flPos.y, mouse.y, .1);
      fl.style.transform = `translate3d(${(flPos.x + 40).toFixed(1)}px,${(flPos.y - M.flH / 2).toFixed(1)}px,0) rotate(${clamp((mouse.x - flPos.x) * .04, -8, 8).toFixed(2)}deg)`;
      const fx = mouse.sx / W;
      if (Math.abs(fx - foilX) > .003) { foilX = fx; body.style.setProperty('--mx', (1 - fx).toFixed(3)); }
    }
    lastY = scrollY;
    requestAnimationFrame(frame);
  }

  resize();
  requestAnimationFrame(frame);
})();
