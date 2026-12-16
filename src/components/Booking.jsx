/* Request a date: the hotel's reservation desk, with the form on a card like the back of the visiting card.

   The card tilts in the hand as the pointer moves over it (and holds still while someone is typing).
   The form has no server behind it: it opens the visitor's email app with the request written out,
   addressed to CONTACT.email in content.js. An occasion and date chosen in the bar on the opening
   screen are already filled in when you get here.

   On a phone the card lies flat, everything on it is centred, the two short fields stack on the
   narrowest screens, and the keyboard's return key steps from one field to the next. */
import { useEffect, useRef, useState } from 'react';
import { BOOKING, CONTACT } from '../content.js';
import { fine, reduced, touch } from '../motion/engine.js';
import { onOffer, today } from '../request.js';
import { Button, Fade, Lotus, Rise, TITLE, cx } from './ui.jsx';

/* what the form must have, and how to ask for it */
const NEEDED = { name: 'your name', phone: 'a phone or WhatsApp number', occasion: 'the occasion', date: 'the date' };

const LABEL = 'grid gap-0.5';
const LABEL_TEXT = 'text-[11px] font-normal tracking-[.22em] text-gold uppercase';
/* a field is one line under its label; the line turns pale gold in use and red when it was left empty.
   On a phone the form is centred like the rest of the card: labels, what is typed, the button and its message.
   (The choice and the date are drawn by the browser; index.css puts those two on the centre line.) */
const FIELD = cx(
  'w-full border-b border-hair bg-transparent pt-2 pb-[10px] text-[19px] text-bone [transition:border-color_.3s] [color-scheme:dark]',
  'focus:border-champagne focus:outline-none aria-invalid:not-focus:border-alert',
  'max-desk:text-center',
);
const CONTACT_LINK = 'tap [--tap:-5px_-12px] [transition:color_.3s] hover:text-champagne touch:active:text-champagne';

export default function Booking() {
  const card = useRef(null), form = useRef(null);
  const [checked, setChecked] = useState({});   // after a try at sending: for each needed field, true if it was empty
  const [message, setMessage] = useState('');

  useEffect(() => {
    const f = form.current.elements;
    // no dates in the past. Set here because "today" is the visitor's, known only in the browser
    f.date.min = today();
    // what was chosen in the bar on the opening screen
    return onOffer(({ occasion, date }) => {
      if (occasion) f.occasion.value = occasion;
      if (date) f.date.value = date;
      if (fine) setTimeout(() => f.name.focus({ preventScroll: true }), 1700);
    });
  }, []);

  const tilt = e => {
    if (!fine || reduced) return;
    const el = card.current;
    if (el.contains(document.activeElement)) return;   // hold still while someone is typing
    const b = el.getBoundingClientRect();
    el.style.setProperty('--ry', (((e.clientX - b.left) / b.width - .5) * 2.6).toFixed(2) + 'deg');
    el.style.setProperty('--rx', (-((e.clientY - b.top) / b.height - .5) * 2.6).toFixed(2) + 'deg');
  };
  const flat = () => {
    if (!fine || reduced) return;
    card.current.style.setProperty('--rx', '0deg');
    card.current.style.setProperty('--ry', '0deg');
  };

  const send = e => {
    e.preventDefault();
    const f = form.current.elements;
    const empty = Object.keys(NEEDED).filter(name => !f[name].value.trim());
    setChecked(Object.fromEntries(Object.keys(NEEDED).map(name => [name, empty.includes(name)])));
    if (empty.length) {
      const asks = empty.map(name => NEEDED[name]);
      setMessage(`Still needed: ${asks.length > 1 ? asks.slice(0, -1).join(', ') + ' and ' + asks[asks.length - 1] : asks[0]}.`);
      f[empty[0]].focus();
      return;
    }
    const lines = [`Name: ${f.name.value}`, `Phone: ${f.phone.value}`, `Occasion: ${f.occasion.value}`, `Date: ${f.date.value}`, f.msg.value && `Notes: ${f.msg.value}`].filter(Boolean);
    location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Date request: ${f.occasion.value}, ${f.date.value}`)}&body=${encodeURIComponent(lines.join('\n'))}`;
    setMessage(`Your email app should open with the request written out. If it doesn't, write to ${CONTACT.email}.`);
  };
  /* typing in a field clears its mark */
  const retry = e => {
    const { name } = e.target;
    setChecked(was => { if (!(name in was)) return was; const { [name]: _, ...rest } = was; return rest; });
  };
  /* On a phone's keyboard the return key reads "next" on the first two fields. This makes it do that,
     rather than send a form that is still half empty. A computer's Enter key is left as it was. */
  const onward = e => {
    if (!touch || e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    form.current.elements[e.target.name === 'name' ? 'phone' : 'occasion'].focus();
  };
  /* for a needed field: its name, and whether it was found empty */
  const need = name => ({ name, required: true, 'aria-invalid': name in checked ? checked[name] : undefined });

  return (
    <section id="book" className="on-ink relative pt-[clamp(100px,17vh,230px)] pb-[clamp(70px,11vh,140px)]" data-ground="ink" aria-labelledby="book-title">
      <div className="measure grid grid-cols-[minmax(0,.86fr)_minmax(0,1.14fr)] items-start gap-[clamp(40px,7vw,130px)] max-desk:grid-cols-[1fr] max-desk:gap-14 max-desk:text-center">
        <div>
          <Rise as="h2" id="book-title" text="Request a date" className={cx(TITLE, 'foil-words max-w-[7ch] max-desk:mx-auto max-desk:max-w-none')} />
          <p className="display mt-[clamp(16px,3vh,32px)] text-[length:clamp(21px,1.8vw,30px)] leading-[1.25] text-gold italic max-desk:text-balance">{BOOKING.sub}</p>

          <Fade className="mt-[clamp(34px,6vh,70px)] grid justify-items-start gap-1.5 border-t border-hair pt-[clamp(20px,3.4vh,34px)] text-[length:clamp(19px,1.5vw,25px)] max-desk:justify-items-center max-desk:gap-2.5">
            <a href={`tel:${CONTACT.tel}`} className={CONTACT_LINK}>{CONTACT.phone}</a>
            <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className={CONTACT_LINK}>{CONTACT.instagram}</a>
            <a href={`mailto:${CONTACT.email}`} className={CONTACT_LINK}>{CONTACT.email}</a>
            <span>{CONTACT.place}</span>
            <p className="mt-3 max-w-[30ch] text-[16px] text-soft">{CONTACT.travel}</p>
          </Fade>
        </div>

        <div
          ref={card}
          className={cx(
            'weave relative mt-[clamp(0px,3vh,40px)] px-[clamp(26px,4.6vw,76px)] pt-[clamp(64px,9vh,96px)] pb-[clamp(40px,6vh,68px)]',
            '[transform:perspective(1600px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] [transition:transform_.5s_var(--ease-lux)]',
            'max-desk:mt-9 max-desk:[transform:none] motion-reduce:[transform:none]',
          )}
          onPointerMove={tilt}
          onPointerLeave={flat}
          onFocus={flat}
        >
          {/* the card's double border */}
          <div className="pointer-events-none absolute inset-[clamp(9px,1.1vw,16px)] border border-gold after:absolute after:inset-[6px] after:border after:border-hair" aria-hidden="true" />
          {/* the lotus in its diamond, as on the card, set into the top edge */}
          <div className="absolute top-0 left-1/2 grid size-[clamp(64px,6vw,84px)] -translate-1/2 rotate-45 place-items-center border border-gold bg-night outline outline-offset-[6px] outline-hair" aria-hidden="true">
            <Lotus className="w-[62%] -rotate-45 [stroke-width:1.2]" />
          </div>

          <form ref={form} className="form relative grid gap-[18px] text-left max-desk:text-center" noValidate onSubmit={send} onInput={retry}>
            <label className={LABEL}>
              <span className={LABEL_TEXT}>Your name</span>
              <input {...need('name')} autoComplete="name" autoCapitalize="words" enterKeyHint="next" onKeyDown={onward} className={FIELD} />
            </label>
            <label className={LABEL}>
              <span className={LABEL_TEXT}>Phone or WhatsApp</span>
              <input {...need('phone')} type="tel" autoComplete="tel" enterKeyHint="next" onKeyDown={onward} className={FIELD} />
            </label>
            {/* side by side, or one above the other where a phone is too narrow to show a whole occasion */}
            <div className="grid grid-cols-[1fr_1fr] gap-[22px] max-[480px]:grid-cols-[1fr] max-[480px]:gap-[18px]">
              <label className={LABEL}>
                <span className={LABEL_TEXT}>Occasion</span>
                <select {...need('occasion')} defaultValue="" className={cx(FIELD, '[&_option]:bg-night [&_option]:text-bone')}>
                  <option value="">Choose one</option>
                  {BOOKING.occasions.map(occasion => <option key={occasion}>{occasion}</option>)}
                </select>
              </label>
              <label className={LABEL}>
                <span className={LABEL_TEXT}>Date</span>
                <input {...need('date')} type="date" className={FIELD} />
              </label>
            </div>
            <label className={LABEL}>
              <span className={LABEL_TEXT}>Anything we should know</span>
              <textarea name="msg" rows="2" className={FIELD} />
            </label>
            <Button fill type="submit" className="mt-3 justify-self-start max-desk:justify-self-center">Request this date</Button>
            <p className="form-msg min-h-[1.5em] text-[16px] text-champagne" role="status" aria-live="polite">{message}</p>
          </form>
        </div>
      </div>
    </section>
  );
}
