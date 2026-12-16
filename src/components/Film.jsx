/* Film and media: the lights go down.

   The pitch on the left stays put while the credits come up on the right, each under a line that is
   drawn across as it arrives. Behind them a lens turns as you scroll: its focus ring one way, its
   distance scale the other, and the blades of its iris open. Below, a strip of the kinds of work
   runs sideways, and runs faster the faster you scroll. */
import { Fragment, useEffect, useRef } from 'react';
import { FILM } from '../content.js';
import { arrive, docTop, onFrame, onLayout, reduced, touch } from '../motion/engine.js';
import { LEDE, Rise, TITLE, cx } from './ui.jsx';

/* the lens, drawn in a square 1000 units across */
const TICKS = Array.from({ length: 120 }, (_, i) => i * 3);
const SCALE = ['0.3', '0.5', '0.7', '1', '1.5', '2', '3', '5', '10', '∞'];
const BLADES = Array.from({ length: 8 }, (_, i) => i * 45);

function Lens() {
  const el = useRef(null), ring = useRef(null), scale = useRef(null), iris = useRef(null);

  useEffect(() => {
    if (reduced) return;
    let top = 0, height = 1, was = null;
    const offLayout = onLayout(() => { top = docTop(el.current); height = el.current.offsetHeight; });
    const offFrame = onFrame(({ H, scrollY }) => {
      const y = top - scrollY;
      if (y > H + 100 || y + height < -100) return;   // off screen
      const turn = ((H - y) * .045).toFixed(2);
      if (turn === was) return;
      was = turn;
      ring.current.style.transform = `rotate(${turn}deg)`;
      scale.current.style.transform = `rotate(${(-turn * .62).toFixed(2)}deg)`;
      // the iris: eight straight blades, each a line that stands off the centre; the further off, the wider the opening
      const open = 70 + (Math.sin(turn * .05) * .5 + .5) * 150;
      iris.current.style.setProperty('--open', open.toFixed(1) + 'px');
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <svg ref={el} className="lens pointer-events-none absolute top-[clamp(40px,9vh,120px)] right-[-16vw] aspect-square w-[min(78vh,62vw)] opacity-55 max-desk:right-[-34vw] max-desk:w-[110vw] max-desk:opacity-30" viewBox="-500 -500 1000 1000" aria-hidden="true">
      <circle r="496" strokeOpacity=".5" />
      <g ref={ring} className="[transform-box:fill-box] origin-center">
        <circle r="470" strokeOpacity=".28" />
        {TICKS.map(a => <line key={a} x1="0" y1={a % 15 ? -470 : -486} x2="0" y2="-452" transform={`rotate(${a})`} strokeOpacity={a % 15 ? .4 : .9} />)}
      </g>
      <g ref={scale} className="[transform-box:fill-box] origin-center">
        <circle r="408" strokeOpacity=".5" />
        <circle r="356" strokeOpacity=".22" />
        {SCALE.map((mark, i) => (
          <text key={mark} transform={`rotate(${i * 36}) translate(0 -372)`} textAnchor="middle" fill="#e0b64a" fillOpacity=".8" fontSize="22" letterSpacing="2" style={{ fontFamily: 'var(--font-sans)' }}>{mark}</text>
        ))}
      </g>
      <circle r="300" strokeOpacity=".6" />
      <g ref={iris} style={{ '--open': '120px' }}>
        {BLADES.map(a => (
          <g key={a} transform={`rotate(${a})`}>
            <line x1="-300" y1="0" x2="300" y2="0" strokeOpacity=".55" style={{ transform: 'translateY(var(--open))', transition: 'transform .2s linear' }} />
          </g>
        ))}
      </g>
    </svg>
  );
}

function Credit({ credit }) {
  const ref = useRef(null);
  useEffect(() => arrive(ref.current, { at: .9 }), []);
  return (
    <div ref={ref} className="credit py-[clamp(18px,3vh,32px)]">
      <dt className="mb-1 text-[15px] tracking-[.04em] text-soft">{credit.role}</dt>
      <dd className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
        <span className="display text-[length:clamp(26px,2.7vw,44px)] leading-[1.08] text-champagne">{credit.title}</span>
        <small className="text-[15px] whitespace-nowrap text-soft">{credit.note}</small>
      </dd>
    </div>
  );
}

export default function Film() {
  const strip = useRef(null);

  useEffect(() => {
    if (reduced) return;
    const track = strip.current;
    let x = 0, half = 1, stripTop = 0, stripH = 0;
    const offLayout = onLayout(() => {
      stripTop = docTop(track); stripH = track.offsetHeight;
      // the strip holds its items twice; half its width is one full set
      half = Math.max(1, track.scrollWidth / 2 + parseFloat(getComputedStyle(track).columnGap || 0) / 2);
    });
    const offFrame = onFrame(({ H, scrollY, vel }) => {
      x -= .6 + Math.abs(vel) * .3;   // scroll speed pushes the strip along
      if (-x >= half) x += half;
      // on a phone the strip keeps its place while it is out of sight, but nothing is written to the page
      const y = stripTop - scrollY;
      if (touch && (y > H + 200 || y + stripH < -200)) return;
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <section id="film" className="on-ink relative overflow-x-clip pt-[clamp(100px,17vh,230px)]" data-ground="ink" aria-labelledby="film-title">
      <Lens />
      <div className="measure relative grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-[clamp(40px,7vw,130px)] max-desk:grid-cols-[1fr]">
        <div className="sticky top-[17vh] max-desk:static">
          <Rise as="h2" id="film-title" text="Film & media" className={cx(TITLE, 'foil-words max-w-[8ch]')} />
          <Rise text={FILM.lede} className={cx(LEDE, 'mt-[clamp(20px,3.6vh,40px)] max-w-[31ch] text-bone')} />
          <p className="mt-[1.1em] max-w-[38ch] text-soft">{FILM.body}</p>
        </div>

        <div>
          <h3 className="caps border-b border-hair pb-5 text-metal">Selected credits</h3>
          <dl>
            {FILM.credits.map(credit => <Credit key={credit.title} credit={credit} />)}
          </dl>
          <p className="mt-5 text-[15px] text-soft italic">{FILM.creditsNote}</p>
        </div>
      </div>

      <div className="relative mt-[clamp(80px,13vh,170px)] overflow-hidden border-y border-hair py-[clamp(16px,2.4vh,28px)]" aria-hidden="true">
        <div ref={strip} className="flex w-max items-center gap-[clamp(28px,3.4vw,60px)] will-change-transform">
          {[...FILM.strip, ...FILM.strip].map((kind, i) => (
            <Fragment key={i}>
              <span className="display text-[length:clamp(34px,4.8vw,84px)] whitespace-nowrap text-transparent italic [-webkit-text-stroke:1px_var(--color-gold)]">{kind}</span>
              <i className="size-2.5 flex-none rotate-45 bg-gold" />
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
