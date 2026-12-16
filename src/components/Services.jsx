/* What the artist does: five kinds of work as one large list.

   The row under the pointer lights up and leans into italic, the others step back, and a
   diamond-shaped portrait follows the pointer, showing that row's picture.

   A touch screen has no pointer to follow, so there the row at eye level is the lit one, and the
   light moves down the list as it scrolls by. */
import { useEffect, useRef, useState } from 'react';
import { SERVICES } from '../content.js';
import { clamp, docTop, fine, lerp, onFirstMove, onFrame, onLayout, reduced, touch } from '../motion/engine.js';
import { Photo, cx, useRise } from './ui.jsx';

/* The row is the link. Its colour is the name's colour: bone, champagne when it is the one you are on,
   and faint when you are on another row of the list. */
const ROW = cx(
  'group relative grid grid-cols-[1fr_minmax(0,34ch)] items-center gap-10 overflow-hidden py-[clamp(18px,2.6vh,34px)] text-bone',
  'max-desk:grid-cols-[1fr] max-desk:gap-1.5',
  // a wash of gold wipes in behind the row from the left
  'before:absolute before:inset-0 before:origin-left before:bg-[linear-gradient(90deg,rgba(224,182,74,.12),transparent_70%)]',
  'before:[transform:scaleX(0)] before:[transition:transform_.7s_var(--ease-lux)]',
  'hover:text-champagne hover:before:[transform:scaleX(1)]',
  'focus-visible:text-champagne focus-visible:before:[transform:scaleX(1)]',
  'data-lit:text-champagne data-lit:before:[transform:scaleX(1)]',   // data-lit: the row at eye level on a touch screen
  'group-hover/disc:[&:not(:hover)]:text-bone/28',
);
const NAME = cx(
  'relative text-[length:clamp(44px,7.4vw,128px)] leading-none font-light tracking-[-.02em]',
  '[transition:transform_.7s_var(--ease-lux),color_.4s]',
  'group-hover:[transform:translateX(clamp(16px,3vw,56px))] group-hover:italic',
  'group-focus-visible:[transform:translateX(clamp(16px,3vw,56px))] group-focus-visible:italic',
  'group-data-lit:[transform:translateX(clamp(16px,3vw,56px))] group-data-lit:italic',
);
const COPY = 'relative text-[length:clamp(17px,1.2vw,20px)] leading-[1.45] text-mute [transition:color_.4s] group-hover:text-bone group-focus-visible:text-bone group-data-lit:text-bone';

export default function Services() {
  const title = useRise();
  /* which row's picture the portrait shows, whether it is open, and whether it was already open
     when the row changed (then one picture dissolves into the next; otherwise it simply opens on it) */
  const [portrait, setPortrait] = useState({ row: 0, on: false, swap: false });
  const open = useRef(false);   // whether the portrait is open on screen right now
  useEffect(() => { open.current = portrait.on; });
  const show = row => { if (fine && !reduced) setPortrait({ row, on: true, swap: open.current }); };
  const hide = () => setPortrait(was => was.on ? { ...was, on: false } : was);   // keeps its picture while it closes

  /* touch screens: light the row that the eye-level line (a little above the middle of the screen) runs through */
  const list = useRef(null);
  useEffect(() => {
    if (!touch || reduced) return;
    const rows = [...list.current.querySelectorAll('a')];
    let edges = [], lit = -1;   // edges: each row's top, then the last row's foot
    const offLayout = onLayout(() => {
      edges = rows.map(docTop);
      edges.push(edges[edges.length - 1] + rows[rows.length - 1].offsetHeight);
    });
    const offFrame = onFrame(({ H, scrollY }) => {
      const eye = scrollY + H * .46;
      let now = -1;
      if (eye >= edges[0] && eye < edges[edges.length - 1]) { now = 0; while (eye >= edges[now + 1]) now++; }
      if (now === lit) return;
      if (lit >= 0) rows[lit].removeAttribute('data-lit');
      if (now >= 0) rows[now].setAttribute('data-lit', '');
      lit = now;
    });
    return () => { offLayout(); offFrame(); if (lit >= 0) rows[lit].removeAttribute('data-lit'); };
  }, []);

  return (
    <section className="index relative pt-[clamp(100px,16vh,220px)] pb-[clamp(80px,12vh,160px)]" aria-labelledby="index-title">
      <div className="measure">
        <h2 ref={title} id="index-title" className="mb-[clamp(36px,6vh,80px)] text-[length:clamp(30px,3.4vw,56px)] font-light text-champagne italic">
          One kit, five kinds of day.
        </h2>
        <ul ref={list} className="disc group/disc border-t border-line">
          {SERVICES.map((service, row) => (
            <li key={service.name} className="border-b border-line">
              <a
                href={service.href}
                data-tone={service.tone}
                data-cursor={service.cursor}
                className={ROW}
                onPointerEnter={() => show(row)}
                onPointerLeave={hide}
              >
                <span className={NAME}>{service.name}</span>
                <span className={COPY}>{service.copy}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <Portrait {...portrait} />
    </section>
  );
}

/* The portrait that follows the pointer. It trails a little behind and tilts with the pointer's speed.
   Its five pictures are fetched the first time a pointer moves, so a phone never asks for them. */
function Portrait({ row, on, swap }) {
  const el = useRef(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!fine || reduced) return;
    const box = el.current, at = { x: 0, y: 0 };
    let height = 0;
    const offFirst = onFirstMove(m => { at.x = m.x; at.y = m.y; setArmed(true); });
    const offLayout = onLayout(() => { height = box.offsetHeight; });
    const offFrame = onFrame(({ mouse }) => {
      at.x = lerp(at.x, mouse.x, .1); at.y = lerp(at.y, mouse.y, .1);
      box.style.transform = `translate3d(${(at.x + 40).toFixed(1)}px,${(at.y - height / 2).toFixed(1)}px,0) rotate(${clamp((mouse.x - at.x) * .04, -8, 8).toFixed(2)}deg)`;
    });
    return () => { offFirst(); offLayout(); offFrame(); };
  }, []);

  return (
    <div ref={el} className={cx('float-img', on && 'is-on')} aria-hidden="true">
      <Photo tone={SERVICES[row].tone} />
      {armed && SERVICES.map((service, i) => (
        <img
          key={service.name}
          src={service.photo}
          alt=""
          decoding="async"
          className={cx(
            'absolute inset-0 size-full object-cover',
            // the new picture fades in over the last one, which waits underneath until it is covered
            i === row ? 'z-1 opacity-100' : 'opacity-0',
            swap && (i === row ? '[transition:opacity_.4s]' : '[transition:opacity_0s_.4s]'),
          )}
        />
      ))}
    </div>
  );
}
