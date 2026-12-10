/* Client words: the quote fills in word by word as it comes up the screen. */
import { Fragment, useEffect, useRef } from 'react';
import { QUOTE } from '../content.js';
import { clamp, docTop, lerp, onFrame, onLayout, reduced, through } from '../motion/engine.js';

const WORDS = QUOTE.text.trim().split(/\s+/);

export default function Quote() {
  const text = useRef(null);

  useEffect(() => {
    if (reduced) return;
    const el = text.current, words = [...el.querySelectorAll('span')];
    let top = 0, height = 0, was = -1;
    const offLayout = onLayout(() => { top = docTop(el); height = el.offsetHeight; });
    const offFrame = onFrame(() => {
      const q = through(top, height, .9, .45) * (words.length + 2);
      if (q === was) return;   // nothing moved: most frames, the quote is off screen
      was = q;
      words.forEach((word, i) => word.style.setProperty('--o', lerp(.16, 1, clamp(q - i)).toFixed(2)));
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <section className="px-[clamp(24px,8vw,160px)] pt-[clamp(60px,10vh,140px)] pb-[clamp(100px,16vh,220px)] text-center" aria-label="Client words">
      <blockquote>
        <p ref={text} className="q-text mx-auto max-w-[20ch] text-[length:clamp(32px,5vw,88px)] leading-[1.12] font-light text-balance text-champagne italic">
          {WORDS.map((word, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className="[transition:opacity_.3s]" style={{ opacity: 'var(--o, 1)' }}>{word}</span>
            </Fragment>
          ))}
        </p>
        <footer className="mt-[34px] text-[20px] text-mute italic">{QUOTE.by}</footer>
      </blockquote>
    </section>
  );
}
