/* The bar across the top, the menu behind it, and on a phone the bar that stays at the foot of the screen.

   The bar is clear over the full-screen photographs, with pale words; over the paper it turns to the paper's
   colour, frosted, with the theme's ink. It holds the day and night switch, the way to the booking form and
   the menu: a dark sheet let down from the top, with the sections in large type and a picture beside them. */
import { useEffect, useRef, useState } from 'react';
import { CONTACT, SERVICES, BRIDAL, SHOOT, BOOKING, HERO } from '../content.js';
import { S, docTop, onFrame, onLayout, scrollTo, theme } from '../motion/engine.js';
import { Pill, cx } from './ui.jsx';

/* the sections, in order, and the picture the menu shows beside each */
export const SECTIONS = [
  { href: '#artist', label: 'The artist', photo: HERO.portrait.photo },
  { href: '#services', label: 'Services', photo: SERVICES[4].photo },
  { href: '#bridal', label: 'Bridal', photo: BRIDAL.looks[3].photo },
  { href: '#photoshoot', label: 'Photoshoot', photo: SHOOT.shots[0].photo },
  { href: '#film', label: 'Film & media', photo: SERVICES[2].photo },
  { href: '#process', label: 'How it works', photo: BRIDAL.looks[0].photo },
  { href: '#words', label: 'Kind words', photo: BRIDAL.looks[4].photo },
  { href: '#book', label: 'Request a date', photo: BOOKING.photo.tall },
];
const num = i => String(i + 1).padStart(2, '0');

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [armed, setArmed] = useState(false);   // the menu's pictures are fetched the first time it opens
  const [shown, setShown] = useState(0);
  const [mode, setMode] = useState('day');
  const bar = useRef(null), dock = useRef(null), menuButton = useRef(null);

  useEffect(() => { setMode(theme()); }, []);
  useEffect(() => {
    document.body.classList.toggle('menu-open', open);   // stops the page scrolling behind the menu
    S.menuOpen = open;
    if (open) setArmed(true);
  }, [open]);

  useEffect(() => {
    const el = bar.current;
    let bookTop = 1e9, kind = '';
    const offLayout = onLayout(() => { const book = document.getElementById('book'); if (book) bookTop = docTop(book); });
    const offFrame = onFrame(({ scrollY, H, heroH, menuOpen, bar: under }) => {
      const now = menuOpen ? 'photo' : under;
      if (now !== kind) { kind = now; el.dataset.over = now; }
      // the phone's bar: from the end of the opening until the booking form comes up the screen
      dock.current.toggleAttribute('data-on', !menuOpen && scrollY > heroH - H * .6 && scrollY < bookTop - H * .7);
    });

    // Links within the page, anywhere on it: glide to the section rather than jump.
    const go = e => {
      const a = e.target.closest?.('a[href^="#"]');
      const target = a && document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      setOpen(false);
      scrollTo(target.id === 'top' ? 0 : target);
    };
    const key = e => { if (e.key === 'Escape') { setOpen(was => { if (was) menuButton.current?.focus(); return false; }); } };
    document.addEventListener('click', go);
    addEventListener('keydown', key);
    return () => { offLayout(); offFrame(); document.removeEventListener('click', go); removeEventListener('keydown', key); };
  }, []);

  /* the new colours spread from the switch itself */
  const flip = e => {
    const b = e.currentTarget.getBoundingClientRect();
    setMode(theme(mode === 'day' ? 'night' : 'day', { x: b.left + b.width / 2, y: b.top + b.height / 2 }));
  };

  return (
    <>
      <header ref={bar} data-over="photo" className="nav fixed inset-x-0 top-0 z-50">
        <div className="flex h-[76px] items-center justify-between gap-6 px-[clamp(18px,3.3vw,48px)] max-desk:h-[62px]">
          <a href="#top" className="nav-mark tap display text-[length:clamp(21px,1.75vw,27px)] tracking-[-.01em] whitespace-nowrap" aria-label="Aisha Makeover, back to top">
            Aisha Makeover
          </a>
          <div className="flex items-center gap-[clamp(10px,1.7vw,26px)]">
            <button type="button" className="mode flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2.5 text-[15px]" onClick={flip} aria-pressed={mode === 'night'} aria-label="Switch between day and night">
              <span className={cx('mode-dot', mode === 'night' && 'is-night')} aria-hidden="true"><i /></span>
              <span className="max-desk:hidden" aria-hidden="true">{mode === 'night' ? 'Night' : 'Day'}</span>
            </button>
            <Pill href="#book" kind="bar" className="max-desk:hidden">Request a date</Pill>
            <button
              ref={menuButton}
              type="button"
              className="menu-button flex h-11 cursor-pointer items-center gap-3 text-[15px]"
              aria-expanded={open}
              aria-controls="menu"
              onClick={() => setOpen(was => !was)}
            >
              {/* on the narrowest phones the word is left to screen readers, so the name fits beside it */}
              <span className="pill-text max-[359px]:sr-only" data-text={open ? 'Close' : 'Menu'}>{open ? 'Close' : 'Menu'}</span>
              <span className={cx('burger', open && 'is-open')} aria-hidden="true"><i /><i /></span>
            </button>
          </div>
        </div>
      </header>

      {/* touch-action: a swipe on the open menu does not scroll the page behind it (pinching to zoom still works) */}
      <div id="menu" inert={!open} data-lenis-prevent className={cx('menu fixed inset-0 z-45 overflow-y-auto overscroll-contain touch-pinch-zoom', open && 'is-open')}>
        <div className="measure grid min-h-full grid-cols-[1.15fr_.85fr] items-center gap-10 pt-[clamp(90px,14vh,140px)] pb-[clamp(20px,4vh,40px)] max-desk:grid-cols-[1fr]">
          <nav aria-label="Main" className="grid justify-items-start">
            {SECTIONS.map((link, i) => (
              <a
                key={link.href}
                href={link.href}
                className={cx('menu-link group flex items-baseline gap-4 py-[.04em] max-desk:py-1', i === shown && 'is-shown')}
                onPointerEnter={() => setShown(i)}
                onFocus={() => setShown(i)}
                style={{ '--i': i }}
              >
                <span className="w-7 text-[13px] tabular-nums opacity-60">{num(i)}</span>
                <span className="w"><span className="wi display text-[length:clamp(34px,min(5.2vw,7.4vh),78px)] leading-[1.08]">{link.label}</span></span>
              </a>
            ))}
          </nav>
          <div className="menu-photo-wrap justify-self-center max-desk:hidden" aria-hidden="true">
            <div className="menu-photo ph relative h-[min(64vh,600px)] aspect-[4/5] overflow-hidden rounded-[28px]" data-tone="rose">
              {armed && SECTIONS.map((link, i) => (
                <img key={link.href} src={link.photo} alt="" decoding="async" className={cx(i === shown && 'is-on')} />
              ))}
            </div>
          </div>
          <div className="menu-foot col-span-full flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-white/15 pt-5 text-[15px] text-[#d9c8b4]">
            <a href={`tel:${CONTACT.tel}`} className="tap hover:text-white">{CONTACT.phone}</a>
            <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className="tap hover:text-white">{CONTACT.instagram}</a>
            <a href={`mailto:${CONTACT.email}`} className="tap hover:text-white">{CONTACT.email}</a>
          </div>
        </div>
      </div>

      {/* phones: the way to the booking form stays in reach */}
      <div ref={dock} className="dock fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 hidden items-center justify-between gap-3 rounded-[22px] py-2.5 pr-2.5 pl-5 max-desk:flex">
        <div className="leading-tight">
          <p className="display text-[19px] whitespace-nowrap max-[380px]:text-[16px]">Aisha Makeover</p>
          <p className="text-[12.5px] opacity-70">Makeup artist</p>
        </div>
        <Pill href="#book" kind="fill" className="h-12 px-6 max-[380px]:px-4">Request a date</Pill>
      </div>
    </>
  );
}
