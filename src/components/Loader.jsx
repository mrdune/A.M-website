/* The loading screen: the hotel's doors.

   Two tall black doors, inlaid in gold with the nested diamonds from the front of the visiting card.
   A gold line traces the diamond at their centre as the page loads (the line is the progress bar, with a
   glint riding its tip), the lotus and the name arrive once their typefaces are in, and then the seal
   lifts and the doors part on the photograph behind them. */
import { useEffect, useRef, useState } from 'react';
import { S, T0, lerp, onFrame, reduced, resize } from '../motion/engine.js';
import { Mark } from './ui.jsx';

const FACES = ['500 1em "Bodoni Moda"', '400 1em "Bodoni Moda"', 'italic 400 1em "Bodoni Moda"', '300 1em "Jost"', '400 1em "Jost"'];
const SCROLL_KEYS = [' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'];
const diamond = r => `M0 ${-r}L${r} 0L0 ${r}L${-r} 0Z`;
/* the inlay: diamonds around the seal, each a step further out. 100 is the seal's own radius. */
const RINGS = Array.from({ length: 21 }, (_, k) => 112 + k * 19);

/* Resolves when the typefaces the page uses are ready. */
let fonts = null;
const loadFonts = () => fonts ??= document.fonts && document.fonts.load ? Promise.all(FACES.map(f => document.fonts.load(f))).catch(() => {}) : Promise.resolve();

/* one door's share of the inlay: the same drawing on both, so the diamonds meet at the seam */
function Inlay() {
  return (
    <svg className="inlay" viewBox="-500 -500 1000 1000">
      {RINGS.map((r, k) => <path key={r} pathLength="1" d={diamond(r)} style={{ '--i': k, opacity: Math.max(.05, .34 - k * .016).toFixed(3) }} />)}
    </svg>
  );
}

export default function Loader() {
  const el = useRef(null), spark = useRef(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const loader = el.current, root = document.documentElement, body = document.body;
    if (!loader) return;
    const MIN = reduced ? 400 : 2800, TEXT = reduced ? 300 : 2500;   // shortest time on screen; time the mark needs once its fonts are in
    let alive = true, loaded = false, placed = false, done = false, fontsT = -1, prog = 0, shown = 0;
    const timers = [];
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const wait = ms => new Promise(r => later(r, ms));

    // While the doors are shut the page stays put. Scrolling is held by ignoring the input rather than
    // by hiding the scrollbar, so nothing shifts sideways when they open.
    S.hold = true;
    const hold = new AbortController();
    ['wheel', 'touchmove'].forEach(type => addEventListener(type, e => e.preventDefault(), { passive: false, signal: hold.signal }));
    addEventListener('keydown', e => { if (SCROLL_KEYS.includes(e.key)) e.preventDefault(); }, { signal: hold.signal });

    // The line closes when the page and its typefaces are in. The mark waits for its typefaces.
    const fontsReady = Promise.race([loadFonts(), wait(2500)]);
    fontsReady.then(() => { if (!alive) return; fontsT = performance.now(); root.classList.add('fonts-ready'); resize(); });
    const pageLoaded = new Promise(r => { if (document.readyState === 'complete') r(); else addEventListener('load', r, { once: true }); });
    Promise.race([Promise.all([fontsReady, pageLoaded]), wait(7000)]).then(() => { if (!alive) return; loaded = true; resize(); });

    function leave() {
      if (S.left) return;
      S.left = true; S.hold = false;
      hold.abort();
      loader.classList.add('is-done', 'is-leaving');
      body.classList.remove('is-loading'); body.classList.add('is-ready');
      later(() => setGone(true), reduced ? 500 : 2100);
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
      const r = spark.current.parentNode.offsetWidth / 2, pts = [[0, -r], [r, 0], [0, r], [-r, 0], [0, -r]];
      const side = Math.min(3, shown * 4 | 0), u = shown * 4 - side;
      spark.current.style.transform = `translate(${lerp(pts[side][0], pts[side + 1][0], u).toFixed(1)}px,${lerp(pts[side][1], pts[side + 1][1], u).toFixed(1)}px) rotate(45deg)`;
      if (!placed) { placed = true; loader.classList.add('is-run'); }   // the glint is hidden until it has a place
      if (shown >= 1) { done = true; loader.classList.add('is-done'); later(leave, reduced ? 0 : 420); }
    });

    return () => { alive = false; hold.abort(); offFrame(); timers.forEach(clearTimeout); };
  }, []);

  if (gone) return null;
  return (
    <div id="loader" ref={el} aria-hidden="true">
      <div className="door door-l"><Inlay /></div>
      <div className="door door-r"><Inlay /></div>
      <div className="seal">
        <svg viewBox="-100 -100 200 200">
          <path className="seal-fill" d={diamond(100)} />
          <path className="seal-track" d={diamond(100)} />
          <path className="seal-trace" pathLength="1" d={diamond(100)} />
        </svg>
        <i ref={spark} className="ld-spark" />
        <Mark />
      </div>
    </div>
  );
}
