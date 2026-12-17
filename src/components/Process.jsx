/* 06, how it works: the three steps as an accordion, the first one open. Opening one closes the others;
   each opens smoothly to its own height. Without script every step is open. */
import { useState } from 'react';
import { STEPS } from '../content.js';
import { Fade, Label, Rise, SECTION, TITLE, cx } from './ui.jsx';

export default function Process() {
  const [open, setOpen] = useState(0);

  return (
    <section id="process" className="paper" data-bar="paper" aria-labelledby="process-title">
      <div className={cx(SECTION, 'grid grid-cols-[.9fr_1.1fr] items-start gap-[clamp(40px,7vw,130px)] max-desk:grid-cols-[1fr]')}>
        <div className="sticky top-[16vh] max-desk:static">
          <Label num="06">How it works</Label>
          <Rise as="h2" id="process-title" text="From first call to final touch-up." className={cx(TITLE, 'mt-[clamp(22px,3.4vh,36px)] max-w-[12ch]')} />
        </div>

        <Fade as="ol" className="steps border-t border-line" wait={120}>
          {STEPS.map((step, i) => {
            const on = open === i;
            return (
              <li key={step.num} className={cx('step border-b border-line', on && 'is-open')}>
                <h3>
                  <button
                    type="button"
                    className="flex w-full cursor-pointer items-center gap-[clamp(16px,2vw,30px)] py-[clamp(22px,3.6vh,34px)] text-left"
                    aria-expanded={on}
                    aria-controls={`step-${i}`}
                    onClick={() => setOpen(on ? -1 : i)}
                  >
                    <span className="display w-[2.2em] text-[length:clamp(20px,1.6vw,26px)] text-accent italic" aria-hidden="true">{step.num}</span>
                    <span className="display flex-1 text-[length:clamp(28px,2.6vw,44px)] leading-[1.05]">{step.title}</span>
                    <span className="step-sign" aria-hidden="true"><i /><i /></span>
                  </button>
                </h3>
                <div id={`step-${i}`} className="step-body" role="region" aria-label={step.title}>
                  <div className="overflow-hidden">
                    <p className="max-w-[44ch] pb-[clamp(24px,4vh,36px)] pl-[calc(2.2*clamp(20px,1.6vw,26px)+clamp(16px,2vw,30px))] text-[length:clamp(16.5px,1.2vw,19px)] leading-[1.6] text-soft max-desk:pl-0">{step.copy}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </Fade>
      </div>
    </section>
  );
}
