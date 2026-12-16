/* Photoshoot: four prints hung at different depths.

   Each print is unveiled from its foot as it comes into view, and then drifts a little faster or
   slower than the page, so the four move against one another as you scroll.
   On a phone they are two staggered columns (four across when the phone is held sideways). */
import { useRef } from 'react';
import { SHOOT } from '../content.js';
import { Fade, LEDE, Photo, Rise, TITLE, Unveil, cx, useDrift } from './ui.jsx';

/* each print's shape, and how deep it hangs (deeper prints drift further; a negative depth drifts the other way) */
const RATIO = ['aspect-[3/4]', 'aspect-[4/5]', 'aspect-square', 'aspect-[4/5]'];
const DEPTH = [-.05, .1, -.14, .06];

function Print({ i, className }) {
  const shot = SHOOT.shots[i], ref = useRef(null);
  useDrift(ref, DEPTH[i]);
  return (
    <div ref={ref} className={cx('will-change-transform', className)}>
      {/* the fine line is the mount; the photograph is unveiled inside it */}
      <div className="outline outline-offset-[9px] outline-hair">
        <Unveil className={RATIO[i]}>
          <Photo tone={shot.tone} label={shot.label} src={shot.photo} alt={shot.alt} />
        </Unveil>
      </div>
    </div>
  );
}

export default function Photoshoot() {
  return (
    <section id="photoshoot" className="on-powder relative pt-[clamp(90px,15vh,200px)] pb-[clamp(100px,17vh,230px)]" data-ground="powder" aria-labelledby="shoot-title">
      <div className="measure">
        <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-x-[clamp(28px,6vw,110px)] max-desk:grid-cols-[1fr]">
          <header>
            <Rise as="h2" id="shoot-title" text="Photoshoot" className={TITLE} />
            <Rise text={SHOOT.lede} className={cx(LEDE, 'mt-[clamp(20px,3.6vh,40px)] max-w-[35ch]')} />
            {/* the kinds of shoot, each under a fine line, with the diamond from the back of the card */}
            <ul className="mt-[clamp(28px,5vh,56px)] grid max-w-[640px] grid-cols-[1fr_1fr] gap-x-[clamp(20px,3vw,44px)] max-[520px]:grid-cols-[1fr]">
              {SHOOT.facts.map((fact, i) => (
                <Fade as="li" key={fact} wait={i * 90} className="relative border-t border-hair py-3.5 pl-[22px] text-[length:clamp(16px,1.15vw,19px)] before:absolute before:top-[1.42em] before:left-0.5 before:size-[6px] before:rotate-45 before:bg-metal">{fact}</Fade>
              ))}
            </ul>
          </header>
          <Print i={1} className="mt-[clamp(10px,4vh,60px)] max-desk:hidden" />
        </div>

        <div className="mt-[clamp(56px,11vh,140px)] grid grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,4fr)] items-start gap-x-[clamp(28px,5vw,90px)] max-desk:mt-12 max-desk:grid-cols-[1fr_1fr] max-desk:gap-x-[26px] max-desk:gap-y-[34px] short:grid-cols-[repeat(4,1fr)]">
          <Print i={0} />
          <Print i={1} className="mt-11 hidden max-desk:block short:mt-0" />
          <Print i={2} className="mt-[clamp(80px,26vh,300px)] max-desk:mt-0" />
          <Print i={3} className="-mt-[clamp(0px,9vh,110px)] max-desk:mt-11 short:mt-0" />
        </div>
      </div>
    </section>
  );
}
