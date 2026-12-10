/* The loading screen: it draws the front of the visiting card.

   Rings draw outward, a gold line traces the card's diamond as the page loads (the line is the
   progress bar, with a glint riding its tip), the lotus and the name arrive once their typefaces
   are in, and then the whole thing lifts off an identical, live hero underneath. */
import { useEffect, useRef, useState } from 'react';
import { S, T0, lerp, onFrame, onSize, reduced, resize, ringAlpha, ringCount, ringStep } from '../motion/engine.js';
import { Mark } from './ui.jsx';

const FACES = ['500 1em "Cormorant Garamond"', '300 1em "Cormorant Garamond"', '400 1em "Cormorant Garamond"', 'italic 400 1em "Cormorant Garamond"', '1em "Tenor Sans"'];
const SCROLL_KEYS = [' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'];
const diamond = r => `M0 ${-r}L${r} 0L0 ${r}L${-r} 0Z`;

/* The font stylesheet is attached here rather than in the head, so the loader can start drawing at
   once on a slow connection. Resolves when the faces the page uses are ready. */
let fonts = null;
function loadFonts() {
  fonts ??= new Promise(done => {
    const pre = document.querySelector('link[rel="preload"][as="style"]');
    if (!pre) return done();
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = pre.href;
    link.onload = link.onerror = () => done();
    document.head.appendChild(link);
  }).then(() => document.fonts && document.fonts.load ? Promise.all(FACES.map(f => document.fonts.load(f))).catch(() => {}) : null);
  return fonts;
}

export default function Loader() {
  const el = useRef(null), spark = useRef(null);
  const [rings, setRings] = useState(null);   // the rings are sized in pixels, so they are drawn once the window has been measured
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const loader = el.current, root = document.documentElement, body = document.body;
    if (!loader) return;
    const MIN = reduced ? 400 : 3000, TEXT = reduced ? 300 : 2900;   // shortest time on screen; time the mark needs once its fonts are in
    let alive = true, loaded = false, placed = false, done = false, fontsT = -1, prog = 0, shown = 0;
    const timers = [];
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const wait = ms => new Promise(r => later(r, ms));

    // While the loader is up the page stays put. Scrolling is held by ignoring the input rather than
    // by hiding the scrollbar, so nothing shifts sideways when the loader lifts.
    const hold = new AbortController();
    ['wheel', 'touchmove'].forEach(type => addEventListener(type, e => e.preventDefault(), { passive: false, signal: hold.signal }));
    addEventListener('keydown', e => { if (SCROLL_KEYS.includes(e.key)) e.preventDefault(); }, { signal: hold.signal });

    // The line closes when the page and its typefaces are in. The mark waits for its typefaces.
    const fontsReady = Promise.race([loadFonts(), wait(2500)]);
    fontsReady.then(() => { if (!alive) return; fontsT = performance.now(); root.classList.add('fonts-ready'); resize(); });
    const pageLoaded = new Promise(r => { if (document.readyState === 'complete') r(); else addEventListener('load', r, { once: true }); });
    Promise.race([Promise.all([fontsReady, pageLoaded]), wait(7000)]).then(() => { if (!alive) return; loaded = true; resize(); });

    const offSize = onSize(() => {
      if (S.left) return;
      const key = [S.W, S.HS, S.r0, S.cy].join('x');   // redrawing restarts the drawing, so only when the size really changed
      setRings(was => was && was.key === key ? was : { key, W: S.W, HS: S.HS, r0: S.r0, cy: S.cy, step: ringStep(), n: ringCount() });
    });

    function leave() {
      if (S.left) return;
      S.left = true;
      hold.abort();
      S.burstT = performance.now() + 150;   // a wave of light runs out through the hero's rings as the loader lifts
      loader.classList.add('is-done', 'is-leaving');
      body.classList.remove('is-loading'); body.classList.add('is-ready');
      later(() => setGone(true), reduced ? 0 : 1300);
    }

    const offFrame = onFrame(() => {
      if (done || S.left) return;
      const now = performance.now();
      const p = (fontsT < 0 || !loaded) ? Math.min((now - T0) / MIN, .7) : (now - T0) / (Math.max(T0 + MIN, fontsT + TEXT) - T0);
      prog = Math.max(prog, Math.min(p, 1));
      shown = reduced ? prog : shown + (prog - shown) * .16;   // eased, so a late jump in progress still draws smoothly
      if (prog >= 1 && shown > .998) shown = 1;
      loader.style.setProperty('--load', shown.toFixed(4));
      // where the tip of the line is on the diamond: top, right, bottom, left, top
      const r = S.r0, pts = [[0, -r], [r, 0], [0, r], [-r, 0], [0, -r]];
      const side = Math.min(3, shown * 4 | 0), u = shown * 4 - side;
      spark.current.style.transform = `translate(${lerp(pts[side][0], pts[side + 1][0], u).toFixed(1)}px,${lerp(pts[side][1], pts[side + 1][1], u).toFixed(1)}px) rotate(45deg)`;
      if (!placed) { placed = true; loader.classList.add('is-run'); }   // the glint is hidden until it has a place
      if (shown >= 1) { done = true; loader.classList.add('is-done'); later(leave, reduced ? 0 : 380); }
    });

    return () => { alive = false; hold.abort(); offSize(); offFrame(); timers.forEach(clearTimeout); };
  }, []);

  if (gone) return null;
  return (
    <div id="loader" ref={el} aria-hidden="true">
      {/* drawn around the diamond's centre, which is rings.cy down the screen: the middle, or a little above it on a short phone */}
      <svg className="ld-diamonds" viewBox={rings ? `${-rings.W / 2} ${-rings.cy} ${rings.W} ${rings.HS}` : undefined}>
        {rings && (
          <g key={rings.key}>
            {Array.from({ length: rings.n }, (_, k) => (
              <path key={k} pathLength="1" d={diamond(rings.r0 + rings.step * .6 + (k + 1) * rings.step)} style={{ '--i': k, opacity: ringAlpha((k + 1) / rings.n).toFixed(3) }} />
            ))}
            <path className="core-track" d={diamond(rings.r0)} />
            <path className="core" pathLength="1" d={diamond(rings.r0)} />
          </g>
        )}
      </svg>
      <i ref={spark} className="ld-spark" />
      <Mark className="ld-mark" />
    </div>
  );
}
