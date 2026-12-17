/* The opening curtain: a dark sheet in front of the first photograph while it arrives. The lotus draws itself,
   the name comes up under it, a fine line fills, and the sheet lifts away from the foot to show the doorway.

   The page holds still behind it. It waits for the typefaces and the first photograph, but never longer than
   about three and a half seconds; with reduced motion or without script there is no curtain at all. */
import { useEffect, useRef } from 'react';
import { S, T0, reduced } from '../motion/engine.js';
import { Lotus } from './ui.jsx';

const LEAST = 2200, MOST = 3400, LIFT = 1150;   // ms: the lotus, the name and the line take about two seconds

export default function Intro() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current, body = document.body;
    let done = false, timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const finish = () => {
      if (done) return;
      done = true;
      el.classList.add('lift');
      body.classList.remove('is-loading');
      body.classList.add('is-ready');
      S.left = true;
      later(() => { S.hold = false; el.hidden = true; }, reduced ? 0 : LIFT);
    };
    if (reduced) { finish(); return; }

    const since = performance.now() - T0;
    const hero = document.querySelector('.hero img');
    const photo = hero && !(hero.complete && hero.naturalWidth)
      ? new Promise(res => { hero.addEventListener('load', res, { once: true }); hero.addEventListener('error', res, { once: true }); })
      : Promise.resolve();
    const type = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.all([photo, type]).then(() => later(finish, Math.max(0, LEAST - (performance.now() - T0))));
    later(finish, Math.max(0, MOST - since));
    el.classList.add('go');
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div ref={ref} id="intro" className="intro fixed inset-0 z-[60] grid place-items-center" aria-hidden="true">
      <div className="grid justify-items-center gap-5">
        <Lotus className="intro-lotus w-[62px]" />
        <p className="intro-name display text-[length:clamp(26px,2.6vw,38px)]">Aisha Makeover</p>
        <i className="intro-line block h-px w-[min(220px,50vw)]" />
      </div>
    </div>
  );
}
