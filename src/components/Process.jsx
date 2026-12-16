/* How it works: three steps, in order. A gold line draws from one to the next as they come up the
   screen (across on a computer, downward on a phone), and each step lights as the line reaches it. */
import { useEffect, useRef } from 'react';
import { STEPS } from '../content.js';
import { clamp, docTop, onFrame, onLayout, reduced, through } from '../motion/engine.js';
import { Rise, TITLE, cx } from './ui.jsx';

export default function Process() {
  const list = useRef(null);

  useEffect(() => {
    if (reduced) return;
    const el = list.current, steps = [...el.children];
    let top = 0, height = 0, was = -1;
    const offLayout = onLayout(() => { top = docTop(el); height = el.offsetHeight; });
    const offFrame = onFrame(() => {
      const sp = through(top, height, .86, .5);
      if (sp === was) return;
      was = sp;
      el.style.setProperty('--sp', sp.toFixed(3));
      steps.forEach((step, i) => step.style.setProperty('--on', clamp(sp * steps.length * 1.08 - i).toFixed(3)));
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <section id="process" className="on-powder pt-[clamp(100px,17vh,230px)] pb-[clamp(110px,19vh,250px)]" data-ground="powder" aria-labelledby="process-title">
      <div className="measure">
        <Rise as="h2" id="process-title" text="From first call to final touch-up" className={cx(TITLE, 'max-w-[13ch]')} />
        <ol
          ref={list}
          className={cx(
            'relative mt-[clamp(56px,10vh,120px)] grid grid-cols-[repeat(3,1fr)] gap-x-[clamp(28px,4vw,72px)] border-t border-hair',
            'max-desk:grid-cols-[1fr] max-desk:border-t-0 max-desk:border-l',
            // the line: --sp is how much of it is drawn
            'before:absolute before:-top-px before:left-0 before:h-px before:w-full before:origin-left before:bg-metal before:[transform:scaleX(var(--sp,1))]',
            'max-desk:before:top-0 max-desk:before:-left-px max-desk:before:h-full max-desk:before:w-px max-desk:before:origin-top max-desk:before:[transform:scaleY(var(--sp,1))]',
          )}
        >
          {STEPS.map(step => (
            <li key={step.num} className="relative pt-[clamp(30px,5vh,52px)] max-desk:pt-0 max-desk:pb-12 max-desk:pl-8 max-desk:last:pb-0">
              <i className="step-dot absolute top-[-6px] left-0 size-[11px] max-desk:top-[10px] max-desk:left-[-6px]" aria-hidden="true" />
              <div className="[transition:opacity_.3s]" style={{ opacity: 'calc(.22 + var(--on, 1) * .78)', transform: 'translateY(calc((1 - var(--on, 1)) * 18px))' }}>
                <span className="display block text-[length:clamp(40px,4.4vw,76px)] leading-none text-metal italic" aria-hidden="true">{step.num}</span>
                <h3 className="display mt-[clamp(12px,2vh,22px)] mb-3 text-[length:clamp(30px,2.9vw,50px)] text-title">{step.title}</h3>
                <p className="max-w-[32ch] text-soft">{step.copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
