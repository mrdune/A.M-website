/* Bridal: through a doorway into a dark room, and the five looks of a wedding.

   Without script, and with reduced motion, this is a heading and the five looks in a grid.

   Otherwise the section is pinned (it gets the class is-pinned, which the stylesheet answers to) and
   scrolling runs it in two parts:
     1. On the pale wall stands a dark arched doorway with "Bridal" written across it. The doorway grows
        until you are through it and the room is dark. The heading is drawn twice in the same place, dark
        outside and gold inside, so it changes colour exactly at the doorway's edge.
     2. One tall arched window, and the looks change inside it: each new photograph is drawn up over the
        last while its name rolls into place beside it. A line along the foot of the screen keeps your place.

   On an upright phone the window sits above the words; on a phone held sideways, beside them. */
import { useEffect, useRef } from 'react';
import { BRIDAL } from '../content.js';
import { clamp, docTop, easeInOut, onFrame, onLayout, onSize, reduced, scrollTo, smooth, span } from '../motion/engine.js';
import { Button, LEDE, Photo, Rise, cx, pointing } from './ui.jsx';

const N = BRIDAL.looks.length;
const NUMERAL = ['I', 'II', 'III', 'IV', 'V'];
/* the lines around the window, each further out than the last (in steps of the gap between them) */
const RINGS = [.42, 1.35, 2.5, 3.9];

/* the heading and its paragraph: drawn outside the doorway (dark, for show) and inside it (gold, the real one) */
function Title({ real, innerRef }) {
  const Tag = real ? 'h2' : 'p';
  return (
    <div ref={innerRef} className="br-title" aria-hidden={real ? undefined : true}>
      <Tag id={real ? 'bridal-title' : undefined} className={cx('display text-[length:clamp(84px,min(21vw,44vh),400px)] leading-[.86] tracking-[-.03em]', real ? 'foil pb-[.1em]' : 'pb-[.1em] text-kohl')}>Bridal</Tag>
      <p className={cx(LEDE, 'mt-[clamp(10px,2vh,24px)] max-w-[30ch] text-balance', real ? 'text-bone' : 'text-kohl')}>{BRIDAL.lede}</p>
    </div>
  );
}

export default function Bridal() {
  const section = useRef(null), pin = useRef(null), door = useRef(null), title = useRef(null), stage = useRef(null), bar = useRef(null);
  const figs = useRef([]), imgs = useRef([]), texts = useRef([]), rings = useRef([]), marks = useRef([]);
  const plan = useRef({ top: 0, PH: 1, Q0: 1.15, STEP: .72 });

  useEffect(() => {
    const el = section.current, box = pin.current, P = plan.current;
    let pinned = false, END = 0, was = -1, lit = -1, open = null, mxWas = 0, myWas = 0;
    let dx = 0, dt = 0;   // the doorway before it grows: how far in from each side, and from the top

    const offSize = onSize(({ W }) => {
      pinned = !reduced;
      el.classList.toggle('is-pinned', pinned);
      if (!pinned) { el.style.removeProperty('--run'); return; }
      P.STEP = W < 901 ? .62 : .72;
      END = P.Q0 + (N - 1) * P.STEP + .45;          // screens of scrolling from the first to the last moment
      el.style.setProperty('--run', (1 + END) * 100 + 'vh');
      P.PH = box.offsetHeight;
      const dw = Math.min(W * (W < 901 ? .6 : .3), P.PH * .46), dh = P.PH * .64;
      dx = (W - dw) / 2; dt = P.PH - dh;
      was = -1;
    });
    const offLayout = onLayout(() => { P.top = docTop(el); P.PH = box.offsetHeight || 1; });

    const offFrame = onFrame(({ scrollY, W, H, mouse }) => {
      if (!pinned) return;
      const q = (scrollY - P.top) / P.PH;   // screens scrolled since the section reached the top
      if (q < -1.1 || q > END + 1.1) return;
      const mx = pointing() ? mouse.sx / W - .5 : 0, my = pointing() ? mouse.sy / H - .5 : 0;
      if (q === was && mx === mxWas && my === myWas) return;
      was = q; mxWas = mx; myWas = my;

      /* 1. the doorway */
      const d = easeInOut(span(q, 0, .85)), left = 1 - d;
      const inset = dx * left, r = (W - 2 * inset) / 2 * left;
      door.current.style.clipPath = d >= 1 ? '' : `inset(${(dt * left).toFixed(1)}px ${inset.toFixed(1)}px 0 ${inset.toFixed(1)}px round ${r.toFixed(1)}px ${r.toFixed(1)}px 0 0)`;
      if ((d >= 1) !== open) { open = d >= 1; box.toggleAttribute('data-open', open); }
      const gone = span(q, .72, 1.02);
      title.current.style.opacity = (1 - gone).toFixed(3);
      title.current.style.transform = `translate3d(0,${(-gone * 12).toFixed(2)}vh,0)`;
      title.current.style.visibility = gone >= 1 ? 'hidden' : '';

      /* 2. the looks. a0 is how far the first one has arrived; pos is which look you are on, 0 to 4,
            and it holds on each look before moving to the next */
      const a0 = smooth(span(q, .82, P.Q0 - .03));
      let pos = 0;
      for (let i = 0; i < N - 1; i++) pos += smooth(span(q, P.Q0 + (i + .45) * P.STEP, P.Q0 + (i + 1) * P.STEP));
      stage.current.style.visibility = a0 <= 0 ? 'hidden' : '';
      for (let i = 0; i < N; i++) {
        const a = i === 0 ? a0 : clamp(pos - (i - 1));      // how far this look's photograph has been drawn up
        const under = i < N - 1 ? clamp(pos - i) : 0;       // how far the next one has been drawn over it
        const fig = figs.current[i], img = imgs.current[i], text = texts.current[i];
        fig.style.visibility = a <= 0 || under >= 1 ? 'hidden' : '';
        fig.style.clipPath = a >= 1 ? '' : `inset(${((1 - a) * 100).toFixed(2)}% 0 0 0)`;
        if (img) img.style.transform = `translate3d(0,${(-under * 5).toFixed(2)}%,0) scale(${(1.18 - .18 * a).toFixed(4)})`;
        const k = i - pos + (1 - a0);                       // how many places this look's words are from the one on show
        text.style.visibility = Math.abs(k) >= 1 ? 'hidden' : '';
        text.style.setProperty('--roll', (k * 112).toFixed(1) + '%');
        text.style.setProperty('--lit', clamp(1 - Math.abs(k) * 2.4).toFixed(3));
        text.style.setProperty('--slip', (k * 26).toFixed(1) + 'px');
      }
      bar.current.style.setProperty('--bp', (pos / (N - 1) * a0).toFixed(4));
      const now = a0 > .5 ? Math.round(pos) : -1;
      if (now !== lit) {
        if (lit >= 0) marks.current[lit].removeAttribute('data-on');
        if (now >= 0) marks.current[now].setAttribute('data-on', '');
        lit = now;
      }
      // the lines around the window breathe out as one look gives way to the next, and lean with the pointer
      const breath = Math.sin((pos % 1) * Math.PI);
      rings.current.forEach((ring, i) => {
        const depth = RINGS[i];
        ring.style.opacity = a0.toFixed(3);
        ring.style.transform = `translate3d(${(mx * depth * 9).toFixed(1)}px,${(my * depth * 5 + (1 - a0) * depth * 26).toFixed(1)}px,0) scale(${(1 + breath * depth * .012).toFixed(4)})`;
      });
    });

    return () => { offSize(); offLayout(); offFrame(); el.classList.remove('is-pinned'); };
  }, []);

  /* the list at the side: go to a look */
  const go = i => { const P = plan.current; scrollTo(P.top + (P.Q0 + i * P.STEP + .02) * P.PH); };

  return (
    <section ref={section} id="bridal" className="bridal on-ink relative" data-ground="ink" data-ground-at="1" aria-labelledby="bridal-title">
      {/* the track is as tall as the scrolling the pinned part takes; without script it is only as tall as what is in it */}
      <div className="h-(--run)">
      <div ref={pin} className="br-pin">
        {/* the pale wall around the doorway, with the heading in dark */}
        <div className="br-out in-powder"><Title /></div>

        <div ref={door} className="br-door in-ink">
          <Title real innerRef={title} />

          <div ref={stage} className="br-stage">
            <div className="br-rings" aria-hidden="true">
              {RINGS.map((k, i) => <i key={k} ref={node => { rings.current[i] = node; }} style={{ '--k': k }} />)}
            </div>
            <ol className="br-looks">
              {BRIDAL.looks.map((look, i) => (
                <li key={look.name} className="br-look">
                  <figure ref={node => { figs.current[i] = node; }} className="br-fig arch">
                    <Photo tone={look.tone} label={look.label} src={look.photo} alt={look.alt} imgRef={node => { imgs.current[i] = node; }} />
                  </figure>
                  <div ref={node => { texts.current[i] = node; }} className="br-text">
                    <p className="br-num display text-[length:clamp(19px,1.5vw,26px)] text-gold italic" aria-hidden="true"><span>{NUMERAL[i]}</span></p>
                    <h3 className="br-name display pb-[.14em] leading-[.98] text-champagne italic"><span>{look.name}</span></h3>
                    <p className="br-copy mt-[clamp(6px,1.4vh,16px)] text-[length:clamp(17px,1.25vw,21px)] text-bone max-desk:mx-auto short:mx-0">{look.copy}</p>
                  </div>
                </li>
              ))}
            </ol>

            {/* which look you are on, and a way to another */}
            <ol className="br-index justify-items-end gap-[clamp(10px,2vh,20px)]">
              {BRIDAL.looks.map((look, i) => (
                <li key={look.name} ref={node => { marks.current[i] = node; }} className="relative pr-3">
                  <button type="button" className="tap cursor-pointer text-[13px] font-normal tracking-[.2em] text-soft uppercase hover:text-champagne" onClick={() => go(i)}>{look.name}</button>
                </li>
              ))}
            </ol>
            <div ref={bar} className="br-progress" aria-hidden="true">
              <i className="absolute inset-0 origin-left bg-gold" style={{ transform: 'scaleX(var(--bp, 0))' }} />
              <i className="absolute -top-1 size-[9px] rotate-45 bg-champagne" style={{ left: 'calc(var(--bp, 0) * 100% - 4px)' }} />
            </div>
          </div>
        </div>
      </div>
      </div>

      <div className="br-end in-ink px-(--gutter) pt-[clamp(70px,12vh,150px)] pb-[clamp(90px,15vh,190px)] text-center">
        <Rise text={BRIDAL.end} className="display mx-auto max-w-[24ch] text-[length:clamp(26px,3vw,50px)] leading-[1.16] text-champagne" />
        <Button href="#book" className="mt-[clamp(26px,4.5vh,44px)] max-desk:px-6 max-desk:text-balance">{BRIDAL.cta}</Button>
      </div>
    </section>
  );
}
