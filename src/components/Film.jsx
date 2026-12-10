/* Film and media: the pitch on the left stays put while the credits scroll past on the right.

   The credit at eye level is lit and the others step back. Below, a strip of the kinds of work
   runs sideways, and runs faster the faster you scroll. */
import { Fragment, useEffect, useRef } from 'react';
import { FILM } from '../content.js';
import { clamp, docTop, lerp, onFrame, onLayout, reduced, touch } from '../motion/engine.js';
import { Chapter, LEDE, cx } from './ui.jsx';

/* --o is how lit a credit is (1 at eye level); the dimmer it is, the further it sits to the right */
const LIT = { opacity: 'var(--o, 1)' };
const SHIFTED = { transform: 'translateX(calc((1 - var(--o, 1)) * var(--shift, 40px)))' };

export default function Film() {
  const rows = useRef([]), strip = useRef(null);

  useEffect(() => {
    if (reduced) return;
    const credits = rows.current, track = strip.current;
    let mids = [], x = 0, half = 1, stripTop = 0, stripH = 0;
    const offLayout = onLayout(() => {
      mids = credits.map(row => docTop(row) + row.offsetHeight / 2);
      stripTop = docTop(track); stripH = track.offsetHeight;
      // the strip holds its items twice; half its width is one full set
      half = Math.max(1, track.scrollWidth / 2 + parseFloat(getComputedStyle(track).columnGap || 0) / 2);
    });
    const offFrame = onFrame(({ H, scrollY, vel }) => {
      mids.forEach((mid, i) => {
        const y = mid - scrollY;
        if (y < -120 || y > H + 120) return;
        credits[i].style.setProperty('--o', lerp(1, .42, clamp(Math.abs(y - H * .5) / (H * .34))).toFixed(3));
      });
      x -= .7 + Math.abs(vel) * .35;   // scroll speed pushes the strip along
      if (-x >= half) x += half;
      // On a phone the strip keeps running while it is out of sight, but nothing is written to the page: one
      // less thing to do in every frame. (A computer is left writing it, so its text is drawn exactly as before.)
      const y = stripTop - scrollY;
      if (touch && (y > H + 200 || y + stripH < -200)) return;
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <section
      id="film"
      className="film relative bg-[radial-gradient(70%_50%_at_80%_30%,rgba(224,182,74,.07),transparent_70%)] pt-[clamp(90px,14vh,200px)]"
      aria-labelledby="film-title"
    >
      <div className="measure grid grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] items-start gap-[clamp(40px,7vw,130px)] max-desk:grid-cols-[1fr]">
        <div className="sticky top-[18vh] max-desk:static">
          <Chapter id="film-title" className="text-[length:clamp(60px,9vw,170px)] leading-[.9] tracking-[-.025em]">
            Film <span className="italic">&amp;</span> media
          </Chapter>
          <p className={cx(LEDE, 'mt-[.8em] max-w-[28ch]')}>{FILM.lede}</p>
          <p className="mt-[1em] max-w-[38ch] text-mute">{FILM.body}</p>
        </div>

        <div className="max-desk:[--shift:14px]">
          <h3 className="border-b border-line pb-[22px] font-caps text-[12px] font-normal tracking-[.3em] text-gold uppercase">Selected credits</h3>
          <dl>
            {FILM.credits.map((credit, i) => (
              <div key={credit.title} ref={node => { rows.current[i] = node; }} className="border-b border-gold/14 py-[clamp(20px,3.2vh,36px)]">
                <dt className="mb-0.5 text-[19px] text-mute italic" style={{ ...LIT, ...SHIFTED }}>{credit.role}</dt>
                <dd className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 text-[length:clamp(28px,2.9vw,48px)] leading-[1.1] text-champagne" style={LIT}>
                  <span className="block" style={SHIFTED}>{credit.title}</span>
                  <small className="text-[17px] whitespace-nowrap text-mute italic">{credit.note}</small>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[16px] text-mute italic">{FILM.creditsNote}</p>
        </div>
      </div>

      <div className="marquee mt-[clamp(80px,12vh,160px)] overflow-hidden border-y border-line py-[clamp(18px,2.6vh,30px)]" aria-hidden="true">
        <div ref={strip} className="flex w-max items-center gap-[clamp(28px,3.4vw,60px)] will-change-transform">
          {[...FILM.strip, ...FILM.strip].map((kind, i) => (
            <Fragment key={i}>
              <span className="text-[length:clamp(34px,4.6vw,78px)] font-light whitespace-nowrap text-transparent italic [-webkit-text-stroke:1px_var(--color-gold)]">{kind}</span>
              <i className="size-3 flex-none rotate-45 bg-gold" />
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
