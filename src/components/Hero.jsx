/* The hero: the front of the card, alive, and then it opens.

   A canvas draws the card's nested diamonds; they lean toward the pointer and brighten where it
   passes. The section is taller than the screen and its content is pinned, so scrolling drives one
   number, --p (0 to 1), that opens the diamond like an aperture onto a full-screen photograph.
   The photograph starts close on the face and draws back to the whole room as the diamond opens.

   On a phone the browser hides its bars once you scroll, and the screen grows. The pinned box is as tall
   as that larger screen, so the photograph always reaches the foot of it. Everything that has to be seen
   before the first scroll is placed from the stage instead: the screen as it is with the bars showing. */
import { useEffect, useRef } from 'react';
import { HERO } from '../content.js';
import { S, clamp, easeInOut, easeOut, fine, lerp, onFrame, onLayout, onSize, reduced, ringAlpha, ringCount, ringStep, touch } from '../motion/engine.js';
import { Mark } from './ui.jsx';

/* a diamond of radius --r around the diamond's centre, which is --cy down the screen */
const WINDOW = 'polygon(50% calc(var(--cy) - var(--r)), calc(50% + var(--r)) var(--cy), 50% calc(var(--cy) + var(--r)), calc(50% - var(--r)) var(--cy))';
/* the least air between the diamond's outer line and the tagline under it, and how near the top of the screen the diamond may come */
const AIR = 16, TOP = 52;

export default function Hero() {
  const section = useRef(null), pin = useRef(null), stage = useRef(null), canvas = useRef(null), word = useRef(null), photo = useRef(null), foot = useRef(null);

  useEffect(() => {
    const box = pin.current, cv = canvas.current, ctx = cv.getContext('2d');
    let dpr = 1, span = 1;
    S.box = stage.current; S.pin = box;   // the engine measures the screen from these two
    photo.current.decode?.().catch(() => {});   // have the photograph ready to draw before the diamond opens on it

    /* On an upright phone the tagline sits under the diamond: tell the engine how much room that leaves.
       The tagline's height is worked out from its type sizes (one line, then two) rather than measured,
       so it is the same before and after the typefaces arrive and the diamond never jumps. */
    S.band = () => {
      const el = foot.current, css = getComputedStyle(el);
      if (css.justifyContent !== 'center') return null;   // beside the diamond, as on a computer: nothing to clear
      const text = el.firstElementChild, line = node => parseFloat(getComputedStyle(node).lineHeight) || 0;
      const height = line(text.firstElementChild) + 2 * line(text);
      return { top: TOP, bottom: S.HP - (parseFloat(css.bottom) || 0) - height - AIR };
    };

    const offSize = onSize(({ W, HP }) => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(W * dpr), h = Math.round(HP * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }   // a phone reports a new size each time its bars slide: only a real change clears the drawing
    });
    const offLayout = onLayout(() => {
      S.heroH = section.current.offsetHeight;
      span = Math.max(1, S.heroH - S.HP);
    });

    /* the card's nested diamonds */
    function drawField(time) {
      const { W, HP, r0, cy, mouse } = S;
      const cx = W / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, HP);
      const max = S.reach + 80, step = ringStep(), n = ringCount();
      const live = fine && mouse.moved;
      const mx = live ? mouse.sx - cx : 0, my = live ? mouse.sy - cy : 0;
      const wave = reduced ? -1e6 : ((time * .00012) % 1) * max * 1.3;   // a slow pulse that travels outward
      const bt = (time - S.burstT) / 1800, burstR = !reduced && bt > 0 && bt < 1 ? r0 + easeOut(bt) * max : -1e6;   // the wave of light as the loader lifts
      for (let i = 1; i <= n; i++) {
        const r = r0 + step * .6 + i * step, k = i / n;
        // each ring leans a little further toward the pointer: a shallow tunnel
        const ox = cx + mx * k * .14, oy = cy + my * k * .14;
        let near = 0;
        if (live) { const dist = Math.abs(Math.abs(mouse.sx - ox) + Math.abs(mouse.sy - oy) - r); near = Math.exp(-(dist * dist) / 9000); }
        const glow = Math.min(1, near + Math.exp(-Math.pow(r - burstR, 2) / 26000) * (1 - bt) * 1.1);
        const pulse = Math.exp(-Math.pow(r - wave, 2) / 12000) * .2;
        const a = Math.min(1, ringAlpha(k) + glow * .6 + pulse);
        ctx.strokeStyle = `rgba(${224 + glow * 22 | 0},${182 + glow * 44 | 0},${74 + glow * 86 | 0},${a.toFixed(3)})`;
        ctx.lineWidth = 1 + glow * .8;
        ctx.beginPath();
        ctx.moveTo(ox, oy - r); ctx.lineTo(ox + r, oy); ctx.lineTo(ox, oy + r); ctx.lineTo(ox - r, oy); ctx.closePath();
        ctx.stroke();
      }
    }

    const offFrame = onFrame((s, time) => {
      // scrolling opens the diamond like an aperture
      const target = clamp(s.scrollY / span);
      s.heroP = reduced || Math.abs(target - s.heroP) < .0004 ? target : lerp(s.heroP, target, .14);
      const p = s.heroP, style = box.style;
      const rMax = s.reach * 1.04;
      style.setProperty('--p', p.toFixed(4));
      style.setProperty('--r', lerp(s.r0, rMax, easeInOut(clamp(p / .72))).toFixed(1) + 'px');
      style.setProperty('--word', (1 - clamp((p - .04) / .22)).toFixed(3));
      style.setProperty('--photo', clamp((p - .08) / .4).toFixed(3));
      style.setProperty('--say', clamp((p - .5) / .25).toFixed(3));
      if (fine && !reduced && s.mouse.moved) {   // the mark drifts against the rings for depth
        word.current.style.setProperty('--tx', (-(s.mouse.sx / s.W - .5) * 14).toFixed(2));
        word.current.style.setProperty('--ty', (-(s.mouse.sy / s.H - .5) * 10).toFixed(2));
      } else if (touch && !reduced && p < .3) {   // no pointer to light the gold: the highlight slides off the name as it lifts away
        word.current.style.setProperty('--mx', (.5 + clamp(p / .26) * .3).toFixed(3));
      }
      if (p < .8 && s.scrollY < s.heroH) drawField(time);
    });

    return () => { offSize(); offLayout(); offFrame(); if (S.pin === box) { S.box = S.pin = S.band = null; } };
  }, []);

  return (
    <section ref={section} className="hero relative h-[260vh] max-desk:h-[220vh]" aria-label="Introduction">
      <div ref={pin} className="sticky top-0 h-screen overflow-hidden" style={{ '--r': 'var(--r0)', '--p': 0 }}>
        {/* the screen as it is before the first scroll, with a phone's browser bars showing: the engine measures it */}
        <div ref={stage} className="stage pointer-events-none absolute inset-x-0 top-0" aria-hidden="true" />
        <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden="true" />

        {/* the diamond is a window; behind it, the photograph and the statement */}
        <div className="absolute inset-0 bg-panel" style={{ clipPath: WINDOW }}>
          {/* --fx and --fy are how far the photograph starts off its resting place, so that the face
              is what the diamond first opens on; it is also a quarter larger then, and settles as --p runs.
              --cyd keeps the face in the diamond where the diamond is not in the middle of the box (phones). */}
          <div
            className="ph absolute inset-0 [--fx:-12%] [--fy:10%] portrait:[--fx:9%] portrait:[--fy:12%]"
            data-tone="hero"
            style={{
              opacity: 'var(--photo, 0)',
              transform: 'translate(calc((1 - var(--p)) * var(--fx)), calc((1 - var(--p)) * (var(--fy) + var(--cyd)))) scale(calc(1.25 - var(--p) * .25))',
            }}
            aria-hidden="true"
          >
            <picture>
              <source media="(orientation: portrait)" srcSet={HERO.photo.tall} />
              <img
                ref={photo}
                src={HERO.photo.wide}
                srcSet={`${HERO.photo.mid} 1600w, ${HERO.photo.wide} 2400w`}
                sizes="max(100vw, 177.78vh)"
                alt=""
                decoding="async"
                className="object-[76%_30%] portrait:object-center"
              />
            </picture>
          </div>
          {/* shade, so the words and the bar read against the photograph; it deepens as the words arrive */}
          <div className="hero-shade absolute inset-0" style={{ opacity: 'calc(.3 + var(--say, 0) * .7)' }} aria-hidden="true" />
          {/* the statement stays clear of a phone's browser bar (--bar), whether or not it is showing */}
          <div
            className="absolute inset-x-0 bottom-0 px-[clamp(34px,6vw,96px)] pb-[calc(clamp(34px,6vh,64px)+var(--bar))] portrait:px-7"
            style={{ opacity: 'var(--say, 0)', transform: 'translateY(calc((1 - var(--say, 0)) * 40px))' }}
          >
            <p className="max-w-[27ch] text-[length:clamp(32px,4.4vw,78px)] leading-[1.08] font-light tracking-[-.01em] text-balance text-cream portrait:mx-auto portrait:max-w-[21ch] portrait:text-center portrait:text-[length:clamp(29px,8.2vw,46px)]">
              {HERO.statement}
            </p>
          </div>
        </div>

        {/* the diamond's gold edge, and the fine line outside it */}
        <div
          className="pointer-events-none absolute top-(--cy) left-1/2 -translate-1/2 rotate-45"
          style={{ width: 'calc(var(--r) * 1.41421)', height: 'calc(var(--r) * 1.41421)' }}
          aria-hidden="true"
        >
          <i className="absolute inset-0 border-2 border-gold" />
          <i className="absolute -inset-3.5 border border-line" />
        </div>

        {/* twice --cy tall from the top, so the mark's middle is the diamond's centre and it grows from there */}
        <Mark
          as="h1"
          ref={word}
          aria-label="Aisha Makeover"
          className="hero-word pointer-events-none absolute inset-x-0 top-0 h-[calc(var(--cy)*2)] place-content-center font-bold"
          style={{ opacity: 'var(--word, 1)', transform: 'translate(calc(var(--tx, 0) * 1px), calc(var(--ty, 0) * 1px)) scale(calc(1 + var(--p) * .9))' }}
        />

        {/* The tagline. On a computer it sits at the left with the scroll cue at the right. On an upright phone
            it is centred under the diamond: the tagline on one line, the sentence on two. On a phone held
            sideways there is no room under the diamond, so the two parts go to the corners. */}
        <div
          ref={foot}
          className={
            'hero-foot absolute inset-x-0 bottom-[calc(clamp(34px,6vh,64px)+var(--bar))] flex items-end justify-between gap-6 px-[clamp(34px,6vw,96px)] ' +
            'opacity-[calc(1_-_var(--p)_*_6)] loading:opacity-0 ready:animate-arrive ' +
            'max-desk:bottom-[calc(clamp(22px,4svh,40px)+var(--bar))] max-desk:justify-center max-desk:px-6 max-desk:text-center ' +
            'max-desk:landscape:justify-between max-desk:landscape:text-left'
          }
        >
          <p
            className={
              'max-w-[30ch] text-[length:clamp(17px,1.3vw,21px)] leading-[1.45] text-bone max-desk:max-w-none ' +
              'max-desk:landscape:flex max-desk:landscape:w-full max-desk:landscape:items-end max-desk:landscape:justify-between max-desk:landscape:gap-6'
            }
          >
            <em className="text-[1.2em] text-champagne max-desk:block max-desk:whitespace-nowrap max-desk:landscape:max-w-[11em] max-desk:landscape:whitespace-normal">{HERO.tagline}</em>
            <br className="max-desk:hidden" />
            <span className="max-desk:mx-auto max-desk:block max-desk:max-w-[20em] max-desk:text-balance max-desk:landscape:mx-0 max-desk:landscape:max-w-[14em] max-desk:landscape:text-right">{HERO.line}</span>
          </p>
          <div className="flex flex-col items-center gap-3 pl-[.3em] font-caps text-[11px] tracking-[.3em] text-mute uppercase max-desk:hidden" aria-hidden="true">
            <span>Scroll</span>
            <i className="h-14 w-px origin-top animate-cue bg-[linear-gradient(var(--color-gold),transparent)] motion-reduce:animate-none" />
          </div>
        </div>

        {/* the card's double border, drawn round the stage so its foot is in view before the first scroll */}
        <div
          className="pointer-events-none absolute inset-[clamp(12px,1.6vw,26px)] bottom-[calc(clamp(12px,1.6vw,26px)+var(--bar))] border border-line outline outline-offset-[6px] outline-gold/50"
          style={{ opacity: 'calc(1 - var(--p) * 3)' }}
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
