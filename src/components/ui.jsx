/* Small pieces used by more than one section. */
import { Fragment, useEffect, useRef } from 'react';
import { arrive, clamp, docTop, onFrame, onLayout, reduced } from '../motion/engine.js';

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

/* The lotus from the visiting card. pathLength lets it be drawn stroke by stroke (class lotus-draw). */
export function Lotus({ className }) {
  return (
    <svg className={cx('lotus', className)} viewBox="0 0 64 48" aria-hidden="true">
      {LOTUS.map((d, i) => <path key={d} pathLength="1" d={d} style={{ '--i': i }} />)}
    </svg>
  );
}

/* A photograph in its frame. src is a file in public/photos; tall, if given, is the upright cut that
   upright screens get instead.

   Behind the picture sits a soft gradient in one of the tones set in index.css. That is what shows while the
   file is on its way. Pictures are fetched as they come within three screens; eager fetches one now. */
export function Photo({ tone, src, tall, alt = '', eager, className, sizes = '100vw', ...rest }) {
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

  /* Fetched when the frame is within three screens, by the engine's count rather than the browser's own:
     the browser does not count a picture that is covered (behind another in a pinned section). */
  useEffect(() => {
    const el = img.current;
    if (!el || eager || reduced) return;
    return arrive(el.closest('.ph'), { at: 3.2, then: () => { el.loading = 'eager'; } });
  }, [src, eager]);

  const picture = <img ref={img} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" sizes={sizes} />;
  return (
    <div className={cx('ph', className)} data-tone={tone} {...rest}>
      {tall ? <picture><source media="(orientation: portrait)" srcSet={tall} />{picture}</picture> : picture}
    </div>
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
   (classes fade, settle, bars). Returns the ref to put on it. */
export function useArrive(options) {
  const ref = useRef(null);
  useEffect(() => arrive(ref.current, options), []);
  return ref;
}

/* Something that fades up into place when it arrives. */
export function Fade({ as: Tag = 'div', className, at, wait, style, children, ...rest }) {
  const ref = useArrive({ at });
  return <Tag ref={ref} className={cx('fade', className)} style={wait ? { '--wait': wait + 'ms', ...style } : style} {...rest}>{children}</Tag>;
}

/* A section's number and name, with a short rule between them: 01 —— The artist */
export function Label({ num, children, className }) {
  const ref = useArrive();
  return (
    <p ref={ref} className={cx('label fade flex items-center gap-4 text-[14px] text-soft', className)}>
      <span className="tabular-nums">{num}</span>
      <i className="label-rule block h-px w-8 bg-current opacity-50" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/* A figure that counts up from nought when it arrives. The figure itself is in the markup, for readers and
   for a page without script; the count is drawn over it. */
export function Count({ value, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (reduced) return;
    const shown = el.querySelector('[data-count]');
    let raf = 0;
    shown.textContent = '0';
    const off = arrive(el, {
      at: .9,
      then: () => {
        const t0 = performance.now();
        const step = now => {
          const t = clamp((now - t0) / 1400);
          shown.textContent = String(Math.round(value * (1 - Math.pow(1 - t, 4))));
          if (t < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
    });
    return () => { off(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref} className={className}><span data-count aria-hidden="true">{value}</span><span className="sr-only">{value}</span></span>;
}

/* The arrow used on buttons and links. */
export const Arrow = ({ className }) => (
  <svg className={cx('arrow', className)} viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
);

/* The site's rounded button: a link when it has an href, otherwise a <button>.
   kind: 'fill' (the accent colour), 'line' (an outline in the colour of the words), 'glass' (frosted, over
   photographs), 'bar' (the bar's: an outline over photographs, filled over the paper). */
export function Pill({ href, kind = 'line', className, children, ...rest }) {
  const Tag = href ? 'a' : 'button';
  return (
    <Tag href={href} type={href ? undefined : 'button'} className={cx('pill', `pill-${kind}`, className)} {...rest}>
      <span className="pill-text" data-text={typeof children === 'string' ? children : undefined}>{children}</span>
    </Tag>
  );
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
      el.style.transform = `translate3d(0,${move}px,0) scale(${1 + Math.abs(depth) * 1.6})`;
    });
    return () => { offLayout(); offFrame(); el.style.transform = ''; };
  }, [depth]);
}

/* the size of a section's heading, and of the paragraph under it */
export const TITLE = 'display text-[length:clamp(40px,5.2vw,86px)]';
export const LEDE = 'text-[length:clamp(17px,1.25vw,20px)] leading-[1.6] text-soft';

/* where the page's own sections sit: a centred column with a fluid margin */
export const SECTION = 'measure py-[clamp(90px,15vh,170px)]';
