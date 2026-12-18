# Ajoy Anjoy Hill Resort — website

The website for **Ajoy Anjoy Hill Resort**, National Highway 953, Malegaon
Check Post, Saputara, Gujarat 394720.

Static HTML/CSS/JS. No build step, no framework, no dependencies. Open
`index.html` in a browser and it runs.

Built from the [`kachnar`](https://github.com/ajaykulhari-sudo/kachnar) site
(DigiStay template-1, the boutique/heritage design), re-themed and rewritten for
this property.

## Structure

```
├── index.html          Home — hero, booking bar, rooms, pool & zip line, essentials, location
├── rooms.html          Super Deluxe, Standard, Deluxe, Suite and Family, with specs and amenities
├── facilities.html     "The Resort" — pool, adventure, restaurant, lawns & events, arrival, 24×7 + house rules
├── gallery.html        Photographs, grouped by area and room type
├── contact.html        Enquiry form, phone, WhatsApp, email, address, map
├── styles.css          Design system + all page styles
├── script.js           Nav, booking-engine deep link, enquiry form, WhatsApp + Book Now buttons
└── images/             32 photographs of the property + the logo
```

## Booking

The site does not hold rooms, quote totals, or take payment. It hands the
guest's dates to the **DigiStay booking engine**, which owns availability,
rates, taxes and checkout.

Deep-link contract (verified live 2026-12-18 — the engine opened this hotel
with the dates and guest count carried over):

```
https://digibooking.in/hotel/<propertyId>?checkIn=DD-MM-YYYY&checkOut=DD-MM-YYYY&rooms=<adults>-<children>
https://digibooking.in/DSTAYAJOYANJ81597    short code, same property, no dates
```

| Thing | Value |
|---|---|
| Property ID | `7202a855-0621-4965-8cba-96ebff44d250` |
| Short code | `DSTAYAJOYANJ81597` |
| Date format | `DD-MM-YYYY` (the `<input type="date">` value is converted in `toEngineDate`) |
| `rooms` param | `<adults>-<children>` — **not** a room count |

All of this lives in the `BOOKING` object at the top of `script.js`. The date
form on the homepage builds a full deep link; the `Book Now` buttons on every
page carry `data-book` and are pointed at the short code at runtime.

Two floating buttons sit on every page: **WhatsApp** (+91 94095 00041, the
property's public number — the booking engine has its WhatsApp contact button
switched on) and **Book Now**.

## Content provenance

Every fact on this site comes from the property's own booking-engine record
(`GET https://api.digistay.co.in/booking-engine/public/property/DSTAYAJOYANJ81597`):
the description, address and coordinates, phone and email, the five room types
with their beds, occupancy, room counts and amenities, the 24 property
amenities, the four meal plans, the property / cancellation / child policies,
the terms and conditions, and check-in and check-out times.

- **Saputara, the tagline and the zip line** come from the property's own
  promotional flyer in the record ("Stay · Relax · Reconnect", swimming pool,
  zip line, nature). The flyer itself is not used as a photo.
- **"Resort buggy"** is how the site describes the record's "Luxury Car"
  amenity — the only vehicle in the photos is a six-seater electric buggy.
- **Operating company** in MIS is Ajayraj Holidays Private Limited. MIS has no
  GSTIN and no Google listing URL for this property.
- **No rates on the page.** Prices on the engine change by date, so the site
  links to live rates instead of printing a number that goes stale.
- **No landmark distances.** The record carries none, so the location lists
  give Google Maps directions from the resort's coordinates instead.
- **No cancellation window.** The record's cancellation policy gives no
  deadline or percentage, so the site says charges follow the booking terms
  shown before payment. Add the real window once the hotel confirms it.
- **No testimonials.** The record contains none; the Reviews section links to
  Google instead of inventing quotes.
- **Only one room size** (Standard, 216 sq ft) is in the record; the others
  have none on the site.

## Images

32 photographs, from the 49 image links on the record (34 unique — the rest are
exact duplicates filed under more than one room type). Dropped: the
promotional flyer (text baked in) and a 244-pixel thumbnail. All were resized
(max 2400px for the hero, 1920px elsewhere) and recompressed.

Room-type photos (`super-deluxe-*`, `deluxe-*`, `suite-*`, `family-*`) are the
ones the record files against that room type.

**Photo to replace:** the record's only Standard Room photo
(`standard-room.jpg`) is the same file it uses as the Super Deluxe cover, and it
shows one bed, while the Standard Room has two double beds. Ask the hotel for a
real Standard photo and drop it in under the same filename.

To replace any photo, keep the filename and drop the new file in `images/`. No
HTML change needed.

## Local preview

```bash
python3 -m http.server 4521
# → http://localhost:4521
```

## Deploying

Pure static — any host works, no build step.

```bash
# Vercel
vercel --prod

# Netlify
netlify deploy --prod --dir=.
```

Or upload the folder to S3 + CloudFront, Cloudflare Pages, or GitHub Pages.

## Design

Inherited from template-1: Fraunces (headings) + Inter (body), 1280px
container, breakpoints at 980px and 580px. Below 580px the nav wordmark drops
"Hill Resort" so the menu button stays on one line.

The palette is drawn from the property's logo — forest green
(`--accent: #2A5A3C`, `--accent-dark: #1C3F2A`) and gold
(`--brass: #B8924A`) — on warm ivory (`--bg: #F6F1E7`). Tokens are at the top
of `styles.css`.

## Credits

- Template-1 design by Dhruv (Digistay marketing lead)
- Photographs and logo: the property's own
