/* How it works: three steps. A gold line draws across them as they come into view. */
import { useEffect, useRef } from 'react';
import { STEPS } from '../content.js';
import { docTop, onFrame, onLayout, reduced, through } from '../motion/engine.js';
import { Chapter, cx } from './ui.jsx';

export default function Process() {
  const list = useRef(null);

  useEffect(() => {
    if (reduced) return;
    const el = list.current;
    let top = 0, height = 0, was = -1;
    const offLayout = onLayout(() => { top = docTop(el); height = el.offsetHeight; });
    const offFrame = onFrame(() => {
      const sp = through(top, height, .85, .55);
      if (sp === was) return;
      was = sp;
      el.style.setProperty('--sp', sp.toFixed(3));
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <section id="process" className="process py-[clamp(100px,16vh,220px)]" aria-labelledby="process-title">
      <div className="measure">
        <Chapter id="process-title" className="max-w-[14ch] text-[length:clamp(44px,6.2vw,104px)] leading-none tracking-[-.015em]">
          From first call to final touch-up
        </Chapter>
        <ol
          ref={list}
          className={cx(
            'steps relative mt-[clamp(48px,8vh,100px)] grid grid-cols-[repeat(3,1fr)] gap-[clamp(28px,4vw,72px)] max-desk:grid-cols-[1fr]',
            // the line: --sp is how much of it is drawn
            'before:absolute before:inset-x-0 before:top-0 before:h-px before:origin-left before:bg-gold before:[transform:scaleX(var(--sp,1))] max-desk:before:hidden',
          )}
        >
          {STEPS.map(step => (
            <li
              key={step.num}
              className="relative pt-[34px] before:absolute before:top-[-5px] before:left-0 before:size-[9px] before:rotate-45 before:bg-champagne max-desk:border-t max-desk:border-line"
            >
              <span className="text-[22px] text-gold italic" aria-hidden="true">{step.num}</span>
              <h3 className="mt-1.5 mb-3 text-[length:clamp(32px,3vw,50px)] leading-[1.1] font-normal text-champagne">{step.title}</h3>
              <p className="max-w-[32ch] text-mute">{step.copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
