/* 02, services: five cards, each a photograph over its name, a line about the work and a link to see more.
   Three across and two below on a computer; one under another on a phone. The cards settle into place one
   after another as they come up the screen, and the photograph leans in under the pointer. */
import { SERVICES } from '../content.js';
import { Arrow, Fade, Label, Photo, Rise, SECTION, TITLE, cx } from './ui.jsx';

export default function Services() {
  return (
    <section id="services" className="paper" data-bar="paper" aria-labelledby="services-title">
      <div className={cx(SECTION, 'pt-0')}>
        <Label num="02">Services</Label>
        <Rise as="h2" id="services-title" text="One kit, five kinds of day." className={cx(TITLE, 'mt-[clamp(22px,3.4vh,36px)] max-w-[14ch]')} />

        <ul className="mt-[clamp(44px,8vh,84px)] grid grid-cols-6 gap-[clamp(14px,1.5vw,22px)] max-desk:grid-cols-1">
          {SERVICES.map((s, i) => (
            <Fade as="li" key={s.name} wait={(i % 3) * 110} className={cx('settle', i < 3 ? 'col-span-2' : 'col-span-3', 'max-desk:col-span-1')}>
              <a href={s.href} className="card group flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-card">
                <Photo tone={s.tone} src={s.card} alt="" className={cx('card-photo overflow-hidden', i < 3 ? 'aspect-[16/11]' : 'aspect-[16/8.4] max-desk:aspect-[16/11]')} sizes="(min-width: 901px) 33vw, 100vw" />
                <div className="flex flex-1 flex-col px-[clamp(20px,2vw,30px)] pt-[clamp(18px,2.6vh,26px)] pb-[clamp(20px,2.8vh,28px)]">
                  <h3 className="display text-[length:clamp(28px,2.3vw,38px)]">{s.name}</h3>
                  <p className="mt-2.5 max-w-[40ch] text-[16.5px] leading-[1.55] text-soft">{s.copy}</p>
                  <span className="mt-auto flex items-center gap-2.5 pt-5 text-[15px] text-accent">
                    <span className="link-line">{s.more}</span>
                    <Arrow className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
                  </span>
                </div>
              </a>
            </Fade>
          ))}
        </ul>
      </div>
    </section>
  );
}
