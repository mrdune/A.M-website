/* The footer: the wordmark from the front of the card again, as wide as the page. It is the page's last moment.

   When half of the name is on screen it plays once: the five letters rise as fine outlines, gold is brushed
   across them from the left with a glint on the brush's edge, a rule draws out from its diamond and
   MAKEOVER opens out under it. After that a glint crosses the name every few seconds while the footer is
   on screen, and on a computer the foil's highlight follows the pointer, as it does on every gold heading.
   The states and timings are in index.css, under "the footer's signature".

   Without script, or with reduced motion, the name is simply there, in gold.
   On a narrow phone the two links share a line and the copyright sits under them, all centred. */
import { useEffect, useRef } from 'react';
import { CONTACT } from '../content.js';
import { docTop, onFrame, onLayout, reduced } from '../motion/engine.js';

const NAME = 'AISHA';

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
        timer = setTimeout(() => el.classList.add('sig-done'), 3800);   // the last of it, MAKEOVER, ends at 3.3s
      }
    });
    return () => { offLayout(); offFrame(); clearTimeout(timer); el.classList.remove('sig-wait', 'sig-in', 'sig-done', 'sig-live'); };
  }, []);

  return (
    <footer className="overflow-x-clip pb-[26px]">
      {/* The name is drawn three times, one over the other: its outline (a letter at a time, so each can rise),
          the gold, and the glint. Only the copyright line below is read out. */}
      <div ref={sig} className="sig" aria-hidden="true">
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
      <div className="foot-row measure relative z-1 mt-[clamp(34px,4.4vw,64px)] flex justify-between gap-5 text-[17px] text-mute max-[480px]:flex-wrap max-[480px]:justify-center max-[480px]:gap-x-11 max-[480px]:gap-y-3.5">
        <span className="max-[480px]:order-last max-[480px]:w-full max-[480px]:text-center">© 2026 Aisha Makeover</span>
        <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className="tap hover:text-champagne touch:active:text-champagne">Instagram</a>
        <a href="#top" className="tap hover:text-champagne touch:active:text-champagne">Back to top</a>
      </div>
    </footer>
  );
}
