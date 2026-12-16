/* Small pieces used by more than one section. */
import { Fragment, useEffect, useRef } from 'react';
import { S, arrive, clamp, docTop, fine, onFrame, onLayout, reduced, touch } from '../motion/engine.js';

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

/* The lotus from the card. pathLength lets it be drawn stroke by stroke; draw makes it do so when it arrives. */
export function Lotus({ className, draw }) {
  const ref = useRef(null);
  useEffect(() => { if (draw) return arrive(ref.current); }, [draw]);
  return (
    <svg ref={ref} className={cx('lotus', draw && 'lotus-draw', className)} viewBox="0 0 64 48" aria-hidden="true">
      {LOTUS.map((d, i) => <path key={d} pathLength="1" d={d} style={{ '--i': i }} />)}
    </svg>
  );
}

/* The wordmark as it is on the card: lotus, AISHA, a ruled diamond, MAKEOVER. Sized from --r0. */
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
   which picture goes there. Pictures are fetched as they come near the screen; eager fetches one now.
   imgRef, if given, is a function that is handed the picture's element, for a section that moves it. */
export function Photo({ tone, label, src, alt = '', eager, className, imgRef, ...rest }) {
  const img = useRef(null);
  const keep = node => { img.current = node; imgRef?.(node); };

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

  /* Fetched when the frame is within three screens, by the engine's count rather than the browser's own:
     the browser does not count a picture that is still covered (waiting to be unveiled, or behind another in a pinned section). */
  useEffect(() => {
    const el = img.current;
    if (!el || eager || reduced) return;
    return arrive(el.parentNode, { at: 3.2, then: () => { el.loading = 'eager'; } });
  }, [src, eager]);

  return (
    <div className={cx('ph', className)} data-tone={tone} data-label={src ? undefined : label} {...rest}>
      {src && <img ref={keep} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />}
    </div>
  );
}

/* Magnetic: the button leans toward the pointer while it is over it, and springs back when it leaves. */
const lean = e => {
  if (!fine || reduced) return;
  const el = e.currentTarget, b = el.getBoundingClientRect();
  el.style.transform = `translate(${((e.clientX - b.left - b.width / 2) * .22).toFixed(1)}px,${((e.clientY - b.top - b.height / 2) * .34).toFixed(1)}px)`;
};
const spring = e => {
  if (!fine || reduced) return;
  const el = e.currentTarget;
  el.style.transition = 'transform .7s cubic-bezier(.16,1,.3,1), color .5s';
  el.style.transform = '';
  setTimeout(() => { el.style.transition = ''; }, 700);
};

/* The site's button: a link when it has an href, otherwise a <button>. fill makes it solid gold. */
export function Button({ href, fill, className, children, ...rest }) {
  const Tag = href ? 'a' : 'button';
  return (
    <Tag href={href} className={cx('btn', fill && 'btn-fill', className)} onPointerMove={lean} onPointerLeave={spring} {...rest}>
      <span>{children}</span>
    </Tag>
  );
}

/* Which line each word of a risen text is on, so the lines can follow one another. */
function lines(el) {
  let top = null, line = -1;
  el.querySelectorAll('.wi').forEach(word => {
    const y = word.parentNode.offsetTop;
    if (top === null || Math.abs(y - top) > 4) { top = y; line++; }
    word.style.setProperty('--l', line);
  });
}

/* Words that rise out of their own line, one line after another, the first time they come into view.
   Without script, or with reduced motion, the words are simply there.
     hold   the parent decides when: it adds the class "in" itself
     at     how far up the screen the text has to be (see arrive in the engine) */
export function Rise({ as: Tag = 'p', text, className, at, hold, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const offLayout = onLayout(() => lines(el));   // the lines can change with the window, and when the typefaces arrive
    const offArrive = hold ? null : arrive(el, { at, then: () => lines(el) });
    return () => { offLayout(); offArrive?.(); };
  }, [hold, at]);
  return (
    <Tag ref={ref} className={cx('rise', className)} {...rest}>
      {children}
      {text.split(' ').map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className="w"><span className="wi" style={{ '--k': i }}>{word}</span></span>
        </Fragment>
      ))}
    </Tag>
  );
}

/* Marks an element "in" the first time it comes into view; the stylesheet decides what that looks like
   (classes unveil, fade, rule, credit). Returns the ref to put on it. */
export function useArrive(options) {
  const ref = useRef(null);
  useEffect(() => arrive(ref.current, options), []);
  return ref;
}

/* A box that is unveiled from its foot when it arrives: wrap a Photo in it. */
export function Unveil({ className, at, wait, children, ...rest }) {
  const ref = useArrive({ at });
  return <div ref={ref} className={cx('unveil', className)} style={wait ? { '--wait': wait + 'ms' } : undefined} {...rest}>{children}</div>;
}

/* Something that fades up into place when it arrives. */
export function Fade({ as: Tag = 'div', className, at, wait, children, ...rest }) {
  const ref = useArrive({ at });
  return <Tag ref={ref} className={cx('fade', className)} style={wait ? { '--wait': wait + 'ms' } : undefined} {...rest}>{children}</Tag>;
}

/* The card's ruled diamond: a short line, a diamond, a short line. It draws out from the centre. */
export function Rule({ className }) {
  const ref = useArrive();
  return <div ref={ref} className={cx('rule', className)} aria-hidden="true"><i /></div>;
}

/* Depth: the element drifts as the page scrolls, faster or slower than the page around it.
   depth is how far, as a fraction of its distance from the middle of the screen (negative drifts the other way). */
export function useDrift(ref, depth = .08) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let top = 0, height = 0, was = null;
    const offLayout = onLayout(() => {
      el.style.transform = '';
      top = docTop(el); height = el.offsetHeight; was = null;
    });
    const offFrame = onFrame(({ H, W, scrollY }) => {
      const y = top - scrollY;
      if (y > H + 300 || y + height < -300) return;   // off screen
      const move = ((y + height / 2 - H / 2) * depth * (W < 901 ? .5 : 1)).toFixed(1);
      if (move === was) return;
      was = move;
      el.style.transform = `translate3d(0,${move}px,0)`;
    });
    return () => { offLayout(); offFrame(); el.style.transform = ''; };
  }, [depth]);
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

/* the size of a section's heading, and of the larger paragraph under it */
export const TITLE = 'display text-title text-[length:clamp(46px,7vw,124px)]';
export const LEDE = 'text-[length:clamp(20px,1.55vw,27px)] leading-[1.45]';

/* Whether the pointer is a mouse that has moved: sections that follow it check this. */
export const pointing = () => fine && !reduced && S.mouse.moved;
