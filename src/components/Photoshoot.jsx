/* Photoshoot: four prints set around the heading.

   On larger screens the heading stays pinned mid-screen while the prints drift past at different
   depths, and shift a little with the pointer. On phones they are a simple two-column grid
   (four across when the phone is held sideways, so a whole print fits the screen). */
import { useEffect, useRef } from 'react';
import { SHOOT } from '../content.js';
import { docTop, onFrame, onLayout, onSize, reduced } from '../motion/engine.js';
import { Chapter, LEDE, Photo, cx } from './ui.jsx';

/* where each print sits around the heading, its shape, and how deep it is (deeper prints move further) */
const PLACE = ['left-[4%] top-[2%] w-[23%]', 'right-[4%] top-[12%] w-[19%]', 'left-[9%] bottom-[5%] w-[17%]', 'right-[5%] bottom-0 w-[22%]'];
const RATIO = ['aspect-[3/4]', 'aspect-[4/5]', 'aspect-square', 'aspect-[4/5]'];
const DEPTH = [.6, 1.2, .35, .9];

export default function Photoshoot() {
  const stage = useRef(null), prints = useRef([]);

  useEffect(() => {
    const el = stage.current, shots = prints.current;
    let top = 0, height = 0;
    const offSize = onSize(({ W }) => { if (W <= 900) shots.forEach(shot => { shot.style.transform = ''; }); });
    const offLayout = onLayout(() => { top = docTop(el); height = el.offsetHeight; });
    const offFrame = onFrame(({ W, H, scrollY, mouse }) => {
      if (W <= 900 || reduced) return;
      const y = top - scrollY;
      if (y + height < -300 || y > H + 300) return;   // off screen
      const c = (y + height / 2 - H / 2) / H;         // how far the stage's middle is from the screen's middle
      const nx = mouse.moved ? mouse.sx / W - .5 : 0, ny = mouse.moved ? mouse.sy / H - .5 : 0;
      shots.forEach((shot, i) => {
        const d = DEPTH[i];
        shot.style.transform = `translate3d(${(-nx * d * 34).toFixed(1)}px,${(c * d * 150 - ny * d * 26).toFixed(1)}px,0)`;
      });
    });
    return () => { offSize(); offLayout(); offFrame(); };
  }, []);

  return (
    <section id="photoshoot" className="shoot relative py-[clamp(80px,14vh,180px)]" aria-labelledby="shoot-title">
      <div
        ref={stage}
        className="relative mx-auto min-h-[150vh] w-[min(1500px,100%)] max-desk:grid max-desk:min-h-0 max-desk:grid-cols-[1fr_1fr] max-desk:gap-x-[22px] max-desk:gap-y-[26px] max-desk:px-6 short:grid-cols-[repeat(4,1fr)]"
      >
        {SHOOT.shots.map((shot, i) => (
          <div
            key={shot.label}
            ref={node => { prints.current[i] = node; }}
            className={cx('absolute will-change-transform max-desk:static max-desk:w-auto', PLACE[i], i % 2 === 1 && 'max-desk:mt-11')}
          >
            <Photo cut tone={shot.tone} label={shot.label} src={shot.photo} alt={shot.alt} className={cx('h-auto', RATIO[i])} />
          </div>
        ))}
        <div
          className={cx(
            'pointer-events-none sticky top-0 z-2 grid min-h-screen place-content-center justify-items-center gap-[22px] px-6 text-center *:pointer-events-auto',
            'max-desk:static max-desk:order-first max-desk:col-span-full max-desk:min-h-0 max-desk:px-0 max-desk:pb-[30px]',
          )}
        >
          <Chapter id="shoot-title" className="text-[length:clamp(56px,10vw,150px)] leading-[.9] tracking-[-.025em]">Photoshoot</Chapter>
          <p className={cx(LEDE, 'max-w-[27ch] text-balance')}>{SHOOT.lede}</p>
          {/* the diamond bullets from the back of the card */}
          <ul className="mt-1.5 grid justify-items-start gap-1 text-left">
            {SHOOT.facts.map(fact => (
              <li key={fact} className="relative pl-[26px] text-[length:clamp(19px,1.4vw,23px)] before:absolute before:top-[.66em] before:left-0.5 before:size-[7px] before:rotate-45 before:bg-gold">{fact}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
