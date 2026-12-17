/* The opening: one photograph across the whole screen, the name set large over it.

   The section is taller than the screen and its picture stays put while you scroll through it, like a camera
   walking slowly up to the mirror: the photograph closes in on the bride's face (HERO.face in content.js),
   the name sinks back into its line, and the scene dissolves into the next room (HERO.next) before the
   page carries on over it. With reduced motion it is one still screen. */
import { useEffect, useRef } from 'react';
import { HERO } from '../content.js';
import { S, clamp, easeInOut, easeOut, onFrame, onLayout, reduced, span } from '../motion/engine.js';
import { cx } from './ui.jsx';

/* where the face is on screen, as a fraction of the frame, for a picture laid over the frame like object-fit: cover */
function facePoint(W, H, face) {
  const drawnW = Math.max(W, H * face.shape), drawnH = drawnW / face.shape;
  const x = (W - drawnW) / 2 + face.x * drawnW, y = (H - drawnH) / 2 + face.y * drawnH;
  return { x: clamp(x / W), y: clamp(y / H) };
}

export default function Hero() {
  const section = useRef(null), a = useRef(null), b = useRef(null), words = useRef(null), shade = useRef(null);

  useEffect(() => {
    let top = 0, room = 1, was = -1;
    const offLayout = onLayout(({ W, H }) => {
      const el = section.current;
      top = el.offsetTop;
      S.heroH = el.offsetHeight;
      room = Math.max(1, S.heroH - H);
      const face = facePoint(W, H, W / H >= 1 ? HERO.face.wide : HERO.face.tall);
      a.current.style.transformOrigin = `${(face.x * 100).toFixed(1)}% ${(face.y * 100).toFixed(1)}%`;
      was = -1;
    });
    const offFrame = reduced ? () => {} : onFrame(({ scrollY }) => {
      const p = clamp((scrollY - top) / room);
      if (Math.abs(p - was) < .0005) return;
      was = p;
      const push = easeInOut(span(p, 0, .78));
      a.current.style.transform = `scale(${(1 + push * .95).toFixed(4)})`;
      a.current.style.opacity = (1 - span(p, .5, .8)).toFixed(3);
      const into = span(p, .48, .82);
      b.current.style.opacity = into.toFixed(3);
      b.current.style.transform = `scale(${(1.32 - easeOut(span(p, .48, 1)) * .3).toFixed(4)})`;
      const sink = span(p, 0, .24);
      words.current.style.setProperty('--sink', sink.toFixed(3));
      words.current.style.opacity = (1 - span(p, .1, .3)).toFixed(3);
      shade.current.style.opacity = (1 - span(p, .05, .3) * .55).toFixed(3);
    });
    return () => { offLayout(); offFrame(); };
  }, []);

  return (
    <section ref={section} className="hero relative h-[250vh] max-desk:h-[220vh] motion-reduce:h-[100svh]!" data-bar="photo" aria-label="Aisha Makeover">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#1a120c]">
        <div ref={a} className="hero-layer absolute inset-0 will-change-transform">
          <picture>
            <source media="(orientation: portrait)" srcSet={HERO.photo.tall} />
            <img
              className="size-full object-cover"
              src={HERO.photo.mid}
              srcSet={`${HERO.photo.mid} 1600w, ${HERO.photo.wide} 2400w`}
              sizes="max(100vw, 177.78vh)"
              alt="A bride in deep red velvet and a gold-embroidered veil, seen in a dressing-table mirror, as the artist draws her eyeliner."
              decoding="async"
              fetchPriority="high"
            />
          </picture>
        </div>
        <div ref={b} className="hero-layer absolute inset-0 opacity-0 will-change-transform" aria-hidden="true">
          <picture>
            <source media="(orientation: portrait)" srcSet={HERO.next.tall} />
            <img className="size-full object-cover" src={HERO.next.wide} alt="" loading="lazy" decoding="async" />
          </picture>
        </div>
        <div ref={shade} className="hero-shade pointer-events-none absolute inset-0" aria-hidden="true" />

        <div ref={words} className="hero-words absolute inset-x-0 bottom-0 px-[clamp(18px,3.3vw,48px)] pb-[clamp(26px,5vh,56px)] text-[#f7efe4]">
          <p className="hero-eyebrow display text-[length:clamp(19px,1.8vw,28px)] italic">{HERO.tagline}</p>
          <h1 className="hero-title display mt-[clamp(4px,1vh,12px)] text-[length:clamp(64px,12.4vw,210px)] leading-[.94] tracking-[-.035em]">
            {/* each word: its line (the mask), the part that sinks as you scroll, the part that rises when the curtain lifts */}
            <span className="line"><span className="sink"><span className="wi" style={{ '--l': 0 }}>Aisha</span></span></span>{' '}
            <span className="line"><span className="sink"><span className="wi" style={{ '--l': 1 }}>Makeover</span></span></span>
          </h1>
          <div className="hero-foot mt-[clamp(18px,3vh,30px)] flex items-end justify-between gap-6">
            <p className="max-w-[30ch] text-[length:clamp(16px,1.25vw,19px)] leading-[1.45]">{HERO.line}</p>
            <p className={cx('cue flex items-center gap-4 text-[14px] max-desk:hidden')} aria-hidden="true">
              Scroll to begin <i className="cue-line block h-10 w-px bg-current/40" />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
