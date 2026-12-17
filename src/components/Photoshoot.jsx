/* 04, photoshoot: four prints in rounded frames, set at different heights and drifting at different speeds
   as you scroll, so the row has depth. Under them, a card lists the kinds of shoot, each with a small drawn mark. */
import { useRef } from 'react';
import { SHOOT } from '../content.js';
import { Fade, LEDE, Label, Photo, Rise, SECTION, TITLE, cx, useDrift } from './ui.jsx';

/* where each print sits: its shape, how far down it starts, and how fast it drifts */
const PLACES = [
  { shape: 'aspect-[3/4]', drop: 'desk:mt-[9vw]', depth: .05 },
  { shape: 'aspect-[4/5]', drop: '', depth: -.04 },
  { shape: 'aspect-square', drop: 'desk:mt-[15vw]', depth: .08 },
  { shape: 'aspect-[4/5]', drop: 'desk:mt-[4vw]', depth: -.02 },
];

/* a small line drawing for each kind of shoot, in the order of SHOOT.facts */
const MARKS = [
  <path key="a" d="M5 4h14v16H5zM8 8h8M8 11h8M8 14h5" />,                                 // a magazine
  <path key="b" d="M4 8h16v11H4zM8 8V6h8v2M12 11v5M9.5 13.5h5" />,                       // a campaign: the kit
  <path key="c" d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 20c1-4 4-6 7-6s6 2 7 6" />,       // a portfolio: the sitter
  <path key="d" d="M12 20s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.5C19 15.6 12 20 12 20z" />, // before the wedding
];

function Print({ shot, place, i }) {
  const inner = useRef(null);
  useDrift(inner, place.depth);
  return (
    <Fade as="figure" wait={i * 90} className={cx('settle', place.drop)}>
      <div className={cx('overflow-hidden rounded-[24px]', place.shape)}>
        <div ref={inner} className="size-full">
          <Photo tone={shot.tone} src={shot.photo} alt={shot.alt} className="size-full" sizes="(min-width: 901px) 24vw, 50vw" />
        </div>
      </div>
      <figcaption className="mt-3 flex items-center gap-3 text-[14.5px] text-soft">
        <span className="tabular-nums opacity-70">{String(i + 1).padStart(2, '0')}</span>{shot.label}
      </figcaption>
    </Fade>
  );
}

export default function Photoshoot() {
  return (
    <section id="photoshoot" className="paper" data-bar="paper" aria-labelledby="shoot-title">
      <div className={SECTION}>
        <div className="grid grid-cols-[1fr_1fr] items-end gap-x-[clamp(40px,7vw,120px)] gap-y-8 max-desk:grid-cols-[1fr]">
          <div>
            <Label num="04">Photoshoot</Label>
            <Rise as="h2" id="shoot-title" text="Made for the lens." className={cx(TITLE, 'mt-[clamp(22px,3.4vh,36px)]')} />
          </div>
          <Fade as="p" className={cx(LEDE, 'max-w-[44ch]')} wait={120}>{SHOOT.lede}</Fade>
        </div>

        <div className="mt-[clamp(48px,9vh,96px)] grid grid-cols-4 items-start gap-[clamp(14px,1.6vw,26px)] max-desk:grid-cols-2 max-desk:gap-y-8">
          {SHOOT.shots.map((shot, i) => <Print key={shot.photo} shot={shot} place={PLACES[i]} i={i} />)}
        </div>

        <Fade className="mt-[clamp(56px,10vh,110px)] grid grid-cols-[.8fr_2.2fr] items-center gap-8 rounded-[28px] border border-line bg-card px-[clamp(22px,3vw,48px)] py-[clamp(24px,4vh,40px)] max-desk:grid-cols-[1fr]">
          <p className="display text-[length:clamp(24px,2vw,32px)] leading-[1.15]">Kinds of shoot</p>
          <ul className="grid grid-cols-4 gap-6 max-desk:grid-cols-2">
            {SHOOT.facts.map((fact, i) => (
              <li key={fact} className="grid content-start gap-3 text-[16px] leading-[1.4]">
                <svg viewBox="0 0 24 24" className="size-7 text-accent" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">{MARKS[i]}</svg>
                {fact}
              </li>
            ))}
          </ul>
        </Fade>
      </div>
    </section>
  );
}
