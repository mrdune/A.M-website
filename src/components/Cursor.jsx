/* The pointer, on devices that have one: a small gold diamond with a ring that trails it.
   The ring grows over anything you can press, fills and shows a word over the services list
   (data-cursor="View"), and turns dark over a gold button so it stays visible. */
import { useEffect, useRef } from 'react';
import { S, fine, lerp, onFirstMove, onFrame, reduced } from '../motion/engine.js';

export default function Cursor() {
  const el = useRef(null), ringEl = useRef(null), dotEl = useRef(null), labelEl = useRef(null);

  useEffect(() => {
    if (!fine || reduced) return;
    const cursor = el.current, body = document.body;
    const ring = { x: S.mouse.x, y: S.mouse.y };
    const ac = new AbortController();
    body.classList.add('has-cursor');

    document.addEventListener('mouseover', e => {
      const t = e.target.closest('a,button,input,select,textarea,[data-cursor]');
      const lab = t && t.closest('[data-cursor]');
      cursor.classList.toggle('is-active', !!t);
      cursor.classList.toggle('is-label', !!lab);
      cursor.classList.toggle('is-dark', !!(t && t.closest('.btn')));
      if (lab) labelEl.current.textContent = lab.dataset.cursor;
    }, { signal: ac.signal });
    document.addEventListener('mouseleave', () => cursor.classList.remove('is-live'), { signal: ac.signal });
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') cursor.classList.add('is-live'); }, { passive: true, signal: ac.signal });

    const offFirst = onFirstMove(m => { ring.x = m.x; ring.y = m.y; });
    const offFrame = onFrame(({ mouse }) => {
      ring.x = lerp(ring.x, mouse.x, .16); ring.y = lerp(ring.y, mouse.y, .16);
      dotEl.current.style.transform = `translate(${mouse.x}px,${mouse.y}px) rotate(45deg)`;
      ringEl.current.style.transform = `translate(${ring.x.toFixed(1)}px,${ring.y.toFixed(1)}px)`;
    });
    return () => { ac.abort(); offFirst(); offFrame(); body.classList.remove('has-cursor'); };
  }, []);

  return (
    <div ref={el} className="cursor" aria-hidden="true">
      <div ref={ringEl} className="cursor-ring"><span ref={labelEl} className="cursor-label" /></div>
      <div ref={dotEl} className="cursor-dot" />
    </div>
  );
}
