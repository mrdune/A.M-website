/* The bar across the top, the menu behind it, and on a phone the button that stays at the foot of the screen.

   The bar is clear over the opening photograph. Further down it takes the colour of the room it is in
   (dark words on the pale ground, pale words on the dark ones), slips away while you scroll down and returns
   the moment you scroll up. The menu is a dark sheet let down from the top, with the links rising into it. */
import { useEffect, useRef, useState } from 'react';
import { CONTACT, NAV, SERVICES } from '../content.js';
import { S, docTop, onFrame, onLayout, scrollTo } from '../motion/engine.js';
import { Button, cx } from './ui.jsx';

const LINKS = [...NAV, { href: '#book', label: 'Request a date' }];
/* the picture the menu shows beside each link */
const PICTURE = { '#bridal': 0, '#photoshoot': 1, '#film': 2, '#process': 3, '#book': 4 };
const CONTACT_LINK = 'tap [transition:color_.3s] hover:text-champagne touch:active:text-champagne';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [armed, setArmed] = useState(false);   // the menu's pictures are fetched the first time it opens
  const [shown, setShown] = useState(0);
  const bar = useRef(null), dock = useRef(null);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);   // stops the page scrolling behind the menu
    S.menuOpen = open;
    if (open) { bar.current.removeAttribute('data-hidden'); setArmed(true); }
  }, [open]);

  useEffect(() => {
    const el = bar.current;
    let bookTop = 1e9, tone = '';
    const offLayout = onLayout(() => { const book = document.getElementById('book'); if (book) bookTop = docTop(book); });
    const offFrame = onFrame(({ scrollY, lastY, H, heroH, menuOpen, tone: ground }) => {
      el.toggleAttribute('data-solid', scrollY > 24);
      const now = ground === 'powder' ? 'powder' : 'ink';
      if (now !== tone) { tone = now; el.dataset.tone = now; }
      // away while the opening draws back (the name is written large over the window then), and while you scroll down
      const down = scrollY > lastY + 2, up = scrollY < lastY - 2, opening = scrollY > H * .3 && scrollY < heroH - H * .2;
      if (menuOpen || scrollY <= H * .3 || (up && !opening)) el.removeAttribute('data-hidden');
      else if (opening || down) el.setAttribute('data-hidden', '');
      // the phone's button: from the end of the opening until the booking form comes up the screen
      dock.current.toggleAttribute('data-on', !menuOpen && scrollY > heroH - H * .5 && scrollY < bookTop - H * .75);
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
    const key = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('click', go);
    addEventListener('keydown', key);
    return () => { offLayout(); offFrame(); document.removeEventListener('click', go); removeEventListener('keydown', key); };
  }, []);

  return (
    <>
      <header
        ref={bar}
        className="nav fixed inset-x-0 top-0 z-50 grid grid-cols-[1fr_auto_1fr] items-center gap-5 px-[clamp(18px,3.4vw,52px)] py-[22px] data-solid:py-[13px] max-desk:py-4 max-desk:data-solid:py-2.5"
      >
        <button
          type="button"
          className="group -ml-2 flex h-11 cursor-pointer items-center gap-3.5 justify-self-start px-2 text-fg"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(was => !was)}
        >
          <span className="burger relative block h-[15px] w-[26px]"><i /><i /></span>
          <span className="caps max-desk:hidden" aria-hidden="true">{open ? 'Close' : 'Menu'}</span>
        </button>

        <a href="#top" aria-label="Aisha Makeover, back to top" className="tap grid justify-items-center gap-[5px] text-center leading-none">
          <span className="font-display text-[length:clamp(19px,1.7vw,25px)] font-medium tracking-[.34em] pl-[.34em] text-title [font-variation-settings:'opsz'_20]">AISHA</span>
          <span className="text-[length:clamp(8px,.62vw,9.5px)] font-normal tracking-[.62em] pl-[.62em] text-metal uppercase">Makeover</span>
        </a>

        <Button href="#book" className="justify-self-end px-[22px] py-[13px] max-desk:hidden">Request a date</Button>
      </header>

      {/* touch-action: a swipe on the open menu does not scroll the page behind it (pinching to zoom still works) */}
      <div
        id="menu"
        inert={!open}
        data-lenis-prevent
        className={cx(
          'menu on-ink solid fixed inset-0 z-45 grid touch-pinch-zoom grid-cols-[1.1fr_.9fr] overflow-y-auto overscroll-contain',
          'max-desk:grid-cols-[1fr]',
          open && 'is-open',
        )}
      >
        <div className="flex min-h-full flex-col justify-between px-[clamp(22px,7vw,120px)] pt-[clamp(96px,17vh,170px)] pb-[clamp(24px,5vh,52px)] short:pt-[76px]">
          <nav aria-label="Main" className="grid justify-items-start gap-[clamp(2px,1vh,12px)] short:grid-flow-col short:grid-rows-[repeat(3,auto)] short:gap-x-[8vw]">
            {LINKS.map((link, i) => (
              <a
                key={link.href}
                href={link.href}
                className="menu-link display py-[.08em] text-[length:clamp(34px,min(6vw,8.6vh),84px)] text-champagne [transition:color_.4s] hover:text-gold touch:active:text-gold short:text-[length:clamp(24px,min(12svh,6vw),40px)]"
                onPointerEnter={() => setShown(PICTURE[link.href] ?? 0)}
                onFocus={() => setShown(PICTURE[link.href] ?? 0)}
              >
                <span className="w"><span className="wi" style={{ '--i': i }}>{link.label}</span></span>
              </a>
            ))}
          </nav>
          <div className="menu-fade mt-10 flex flex-wrap items-center gap-x-9 gap-y-2 border-t border-hair pt-5 text-[16px] text-soft short:mt-4 short:pt-3">
            <a href={`tel:${CONTACT.tel}`} className={CONTACT_LINK}>{CONTACT.phone}</a>
            <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className={CONTACT_LINK}>{CONTACT.instagram}</a>
            <a href={`mailto:${CONTACT.email}`} className={CONTACT_LINK}>{CONTACT.email}</a>
          </div>
        </div>

        {/* beside the links, the picture for the one under the pointer, in an arched window */}
        <div className="menu-fade grid place-items-center pt-[10vh] pr-[clamp(22px,7vw,120px)] max-desk:hidden" aria-hidden="true">
          <div className="arch-frame h-[min(64vh,620px)] aspect-[3/4]">
            <div className="arch menu-photo ph relative size-full" data-tone="hero">
              {armed && SERVICES.map((service, i) => (
                <img key={service.name} src={service.photo} alt="" decoding="async" className={cx(i === shown && 'is-on')} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* phones: the way to the booking form stays in reach */}
      <a
        ref={dock}
        href="#book"
        className="dock caps fixed inset-x-0 bottom-0 z-40 box-content hidden h-[50px] items-center justify-center gap-3.5 border-t border-gold/60 bg-ink pb-[env(safe-area-inset-bottom)] text-champagne max-desk:flex short:hidden touch:active:text-gold"
      >
        <i className="size-[6px] rotate-45 bg-gold" aria-hidden="true" />
        Request a date
        <i className="size-[6px] rotate-45 bg-gold" aria-hidden="true" />
      </a>
    </>
  );
}
