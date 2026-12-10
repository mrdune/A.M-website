/* The footer: the name again, very large and in outline, rising into place as you reach it. */
import { useEffect, useRef } from 'react';
import { CONTACT } from '../content.js';
import { S, clamp, docTop, onFrame, onLayout, reduced } from '../motion/engine.js';

export default function Footer() {
  const foot = useRef(null), word = useRef(null);

  useEffect(() => {
    if (reduced) return;
    let top = 0, height = 1;
    const offLayout = onLayout(() => { top = docTop(foot.current); height = word.current.offsetHeight; });
    const offFrame = onFrame(({ H, scrollY }) => {
      const y = top - scrollY;
      if (y < H) word.current.style.setProperty('--fp', clamp((H - y) / (height * 1.1)).toFixed(3));
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <footer ref={foot} className="overflow-x-clip pb-[26px]">
      {/* pointer-events-none: the letters' glyphs hang below their own line and would otherwise swallow clicks on the row */}
      <div
        ref={word}
        className="pointer-events-none pl-[.14em] text-center text-[24vw] leading-[.8] font-medium tracking-[.14em] whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgba(224,182,74,.4)]"
        style={{ transform: 'translateY(calc((1 - var(--fp, 1)) * 30%))' }}
        aria-hidden="true"
      >
        AISHA
      </div>
      <div className="foot-row measure relative z-1 mt-[34px] flex justify-between gap-5 text-[17px] text-mute">
        <span>© 2026 Aisha Makeover</span>
        <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className="hover:text-champagne">Instagram</a>
        <a href="#top" className="hover:text-champagne">Back to top</a>
      </div>
    </footer>
  );
}
