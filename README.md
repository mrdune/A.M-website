# Aisha Makeover website

The website for Aisha Makeover, makeup artist. One page: a loading screen that draws the front of the visiting card, a hero that opens onto a full-screen photograph, then Services, Bridal, Photoshoot, Film and media, How it works, a client quote, booking, and a footer that signs off with the front of the card in gold, under an arch.

Built with React 19 and Tailwind CSS 4, bundled by Vite 8, on Node.js.

## See it

`dist/` holds the finished site. Open `dist/index.html` in a browser, straight from the folder. No server is needed.

## Work on it

You need Node.js 20.19 or newer.

```
npm install        once, to fetch the tools
npm run dev        live preview at http://localhost:5173, updates as you save
npm run build      writes the finished site to dist/
npm run preview    serves dist/ locally, to check a build
```

To put the site online, upload the contents of `dist/` to any web host. It is plain files: one HTML page, one script, one stylesheet and the photos.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/content.js` | Every word, contact detail and picture file name on the site. Start here for most changes. |
| `src/components/` | One file per section: `Loader`, `Nav`, `Hero`, `Services`, `Bridal`, `Photoshoot`, `Film`, `Process`, `Quote`, `Booking`, `Footer`, plus `Cursor` and shared pieces in `ui.jsx`. |
| `src/motion/engine.js` | The animation loop. One loop for the whole page; each section registers what it needs. |
| `src/index.css` | Colours, typefaces and spacing as Tailwind tokens, and the few hand-written classes (gold foil text, the button, the loader, the cursor). |
| `public/photos/` | The photographs. |
| `scripts/prerender.mjs` | Last step of the build: writes the page's HTML into `dist/index.html` so it shows before the script has loaded and opens from a folder. |
| `previous-static-version/` | The first build of the site in plain HTML, CSS and JavaScript, kept for reference. Nothing uses it. |

## Photographs

**The photos in `public/photos/` are samples.** They are there to show the design with pictures in it and are not the artist's work. Replace every one with the artist's own before the site goes live.

To replace a picture, save the new one over the old file with the same name and run `npm run build`. Pictures are WebP. Each is cropped to fill its frame, so supply the shape given here and keep the face away from the edges.

| File | Where it appears | Shape | Size |
| --- | --- | --- | --- |
| `hero-2400.webp` | Full screen behind the opening statement, on wide screens | 16:9 | 2400 × 1350 |
| `hero-1600.webp` | The same picture, smaller, for smaller wide screens | 16:9 | 1600 × 900 |
| `hero-tall.webp` | The same scene cut upright, for phones and upright tablets | 2:3 | 1000 × 1500 |
| `bridal-haldi.webp`, `-mehendi`, `-sangeet`, `-wedding`, `-reception` | The five looks in Bridal | 3:4.1 | 780 × 1066 |
| `shoot-editorial.webp` | Photoshoot, top left | 3:4 | 700 × 933 |
| `shoot-campaign.webp` | Photoshoot, top right | 4:5 | 700 × 875 |
| `shoot-closeup.webp` | Photoshoot, bottom left | 1:1 | 650 × 650 |
| `shoot-portfolio.webp` | Photoshoot, bottom right | 4:5 | 700 × 875 |
| `service-bridal.webp`, `-photoshoot`, `-film`, `-media`, `-party` | The diamond portrait that follows the pointer over the list of services (computers only) | 3:4, face in the middle | 600 × 800 |

Notes on the hero picture:

- The opening diamond first shows the part of the picture a little right of centre and above the middle, then draws back to the whole frame. Put the face there. For a different picture, adjust `--fx` and `--fy` in `src/components/Hero.jsx`.
- The statement sits over the lower third, so keep faces in the upper half.

Each picture's description for screen readers (`alt`) is beside its file name in `src/content.js`. Update it when the picture changes.

If a picture file is missing, its frame shows a soft gradient instead of a broken image.

## Before launch

Everything marked `PLACEHOLDER` in `src/content.js` is a stand-in:

- Phone number, Instagram handle and link, email address, and the area and city.
- Film and media credits.
- The client quote and name.
- What a bridal package includes, and the line about how far ahead dates fill.

The booking form has no server behind it. It opens the visitor's own email app with the request written out, addressed to the email in `src/content.js`.

## How the motion works

There is no animation library. `src/motion/engine.js` runs one loop per frame, reads the scroll position and the pointer, and each section writes its own transforms and CSS variables straight to the page. React draws the page and handles the discrete things (menu open, which service is under the pointer, form checks). This keeps scroll-linked motion smooth, because nothing re-renders while you scroll.

A library such as Motion or GSAP can be added later with one `npm install` if a section needs it.

The footer is the front of the card under an arch: a doorway with a round top, drawn in the card's double gold line, with the lotus, the name and MAKEOVER inside. It plays once, on a clock, when half of the name is on screen: the arch draws itself out of the diamond on its crown, down both sides until the two ends meet under the name, while the lotus is drawn stroke by stroke; the letters rise as fine outlines, gold is brushed across them with a glint on the brush's edge, a rule draws out from its diamond and MAKEOVER opens under it. After that a glint crosses the name every eight seconds while the footer is on screen. The states and timings are CSS, under "the footer's signature" in `src/index.css`. `src/components/Footer.jsx` only decides when.

People who have asked their device for reduced motion get a much shorter loading screen and the same page without the pinned bridal walk, parallax, pointer effects or scroll-driven reveals. The hero still opens as they scroll, and the footer's arch and name are simply there, in gold.

## Phones and tablets

Below 901px wide the site is the phone layout (the `max-desk:` classes). The computer layout is not affected by any of this.

- The loading screen and the hero size themselves from the screen as it is while the browser's bars are showing. The photograph fills the taller screen once the bars slide away. On a short screen the diamond moves up, and is drawn smaller if it must be, so it never touches the tagline under it.
- Nothing depends on hovering. A button fills with gold while it is pressed. In the list of services the row at eye level is the lit one, and the light moves down the list as it scrolls by. The gold headings catch the light as they travel up the screen.
- Bridal is a row you swipe, with a gold line under it that shows how far along you are.
- Small links answer a finger over a larger area than they show (the `tap` class in `src/index.css`).
- On the narrowest phones the booking form's two short fields stack, and the footer's links sit above the copyright line.
- The booking form is centred like the rest of the card: its labels, what is typed, the button and the message under it. The occasion field draws its own small arrow there, because each browser's arrow takes a different width and would push the words off the centre line (the rules are at the end of `src/index.css`).
- Held sideways (the `short:` classes), the tagline moves to the two corners of the first screen, the menu sits in two columns under the bar, each bridal look has its words beside it and the photoshoot prints sit four across, so a whole picture fits the screen.

The largest phones are wider than 900px when held sideways. They get the computer layout, with the touch behaviour above.

## Browsers

Tailwind CSS 4 needs Safari 16.4, Chrome 111 or Firefox 128, or newer.

The footer's outlined letters rely on `paint-order` for text. A browser without it (older versions of Chrome) shows the letters' construction lines for the second before the gold covers them, and is otherwise the same. The arch is sized from its own width (container units) and drawn through a mask that turns on a registered property (`@property`); a browser without the second shows the arch at once instead of drawing it.
