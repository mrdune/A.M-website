/* The page, top to bottom. Words and details are in content.js; colours and type in index.css;
   scroll and pointer motion in motion/engine.js, which each section plugs into. */
import { useEffect } from 'react';
import { start } from './motion/engine.js';
import Loader from './components/Loader.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Welcome from './components/Welcome.jsx';
import Services from './components/Services.jsx';
import Bridal from './components/Bridal.jsx';
import Photoshoot from './components/Photoshoot.jsx';
import Film from './components/Film.jsx';
import Process from './components/Process.jsx';
import Quote from './components/Quote.jsx';
import Booking from './components/Booking.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  // Start the frame loop. An effect here runs after every section's own, so they have all registered.
  useEffect(() => start(), []);

  return (
    <>
      {/* the colour behind the page: it changes from room to room as you scroll (motion/engine.js) */}
      <div id="ground" aria-hidden="true" />
      <Loader />
      <Nav />
      <main id="top" className="overflow-x-clip">
        <Hero />
        <Welcome />
        <Services />
        <Bridal />
        <Photoshoot />
        <Film />
        <Process />
        <Quote />
        <Booking />
      </main>
      <Footer />
    </>
  );
}
