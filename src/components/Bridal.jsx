/* 03, bridal: the five looks of a wedding as one continuous scene.

   A short heading on the paper, then the section holds the screen while you scroll: each look fills it,
   moving slowly back as the next dissolves over it. A frosted card at the foot names the look, and a frosted
   bar at the top shows where you are in the five. "All photographs" opens every picture at once.

   Without script, or with reduced motion, the five looks simply follow one another down the page. */
import { useEffect, useRef, useState } from 'react';
import { BRIDAL, SHOOT } from '../content.js';
import { S, clamp, onFrame, onLayout, reduced } from '../motion/engine.js';
import { Arrow, Fade, Label, Photo, Pill, Rise, SECTION, TITLE, cx } from './ui.jsx';

const LOOKS = BRIDAL.looks;
const N = LOOKS.length;
const STEP = 85;   // screens of scroll per look, in hundredths

export default function Bridal() {
  const track = useRef(null), slides = useRef([]), shots = useRef([]), cards = useRef([]), bars = useRef([]), tabs = useRef([]);
  const [gallery, setGallery] = useState(false);

  useEffect(() => {
    if (reduced) return;
    let top = 0, room = 1, was = -1, current = -1;
    const offLayout = onLayout(({ H }) => {
      top = track.current.offsetTop;
      room = Math.max(1, track.current.offsetHeight - H);
      was = -1;
    });
    const offFrame = onFrame(({ scrollY, H }) => {
      const p = clamp((scrollY - top) / room);
      if (Math.abs(p - was) < .0004 || scrollY < top - H * 1.2 || scrollY > top + room + H) return;
      was = p;
      const t = p * N;
      for (let k = 0; k < N; k++) {
        const into = k === 0 ? 1 : clamp((t - k + .32) / .32);
        const life = clamp((t - k + .32) / 1.6);
        slides.current[k].style.opacity = into.toFixed(3);
        slides.current[k].style.visibility = into > 0 ? 'visible' : 'hidden';
        shots.current[k].style.transform = `scale(${(1.14 - life * .14).toFixed(4)})`;
        const show = Math.min(k === 0 ? 1 : clamp((t - k + .12) / .14), k === N - 1 ? 1 : 1 - clamp((t - k - .82) / .12));
        const card = cards.current[k];
        card.style.opacity = show.toFixed(3);
        card.style.transform = `translate3d(0,${((1 - show) * 18).toFixed(1)}px,0)`;
        card.style.visibility = show > 0 ? 'visible' : 'hidden';
        bars.current[k].style.transform = `scaleX(${clamp(t - k).toFixed(3)})`;
      }
      const now = Math.min(N - 1, Math.floor(t));
      if (now !== current) {
        current = now;
        tabs.current.forEach((tab, k) => tab.classList.toggle('is-on', k === now));
      }
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <section id="bridal" aria-labelledby="bridal-title">
      <div className="paper" data-bar="paper">
        <div className={cx(SECTION, 'grid grid-cols-[1fr_1fr] items-end gap-x-[clamp(40px,7vw,120px)] gap-y-8 pt-0 pb-[clamp(56px,10vh,110px)] max-desk:grid-cols-[1fr]')}>
          <div>
            <Label num="03">Bridal</Label>
            <Rise as="h2" id="bridal-title" text="Haldi to reception." className={cx(TITLE, 'mt-[clamp(22px,3.4vh,36px)]')} />
          </div>
          <Fade as="p" className="max-w-[40ch] text-[length:clamp(18px,1.45vw,23px)] leading-[1.5] text-soft" wait={120}>{BRIDAL.lede}</Fade>
        </div>
      </div>

      <div ref={track} className="tour relative" data-bar="photo" style={{ '--looks': N, '--step': STEP }}>
        <div className="tour-stage">
          {LOOKS.map((look, k) => (
            <article key={look.name} ref={el => { slides.current[k] = el; }} className="slide" aria-label={look.label}>
              <div className="slide-shot" ref={el => { shots.current[k] = el; }}>
                <Photo tone={look.tone} src={look.wide} tall={look.tall} alt={look.alt} className="size-full" />
              </div>
              <div className="slide-shade" aria-hidden="true" />
              <div ref={el => { cards.current[k] = el; }} className="slide-card glass">
                <p className="display text-[length:clamp(17px,1.3vw,21px)] italic opacity-85">{look.label}</p>
                <h3 className="display mt-1 text-[length:clamp(40px,4.2vw,68px)] leading-[1.02]">{look.name}</h3>
                <p className="mt-3 max-w-[42ch] text-[length:clamp(15.5px,1.15vw,18px)] leading-[1.5] opacity-90">{look.copy}</p>
              </div>
            </article>
          ))}

          {/* where you are in the five */}
          <div className="tour-chip glass" aria-hidden="true">
            <p className="flex items-center gap-3.5 text-[13.5px]"><span>03</span><i className="block h-px w-7 bg-current/50" /><span>Bridal</span></p>
            <ol className="mt-3 grid grid-cols-5 gap-2">
              {LOOKS.map((look, k) => (
                <li key={look.name} ref={el => { tabs.current[k] = el; }} className={cx('tab', k === 0 && 'is-on')}>
                  <span className="tab-bar"><i ref={el => { bars.current[k] = el; }} /></span>
                  <span className="tab-name">{look.name}</span>
                </li>
              ))}
            </ol>
          </div>

          <Pill kind="glass" className="tour-all" onClick={() => setGallery(true)}>
            <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
            All photographs
          </Pill>
        </div>
      </div>

      <div className="paper" data-bar="paper">
        <Fade className="measure flex items-center justify-between gap-8 border-b border-line py-[clamp(36px,6vh,60px)] max-desk:flex-col max-desk:items-start">
          <p className="display max-w-[30ch] text-[length:clamp(22px,1.9vw,30px)] leading-[1.25]">{BRIDAL.end}</p>
          <Pill href="#book" kind="fill">{BRIDAL.cta}<Arrow className="size-4" /></Pill>
        </Fade>
      </div>

      <Gallery open={gallery} onClose={() => setGallery(false)} />
    </section>
  );
}

/* Every photograph at once, in a sheet over the page. */
function Gallery({ open, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (open && !el.open) { el.showModal(); S.menuOpen = true; document.body.classList.add('menu-open'); }
    if (!open && el.open) el.close();
  }, [open]);
  useEffect(() => {
    const el = ref.current;
    const closed = () => { S.menuOpen = false; document.body.classList.remove('menu-open'); onClose(); };
    el.addEventListener('close', closed);
    return () => el.removeEventListener('close', closed);
  }, [onClose]);

  const all = [
    ...LOOKS.map(l => ({ src: l.photo, alt: l.alt, label: l.label, tone: l.tone })),
    ...SHOOT.shots.map(s => ({ src: s.photo, alt: s.alt, label: s.label, tone: s.tone })),
  ];
  return (
    <dialog ref={ref} className="gallery" data-lenis-prevent aria-label="All photographs" onClick={e => { if (e.target === ref.current) onClose(); }}>
      <div className="measure py-[clamp(24px,5vh,56px)]">
        <div className="flex items-center justify-between">
          <p className="display text-[length:clamp(26px,2.4vw,40px)]">All photographs</p>
          <Pill kind="line" onClick={onClose} autoFocus>Close</Pill>
        </div>
        <ul className="mt-8 columns-3 gap-4 max-desk:columns-2">
          {all.map(p => (
            <li key={p.src} className="mb-4 break-inside-avoid">
              <figure>
                {open && <Photo tone={p.tone} src={p.src} alt={p.alt} eager className="overflow-hidden rounded-[20px]" sizes="33vw" />}
                <figcaption className="mt-2 text-[14px] opacity-70">{p.label}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
