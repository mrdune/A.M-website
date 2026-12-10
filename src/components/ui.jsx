/* Small pieces used by more than one section. */
import { useEffect, useRef } from 'react';
import { S, clamp, docTop, fine, onFrame, onLayout, reduced, touch } from '../motion/engine.js';

/* Joins class names, skipping anything false: cx('a', open && 'b') */
export const cx = (...parts) => parts.filter(Boolean).join(' ');

const LOTUS = [
  'M32 4C38 14 38 26 32 34C26 26 26 14 32 4Z',
  'M32 34C24 30 20 20 22 10C28 16 31 24 32 34Z',
  'M32 34C40 30 44 20 42 10C36 16 33 24 32 34Z',
  'M32 36C20 36 10 28 8 20C16 20 26 26 32 36Z',
  'M32 36C44 36 54 28 56 20C48 20 38 26 32 36Z',
  'M14 41C24 47 40 47 50 41',
];

/* The lotus from the card. pathLength lets the loader draw it stroke by stroke. */
export function Lotus({ className }) {
  return (
    <svg className={cx('lotus', className)} viewBox="0 0 64 48" aria-hidden="true">
      {LOTUS.map(d => <path key={d} pathLength="1" d={d} />)}
    </svg>
  );
}

/* The wordmark: lotus, AISHA, a ruled diamond, MAKEOVER. The loader and the hero both draw it at the
   same size and in the same place (everything scales from --r0), so one dissolves into the other. */
export function Mark({ as: Tag = 'div', className, ...rest }) {
  return (
    <Tag className={cx('mark', className)} {...rest}>
      <Lotus />
      <span className="mark-word foil" aria-hidden="true">AISHA</span>
      <span className="mark-rule" aria-hidden="true"><i /></span>
      <span className="mark-sub" aria-hidden="true">Makeover</span>
    </Tag>
  );
}

/* A photograph in its frame. src is a file in public/photos.

   Behind the picture sits a soft gradient in one of the tones set in index.css. That is what shows
   while the file is on its way. Leave src out and the gradient stays, with a caption (label) saying
   which picture goes there. Pictures are fetched as they come near the screen; eager fetches one now. */
export function Photo({ tone, label, cut, src, alt = '', eager, className, ...rest }) {
  const img = useRef(null);

  /* a picture that is still on its way fades in when it lands; one that is already there simply shows */
  useEffect(() => {
    const el = img.current;
    if (!el || (el.complete && el.naturalWidth)) return;
    el.style.opacity = 0;
    if (el.complete) return;   // the file is missing: the gradient stays
    const show = () => { el.style.opacity = ''; };
    el.addEventListener('load', show);
    return () => el.removeEventListener('load', show);
  }, [src]);

  return (
    <div className={cx('ph', cut && 'ph-cut', className)} data-tone={tone} data-label={src ? undefined : label} {...rest}>
      {src && <img ref={img} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />}
    </div>
  );
}

/* Magnetic: the button leans toward the pointer while it is over it, and springs back when it leaves. */
const lean = e => {
  if (!fine || reduced) return;
  const el = e.currentTarget, b = el.getBoundingClientRect();
  el.style.transform = `translate(${((e.clientX - b.left - b.width / 2) * .28).toFixed(1)}px,${((e.clientY - b.top - b.height / 2) * .4).toFixed(1)}px)`;
};
const spring = e => {
  if (!fine || reduced) return;
  const el = e.currentTarget;
  el.style.transition = 'transform .7s cubic-bezier(.16,1,.3,1), color .5s';
  el.style.transform = '';
  setTimeout(() => { el.style.transition = ''; }, 700);
};

/* The site's button: a link when it has an href, otherwise a <button>. gold gives it a faint gold fill. */
export function Button({ href, gold, className, children, ...rest }) {
  const Tag = href ? 'a' : 'button';
  return (
    <Tag href={href} className={cx('btn', gold && 'btn-gold', className)} onPointerMove={lean} onPointerLeave={spring} {...rest}>
      <span>{children}</span>
    </Tag>
  );
}

/* Headings rise out of a mask, once, the first time they come into view.
   Returns a ref for the heading. Without script, or with reduced motion, the heading is simply there. */
export function useRise() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    el.classList.add('rise');
    let top = 1e9;
    const offLayout = onLayout(() => { top = docTop(el); });
    const offFrame = onFrame(() => {
      if (top - S.scrollY >= S.H * .86) return;
      el.classList.add('in');
      offFrame(); offLayout();
    });
    return () => { offFrame(); offLayout(); };
  }, []);
  return ref;
}

/* Gold foil catches the light. On a computer its highlight follows the pointer (the engine does that for
   the whole page). A touch screen has no pointer, so there the highlight crosses a heading as the heading
   travels up the screen: at the right as it arrives at the foot, at the left as it leaves at the top. */
export function useSheen(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !touch || reduced) return;
    let top = 0, height = 0, was = -1;
    const offLayout = onLayout(() => { top = docTop(el); height = el.offsetHeight; });
    const offFrame = onFrame(({ H, scrollY }) => {
      const y = top - scrollY;
      if (y > H || y + height < 0) return;   // off screen
      const mx = .75 - clamp((y + height / 2) / H) * .6;
      if (Math.abs(mx - was) < .004) return;
      was = mx;
      el.style.setProperty('--mx', mx.toFixed(3));
    });
    return () => { offLayout(); offFrame(); };
  }, []);
}

/* A section's big gold heading. Each use sets its own size. */
export function Chapter({ id, className, children }) {
  const ref = useRise();
  useSheen(ref);
  return <h2 ref={ref} id={id} className={cx('foil pb-[.12em] font-light', className)}>{children}</h2>;
}

/* The larger opening paragraph under a heading. Each use adds its own width and margin. */
export const LEDE = 'text-[length:clamp(22px,1.9vw,32px)] leading-[1.35] text-bone';
