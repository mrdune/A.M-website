/* 07, kind words: a client's words on a card, large, filling in word by word as the card comes up the screen. */
import { Fragment, useEffect, useRef } from 'react';
import { QUOTE } from '../content.js';
import { clamp, docTop, lerp, onFrame, onLayout, reduced } from '../motion/engine.js';
import { Fade, Label, Lotus, SECTION, cx } from './ui.jsx';

const WORDS = QUOTE.text.trim().split(/\s+/);

export default function Quote() {
  const text = useRef(null);

  useEffect(() => {
    if (reduced) return;
    const el = text.current, words = [...el.querySelectorAll('.quote-word')];
    let top = 0, height = 0, was = -1;
    const offLayout = onLayout(() => { top = docTop(el); height = el.offsetHeight; });
    const offFrame = onFrame(({ scrollY, H }) => {
      // from when the words are near the foot of the screen until they are a little above the middle
      const through = clamp((scrollY + H * .9 - top) / (height + H * .45));
      const q = through * (words.length + 2);
      if (Math.abs(q - was) < .01) return;
      was = q;
      words.forEach((word, i) => word.style.setProperty('--o', lerp(.2, 1, clamp(q - i)).toFixed(2)));
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <section id="words" className="paper" data-bar="paper" aria-labelledby="words-title">
      <div className={cx(SECTION, 'pt-0')}>
        <Label num="07"><span id="words-title">Kind words</span></Label>
        <Fade as="figure" className="settle mt-[clamp(28px,5vh,52px)] rounded-[28px] border border-line bg-card px-[clamp(24px,7vw,120px)] py-[clamp(48px,10vh,110px)] text-center">
          <Lotus className="mx-auto w-[44px] text-accent" />
          <blockquote className="mt-[clamp(22px,4vh,40px)]">
            <p ref={text} className="display mx-auto max-w-[22ch] text-[length:clamp(30px,3.9vw,64px)] leading-[1.14] text-balance italic">
              <span aria-hidden="true" className="text-accent">“</span>
              {WORDS.map((word, i) => (
                <Fragment key={i}>
                  {i > 0 && ' '}
                  <span className="quote-word" style={{ opacity: 'var(--o, 1)' }}>{word}</span>
                </Fragment>
              ))}
              <span aria-hidden="true" className="text-accent">”</span>
            </p>
          </blockquote>
          <figcaption className="mt-[clamp(28px,5vh,48px)] inline-flex items-center gap-3.5 text-left">
            <span className="display grid size-12 place-items-center rounded-full bg-accent text-[22px] text-on-accent" aria-hidden="true">{QUOTE.by.charAt(0)}</span>
            <span className="text-[15.5px] leading-snug text-soft">{QUOTE.by}</span>
          </figcaption>
        </Fade>
      </div>
    </section>
  );
}
