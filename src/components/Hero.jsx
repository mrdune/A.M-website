/* The opening: you arrive.

   The doors of the loading screen part on a photograph that fills the screen, with the card's tagline
   over it and, as on a hotel's site, a bar to ask for a date straight away.

   The section is taller than the screen and its content is pinned, so scrolling drives one number, p (0 to 1).
   As it runs, the photograph draws back into a tall arched window standing on the pale ground, closing in on
   the face; the name appears over the window, as over a hotel's door, and the window's double gold line is
   drawn up around it. The page then carries on beneath.

   On a phone the browser hides its bars once you scroll, and the screen grows. The pinned box is as tall as
   that larger screen; the words are placed from the smaller one (--bar), so they are in view before the first scroll. */
import { useEffect, useRef } from 'react';
import { BOOKING, HERO } from '../content.js';
import { S, clamp, easeInOut, onFrame, onLayout, onSize, reduced, scrollTo, span } from '../motion/engine.js';
import { offer, today } from '../request.js';
import { Button, Rise } from './ui.jsx';

/* where each cut of the photograph is anchored in its frame (object-position), as fractions */
const ANCHOR = { wide: { x: .76, y: .3 }, tall: { x: .5, y: .5 } };

export default function Hero() {
  const section = useRef(null), pin = useRef(null), photo = useRef(null), img = useRef(null), shade = useRef(null), words = useRef(null), sign = useRef(null), date = useRef(null);

  useEffect(() => {
    const box = pin.current, picture = img.current;
    let run = 1, was = -1;
    let ax = 0, at = 0, aw = 0, tx = 0, ty = 0;   // the arched window: its left, top and width; and how far the photograph moves to centre the face in it
    picture.decode?.().catch(() => {});

    const offSize = onSize(({ W }) => {
      const PH = box.offsetHeight, upright = matchMedia('(orientation: portrait)').matches;
      const ah = Math.round(PH * (upright ? .7 : .76));
      aw = Math.round(Math.min(ah * (upright ? .78 : .7), W * (upright ? .8 : .38)));
      at = PH - ah; ax = (W - aw) / 2;
      box.style.setProperty('--ax', ax + 'px'); box.style.setProperty('--at', at + 'px'); box.style.setProperty('--aw', aw + 'px');

      // where the face is while the photograph fills the screen, and so how far it has to travel
      const cut = upright ? 'tall' : 'wide', face = HERO.face[cut], anchor = ANCHOR[cut];
      const rw = Math.max(W, PH * face.shape), rh = rw / face.shape;
      const ox = (W - rw) * anchor.x, oy = (PH - rh) * anchor.y;
      const fx = ox + face.x * rw, fy = oy + face.y * rh, grow = 1.05;
      // never so far that the photograph's own edge would show inside the window
      tx = clamp(W / 2 - fx, ax + aw - fx - (ox + rw - fx) * grow, ax - fx + (fx - ox) * grow);
      ty = clamp(at + ah * .36 - fy, PH - fy - (oy + rh - fy) * grow, at - fy + (fy - oy) * grow);
      picture.style.transformOrigin = `${fx.toFixed(1)}px ${fy.toFixed(1)}px`;
      was = -1;
    });
    const offLayout = onLayout(() => {
      S.heroH = section.current.offsetHeight;
      run = Math.max(1, S.heroH - box.offsetHeight);
    });

    const offFrame = onFrame(({ scrollY, W }) => {
      const p = clamp(scrollY / run);
      const t = reduced ? 0 : easeInOut(span(p, .03, .88));
      // the bar at the top reads this: over the photograph, then over the pale ground around the window
      S.over = scrollY >= S.heroH - 70 ? null : t < .2 ? 'ink' : 'powder';
      if (p === was) return;
      was = p;
      const inset = ax * t, r = (W - 2 * inset) / 2 * t * t;
      photo.current.style.clipPath = t <= 0 ? '' : `inset(${(at * t).toFixed(1)}px ${inset.toFixed(1)}px 0 ${inset.toFixed(1)}px round ${r.toFixed(1)}px ${r.toFixed(1)}px 0 0)`;
      picture.style.transform = t <= 0 ? '' : `translate3d(${(tx * t).toFixed(1)}px,${(ty * t).toFixed(1)}px,0) scale(${(1 + .05 * t).toFixed(4)})`;
      shade.current.style.opacity = (1 - span(p, 0, .5)).toFixed(3);
      const out = span(p, .02, .24);
      words.current.style.opacity = (1 - out).toFixed(3);
      words.current.style.transform = `translate3d(0,${(-out * 90).toFixed(1)}px,0)`;
      words.current.style.visibility = out >= 1 ? 'hidden' : '';
      box.style.setProperty('--key', span(p, .78, 1).toFixed(3));
      const up = easeInOut(span(p, .42, .9));
      sign.current.style.opacity = up.toFixed(3);
      sign.current.style.transform = `translate3d(0,${((1 - up) * 26).toFixed(1)}px,0)`;
    });

    // no dates in the past. Set here because "today" is the visitor's, known only in the browser
    if (date.current) date.current.min = today();

    return () => { offSize(); offLayout(); offFrame(); S.over = null; };
  }, []);

  /* the bar: carry the choice down to the booking form, and go there */
  const ask = e => {
    e.preventDefault();
    const f = e.currentTarget.elements;
    offer({ occasion: f.occasion.value, date: f.date.value });
    scrollTo(document.getElementById('book'));
  };

  return (
    <section ref={section} className="hero on-powder relative h-[210vh] max-desk:h-[190vh] motion-reduce:h-screen!" data-ground="powder" aria-label="Introduction">
      <div ref={pin} className="hero-pin on-powder solid">
        {/* the name over the door, as on a hotel's front: it is behind the photograph until the photograph draws back */}
        <div ref={sign} className="hero-sign" aria-hidden="true">
          <b>AISHA</b>
          <span>Makeover</span>
        </div>
        <div ref={photo} className="hero-photo">
          <div className="hero-settle ph" data-tone="hero">
            <picture>
              <source media="(orientation: portrait)" srcSet={HERO.photo.tall} />
              <img
                ref={img}
                src={HERO.photo.wide}
                srcSet={`${HERO.photo.mid} 1600w, ${HERO.photo.wide} 2400w`}
                sizes="max(100vw, 177.78vh)"
                alt=""
                decoding="async"
                className="object-[76%_30%] portrait:object-center"
              />
            </picture>
          </div>
          <div ref={shade} className="hero-shade" aria-hidden="true" />
        </div>
        <div className="hero-key" aria-hidden="true" />

        {/* the words stay clear of a phone's browser bar (--bar), whether or not it is showing */}
        <div
          ref={words}
          className="hero-words in-ink absolute inset-x-0 bottom-[calc(clamp(26px,5vh,54px)+var(--bar))] px-(--gutter) max-desk:text-center"
        >
          <Rise
            as="h1"
            hold
            text={HERO.tagline}
            className="display max-w-[11.5ch] text-[length:clamp(44px,6.1vw,112px)] leading-[.98] text-cream italic max-desk:mx-auto max-desk:max-w-[10ch] max-desk:text-[length:clamp(42px,12.4vw,68px)] short:max-w-none short:text-[length:clamp(30px,11svh,46px)]"
          >
            <span className="sr-only">Aisha Makeover. </span>
          </Rise>
          <p className="hero-late mt-[clamp(14px,2.4vh,26px)] max-w-[34ch] text-[length:clamp(17px,1.3vw,22px)] text-bone [--wait:1.1s] max-desk:mx-auto max-desk:max-w-[24ch] max-desk:text-balance short:max-w-none">
            {HERO.line}
          </p>

          {/* a computer: ask for a date from here, as you would for a room */}
          <form className="resbar hero-late mt-[clamp(22px,4vh,40px)] w-[min(700px,58vw)] [--wait:1.4s] max-desk:hidden" onSubmit={ask}>
            <label>
              <span>Occasion</span>
              <select name="occasion" defaultValue="">
                <option value="">Choose one</option>
                {BOOKING.occasions.map(occasion => <option key={occasion}>{occasion}</option>)}
              </select>
            </label>
            <label>
              <span>Date</span>
              <input ref={date} type="date" name="date" />
            </label>
            <Button fill type="submit">Request a date</Button>
          </form>
          {/* a phone: one button */}
          <Button href="#book" className="hero-late mt-[clamp(18px,3svh,28px)] hidden bg-ink/40 [--wait:1.4s] max-desk:inline-flex short:mt-3 short:py-3">Request a date</Button>

          <div className="hero-late pointer-events-none absolute right-(--gutter) bottom-0 flex flex-col items-center gap-3 text-bone caps text-[11px] [--wait:1.8s] max-desk:hidden" aria-hidden="true">
            <span className="[writing-mode:vertical-rl]">Scroll</span>
            <i className="h-14 w-px animate-cue bg-gold motion-reduce:animate-none" />
          </div>
        </div>

      </div>
    </section>
  );
}
