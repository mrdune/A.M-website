/* The footer: a warm panel with the name and the lotus, the ways to get in touch, where the artist works and
   the pages; then the name once more, as wide as the page, its letters rising one after another as you reach
   the foot. The letters are drawn at the typeface's largest optical size on every screen, so the name keeps its
   proportions and fills the column exactly. */
import { CONTACT, HERO } from '../content.js';
import { SECTIONS } from './Nav.jsx';
import { Lotus, cx, useArrive } from './ui.jsx';

const HEAD = 'mb-4 text-[13.5px] text-soft';
const LINK = 'link-line tap w-fit';
const NAME = 'Aisha Makeover';

export default function Footer() {
  const word = useArrive({ at: .98 });

  return (
    <footer className="foot overflow-x-clip pt-[clamp(70px,12vh,130px)] pb-[calc(26px+env(safe-area-inset-bottom,0px))]" data-bar="paper">
      <div className="measure">
        <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] gap-x-[clamp(24px,4vw,64px)] gap-y-12 max-desk:grid-cols-[1fr_1fr]">
          <div className="max-desk:col-span-full">
            <Lotus className="w-[46px] text-accent" />
            <p className="display mt-5 text-[length:clamp(30px,2.6vw,42px)]">{NAME}</p>
            <p className="mt-3 max-w-[30ch] text-[16px] leading-[1.55] text-soft">{HERO.line}</p>
          </div>
          <div>
            <p className={HEAD}>Contact</p>
            <div className="grid gap-2 text-[16.5px] max-desk:gap-4">
              <a href={`tel:${CONTACT.tel}`} className={LINK}>{CONTACT.phone}</a>
              <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className={LINK}>{CONTACT.instagram}</a>
              <a href={`mailto:${CONTACT.email}`} className={LINK}>{CONTACT.email}</a>
            </div>
          </div>
          <div>
            <p className={HEAD}>Where</p>
            <p className="text-[16.5px]">{CONTACT.place}</p>
            <p className="mt-2 max-w-[26ch] text-[15.5px] leading-[1.5] text-soft">{CONTACT.travel}</p>
          </div>
          <nav aria-label="Footer" className="max-desk:col-span-full">
            <p className={HEAD}>On this page</p>
            <ul className="grid gap-2 text-[16.5px] max-desk:grid-cols-2 max-desk:gap-y-4">
              {SECTIONS.map(link => <li key={link.href}><a href={link.href} className={LINK}>{link.label}</a></li>)}
            </ul>
          </nav>
        </div>

        {/* the name, as wide as the page (sized from the column's width: cqw) */}
        <div className="@container mt-[clamp(56px,10vh,110px)]">
          <div ref={word} className="foot-word display overflow-hidden pb-[.04em] text-center text-[length:17.6cqw] leading-[.86] tracking-[-.045em] [font-variation-settings:'opsz'_144] whitespace-nowrap text-accent" aria-hidden="true">
            {[...NAME].map((letter, i) => <span key={i} style={{ '--i': i }}>{letter === ' ' ? '\u00a0' : letter}</span>)}
          </div>
        </div>

        <div className={cx('mt-[clamp(18px,3vh,30px)] flex items-center justify-between gap-5 border-t border-line pt-5 text-[14.5px] text-soft', 'max-[560px]:flex-wrap max-[560px]:justify-center max-[560px]:gap-x-10 max-[560px]:gap-y-3')}>
          <span className="max-[560px]:order-last max-[560px]:w-full max-[560px]:text-center">© 2026 {NAME}</span>
          <p className="display text-[17px] italic max-[560px]:w-full max-[560px]:text-center">{HERO.tagline}</p>
          <a href="#top" className={LINK}>Back to top</a>
        </div>
      </div>
    </footer>
  );
}
