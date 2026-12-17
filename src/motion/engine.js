/* The motion engine.

   One animation frame loop for the whole page. Each section registers the callbacks it needs, inside an effect:
     onSize(fn)       the window changed size
     onLayout(fn)     cache positions, so the frame loop never has to ask the browser to lay the page out
     onFrame(fn)      once per frame: read S (scroll, pointer, viewport) and write transforms or CSS variables
     onFirstMove(fn)  the pointer moved for the first time
   Each returns a function that removes the callback, for the effect's clean-up.

   Three things are run from here for every section, so they behave the same everywhere:
     arrive(el)       marks an element "in" the first time it comes up the screen (headings rise, cards settle)
     the bar's tone   whether the bar at the top is over a photograph or over the paper (data-bar on each section)
     smooth scroll    on a computer the mouse wheel glides instead of stepping (Lenis)

   Nothing here re-renders React. Sections write straight to the DOM through refs, which is what
   keeps scroll-linked motion smooth. */
import Lenis from 'lenis';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = t => 1 - Math.pow(1 - t, 3);
export const smooth = t => t * t * (3 - 2 * t);
/* how far v is from a to b, 0 to 1 */
export const span = (v, a, b) => clamp((v - a) / (b - a));

const client = typeof window !== 'undefined';
export const reduced = client && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = client && matchMedia('(hover:hover) and (pointer:fine)').matches;
/* a phone or tablet: nothing hovers */
export const touch = client && matchMedia('(hover: none), (pointer: coarse)').matches;
export const T0 = client ? performance.now() : 0;   // when the page's script started: the opening counts from here

/* Shared state, updated once per frame before the sections run. */
export const S = {
  W: 0, H: 0,               // layout width, window height
  scrollY: 0, lastY: 0, vel: 0, time: 0,
  mouse: { x: 0, y: 0, sx: 0, sy: 0, moved: false },   // sx, sy trail the pointer
  heroH: 0,                 // the opening section's height (set by Hero)
  left: false,              // the opening curtain has lifted
  hold: true,               // the page may not scroll: the curtain is down
  menuOpen: false,
  bar: 'photo',             // what the bar at the top stands over: 'photo' or 'paper'
  lenis: null,
};
if (client) {
  S.W = document.documentElement.clientWidth; S.H = innerHeight;
  S.mouse.x = S.mouse.sx = S.W / 2; S.mouse.y = S.mouse.sy = S.H / 2;
  S.scrollY = S.lastY = window.scrollY;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
}

const frames = new Set(), sizes = new Set(), layouts = new Set(), firsts = new Set();
const add = set => fn => { set.add(fn); return () => set.delete(fn); };
export const onFrame = add(frames);
export const onSize = add(sizes);
export const onLayout = add(layouts);
export const onFirstMove = add(firsts);

export const docTop = el => el.getBoundingClientRect().top + window.scrollY;

/* ---------- arriving: an element gets the class "in" the first time its top comes this far up the screen ---------- */
const waiting = new Set();
/* at is a fraction of the window's height: .88 means "when its top is 12% above the foot of the screen".
   then, if given, is called at that moment. Returns a function that stops watching. */
export function arrive(el, { at = .88, then } = {}) {
  if (!el) return () => {};
  if (reduced) { then?.(); el.classList.add('in'); return () => {}; }
  const item = { el, at, then, top: 1e9 };
  waiting.add(item);
  return () => waiting.delete(item);
}
function placeArrivals() { waiting.forEach(item => { item.top = docTop(item.el); }); }
function checkArrivals() {
  if (!S.left) return;   // nothing arrives behind the curtain
  waiting.forEach(item => {
    if (item.top - S.scrollY >= S.H * item.at) return;
    waiting.delete(item);
    item.then?.();
    item.el.classList.add('in');
  });
}

/* ---------- the bar's tone ----------
   Each section says what it is under the bar: data-bar="photo" (a full-screen photograph, so pale words)
   or "paper" (the page's own colour, so the words take the theme's ink). */
let areas = [];
function placeAreas() {
  areas = [...document.querySelectorAll('[data-bar]')].map(el => ({ kind: el.dataset.bar, top: docTop(el), bottom: docTop(el) + el.offsetHeight }));
}
function readBar() {
  const y = S.scrollY + 36;
  for (const a of areas) if (y >= a.top && y < a.bottom) { S.bar = a.kind; return; }
  S.bar = 'paper';
}

/* ---------- day and night ----------
   Day is the warm paper of the design; night is the visiting card's black and gold. The choice is kept for the
   next visit (index.html applies it before the page is drawn). from, if given, is a point on the screen: the new
   colour spreads from there across the screen like a curtain, then the curtain fades to show the page in it. */
export function theme(next, from) {
  const root = document.documentElement;
  if (next === undefined) return root.dataset.theme === 'night' ? 'night' : 'day';
  const apply = () => {
    if (next === 'night') root.dataset.theme = 'night'; else delete root.dataset.theme;
    try { localStorage.setItem('theme', next); } catch { /* private windows may refuse */ }
  };
  if (reduced || !from || !document.body.animate) { apply(); return next; }
  const veil = document.createElement('div');
  veil.className = 'veil';
  veil.dataset.to = next;
  document.body.append(veil);
  const r = Math.ceil(Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y)));
  const at = `at ${from.x.toFixed(0)}px ${from.y.toFixed(0)}px`;
  veil.animate([{ clipPath: `circle(0px ${at})` }, { clipPath: `circle(${r}px ${at})` }], { duration: 800, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' })
    .finished.then(() => { apply(); return veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'ease', fill: 'forwards' }).finished; })
    .finally(() => veil.remove());
  return next;
}

/* ---------- moving the page ---------- */
/* Scroll to a place on the page: an element, or a number of pixels from the top. */
export function scrollTo(target, { instant = false } = {}) {
  const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY;
  if (S.lenis) S.lenis.scrollTo(top, instant ? { immediate: true, force: true } : { duration: 1.6, force: true });
  else window.scrollTo({ top, behavior: instant || reduced ? 'auto' : 'smooth' });
}

export function relayout() { layouts.forEach(fn => fn(S)); placeAreas(); placeArrivals(); }
export function resize() {
  S.W = document.documentElement.clientWidth; S.H = innerHeight;
  sizes.forEach(fn => fn(S));
  relayout();
}

let raf = 0;
function frame(time) {
  const m = S.mouse;
  S.time = time;
  if (S.lenis) S.lenis.raf(time);
  S.scrollY = window.scrollY;
  S.vel = lerp(S.vel, S.scrollY - S.lastY, .2);
  m.sx = lerp(m.sx, m.x, .09); m.sy = lerp(m.sy, m.y, .09);
  readBar();
  frames.forEach(fn => fn(S, time));
  checkArrivals();
  S.lastY = S.scrollY;
  raf = requestAnimationFrame(frame);
}

/* Starts the loop. Call once, after every section has registered. Returns a function that stops it. */
export function start() {
  const ac = new AbortController(), root = document.documentElement;
  // "js" lets the stylesheet hide what is waiting to arrive; without script everything is simply there
  root.classList.add('js');
  if (!reduced) root.classList.add('moves');
  if (fine && !reduced) {
    S.lenis = new Lenis({ autoRaf: false, lerp: .09, wheelMultiplier: 1, virtualScroll: () => !(S.hold || S.menuOpen) });
    root.classList.add('glides');
  }
  addEventListener('pointermove', e => {
    const m = S.mouse;
    m.x = e.clientX; m.y = e.clientY;
    if (!m.moved) { m.moved = true; m.sx = m.x; m.sy = m.y; firsts.forEach(fn => fn(m)); }
  }, { passive: true, signal: ac.signal });
  addEventListener('resize', resize, { signal: ac.signal });
  // iPhones show a link or button as pressed (:active) only on a page that listens for touches
  if (touch) document.addEventListener('touchstart', () => {}, { passive: true, signal: ac.signal });
  let ro = null, queued = false;
  if ('ResizeObserver' in window) {   // anything that changes the page's height moves the cached positions
    ro = new ResizeObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; relayout(); }); });
    ro.observe(document.body);
  }
  resize();
  raf = requestAnimationFrame(frame);
  return () => {
    ac.abort(); if (ro) ro.disconnect(); cancelAnimationFrame(raf);
    if (S.lenis) { S.lenis.destroy(); S.lenis = null; }
    root.classList.remove('js', 'moves', 'glides');
  };
}
