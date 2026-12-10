/* Bridal: a walk through the wedding week.

   Without script, on phones and with reduced motion this is a heading and a row of looks you swipe.
   On larger screens the section is pinned (it gets the class is-pinned, which the pinned: classes
   below answer to) and scrolling down walks the row sideways, with a gold line keeping your place. */
import { useEffect, useRef, useState } from 'react';
import { BRIDAL } from '../content.js';
import { S, clamp, docTop, lerp, onFrame, onLayout, onSize, reduced } from '../motion/engine.js';
import { Button, Chapter, LEDE, Photo, cx } from './ui.jsx';

export default function Bridal() {
  const section = useRef(null), track = useRef(null), bar = useRef(null);
  /* The looks further along the row are out of sight until you walk or swipe to them, so the browser
     would leave their pictures until then. Instead all five are fetched once the section is a few screens away. */
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = section.current, row = track.current;
    let pinned = false, span = 1, top = 0, x = 0;

    const offSize = onSize(({ W, H }) => {
      pinned = W > 900 && !reduced;
      el.classList.toggle('is-pinned', pinned);
      if (!pinned) { el.style.height = ''; row.style.transform = ''; return; }
      span = Math.max(1, row.scrollWidth - W);    // how far the row has to travel
      el.style.height = (span + H) + 'px';        // and so how tall the section is: one pixel down is one pixel across
    });
    const offLayout = onLayout(() => { top = docTop(el); });
    const offNear = onFrame(({ scrollY, H }) => { if (top - scrollY > H * 3) return; offNear(); setNear(true); });
    const offFrame = onFrame(({ scrollY }) => {
      if (!pinned) return;
      const target = clamp((scrollY - top) / span) * span;
      x = Math.abs(target - x) < .2 ? target : lerp(x, target, .12);
      row.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`;
      bar.current.style.setProperty('--bp', (x / span).toFixed(4));
    });

    // keyboard: bring a focused item in the row into view by scrolling the page to where it sits
    const reveal = e => {
      if (!pinned || !e.target.matches(':focus-visible')) return;
      const left = e.target.getBoundingClientRect().left + x;
      window.scrollTo({ top: top + clamp((left - S.W * .35) / span) * span });
    };
    row.addEventListener('focusin', reveal);

    return () => { offSize(); offLayout(); offNear(); offFrame(); row.removeEventListener('focusin', reveal); };
  }, []);

  return (
    <section
      ref={section}
      id="bridal"
      className="bridal relative bg-[linear-gradient(var(--color-ink),#0d0a08_20%,#0d0a08_80%,var(--color-ink))]"
      aria-labelledby="bridal-title"
    >
      <div className="pt-[clamp(90px,14vh,160px)] pb-[clamp(50px,8vh,100px)] pinned:sticky pinned:top-0 pinned:flex pinned:h-svh pinned:items-center pinned:overflow-clip pinned:p-0">
        <div ref={track} className="pinned:flex pinned:flex-none pinned:items-center pinned:gap-[clamp(48px,7vw,130px)] pinned:px-(--gutter) pinned:will-change-transform">
          <div className="px-(--gutter) pinned:w-[min(86vw,560px)] pinned:flex-none pinned:px-0">
            <Chapter id="bridal-title" className="text-[length:clamp(68px,12.5vw,230px)] leading-[.9] tracking-[-.025em]">Bridal</Chapter>
            <p className={cx(LEDE, 'mt-[.6em] max-w-[26ch]')}>{BRIDAL.lede}</p>
            <p className="mt-[2em] flex items-center gap-4 font-caps text-[11px] tracking-[.28em] text-mute uppercase after:h-px after:w-[70px] after:bg-gold" aria-hidden="true">
              <span className="hidden pinned:inline">Keep scrolling through the week</span>
              <span className="pinned:hidden">Swipe through the week</span>
            </p>
          </div>

          <div
            className={cx(
              'bridal-looks flex snap-x snap-mandatory items-start gap-[clamp(28px,4vw,64px)] overflow-x-auto px-(--gutter) pt-11 pb-[30px]',
              '[scrollbar-width:none] *:flex-none *:snap-center [&::-webkit-scrollbar]:hidden',
              'pinned:flex-none pinned:snap-none pinned:items-center pinned:gap-[clamp(48px,7vw,130px)] pinned:overflow-visible pinned:p-0',
            )}
          >
            {BRIDAL.looks.map((look, i) => (
              <article
                key={look.name}
                className={cx(
                  'look group w-[min(72vw,340px)] pinned:w-[clamp(220px,min(24vw,34vh),400px)]',
                  i % 2 ? 'pinned:translate-y-[7vh]' : 'pinned:-translate-y-[5vh]',   // alternate high and low along the walk
                )}
              >
                {/* the picture draws a little closer inside its frame while the pointer is over the look */}
                <Photo cut tone={look.tone} label={look.label} src={look.photo} alt={look.alt} eager={near} className="aspect-[3/4.1] h-auto group-hover:*:[transform:scale(1.045)]" />
                <h3 className="mt-[30px] text-[length:clamp(34px,3vw,52px)] leading-[1.1] font-normal text-champagne italic">{look.name}</h3>
                <p className="mt-2 max-w-[30ch] text-[length:clamp(17px,1.15vw,20px)] leading-[1.45] text-mute">{look.copy}</p>
              </article>
            ))}
            <div className="bridal-end grid w-[min(78vw,460px)] justify-items-start gap-[30px] self-center">
              <p className="text-[length:clamp(24px,2.1vw,36px)] leading-[1.25] font-light">{BRIDAL.end}</p>
              <Button href="#book">{BRIDAL.cta}</Button>
            </div>
          </div>
        </div>

        {/* where you are in the week: a line that fills, with a diamond at its tip */}
        <div ref={bar} className="absolute inset-x-(--gutter) bottom-[clamp(26px,5vh,52px)] hidden h-px bg-gold/18 pinned:block" aria-hidden="true">
          <i className="absolute inset-0 origin-left bg-gold" style={{ transform: 'scaleX(var(--bp, 0))' }} />
          <i className="absolute -top-1 size-[9px] rotate-45 bg-champagne" style={{ left: 'calc(var(--bp, 0) * 100% - 4px)' }} />
        </div>
      </div>
    </section>
  );
}
