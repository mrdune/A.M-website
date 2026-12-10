/* Book a date: built like the back of the visiting card.

   The card tilts in the hand as the pointer moves over it (and holds still while someone is typing).
   The form has no server behind it: it opens the visitor's email app with the request written out,
   addressed to CONTACT.email in content.js.

   On a phone the card lies flat, the two short fields stack, and the keyboard's return key steps
   from one field to the next. */
import { useEffect, useRef, useState } from 'react';
import { BOOKING, CONTACT } from '../content.js';
import { fine, reduced, touch } from '../motion/engine.js';
import { Button, Lotus, cx, useRise, useSheen } from './ui.jsx';

/* what the form must have, and how to ask for it */
const NEEDED = { name: 'your name', phone: 'a phone or WhatsApp number', occasion: 'the occasion', date: 'the date' };

/* the small capitals above each column, with a fine line running off one side (both sides on a phone) */
const HEAD = 'mb-[22px] flex items-center gap-[18px] font-caps text-[14px] font-normal tracking-[.42em] text-gold uppercase';
const LINE_BEFORE = 'before:h-px before:flex-1 before:bg-line max-desk:after:h-px max-desk:after:flex-1 max-desk:after:bg-line';
const LINE_AFTER = 'after:h-px after:flex-1 after:bg-line max-desk:before:h-px max-desk:before:flex-1 max-desk:before:bg-line';

const LABEL = 'grid gap-0.5';
const LABEL_TEXT = 'text-[17px] text-mute';
/* a field is one line under its label; the line turns pale gold in use and red when it was left empty.
   On a phone the form is centred like the rest of the card: labels, what is typed, the button and its message.
   (The choice and the date are drawn by the browser; index.css puts those two on the centre line.) */
const FIELD = cx(
  'w-full border-b border-line pt-1.5 pb-[9px] text-[21px] text-bone [transition:border-color_.3s]',
  'focus:border-champagne focus:outline-none aria-invalid:not-focus:border-alert',
  'max-desk:text-center',
);
/* on a phone the three links sit 10px apart, and each answers a finger across its own line and half of each gap */
const CONTACT_LINK = 'tap [--tap:-5px_-12px] [transition:color_.3s] hover:text-champagne touch:active:text-champagne';

export default function Booking() {
  const title = useRise();
  useSheen(title);
  const card = useRef(null), form = useRef(null);
  const [checked, setChecked] = useState({});   // after a try at sending: for each needed field, true if it was empty
  const [message, setMessage] = useState('');

  useEffect(() => {
    // no dates in the past. Set here because "today" is the visitor's, known only in the browser
    const now = new Date();
    form.current.elements.date.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }, []);

  const tilt = e => {
    if (!fine || reduced) return;
    const el = card.current;
    if (el.contains(document.activeElement)) return;   // hold still while someone is typing
    const b = el.getBoundingClientRect();
    el.style.setProperty('--ry', (((e.clientX - b.left) / b.width - .5) * 3).toFixed(2) + 'deg');
    el.style.setProperty('--rx', (-((e.clientY - b.top) / b.height - .5) * 3).toFixed(2) + 'deg');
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
    <section id="book" className="book px-[clamp(14px,3vw,48px)] pb-[clamp(60px,10vh,120px)]" aria-labelledby="book-title">
      <div
        ref={card}
        className={cx(
          'weave relative mx-auto max-w-[1400px] px-[clamp(24px,6vw,110px)] py-[clamp(56px,9vh,120px)] text-center',
          '[transform:perspective(1600px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] [transition:transform_.5s_var(--ease-lux)]',
          'max-desk:[transform:none] motion-reduce:[transform:none]',
        )}
        onPointerMove={tilt}
        onPointerLeave={flat}
        onFocus={flat}
      >
        {/* the card's double border */}
        <div className="pointer-events-none absolute inset-[clamp(10px,1.4vw,20px)] border-2 border-gold after:absolute after:inset-[7px] after:border after:border-line" aria-hidden="true" />

        <h2
          ref={title}
          id="book-title"
          className={cx(
            'foil pl-[.14em] text-[length:clamp(40px,8vw,140px)] leading-none font-medium tracking-[.14em] uppercase max-desk:pl-[.06em] max-desk:tracking-[.06em]',
            'max-desk:text-[length:max(min(10.4vw,40px),8vw)]',   // a little smaller on the narrowest phones, so the three words stay on one line
          )}
        >
          Book a date
        </h2>
        <p className="mt-2.5 text-[length:clamp(20px,1.8vw,30px)] text-gold max-desk:text-balance"><em>{BOOKING.sub}</em></p>

        <div className="mt-[clamp(40px,7vh,84px)] grid grid-cols-[1fr_auto_1.25fr] items-center gap-[clamp(28px,4vw,70px)] max-desk:grid-cols-[1fr]">
          <div className="grid justify-items-end gap-2 text-right text-[length:clamp(22px,1.9vw,30px)] max-desk:justify-items-center max-desk:gap-2.5 max-desk:text-center">
            <h3 className={cx(HEAD, LINE_BEFORE, 'w-full')}>Contact</h3>
            <a href={`tel:${CONTACT.tel}`} className={CONTACT_LINK}>{CONTACT.phone}</a>
            <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className={CONTACT_LINK}>{CONTACT.instagram}</a>
            <a href={`mailto:${CONTACT.email}`} className={CONTACT_LINK}>{CONTACT.email}</a>
            <span>{CONTACT.place}</span>
            <p className="mt-3 max-w-[26ch] text-[18px] text-mute italic">{CONTACT.travel}</p>
          </div>

          {/* the lotus in its diamond, as on the card */}
          <div className="max-desk:order-first max-desk:grid max-desk:place-items-center max-desk:py-5" aria-hidden="true">
            <div className="grid aspect-square w-[clamp(110px,11vw,160px)] rotate-45 place-items-center border-2 border-gold bg-panel outline outline-offset-8 outline-line">
              <Lotus className="w-[58%] -rotate-45 [stroke-width:1.1]" />
            </div>
          </div>

          <form ref={form} className="form grid gap-4 text-left max-desk:text-center" noValidate onSubmit={send} onInput={retry}>
            <h3 className={cx(HEAD, LINE_AFTER)}>Request a date</h3>
            <label className={LABEL}>
              <span className={LABEL_TEXT}>Your name</span>
              <input {...need('name')} autoComplete="name" autoCapitalize="words" enterKeyHint="next" onKeyDown={onward} className={FIELD} />
            </label>
            <label className={LABEL}>
              <span className={LABEL_TEXT}>Phone or WhatsApp</span>
              <input {...need('phone')} type="tel" autoComplete="tel" enterKeyHint="next" onKeyDown={onward} className={FIELD} />
            </label>
            {/* side by side, or one above the other where a phone is too narrow to show a whole occasion */}
            <div className="grid grid-cols-[1fr_1fr] gap-[22px] max-[480px]:grid-cols-[1fr] max-[480px]:gap-4">
              <label className={LABEL}>
                <span className={LABEL_TEXT}>Occasion</span>
                <select {...need('occasion')} defaultValue="" className={cx(FIELD, '[&_option]:bg-panel [&_option]:text-bone')}>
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
            <Button gold type="submit" className="mt-2 justify-self-start max-desk:justify-self-center">Request this date</Button>
            <p className="form-msg min-h-[1.5em] text-[18px] text-champagne italic" role="status" aria-live="polite">{message}</p>
          </form>
        </div>
      </div>
    </section>
  );
}
