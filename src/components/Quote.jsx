/* Client words, in the one red room: the quote fills in word by word as it comes up the screen,
   over the fine weave from the back of the visiting card. */
import { Fragment, useEffect, useRef } from 'react';
import { QUOTE } from '../content.js';
import { clamp, docTop, lerp, onFrame, onLayout, reduced, through } from '../motion/engine.js';
import { Rule, useDrift } from './ui.jsx';

const WORDS = QUOTE.text.trim().split(/\s+/);

export default function Quote() {
  const text = useRef(null), weave = useRef(null);
  useDrift(weave, -.12);

  useEffect(() => {
    if (reduced) return;
    const el = text.current, words = [...el.querySelectorAll('span')];
    let top = 0, height = 0, was = -1;
    const offLayout = onLayout(() => { top = docTop(el); height = el.offsetHeight; });
    const offFrame = onFrame(() => {
      const q = through(top, height, .88, .42) * (words.length + 2);
      if (q === was) return;   // nothing moved: most frames, the quote is off screen
      was = q;
      words.forEach((word, i) => word.style.setProperty('--o', lerp(.18, 1, clamp(q - i)).toFixed(2)));
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <section className="on-garnet relative overflow-hidden px-[clamp(24px,8vw,160px)] pt-[clamp(110px,19vh,250px)] pb-[clamp(110px,19vh,250px)] text-center" data-ground="garnet" aria-label="Client words">
      <div ref={weave} className="weave-garnet pointer-events-none absolute inset-x-0 -inset-y-[20%]" aria-hidden="true" />
      <blockquote className="relative">
        <span className="display block h-[.42em] text-[length:clamp(110px,13vw,230px)] leading-[.9] text-gold" aria-hidden="true">“</span>
        <p ref={text} className="display mx-auto mt-[clamp(18px,3vh,34px)] max-w-[20ch] text-[length:clamp(31px,4.7vw,84px)] leading-[1.13] text-balance text-champagne italic">
          {WORDS.map((word, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className="[transition:opacity_.3s]" style={{ opacity: 'var(--o, 1)' }}>{word}</span>
            </Fragment>
          ))}
        </p>
        <Rule className="mt-[clamp(30px,5vh,54px)]" />
        <footer className="mt-5 text-soft">{QUOTE.by}</footer>
      </blockquote>
    </section>
  );
}
