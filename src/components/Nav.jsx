/* The bar across the top, and the full-screen menu that replaces its links on a phone.

   The bar slips away while you scroll down and returns the moment you scroll up. Past the hero it
   takes a blurred backing. The menu opens out from the centre of the screen as a diamond. */
import { useEffect, useRef, useState } from 'react';
import { NAV } from '../content.js';
import { S, onFrame, reduced } from '../motion/engine.js';
import { Button, Lotus, cx } from './ui.jsx';

/* a link in the bar: a gold line draws in under it from the left and leaves to the right */
const LINK = cx(
  'relative py-1.5',
  'after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-right after:bg-gold',
  'after:[transform:scaleX(0)] after:[transition:transform_.5s_var(--ease-lux)]',
  'hover:after:origin-left hover:after:[transform:scaleX(1)]',
  'focus-visible:after:origin-left focus-visible:after:[transform:scaleX(1)]',
);
/* one of the two strokes of the menu button: they cross when the menu is open */
const STROKE = 'absolute inset-x-2.5 h-px bg-champagne [transition:transform_.4s_var(--ease-lux),top_.4s_var(--ease-lux)]';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const bar = useRef(null);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);   // stops the page scrolling behind the menu
    S.menuOpen = open;
    if (open) bar.current.removeAttribute('data-hidden');
  }, [open]);

  useEffect(() => {
    const el = bar.current;
    const offFrame = onFrame(({ scrollY, lastY, H, heroH, menuOpen }) => {
      el.toggleAttribute('data-solid', scrollY > heroH - H * 1.2);
      const down = scrollY > lastY + 2, up = scrollY < lastY - 2;
      if (scrollY < H * .5 || up) el.removeAttribute('data-hidden');
      else if (down && !menuOpen) el.setAttribute('data-hidden', '');
    });

    // Links within the page, anywhere on it. The bridal section is taller than it looks,
    // so scroll to where the target actually sits rather than letting the browser jump.
    const go = e => {
      const a = e.target.closest?.('a[href^="#"]');
      const target = a && document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      setOpen(false);
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: reduced ? 'auto' : 'smooth' });
    };
    const key = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('click', go);
    addEventListener('keydown', key);
    return () => { offFrame(); document.removeEventListener('click', go); removeEventListener('keydown', key); };
  }, []);

  return (
    <>
      <header
        ref={bar}
        className={cx(
          'nav fixed inset-x-0 top-0 z-50 flex items-center gap-10 px-[clamp(20px,4vw,56px)] py-[22px]',
          '[transition:transform_.6s_var(--ease-lux),background_.4s,padding_.4s]',
          'data-solid:border-b data-solid:border-gold/14 data-solid:bg-ink/80 data-solid:py-[14px] data-solid:backdrop-blur-[14px]',
          'data-hidden:[transform:translateY(-101%)]',
          'loading:opacity-0 ready:animate-arrive',
        )}
      >
        <a href="#top" aria-label="Aisha Makeover, back to top" className="tap mr-auto flex items-center gap-3 font-caps text-[14px] tracking-[.42em] text-champagne uppercase">
          <Lotus className="w-[30px]" />
          <span>Aisha</span>
        </a>
        <nav aria-label="Main" className="nav-links flex gap-[clamp(20px,2.6vw,44px)] text-[19px] [text-shadow:0_0_14px_var(--color-ink),0_0_4px_var(--color-ink)] max-desk:hidden">
          {NAV.map(link => <a key={link.href} href={link.href} className={LINK}>{link.label}</a>)}
        </nav>
        <Button href="#book" gold className="bg-ink/70 px-[22px] py-[13px] max-desk:hidden">Book a date</Button>
        <button
          type="button"
          className="nav-toggle relative hidden size-11 cursor-pointer max-desk:block"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(was => !was)}
        >
          <i className={cx(STROKE, open ? 'top-[22px] [transform:rotate(45deg)]' : 'top-[18px]')} />
          <i className={cx(STROKE, open ? 'top-[22px] [transform:rotate(-45deg)]' : 'top-[26px]')} />
        </button>
      </header>

      {/* touch-action: a swipe on the open menu does not scroll the page behind it (pinching to zoom still works) */}
      <div
        id="menu"
        aria-hidden={!open}
        className={cx(
          'menu fixed inset-0 z-45 flex touch-pinch-zoom flex-col justify-center gap-2.5 overscroll-contain bg-ink px-7',
          // a phone held sideways has no room for five lines under the bar: two columns, three and two
          'short:grid short:grid-flow-col short:grid-rows-[repeat(3,auto)] short:content-center short:justify-start short:gap-x-[9vw] short:pt-[66px] short:pb-3.5',
          open
            ? 'visible [clip-path:polygon(50%_-60%,160%_50%,50%_160%,-60%_50%)] [transition:clip-path_.8s_var(--ease-lux)]'
            : 'invisible [clip-path:polygon(50%_50%,50%_50%,50%_50%,50%_50%)] [transition:clip-path_.8s_var(--ease-lux),visibility_0s_.8s]',
        )}
      >
        {[...NAV, { href: '#book', label: 'Book a date' }].map(link => (
          // the size follows the screen's height, so all five fit on a short screen; a pressed link turns gold
          <a key={link.href} href={link.href} className="text-[length:clamp(24px,9vh,44px)] leading-[1.25] font-light text-champagne [transition:color_.2s] short:text-[length:clamp(24px,min(13svh,7vw),44px)] touch:active:text-gold">{link.label}</a>
        ))}
      </div>
    </>
  );
}
