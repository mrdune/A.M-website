/* The footer: the name as it is on the card, very large, each letter rising into place as you reach it,
   then the tagline and the practical lines. On a phone it leaves room for the button at the foot of the screen. */
import { CONTACT, HERO, NAV } from '../content.js';
import { Lotus, Rule, cx, useArrive } from './ui.jsx';

const LINK = 'tap hover:text-champagne touch:active:text-champagne [transition:color_.3s]';

export default function Footer() {
  const word = useArrive({ at: .96 });

  return (
    <footer className="on-ink relative overflow-x-clip pt-[clamp(50px,9vh,110px)] pb-[26px] text-center max-desk:pb-[calc(78px+env(safe-area-inset-bottom))] short:pb-[26px]" data-ground="ink">
      <div className="measure border-t border-hair pt-[clamp(50px,9vh,110px)]">
        <Lotus draw className="mx-auto w-[clamp(44px,4vw,64px)]" />
        {/* pointer-events-none: the letters' glyphs hang below their own line and would otherwise swallow clicks on what follows */}
        <div ref={word} className="foot-word display pointer-events-none mt-4 overflow-hidden pb-[.06em] pl-[.2em] text-[length:clamp(56px,19vw,330px)] leading-[.92] font-medium tracking-[.2em] whitespace-nowrap" aria-hidden="true">
          {[...'AISHA'].map((letter, i) => <span key={i} className="foil" style={{ '--i': i }}>{letter}</span>)}
        </div>
        <Rule className="mt-[clamp(8px,2vh,24px)] [--rule:clamp(60px,14vw,220px)]" />
        <p className="mt-[clamp(10px,2vh,20px)] pl-[.62em] text-[length:clamp(12px,1.5vw,22px)] font-normal tracking-[.62em] text-bone uppercase">Makeover</p>
        <p className="display mt-[clamp(26px,5vh,52px)] text-[length:clamp(20px,1.9vw,30px)] text-gold italic">{HERO.tagline}</p>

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
