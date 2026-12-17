/* 01, the artist: the statement in large type, a few plain words under it, a portrait in a rounded frame
   that drifts against the scroll, and a row of figures that count up as they arrive. */
import { useRef } from 'react';
import { CONTACT, FIGURES, HERO } from '../content.js';
import { Count, Fade, Label, Photo, Rise, SECTION, cx, useDrift } from './ui.jsx';

export default function Artist() {
  const inner = useRef(null);
  useDrift(inner, -.06);

  return (
    <section id="artist" className="paper" data-bar="paper" aria-labelledby="artist-title">
      <div className={SECTION}>
        <div className="grid grid-cols-[1.12fr_.88fr] items-start gap-[clamp(40px,7vw,120px)] max-desk:grid-cols-[1fr]">
          <div>
            <Label num="01">The artist</Label>
            <Rise as="h2" id="artist-title" text={HERO.statement} className="display mt-[clamp(26px,4vh,44px)] text-[length:clamp(34px,3.7vw,62px)] leading-[1.08] tracking-[-.02em]" />
            <Fade className="mt-[clamp(24px,4vh,40px)] max-w-[46ch] text-[length:clamp(17px,1.25vw,20px)] leading-[1.6] text-soft" wait={150}>
              <p className="display mb-2 text-[length:clamp(20px,1.6vw,25px)] text-ink italic">{HERO.tagline}</p>
              <p>{HERO.line} {CONTACT.travel}</p>
            </Fade>
          </div>
          <Fade className="settle overflow-hidden rounded-[28px] max-desk:order-first max-desk:mx-auto max-desk:w-full max-desk:max-w-[520px]" wait={100}>
            <div className="aspect-[4/5] overflow-hidden">
              <div ref={inner} className="size-full">
                <Photo tone="amber" src={HERO.portrait.photo} alt={HERO.portrait.alt} className="size-full" sizes="(min-width: 901px) 40vw, 100vw" />
              </div>
            </div>
          </Fade>
        </div>

        <Fade as="dl" className="figures mt-[clamp(60px,11vh,120px)] grid grid-cols-5 overflow-hidden rounded-[28px] border border-line max-desk:grid-cols-2">
          {FIGURES.map((f, i) => (
            <div key={f.label} className={cx('flex flex-col-reverse justify-end border-line px-[clamp(18px,2vw,28px)] pt-[clamp(18px,3vh,30px)] pb-[clamp(18px,2.6vh,26px)]', i > 0 && 'desk:border-l', 'max-desk:border-b max-desk:odd:border-r max-desk:last:col-span-2 max-desk:last:border-r-0 max-desk:last:border-b-0')}>
              <dt className="mt-3 text-[14.5px] text-soft">{f.label}</dt>
              <dd className="display text-[length:clamp(48px,4.6vw,74px)] leading-none"><Count value={f.value} /></dd>
            </div>
          ))}
        </Fade>
      </div>
    </section>
  );
}
