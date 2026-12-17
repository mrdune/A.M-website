/* 05, film and media: the one dark room on the page, like a screening room.

   The pitch stays put on the left while the credits come up on the right, each on its own row with a fine
   line under it that fills across as the row arrives. Below, the kinds of work run sideways in a strip that
   moves faster the faster you scroll. */
import { Fragment, useEffect, useRef } from 'react';
import { FILM } from '../content.js';
import { docTop, onFrame, onLayout, reduced, touch } from '../motion/engine.js';
import { Fade, LEDE, Label, Rise, SECTION, TITLE, cx, useArrive } from './ui.jsx';

function Credit({ credit, i }) {
  const ref = useArrive({ at: .92 });
  return (
    <div ref={ref} className="credit grid grid-cols-[3.2rem_1fr_auto] items-baseline gap-x-4 gap-y-1 pt-[clamp(18px,2.8vh,28px)] pb-[clamp(16px,2.6vh,26px)] max-desk:grid-cols-[2.4rem_1fr]">
      <span className="text-[14px] tabular-nums text-soft">{String(i + 1).padStart(2, '0')}</span>
      <div>
        <dd className="display text-[length:clamp(24px,2.3vw,38px)] leading-[1.1]">{credit.title}</dd>
        <dt className="mt-1 text-[15px] text-soft">{credit.role}</dt>
      </div>
      <dd className="text-[15px] whitespace-nowrap text-soft max-desk:col-start-2">{credit.note}</dd>
      <span className="credit-bar col-span-full mt-[clamp(14px,2.2vh,22px)]" aria-hidden="true"><i /></span>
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
      half = Math.max(1, track.scrollWidth / 2);   // the strip holds its words twice; half its width is one full set
    });
    const offFrame = onFrame(({ H, scrollY, vel }) => {
      x -= .55 + Math.min(Math.abs(vel), 60) * .28;   // scrolling pushes the strip along
      if (-x >= half) x += half;
      const y = stripTop - scrollY;
      if (touch && (y > H + 200 || y + stripH < -200)) return;   // out of sight on a phone: nothing is written
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <section id="film" className="room overflow-x-clip" data-bar="photo" aria-labelledby="film-title">
      <div className={cx(SECTION, 'grid grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] items-start gap-[clamp(40px,7vw,130px)] max-desk:grid-cols-[1fr]')}>
        <div className="sticky top-[16vh] max-desk:static">
          <Label num="05">Film &amp; media</Label>
          <Rise as="h2" id="film-title" text="The same face on day forty." className={cx(TITLE, 'mt-[clamp(22px,3.4vh,36px)] max-w-[12ch]')} />
          <Fade className="mt-[clamp(22px,4vh,40px)] max-w-[40ch]" wait={120}>
            <p className={LEDE}>{FILM.lede}</p>
            <p className="mt-[1em] text-[length:clamp(16px,1.15vw,18px)] leading-[1.6] text-soft">{FILM.body}</p>
          </Fade>
        </div>

        <div>
          <Fade as="h3" className="flex items-center justify-between border-b border-line pb-4 text-[14px] text-soft">
            <span>Selected credits</span><span className="tabular-nums">{String(FILM.credits.length).padStart(2, '0')}</span>
          </Fade>
          <dl>
            {FILM.credits.map((credit, i) => <Credit key={credit.title} credit={credit} i={i} />)}
          </dl>
          <p className="mt-6 text-[15px] text-soft italic">{FILM.creditsNote}</p>
        </div>
      </div>

      <div className="strip relative overflow-hidden pb-[clamp(70px,12vh,130px)]" aria-hidden="true">
        <div ref={strip} className="flex w-max items-center gap-[clamp(18px,2vw,30px)] will-change-transform">
          {[...FILM.strip, ...FILM.strip].map((kind, i) => (
            <Fragment key={i}>
              <span className="display text-[length:clamp(40px,5.6vw,96px)] leading-[1.15] whitespace-nowrap italic">{kind}</span>
              <svg viewBox="0 0 10 10" className="size-[clamp(10px,1vw,14px)] flex-none text-accent"><path d="M5 0 10 5 5 10 0 5Z" fill="currentColor" /></svg>
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
