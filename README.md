# Aisha Makeover website

The website for Aisha Makeover, makeup artist. One page, designed like the site of a grand hotel: a pair of doors that open, a full-screen photograph that draws back into an arched window, then a welcome line, Services, Bridal, Photoshoot, Film and media, How it works, a client quote, and booking.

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
| `src/components/` | One file per part of the page: `Loader`, `Nav` (the top bar, the menu and the phone's bottom bar), `Hero`, `Welcome`, `Services`, `Bridal`, `Photoshoot`, `Film`, `Process`, `Quote`, `Booking`, `Footer`, plus shared pieces in `ui.jsx`. |
| `src/motion/engine.js` | The animation loop. One loop for the whole page; each section registers what it needs. |
| `src/request.js` | Carries the occasion and date from the bar on the first screen to the booking form. |
| `src/index.css` | Colours, typefaces and spacing as Tailwind tokens, and the hand-written classes (gold foil text, arched windows, the button, the doors, the reveals). |
| `src/fonts/` | The two typefaces, with their licences. |
| `public/photos/` | The photographs. |
| `scripts/prerender.mjs` | Last step of the build: writes the page's HTML into `dist/index.html` so it shows before the script has loaded and opens from a folder. |
| `previous-static-version/` | The first build of the site in plain HTML, CSS and JavaScript, kept for reference. Nothing uses it. |

## The design

The brand is the artist's visiting card: the name set wide in capitals, the lotus, the diamond with its double gold line, black and gold, and the line "Flawless looks for every celebration".

- **Colour.** The page moves between three rooms. A pale powder room (`powder`, `shell`), the card's black and gold (`ink`, `gold`, `champagne`), and one deep red room for the client's words (`garnet`). The names are tokens at the top of `src/index.css`.
- **Type.** Bodoni Moda for headings and the name, Jost for everything else. Both are open-source (SIL Open Font License) and are served from the site itself, so nothing is fetched from another company's server.
- **The arch.** Photographs sit in arched windows with the card's double gold line around them. The first photograph draws back into one, Bridal is entered through one, and the name at the foot of the page stands inside a last, wide one.
- **Words.** A section's background, text and gold tones come from one class on the section: `on-powder`, `on-ink` or `on-garnet`.

## Photographs

**The photos in `public/photos/` are samples.** They are there to show the design with pictures in it and are not the artist's work. Replace every one with the artist's own before the site goes live.

To replace a picture, save the new one over the old file with the same name and run `npm run build`. Pictures are WebP. Each is cropped to fill its frame, so supply the shape given here and keep the face away from the edges.

| File | Where it appears | Shape | Size |
| --- | --- | --- | --- |
| `hero-2400.webp` | Full screen on the first screen, then in the arched window, on wide screens | 16:9 | 2400 × 1350 |
| `hero-1600.webp` | The same picture, smaller, for smaller wide screens | 16:9 | 1600 × 900 |
| `hero-tall.webp` | The same scene cut upright, for phones and upright tablets | 2:3 | 1000 × 1500 |
| `bridal-haldi.webp`, `-mehendi`, `-sangeet`, `-wedding`, `-reception` | The five looks in Bridal, in the arched window | 3:4.1 | 780 × 1066 |
| `shoot-editorial.webp` | Photoshoot, first print | 3:4 | 700 × 933 |
| `shoot-campaign.webp` | Photoshoot, second print | 4:5 | 700 × 875 |
| `shoot-closeup.webp` | Photoshoot, third print | 1:1 | 650 × 650 |
| `shoot-portfolio.webp` | Photoshoot, fourth print | 4:5 | 700 × 875 |
| `service-bridal.webp`, `-photoshoot`, `-film`, `-media`, `-party` | The arched window beside the list of services (one card each on phones), and the window in the menu | 3:4, face in the upper middle | 600 × 800 |

Notes on the first picture:

- As you scroll, the picture draws back into an arched window that closes around the face. Where the face is in each cut is written in `src/content.js` (`HERO.face`), as a fraction of the picture from its left and from its top. Change those numbers when the picture changes.
- The tagline sits over the lower left, so keep the face in the upper half and away from the left edge.
- The top of an arch is round. Leave room above the head in every picture that sits in one.

Each picture's description for screen readers (`alt`) is beside its file name in `src/content.js`. Update it when the picture changes.

If a picture file is missing, its frame shows a soft gradient instead of a broken image.

## Before launch

Everything marked `PLACEHOLDER` in `src/content.js` is a stand-in:

- Phone number, Instagram handle and link, email address, and the area and city.
- Film and media credits.
- The client quote and name.
- What a bridal package includes, and the line about how far ahead dates fill.

The booking form has no server behind it. It opens the visitor's own email app with the request written out, addressed to the email in `src/content.js`. The bar on the first screen (occasion, date, "Request a date") only carries its two answers down to that form.

## How the motion works

`src/motion/engine.js` runs one loop per frame, reads the scroll position and the pointer, and each section writes its own transforms and CSS variables straight to the page. React draws the page and handles the discrete things (menu open, which service is lit, form checks). This keeps scroll-linked motion smooth, because nothing re-renders while you scroll.

What moves:

- **The doors.** The loading screen is a pair of doors with the card's diamond as their seal. The gold line draws round the diamond as the page loads, then the doors part.
- **The first screen.** The photograph fills the screen. Scrolling draws it back into an arched window around the face, with the name written large behind it.
- **The rooms.** The background is one fixed layer (`#ground`) whose colour glides from one room's to the next as a section arrives (`data-ground` on each section).
- **Words and pictures.** Headings rise a line at a time, pictures are unveiled from behind a cover, rules draw outward. Each happens once, when it comes into view (`arrive` in the engine).
- **Services.** One arched window stays in place while the list scrolls past it. The picture changes with the row at eye level, or the row under the pointer.
- **Bridal.** The section holds still while a dark doorway opens to fill the screen, then the five looks change in the window, each drawn up over the last. The list at the right jumps to a look.
- **Film and media.** A lens ring turns and its iris opens as the credits light, one row at a time.
- **How it works, the quote, the footer.** A gold line runs through the three steps and the quote fills in a word at a time. In the footer an arch is drawn from its crown down both sides, and the name rises inside it letter by letter. Everything inside that arch is sized from the arch's own width (`cqw`), so it keeps its proportions on every screen.

Lenis (`lenis` in `package.json`) smooths the mouse wheel on computers. Phones and tablets keep their own scrolling, which is already smooth.

People who have asked their device for reduced motion get a short loading screen and a still page: the photograph on one screen, Bridal as a plain row of five looks, and no parallax or scroll-driven changes. Without JavaScript the page is the same still layout, with every word and picture in place.

## Phones and tablets

Below 901px wide the site is the phone layout (the `max-desk:` classes).

- The loading screen and the first screen size themselves from the screen as it is while the browser's bars are showing (`svh`).
- Nothing depends on hovering (the `touch:` classes). A button fills with gold while it is pressed. In Services the cards are a row you swipe, with a gold line that shows how far along you are.
- Bridal works as on a computer, with the window above and the words under it. The window takes whatever height the words and the bottom bar leave it, so nothing is hidden on a short phone.
- A "Request a date" bar stays at the bottom of the screen from the end of the first screen until the booking form (the `dock` in `Nav.jsx`).
- Small links answer a finger over a larger area than they show (the `tap` class in `src/index.css`).
- The booking form is centred like the rest of the card: its labels, what is typed, the button and the message under it. The occasion field draws its own small arrow there, because each browser's arrow takes a different width and would push the words off the centre line (the rules are in the booking part of `src/index.css`).
- Held sideways (the `short:` classes), the tagline and its button share one line, the menu sits in two columns, each bridal look has its words beside the window, and the photoshoot prints sit four across.

The site has been checked in Chrome's phone emulation at 320, 360, 390, 414 and 768 wide, and sideways. It has not yet been checked on a real iPhone or Android phone, or in Safari.

## Browsers

Tailwind CSS 4 needs Safari 16.4, Chrome 111 or Firefox 128, or newer.
