# Aisha Makeover website

The website for Aisha Makeover, makeup artist. One page, in the manner of a cinematic villa website (the Villa Aurelia template on 21st.dev was the reference for the look; none of its code is used): a short opening curtain, a full-screen photograph you walk into as you scroll, then The artist, Services, Bridal, Photoshoot, Film and media, How it works, Kind words and Request a date, with a day and a night mode.

Built with React 19 and Tailwind CSS 4, bundled by Vite 8, on Node.js. Smooth scrolling is by Lenis.

## See it

Run `npm install` and then `npm run build`. The finished site is written to `dist/`. Open `dist/index.html` in a browser, straight from the folder. No server is needed.

## Work on it

You need Node.js 20.19 or newer.

```
npm install        once, to fetch the tools
npm run dev        live preview at http://localhost:5173, updates as you save
npm run build      writes the finished site to dist/
npm run preview    serves dist/ locally, to check a build
```

To put the site online, upload the contents of `dist/` to any web host. It is plain files: one HTML page, one script, one stylesheet, three font files and the photos.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/content.js` | Every word, contact detail and picture file name on the site. Start here for most changes. |
| `src/components/` | One file per part of the page: `Intro` (the opening curtain), `Nav` (the top bar, the menu and the phone's bottom bar), `Hero`, `Artist`, `Services`, `Bridal`, `Photoshoot`, `Film`, `Process`, `Quote`, `Booking`, `Footer`, plus shared pieces in `ui.jsx`. |
| `src/motion/engine.js` | The animation loop (one loop for the whole page; each section registers what it needs), and the switch between day and night. |
| `src/request.js` | Today's date for the booking form, worked out in the visitor's browser. |
| `src/index.css` | Colours for day, night and the dark room, typefaces and spacing as Tailwind tokens, and the hand-written classes (the button, the frosted cards, the menu, the reveals). |
| `src/fonts/` | The two typefaces, with their licences. |
| `public/photos/` | The photographs. |
| `scripts/prerender.mjs` | Last step of the build: writes the page's HTML into `dist/index.html` so it shows before the script has loaded and opens from a folder. |
| `previous-static-version/` | The first build of the site in plain HTML, CSS and JavaScript, kept for reference. Nothing uses it. |

## The design

The brand is the artist's visiting card: the name, the lotus, black and gold, and the line "Flawless looks for every celebration".

- **Colour.** Day is warm paper (`#f2e8dc`) with espresso ink and a saddle-brown accent. Night is the card itself: near-black with gold. Film and media is the one dark room in either mode. Every colour is a variable at the top of `src/index.css` (`--t-paper`, `--t-ink`, `--t-accent` and so on), and the switch in the bar flips between the two sets. The visitor's choice is kept for their next visit.
- **Type.** Fraunces for headings and the name, Instrument Sans for everything else. Both are open-source (SIL Open Font License) and are served from the site itself, so nothing is fetched from another company's server.
- **Shapes.** Rounded frames (28px corners), rounded buttons, and frosted cards over the full-screen photographs. Each section opens with its number and name: `01 —— The artist`.

## Photographs

**The photos in `public/photos/` are samples.** They are there to show the design with pictures in it and are not the artist's work. Replace every one with the artist's own before the site goes live.

To replace a picture, save the new one over the old file with the same name and run `npm run build`. Pictures are WebP. Each is cropped to fill its frame, so supply the shape given here and keep the face away from the edges.

| File | Where it appears | Shape | Size |
| --- | --- | --- | --- |
| `hero-2400.webp`, `hero-1600.webp` | Full screen on the first screen, on wide screens | 16:9 | 2400 × 1350, 1600 × 900 |
| `hero-tall.webp` | The same scene cut upright, for phones and upright tablets | 2:3 | 1000 × 1500 |
| `wide-editorial.webp`, `tall-editorial.webp` | The scene the first screen dissolves into as you scroll | 16:9 and 9:16 | 1920 × 1080, 860 × 1529 |
| `portrait-artist.webp` | The portrait beside "The artist" | 4:5 | 960 × 1200 |
| `card-bridal.webp`, `-photoshoot`, `-film`, `-media`, `-party` | The five service cards | 4:3 | 900 × 675 |
| `wide-haldi.webp`, `-mehendi`, `-sangeet`, `-wedding`, `-reception`, and the same names starting `tall-` | The five bridal looks, full screen (wide for computers, tall for phones) | 16:9 and 9:16 | 1920 × 1080, 860 × 1529 |
| `bridal-haldi.webp` and the other four | The same looks in the "All photographs" sheet and the menu | 3:4.1 | 780 × 1066 |
| `shoot-editorial.webp`, `-campaign`, `-closeup`, `-portfolio` | The four Photoshoot prints, and the "All photographs" sheet | 3:4, 4:5, 1:1, 4:5 | about 700 wide |
| `service-bridal.webp`, `-photoshoot`, `-film`, `-media`, `-party` | Beside the menu's links | 3:4 | 600 × 800 |
| `wide-request.webp`, `tall-request.webp` | Behind the booking form | 16:9 and 9:16 | 1920 × 1080, 860 × 1529 |

The first screen moves in on the bride's face as you scroll. Where the face is in each cut is written in `src/content.js` (`HERO.face`), as a fraction of the picture from its left and from its top. Change those numbers when the picture changes. The name sits over the lower left, so keep the face in the upper half and away from the left edge.

Each picture's description for screen readers (`alt`) is beside its file name in `src/content.js`. Update it when the picture changes. If a picture file is missing, its frame shows a soft gradient instead of a broken image.

## Before launch

Everything marked `PLACEHOLDER` in `src/content.js` is a stand-in:

- Phone number, Instagram handle and link, email address, and the area and city.
- Film and media credits.
- The client quote and name.
- What a bridal package includes, and the line about how far ahead dates fill.

The figures under "The artist" (`FIGURES` in `src/content.js`) are counted from the words further down the page. Change them together.

The booking form has no server behind it. It opens the visitor's own email app with the request written out, addressed to the email in `src/content.js`.

## How the motion works

`src/motion/engine.js` runs one loop per frame, reads the scroll position and the pointer, and each section writes its own transforms and CSS variables straight to the page. React draws the page and handles the discrete things (menu open, which step is open, form checks). This keeps scroll-linked motion smooth, because nothing re-renders while you scroll.

What moves:

- **The curtain.** A dark sheet while the first photograph and the typefaces arrive: the lotus draws itself, the name comes up, a fine line fills, and the sheet lifts away. At least 2.2 seconds, at most 3.4.
- **The first screen.** Scrolling walks the camera up to the mirror (the photograph closes in on the face), the name sinks back into its line, and the scene dissolves into the next room.
- **Words and blocks.** Headings rise a line at a time, paragraphs fade up, cards settle into place, figures count up. Each happens once, when it comes into view (`arrive` in the engine).
- **Depth.** The portrait and the Photoshoot prints drift at their own speeds as you scroll.
- **Bridal.** The section holds the screen while the five looks follow one another, each easing back as the next dissolves over it. A frosted card names the look and a frosted bar at the top shows where you are. "All photographs" opens every picture in one sheet.
- **Film and media.** The credits arrive row by row, each with a line that fills across. The kinds of work run sideways underneath, faster when you scroll faster.
- **How it works, kind words, the footer.** The three steps open and close like an accordion; the quote fills in word by word; at the foot the name rises letter by letter.
- **Day and night.** The switch spreads the new colour from the switch across the screen like a curtain, then the curtain fades to show the page in it.

Lenis (`lenis` in `package.json`) smooths the mouse wheel on computers. Phones and tablets keep their own scrolling, which is already smooth.

People who have asked their device for reduced motion get no curtain and a still page: the photograph on one screen, Bridal as five full-screen looks one under another, and no parallax or scroll-driven changes. Without JavaScript the page is the same still layout, with every word and picture in place and every step open.

## Phones and tablets

Below 901px wide the site is the phone layout (the `max-desk:` classes).

- The first screen and the bridal looks use the upright cuts of each photograph, and size themselves from the screen as it is while the browser's bars are showing (`svh`).
- Nothing depends on hovering. Small links answer a finger over a larger area than they show (the `tap` class in `src/index.css`).
- A "Request a date" bar stays at the bottom of the screen from the end of the first screen until the booking form (the `dock` in `Nav.jsx`). The bridal cards sit just above it.
- The booking form sits under the words, and the keyboard's return key steps from one field to the next.

The site has been checked in Chrome's phone emulation at 390 wide. It has not yet been checked on a real iPhone or Android phone, or in Safari.

## Browsers

Tailwind CSS 4 needs Safari 16.4, Chrome 111 or Firefox 128, or newer.
