/* The motion engine.

   One animation frame loop for the whole page. Each section registers the callbacks it needs, inside an effect:
     onSize(fn)       the window changed size: set sizes that other sections depend on
     onLayout(fn)     cache positions, so the frame loop never has to ask the browser to lay the page out
     onFrame(fn)      once per frame: read S (scroll, pointer, viewport) and write transforms or CSS variables
     onFirstMove(fn)  the pointer moved for the first time: start trailing elements from where it is
   Each returns a function that removes the callback, for the effect's clean-up.

   Nothing here re-renders React. Sections write straight to the DOM through refs, which is what
   keeps scroll-linked motion smooth. */

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = t => 1 - Math.pow(1 - t, 3);

const client = typeof window !== 'undefined';
export const reduced = client && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = client && matchMedia('(hover:hover) and (pointer:fine)').matches;
/* a phone or tablet: nothing hovers, so what follows the pointer on a computer follows the scroll instead */
export const touch = client && matchMedia('(hover: none), (pointer: coarse)').matches;
export const T0 = client ? performance.now() : 0;   // when the page's script started: the loader counts from here

/* the fine line outside the diamond's gold edge is 14px out, so its points reach this much further than r0 */
export const EDGE = 14 * Math.SQRT2;

/* Shared state, updated once per frame before the sections run. */
export const S = {
  W: 0, H: 0,               // layout width, window height
  HS: 0, HP: 0,             // height of the hero's stage (the screen with a phone's browser bars showing) and of its pinned box (with them gone)
  r0: 0,                    // radius of the card's diamond: the one measure the hero and loader scale from
  cy: 0,                    // the diamond's centre, from the top of the pinned box: the middle of the stage, or higher on a short phone
  reach: 0,                 // from that centre to the furthest corner, the way a diamond measures it: what a ring must reach to leave the screen
  scrollY: 0, lastY: 0, vel: 0, time: 0,
  mouse: { x: 0, y: 0, sx: 0, sy: 0, moved: false },   // sx, sy trail the pointer
  box: null, pin: null,     // the hero's stage and its pinned box (set by Hero)
  band: null,               // set by Hero: a function giving the room the diamond has, top to bottom, when the tagline sits under it
  heroP: 0, heroH: 0,       // how far the hero has opened, 0 to 1, and its height
  burstT: -1e9,             // when the loader lifted: a wave of light runs out through the rings
  left: false,              // the loader has gone
  menuOpen: false,
};
if (client) {
  S.W = document.documentElement.clientWidth; S.H = S.HS = S.HP = innerHeight;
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

/* The rings around the diamond, shared by the loader (drawn in SVG) and the hero (drawn on canvas). */
export const ringStep = () => Math.max(20, S.r0 * .095);
export const ringCount = () => Math.ceil((S.reach + 80 - S.r0) / ringStep());
export const ringAlpha = k => Math.max(.04, .3 - k * .26);

export const docTop = el => el.getBoundingClientRect().top + window.scrollY;

/* How far a block has travelled up the screen, 0 to 1. top and h are its cached position and height;
   it starts when its top passes the fraction a of the window's height and ends around the fraction b. */
export const through = (top, h, a, b) => clamp((S.H * a - (top - S.scrollY)) / (S.H * (a - b) + h * .5));

function measure() {
  // the hero's own boxes, not the window: a reserved scrollbar gutter makes the two differ
  const box = S.box ? S.box.getBoundingClientRect() : null;
  const pin = S.pin ? S.pin.getBoundingClientRect() : null;
  S.W = (box && box.width) || document.documentElement.clientWidth;
  S.H = innerHeight;
  S.HS = (box && box.height) || S.H;
  S.HP = Math.max(S.HS, (pin && pin.height) || 0);

  let r = Math.round(Math.min(S.HS * .37, S.W * .44)), cy = S.HS / 2;
  // On an upright phone the tagline sits under the diamond, and on a short screen the two would meet.
  // The diamond moves up to clear it, as far as the bar at the top allows, and is drawn smaller if that is not enough.
  const band = S.band ? S.band() : null;
  if (band && cy + r + EDGE > band.bottom) {
    cy = Math.max(band.bottom - EDGE - r, band.top + EDGE + r);
    if (cy + r + EDGE > band.bottom) { r = Math.max(60, Math.floor((band.bottom - band.top) / 2 - EDGE)); cy = band.top + EDGE + r; }
    cy = Math.round(cy);
  }
  S.r0 = r; S.cy = cy;
  S.reach = S.W / 2 + Math.max(cy, S.HP - cy);

  const root = document.documentElement.style;
  root.setProperty('--r0', r + 'px');
  root.setProperty('--cy', +cy.toFixed(2) + 'px');
  root.setProperty('--cyd', +(cy - S.HP / 2).toFixed(2) + 'px');
}
export function relayout() { layouts.forEach(fn => fn(S)); }
export function resize() { measure(); sizes.forEach(fn => fn(S)); relayout(); }

let raf = 0, foilX = .5;
function frame(time) {
  const m = S.mouse;
  S.time = time;
  S.scrollY = window.scrollY;
  S.vel = lerp(S.vel, S.scrollY - S.lastY, .2);
  m.sx = lerp(m.sx, m.x, .09); m.sy = lerp(m.sy, m.y, .09);

  frames.forEach(fn => fn(S, time));

  if (fine && !reduced) {   // the gold foil's highlight follows the pointer across the page
    const fx = m.sx / S.W;
    if (Math.abs(fx - foilX) > .003) { foilX = fx; document.body.style.setProperty('--mx', (1 - fx).toFixed(3)); }
  }
  S.lastY = S.scrollY;
  raf = requestAnimationFrame(frame);
}

/* Starts the loop. Call once, after every section has registered. Returns a function that stops it. */
export function start() {
  const ac = new AbortController();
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
  return () => { ac.abort(); if (ro) ro.disconnect(); cancelAnimationFrame(raf); };
}
