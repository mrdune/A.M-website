/* 08, request a date: a full-screen photograph that settles into place as it comes up, the ways to get in
   touch on the left, and the form on a pale card on the right.

   The form has no server behind it: it opens the visitor's email app with the request written out,
   addressed to CONTACT.email in content.js. On a phone the card sits under the words, and the keyboard's
   return key steps from one field to the next. */
import { useEffect, useRef, useState } from 'react';
import { BOOKING, CONTACT } from '../content.js';
import { clamp, docTop, onFrame, onLayout, reduced, touch } from '../motion/engine.js';
import { today } from '../request.js';
import { Arrow, Fade, LEDE, Label, Photo, Pill, Rise, TITLE, cx } from './ui.jsx';

/* what the form must have, and how to ask for it */
const NEEDED = { name: 'your name', phone: 'a phone or WhatsApp number', occasion: 'the occasion', date: 'the date' };

const LABEL = 'grid gap-1.5';
const LABEL_TEXT = 'text-[13.5px] text-soft';
/* a rounded field; its edge darkens in use and turns red when it was left empty */
const FIELD = 'field w-full rounded-[16px] border border-line bg-transparent px-4 text-[17px] text-ink';
const CONTACT_LINK = 'link-line tap w-fit';

export default function Booking() {
  const section = useRef(null), photo = useRef(null), form = useRef(null);
  const [checked, setChecked] = useState({});   // after a try at sending: for each needed field, true if it was empty
  const [message, setMessage] = useState('');

  useEffect(() => { form.current.elements.date.min = today(); }, []);

  /* the photograph settles as the section comes up the screen */
  useEffect(() => {
    if (reduced) return;
    let top = 0, height = 1, was = -1;
    const offLayout = onLayout(() => { top = docTop(section.current); height = section.current.offsetHeight; was = -1; });
    const offFrame = onFrame(({ scrollY, H }) => {
      const p = clamp((scrollY + H - top) / (H + height));   // 0 as its top comes up the screen, 1 as its foot leaves
      if (Math.abs(p - was) < .0005 || p <= 0 || p >= 1) return;
      was = p;
      photo.current.style.transform = `translate3d(0,${((p - .5) * -12).toFixed(2)}%,0) scale(${(1.22 - clamp(p * 1.6) * .1).toFixed(4)})`;
    });
    return () => { offLayout(); offFrame(); };
  }, []);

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
  /* On a phone's keyboard the return key reads "next" on the first two fields: this makes it do that,
     rather than send a form that is still half empty. A computer's Enter key is left as it was. */
  const onward = e => {
    if (!touch || e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    form.current.elements[e.target.name === 'name' ? 'phone' : 'occasion'].focus();
  };
  /* for a needed field: its name, and whether it was found empty */
  const need = name => ({ name, required: true, 'aria-invalid': name in checked ? checked[name] : undefined });

  return (
    <section ref={section} id="book" className="book on-photo relative overflow-hidden" data-bar="photo" aria-labelledby="book-title">
      <div ref={photo} className="book-photo absolute inset-0 will-change-transform">
        <Photo tone="rose" src={BOOKING.photo.wide} tall={BOOKING.photo.tall} alt="" className="size-full" />
      </div>
      <div className="book-shade absolute inset-0" aria-hidden="true" />

      <div className="measure relative grid min-h-[100svh] grid-cols-[minmax(0,1fr)_minmax(0,470px)] items-center gap-[clamp(40px,7vw,130px)] py-[clamp(110px,17vh,180px)] max-desk:grid-cols-[1fr] max-desk:gap-12 max-desk:pb-[60px]">
        <div>
          <Label num="08">Booking</Label>
          <Rise as="h2" id="book-title" text="Request a date." className={cx(TITLE, 'mt-[clamp(22px,3.4vh,36px)] max-w-[9ch]')} />
          <Fade className="mt-[clamp(20px,3.6vh,36px)] max-w-[36ch]" wait={120}>
            <p className={LEDE}>{CONTACT.travel}</p>
            <div className="mt-[clamp(26px,4.4vh,44px)] grid gap-2 max-desk:gap-4 border-t border-line pt-[clamp(18px,3vh,28px)] text-[length:clamp(17px,1.3vw,20px)]">
              <a href={`tel:${CONTACT.tel}`} className={CONTACT_LINK}>{CONTACT.phone}</a>
              <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className={CONTACT_LINK}>{CONTACT.instagram}</a>
              <a href={`mailto:${CONTACT.email}`} className={CONTACT_LINK}>{CONTACT.email}</a>
              <span className="text-soft">{CONTACT.place}</span>
            </div>
          </Fade>
        </div>

        <Fade className="settle book-card paper rounded-[28px] px-[clamp(20px,2.6vw,36px)] pt-[clamp(24px,3.4vh,34px)] pb-[clamp(22px,3vh,30px)]" wait={160}>
          <p className="display text-[length:clamp(22px,1.8vw,28px)] leading-[1.2] italic">{BOOKING.sub}</p>
          <form ref={form} className="mt-5 grid gap-4" noValidate onSubmit={send} onInput={retry}>
            {/* occasion and date in one box, side by side, as a hotel's check-in and check-out */}
            <div className="pair grid grid-cols-[1fr_1fr] rounded-[18px] border border-line max-[400px]:grid-cols-[1fr]">
              <label className="grid gap-0.5 px-4 pt-3 pb-2">
                <span className={LABEL_TEXT}>Occasion</span>
                <select {...need('occasion')} defaultValue="" className="field-bare h-9 w-full text-[17px] text-ink">
                  <option value="">Choose one</option>
                  {BOOKING.occasions.map(occasion => <option key={occasion}>{occasion}</option>)}
                </select>
              </label>
              <label className="grid gap-0.5 border-l border-line px-4 pt-3 pb-2 max-[400px]:border-t max-[400px]:border-l-0">
                <span className={LABEL_TEXT}>Date</span>
                <input {...need('date')} type="date" className="field-bare h-9 w-full text-[17px] text-ink" />
              </label>
            </div>
            <div className="grid grid-cols-[1fr_1fr] gap-3 max-[520px]:grid-cols-[1fr]">
              <label className={LABEL}>
                <span className={LABEL_TEXT}>Your name</span>
                <input {...need('name')} autoComplete="name" autoCapitalize="words" enterKeyHint="next" onKeyDown={onward} className={cx(FIELD, 'h-12')} />
              </label>
              <label className={LABEL}>
                <span className={LABEL_TEXT}>Phone or WhatsApp</span>
                <input {...need('phone')} type="tel" autoComplete="tel" enterKeyHint="next" onKeyDown={onward} className={cx(FIELD, 'h-12')} />
              </label>
            </div>
            <label className={LABEL}>
              <span className={LABEL_TEXT}>Anything we should know</span>
              <textarea name="msg" rows="2" className={cx(FIELD, 'resize-none py-3 leading-[1.45]')} />
            </label>
            <Pill kind="fill" type="submit" className="mt-1 h-13 w-full justify-center">Request this date<Arrow className="size-4" /></Pill>
            <p className="min-h-[1.4em] text-center text-[14.5px] leading-snug text-soft" role="status" aria-live="polite">
              {message || 'Sending opens your email app with the request written out.'}
            </p>
          </form>
        </Fade>
      </div>
    </section>
  );
}
