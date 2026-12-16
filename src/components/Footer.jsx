/* The footer: the front of the card again, under an arch. It is the page's last moment.

   The arch is a doorway with a round top, drawn in the card's double gold line, with a diamond on its crown and
   a little light falling from it. Inside are the lotus, the name, its rule and MAKEOVER.

   When half of the name is on screen it plays once: the arch draws itself out of the diamond, down both sides
   to meet under the name, while the lotus is drawn stroke by stroke; the five letters rise as fine outlines,
   gold is brushed across them from the left with a glint on the brush's edge, a rule draws out from its
   diamond and MAKEOVER opens out under it.
   After that a glint crosses the name every few seconds while the footer is on screen, and on a computer the
   foil's highlight follows the pointer, as it does on every gold heading.
   The states and timings are in index.css, under "the footer's signature".

   Without script, or with reduced motion, the arch and everything in it are simply there, in gold.
   On a narrow phone the two links share a line and the copyright sits under them, all centred. */
import { useEffect, useRef } from 'react';
import { CONTACT } from '../content.js';
import { docTop, onFrame, onLayout, reduced } from '../motion/engine.js';
import { Lotus } from './ui.jsx';

const NAME = 'AISHA';
/* The arch, on a board 1000 wide and 700 tall: up the left side, a half circle over the top, down the right
   and along the foot. The frame keeps the board's proportions (index.css), so the half circle stays round. */
const BOARD = '0 0 1000 700';
const ARCH = 'M0 700V500A500 500 0 0 1 1000 500V700Z';

export default function Footer() {
  const sig = useRef(null), name = useRef(null);

  useEffect(() => {
    if (reduced) return;
    const el = sig.current;
    el.classList.add('sig-wait');
    let top = 0, height = 1, end = Infinity, played = false, live = false, timer = 0;
    const offLayout = onLayout(({ H }) => {
      top = docTop(name.current); height = name.current.offsetHeight;
      end = document.documentElement.scrollHeight - H;   // the page's last scroll position
    });
    const offFrame = onFrame(({ H, scrollY }) => {
      const y = top - scrollY;
      const on = y < H && y + height > 0;
      if (on !== live) { live = on; el.classList.toggle('sig-live', on); }
      // half of the name is on screen, or the page can go no further
      if (!played && (y < H - height * .55 || scrollY >= end - 2)) {
        played = true;
        el.classList.add('sig-in');
        el.classList.remove('sig-wait');
        timer = setTimeout(() => el.classList.add('sig-done'), 4500);   // the last of it, MAKEOVER, ends at 4s
      }
    });
    return () => { offLayout(); offFrame(); clearTimeout(timer); el.classList.remove('sig-wait', 'sig-in', 'sig-done', 'sig-live'); };
  }, []);

  return (
    <footer className="overflow-x-clip pb-[26px]">
      {/* The name is drawn three times, one over the other: its outline (a letter at a time, so each can rise),
          the gold, and the glint. Only the copyright line below is read out. */}
      <div ref={sig} className="sig measure" aria-hidden="true">
        {/* the light inside the arch: brightest under the crown, gone by the name */}
        <svg className="sig-glow" viewBox={BOARD} preserveAspectRatio="none">
          <radialGradient id="sig-glow" cx=".5" cy="0" r=".8">
            <stop offset="0" stopColor="#e0b64a" stopOpacity=".13" />
            <stop offset=".55" stopColor="#e0b64a" stopOpacity=".035" />
            <stop offset="1" stopColor="#e0b64a" stopOpacity="0" />
          </radialGradient>
          <path d={ARCH} fill="url(#sig-glow)" />
        </svg>
        {/* The arch: a heavy line, and a fine one that follows it just inside. The fine one is the same outline drawn
            very thick and then covered, all but its inner edge, in the page's black; the half that falls outside
            the arch is cut away. That keeps the two lines the same distance apart all the way round. */}
        <span className="sig-arch">
          <svg viewBox={BOARD} preserveAspectRatio="none">
            <clipPath id="sig-arch"><path d={ARCH} /></clipPath>
            <g clipPath="url(#sig-arch)"><path d={ARCH} /><path d={ARCH} /></g>
            <path d={ARCH} />
          </svg>
        </span>
        <i className="sig-tip" />
        <div className="sig-lock">
          <Lotus className="sig-lotus" />
          <div ref={name} className="sig-name">
            <span className="sig-line">
              {[...NAME].map((letter, i) => <span key={i} style={{ '--i': i }}>{letter}</span>)}
            </span>
            <span className="sig-gold foil">{NAME}</span>
            <span className="sig-glint">{NAME}</span>
          </div>
          <span className="sig-rule"><i /></span>
          <span className="sig-sub">Makeover</span>
        </div>
      </div>
      <div className="foot-row measure relative z-1 mt-[clamp(34px,4.4vw,64px)] flex justify-between gap-5 text-[17px] text-mute max-[480px]:flex-wrap max-[480px]:justify-center max-[480px]:gap-x-11 max-[480px]:gap-y-3.5">
        <span className="max-[480px]:order-last max-[480px]:w-full max-[480px]:text-center">© 2026 Aisha Makeover</span>
        <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className="tap hover:text-champagne touch:active:text-champagne">Instagram</a>
        <a href="#top" className="tap hover:text-champagne touch:active:text-champagne">Back to top</a>
      </div>
    </footer>
  );
}
