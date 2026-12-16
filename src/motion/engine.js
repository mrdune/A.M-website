/* The motion engine.

   One animation frame loop for the whole page. Each section registers the callbacks it needs, inside an effect:
     onSize(fn)       the window changed size
     onLayout(fn)     cache positions, so the frame loop never has to ask the browser to lay the page out
     onFrame(fn)      once per frame: read S (scroll, pointer, viewport) and write transforms or CSS variables
     onFirstMove(fn)  the pointer moved for the first time
   Each returns a function that removes the callback, for the effect's clean-up.

   Three things are run from here for every section, so they behave the same everywhere:
     arrive(el)       marks an element "in" the first time it comes up the screen (headings rise, pictures unveil)
     the ground       the colour behind the page, which changes from room to room as you scroll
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
/* a phone or tablet: nothing hovers, so what follows the pointer on a computer follows the scroll instead */
export const touch = client && matchMedia('(hover: none), (pointer: coarse)').matches;
export const T0 = client ? performance.now() : 0;   // when the page's script started: the loader counts from here

/* Shared state, updated once per frame before the sections run. */
export const S = {
  W: 0, H: 0,               // layout width, window height
  scrollY: 0, lastY: 0, vel: 0, time: 0,
  mouse: { x: 0, y: 0, sx: 0, sy: 0, moved: false },   // sx, sy trail the pointer
  heroH: 0,                 // the opening section's height (set by Hero)
  left: false,              // the loading screen has gone
  hold: true,               // the page may not scroll: the loading screen is up
  menuOpen: false,
  over: null,               // 'ink' or 'powder' while a pinned section covers the top of the screen with its own ground, else null
  tone: 'ink',              // the ground under the bar at the top: the bar reads it to stay legible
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

/* How far a block has travelled up the screen, 0 to 1. top and h are its cached position and height;
   it starts when its top passes the fraction a of the window's height and ends around the fraction b. */
export const through = (top, h, a, b) => clamp((S.H * a - (top - S.scrollY)) / (S.H * (a - b) + h * .5));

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
  if (!S.left) return;   // nothing arrives behind the loading screen
  waiting.forEach(item => {
    if (item.top - S.scrollY >= S.H * item.at) return;
    waiting.delete(item);
    item.then?.();
    item.el.classList.add('in');
  });
}

/* ---------- the ground: the colour behind the page ----------
   Each section says which ground it stands on (data-ground). As the line between two sections travels up
   the screen the colour behind the page turns from one to the other, like the light changing between rooms.
   data-ground-at="1" moves that line one screen further down the section (for a pinned section that covers
   the change with a ground of its own). */
const GROUND = { powder: [239, 227, 214], ink: [7, 6, 5], garnet: [70, 12, 24] };
let rooms = [], backdrop = null, painted = '';
function placeRooms() {
  rooms = [...document.querySelectorAll('[data-ground]')].map(el => ({
    name: el.dataset.ground,
    top: docTop(el) + S.H * (parseFloat(el.dataset.groundAt) || 0),
  }));
}
function paintGround() {
  if (!rooms.length) return;
  let c = GROUND[rooms[0].name], tone = rooms[0].name;
  for (let i = 1; i < rooms.length; i++) {
    const y = rooms[i].top - S.scrollY;
    if (y > S.H) break;
    const t = smooth(clamp((S.H * .8 - y) / (S.H * .44))), to = GROUND[rooms[i].name];
    if (t > 0) c = [lerp(c[0], to[0], t), lerp(c[1], to[1], t), lerp(c[2], to[2], t)];
    if (y < S.H * .58) tone = rooms[i].name;   // the bar changes with the ground, halfway through the turn
  }
  S.tone = S.over || tone;
  if (!backdrop) return;
  const css = `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0})`;
  if (css !== painted) { painted = css; backdrop.style.backgroundColor = css; }
}

/* ---------- moving the page ---------- */
/* Scroll to a place on the page: an element, or a number of pixels from the top. */
export function scrollTo(target, { instant = false } = {}) {
  const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY;
  if (S.lenis) S.lenis.scrollTo(top, instant ? { immediate: true, force: true } : { duration: 1.5, force: true });
  else window.scrollTo({ top, behavior: instant || reduced ? 'auto' : 'smooth' });
}

export function relayout() { layouts.forEach(fn => fn(S)); placeRooms(); placeArrivals(); }
export function resize() {
  S.W = document.documentElement.clientWidth; S.H = innerHeight;
  sizes.forEach(fn => fn(S));
  relayout();
}

let raf = 0, foilX = .5;
function frame(time) {
  const m = S.mouse;
  S.time = time;
  if (S.lenis) S.lenis.raf(time);
  S.scrollY = window.scrollY;
  S.vel = lerp(S.vel, S.scrollY - S.lastY, .2);
  m.sx = lerp(m.sx, m.x, .09); m.sy = lerp(m.sy, m.y, .09);

  frames.forEach(fn => fn(S, time));
  checkArrivals();
  paintGround();

  if (fine && !reduced) {   // the gold foil's highlight follows the pointer across the page
    const fx = m.sx / S.W;
    if (Math.abs(fx - foilX) > .003) { foilX = fx; document.body.style.setProperty('--mx', (1 - fx).toFixed(3)); }
  }
  S.lastY = S.scrollY;
  raf = requestAnimationFrame(frame);
}

/* Starts the loop. Call once, after every section has registered. Returns a function that stops it. */
export function start() {
  const ac = new AbortController(), root = document.documentElement;
  // "js" lets the stylesheet hide what is waiting to arrive; without script everything is simply there
  root.classList.add('js');
  if (!reduced) {
    root.classList.add('moves');
    backdrop = document.getElementById('ground');
  }
  if (fine && !reduced) {
    S.lenis = new Lenis({ autoRaf: false, lerp: .1, wheelMultiplier: 1, virtualScroll: () => !(S.hold || S.menuOpen) });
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
    backdrop = null; painted = '';
  };
}
