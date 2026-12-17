/* All the words, details and pictures on the site, in one place.
   Anything marked PLACEHOLDER is a stand-in to replace before launch.

   SAMPLE PHOTOS: the pictures in public/photos are samples, there to show the design with
   photographs in it. They are not the artist's work. Replace every one with the artist's own before launch.
   README.md lists each file, where it appears and the size to supply. */

export const CONTACT = {
  phone: '+91 00000 00000',                    // PLACEHOLDER
  tel: '+910000000000',                        // PLACEHOLDER: the same number, digits only
  instagram: '@yourhandle',                    // PLACEHOLDER
  instagramUrl: 'https://www.instagram.com/',  // PLACEHOLDER
  email: 'you@email.com',                      // PLACEHOLDER: booking requests are addressed here
  place: 'Your area, your city',               // PLACEHOLDER
  travel: 'Travels for destination weddings across India and abroad.',
};

export const HERO = {
  statement: 'Skin that looks like skin. Colour that holds through the ceremony, the flashbulbs and fourteen-hour shoot days.',
  tagline: 'Flawless looks for every celebration.',
  line: 'Makeup artist for brides, photoshoots, film and television.',
  /* the full-screen picture: the same photograph wide at two sizes, and cut upright for upright screens */
  photo: { wide: 'photos/hero-2400.webp', mid: 'photos/hero-1600.webp', tall: 'photos/hero-tall.webp' },
  /* Where the face is in each cut, as a fraction of the picture from its left and from its top. As you scroll,
     the camera moves in on this point, like walking up to the mirror. Each cut's shape (width divided by height)
     is here too, so the page knows it before the file has arrived. */
  face: { wide: { x: .665, y: .31, shape: 16 / 9 }, tall: { x: .47, y: .27, shape: 2 / 3 } },
  /* the scene the opening dissolves into as you scroll on: wide for landscape screens, tall for upright ones */
  next: { wide: 'photos/wide-editorial.webp', tall: 'photos/tall-editorial.webp' },
  /* the portrait beside the welcome */
  portrait: { photo: 'photos/portrait-artist.webp', alt: 'A bride in a gold crown and white veil, seen in the mirror, as the artist sets her headpiece.' },
};

/* The row of figures under the welcome. Every figure is taken from the words further down the page
   (the five bridal looks, the four kinds of shoot, the seven kinds of film and media work, the three steps,
   arriving two hours ahead). Change them together. */
export const FIGURES = [
  { value: 5, label: 'Looks for one wedding' },
  { value: 4, label: 'Kinds of shoot' },
  { value: 7, label: 'Kinds of film and media work' },
  { value: 3, label: 'Steps to the day' },
  { value: 2, label: 'Hours early on the day' },
];

/* card is the picture on the service's card, photo a tall cut of it for the menu, and tone the colours behind
   either while it loads; more is the card's link, in words */
export const SERVICES = [
  { href: '#bridal', tone: 'rose', more: 'See the five looks', photo: 'photos/service-bridal.webp', card: 'photos/card-bridal.webp', name: 'Bridal', copy: 'Haldi to reception. Every look for every ceremony, with a trial before the first one.' },
  { href: '#photoshoot', tone: 'amber', more: 'See photoshoot work', photo: 'photos/service-photoshoot.webp', card: 'photos/card-photoshoot.webp', name: 'Photoshoot', copy: 'Editorial, portfolio and campaign makeup that holds up under strobes and 4K.' },
  { href: '#film', tone: 'smoke', more: 'See film work', photo: 'photos/service-film.webp', card: 'photos/card-film.webp', name: 'Film', copy: 'Character, period and continuity makeup for features, series and shorts.' },
  { href: '#film', tone: 'plum', more: 'See media work', photo: 'photos/service-media.webp', card: 'photos/card-media.webp', name: 'Media', copy: 'Television, ad films, music videos and red-carpet appearances.' },
  { href: '#book', tone: 'gold', more: 'Request a date', photo: 'photos/service-party.webp', card: 'photos/card-party.webp', name: 'Party & HD', copy: 'Engagements, sangeet nights and evenings that run well past midnight.' },
];

/* for each picture: photo is the file, alt says what it shows for people who cannot see it,
   and label and tone are what its frame shows if the file is missing */
export const BRIDAL = {
  lede: 'A wedding is five looks, not one. Each is planned for its light, its outfit and how long it has to last.',
  looks: [
    { tone: 'amber', label: 'Haldi look', photo: 'photos/bridal-haldi.webp', wide: 'photos/wide-haldi.webp', tall: 'photos/tall-haldi.webp', alt: 'A bride in a yellow and green silk sari smiles into the mirror while her eyeliner is drawn.', name: 'Haldi', copy: 'Dewy, waterproof base and soft lids. Built to survive turmeric and laughter.' },
    { tone: 'bronze', label: 'Mehendi look', photo: 'photos/bridal-mehendi.webp', wide: 'photos/wide-mehendi.webp', tall: 'photos/tall-mehendi.webp', alt: 'A bride in an orange veil, seen in a carved wooden mirror, as her eye makeup is finished.', name: 'Mehendi', copy: 'Warm bronzes and a fresh flush for long afternoons outdoors.' },
    { tone: 'plum', label: 'Sangeet look', photo: 'photos/bridal-sangeet.webp', wide: 'photos/wide-sangeet.webp', tall: 'photos/tall-sangeet.webp', alt: 'A bride in gold-embroidered red velvet, in the mirror, as her lipstick is applied.', name: 'Sangeet', copy: 'More shimmer, sharper liner, a lip that stays through the dance floor.' },
    { tone: 'rose', label: 'Wedding day look', photo: 'photos/bridal-wedding.webp', wide: 'photos/wide-wedding.webp', tall: 'photos/tall-wedding.webp', alt: 'A bride in a red lehenga and veil sits still while the artist paints her lips.', name: 'Wedding day', copy: 'The signature look. Defined eyes, a classic lip, skin that reads true on camera and in person.' },
    { tone: 'smoke', label: 'Reception look', photo: 'photos/bridal-reception.webp', wide: 'photos/wide-reception.webp', tall: 'photos/tall-reception.webp', alt: 'A bride in white lace, in profile and smiling, as a pin is set in her hair.', name: 'Reception', copy: 'A modern evening face for the stage lights and a thousand photographs.' },
  ],
  end: 'Bridal packages include a trial, all five looks and a touch-up kit for the day.',   // PLACEHOLDER: confirm what a package includes
  cta: 'Check your wedding date',
};

/* four prints, in the order they are placed around the heading */
export const SHOOT = {
  lede: 'Makeup for the lens is a different craft. Texture matters at 100% crop, colour has to survive the edit, and the look has to change between setups in minutes.',
  shots: [
    { tone: 'amber', label: 'Editorial cover', photo: 'photos/shoot-editorial.webp', alt: 'A bride in orange and gold silk, in the mirror, with a brush at her cheek.' },
    { tone: 'smoke', label: 'Campaign still', photo: 'photos/shoot-campaign.webp', alt: 'A bride in a gold crown and sheer white veil having her brow touched up.' },
    { tone: 'rose', label: 'Beauty close-up', photo: 'photos/shoot-closeup.webp', alt: 'Close on a bride in white and gold, white flowers in her hair, as her eye makeup is drawn.' },
    { tone: 'plum', label: 'Portfolio shoot', photo: 'photos/shoot-portfolio.webp', alt: 'A bride in a red and white sari with a brush at her cheek, her veil being set from behind.' },
  ],
  facts: ['Editorial and magazine', 'Brand campaigns and lookbooks', 'Actor and model portfolios', 'Pre-wedding shoots'],
};

export const FILM = {
  lede: 'On set, makeup is continuity. The scar sits in the same place on day one and day forty, and the face under the lights matches the face in the edit.',
  body: 'Available for features, web series, ad films, television and music videos, as key artist or with a team.',
  credits: [   // PLACEHOLDER: swap in real titles before launch
    { role: 'Key makeup artist', title: 'Feature film title', note: '2025' },
    { role: 'Character makeup', title: 'Web series title', note: 'Season 2' },
    { role: 'Makeup department head', title: 'Short film title', note: 'Festival selection' },
    { role: 'Lead artist', title: 'Ad film for a beauty brand', note: '2024' },
    { role: 'Talent makeup', title: 'Television show title', note: '12 episodes' },
    { role: 'Beauty makeup', title: 'Music video title', note: '2024' },
    { role: 'Red carpet', title: 'Awards evening', note: 'Two clients' },
  ],
  creditsNote: 'Placeholder credits. Swap in real titles before launch.',
  strip: ['Feature films', 'Web series', 'Ad films', 'Television', 'Music videos', 'Magazine covers', 'Red carpet'],
};

export const STEPS = [
  { num: 'I', title: 'Consultation', copy: 'We talk through the events, outfits, jewellery and your skin. You leave with a plan and a quote.' },
  { num: 'II', title: 'Trial', copy: 'A full trial look, photographed in daylight and flash, adjusted until it feels like you.' },
  { num: 'III', title: 'The day', copy: 'Arrival two hours ahead, a calm room, and a touch-up kit left with someone you trust.' },
];

export const QUOTE = {   // PLACEHOLDER: a real client's words and name
  text: 'I cried twice during the ceremony and my makeup didn’t move. My mother still asks who did it.',
  by: 'Client name, bride, 2025',
};

export const BOOKING = {
  sub: 'Bridal dates fill six to nine months ahead.',   // PLACEHOLDER: confirm
  occasions: ['Bridal', 'Party or HD', 'Photoshoot', 'Film or TV', 'Something else'],
  /* the picture behind the form */
  photo: { wide: 'photos/wide-request.webp', tall: 'photos/tall-request.webp' },
};
