/* The footer: the name as it is on the card, very large, inside a last arch drawn in the card's double gold line.
   The arch draws from its crown down both sides as you reach it and each letter rises into place; then the
   tagline and the practical lines. Everything inside the arch is sized from the arch's own width (cqw).
   On a phone the footer leaves room for the button at the foot of the screen. */
import { CONTACT, HERO, NAV } from '../content.js';
import { Lotus, Rule, cx, useArrive } from './ui.jsx';

const LINK = 'tap hover:text-champagne touch:active:text-champagne [transition:color_.3s]';

export default function Footer() {
  const arch = useArrive({ at: .86 }), word = useArrive({ at: .96 });

  return (
    <footer className="on-ink relative overflow-x-clip pt-[clamp(64px,12vh,140px)] pb-[26px] text-center max-desk:pb-[calc(78px+env(safe-area-inset-bottom))] short:pb-[26px]" data-ground="ink">
      <div className="measure">
        <div ref={arch} className="foot-arch mx-auto pt-[max(30px,6.2cqw)] pb-[max(26px,5cqw)] short:max-w-[150svh]">
          {/* the arch itself: two lines and a diamond on the crown */}
          <span className="foot-arch-line" aria-hidden="true" /><i className="foot-arch-key" aria-hidden="true" />
          <Lotus draw className="mx-auto w-[max(36px,5.4cqw)]" />
          {/* pointer-events-none: the letters' glyphs hang below their own line and would otherwise swallow clicks on what follows */}
          <div ref={word} className="foot-word display pointer-events-none mt-[max(14px,2.5cqw)] overflow-hidden pb-[.06em] pl-[.2em] text-[length:19.4cqw] leading-[.92] font-medium tracking-[.2em] whitespace-nowrap" aria-hidden="true">
            {[...'AISHA'].map((letter, i) => <span key={i} className="foil" style={{ '--i': i }}>{letter}</span>)}
          </div>
          <Rule className="mt-[max(8px,1.4cqw)] [--rule:max(44px,14cqw)]" />
          <p className="mt-[max(8px,1.2cqw)] pl-[.62em] text-[length:max(11px,1.7cqw)] font-normal tracking-[.62em] text-bone uppercase">Makeover</p>
        </div>
        <p className="display mt-[clamp(30px,5.5vh,56px)] text-[length:clamp(20px,1.9vw,30px)] text-gold italic">{HERO.tagline}</p>

        <nav aria-label="Footer" className="mt-[clamp(30px,6vh,64px)] flex flex-wrap justify-center gap-x-[clamp(22px,3.4vw,52px)] gap-y-3 text-[13px] font-normal tracking-[.2em] text-soft uppercase">
          {NAV.map(link => <a key={link.href} href={link.href} className={LINK}>{link.label}</a>)}
          <a href="#book" className={LINK}>Request a date</a>
        </nav>

        <div className={cx(
          'mt-[clamp(30px,6vh,64px)] flex items-center justify-between gap-5 border-t border-hair pt-6 text-[15px] text-soft',
          'max-[560px]:flex-wrap max-[560px]:justify-center max-[560px]:gap-x-10 max-[560px]:gap-y-3.5',
        )}>
          <span className="max-[560px]:order-last max-[560px]:w-full">© 2026 Aisha Makeover</span>
          <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className={LINK}>Instagram</a>
          <a href="#top" className={LINK}>Back to top</a>
        </div>
      </div>
    </footer>
  );
}
