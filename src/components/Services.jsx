/* What the artist does: five kinds of work, set out the way a hotel sets out its rooms.

   On a computer the list scrolls past a tall arched window that stays where it is. The row level with
   the middle of the screen is the lit one, and the window changes to its picture, wiped in from below
   (or from above, going back up). A row under the pointer takes over while the pointer is on it.

   On a phone the five are cards in a row you swipe, each with its own window, and a line under the
   row keeps your place. */
import { useEffect, useRef, useState } from 'react';
import { SERVICES } from '../content.js';
import { clamp, docTop, fine, onFrame, onLayout, reduced } from '../motion/engine.js';
import { Photo, Rise, cx } from './ui.jsx';

export default function Services() {
  const list = useRef(null), bar = useRef(null);
  /* which row the window shows, which it showed before (that picture waits underneath until it is covered),
     and which way the list was moving */
  const [view, setView] = useState({ on: 0, was: -1, dir: 'down' });
  const on = useRef(0), hovering = useRef(false);
  const pick = row => {
    if (row === on.current) return;
    on.current = row;
    setView(v => ({ on: row, was: v.on, dir: row > v.on ? 'down' : 'up' }));
  };

  useEffect(() => {
    const el = list.current, rows = [...el.children];
    let mids = [], run = 1;
    /* the row you swipe on a phone: how far along it is, for the line under it */
    const place = () => { bar.current.style.setProperty('--bp', clamp(el.scrollLeft / run).toFixed(4)); };
    const offLayout = onLayout(() => {
      mids = rows.map(row => docTop(row) + row.offsetHeight / 2);
      run = Math.max(1, el.scrollWidth - el.clientWidth);
      place();
    });
    el.addEventListener('scroll', place, { passive: true });
    const offFrame = onFrame(({ W, H, scrollY }) => {
      if (W < 901 || reduced || hovering.current) return;
      const eye = scrollY + H * .5;
      let best = 0;
      mids.forEach((mid, i) => { if (Math.abs(mid - eye) < Math.abs(mids[best] - eye)) best = i; });
      pick(best);
    });
    return () => { offLayout(); offFrame(); el.removeEventListener('scroll', place); };
  }, []);

  const enter = row => { if (fine) { hovering.current = true; pick(row); } };
  const leave = () => { hovering.current = false; };

  return (
    <section id="services" className="on-powder relative pb-[clamp(90px,15vh,200px)]" aria-labelledby="services-title">
      <div className="measure">
        <Rise as="h2" id="services-title" text="One kit, five kinds of day." className="display max-w-[12ch] text-[length:clamp(42px,6.2vw,110px)] text-title" />

        <div className="mt-[clamp(40px,8vh,100px)] grid grid-cols-[minmax(0,.82fr)_minmax(0,1.18fr)] items-start gap-[clamp(40px,7.5vw,140px)] max-desk:block">
          {/* the window: it stays put while the list goes by */}
          <div className="sticky top-[calc(50vh-min(36vh,27vw))] grid justify-items-center pt-5 max-desk:hidden" aria-hidden="true">
            <div className="arch-frame aspect-[3/4] w-[min(54vh,100%)]">
              <div className="arch ph relative size-full" data-tone={SERVICES[view.on].tone} data-dir={view.dir}>
                {SERVICES.map((service, i) => (
                  <img key={service.name} src={service.photo} alt="" loading="lazy" decoding="async" className={cx('sv-img', i === view.on && 'is-on', i === view.was && 'was-on')} />
                ))}
              </div>
            </div>
          </div>

          {/* overscroll: on a phone a swipe past either end of the row stays in the row, and is not taken as "go back a page" */}
          <ul
            ref={list}
            className={cx(
              'border-b border-hair',
              'max-desk:-mx-(--gutter) max-desk:flex max-desk:snap-x max-desk:snap-mandatory max-desk:gap-5 max-desk:overflow-x-auto max-desk:overscroll-x-contain max-desk:border-0 max-desk:px-(--gutter) max-desk:pb-2',
              'max-desk:[scrollbar-width:none] max-desk:[&::-webkit-scrollbar]:hidden',
            )}
            onPointerLeave={leave}
          >
            {SERVICES.map((service, row) => (
              <li
                key={service.name}
                className={cx('sv-row border-t border-hair max-desk:w-[min(74vw,340px)] max-desk:flex-none max-desk:snap-center max-desk:border-0 short:w-[min(34vw,300px)]', row === view.on && 'is-on')}
              >
                <a href={service.href} className="group relative block py-[clamp(26px,4.4vh,54px)] max-desk:py-0" onPointerEnter={() => enter(row)} onFocus={() => pick(row)}>
                  {/* a phone's card has its own window */}
                  <div className="arch-frame mx-[18px] mt-[18px] mb-6 hidden aspect-[3/4] max-desk:block">
                    <Photo tone={service.tone} src={service.photo} className="arch" />
                  </div>
                  <h3 className="sv-name display text-[length:clamp(46px,5.6vw,96px)] text-title max-desk:text-center max-desk:text-[length:clamp(36px,10vw,48px)]">{service.name}</h3>
                  <div className="mt-[clamp(10px,1.6vh,20px)] flex items-end justify-between gap-8 max-desk:mt-2.5 max-desk:flex-col max-desk:items-center max-desk:gap-4 max-desk:text-center">
                    <p className="max-w-[36ch] text-soft max-desk:max-w-[30ch]">{service.copy}</p>
                    <span className="more flex-none">{service.more}</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
          {/* phones: where you are in the row */}
          <div ref={bar} className="relative mx-auto mt-9 hidden h-px w-[min(60vw,260px)] bg-hair max-desk:block" aria-hidden="true">
            <i className="absolute inset-0 origin-left bg-metal" style={{ transform: 'scaleX(calc(.2 + var(--bp, 0) * .8))' }} />
          </div>
        </div>
      </div>
    </section>
  );
}
