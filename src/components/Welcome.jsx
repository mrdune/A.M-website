/* The welcome, under the arched window: the lotus draws itself and the statement rises, line after line. */
import { HERO } from '../content.js';
import { Lotus, Rise, Rule } from './ui.jsx';

export default function Welcome() {
  return (
    <section className="on-powder relative px-(--gutter) pt-[clamp(64px,12vh,150px)] pb-[clamp(80px,15vh,200px)] text-center" aria-label="The work">
      <Lotus draw className="mx-auto w-[clamp(46px,4.2vw,68px)]" />
      <Rise text={HERO.statement} className="display mx-auto mt-[clamp(24px,4.4vh,46px)] max-w-[23ch] text-[length:clamp(29px,3.9vw,70px)] leading-[1.13] text-title" />
      <Rule className="mt-[clamp(34px,6vh,66px)]" />
    </section>
  );
}
