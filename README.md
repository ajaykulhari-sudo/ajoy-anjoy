# Ajoy Anjoy Hill Resort — website

The website for **Ajoy Anjoy Hill Resort**, National Highway 953, Malegaon
Check Post, Saputara, Gujarat 394720.

Static HTML/CSS/JS. No build step, no framework, no dependencies. Open
`index.html` in a browser and it runs.

First built from the [`kachnar`](https://github.com/ajaykulhari-sudo/kachnar)
site (DigiStay template-1), then redesigned from scratch on 2026-12-18 as a
minimal, editorial boutique-hotel site — modelled on the patterns premium
properties use (Aman, Design Hotels members), not on template-1. See **Design**.

## Structure

```
├── index.html          Home — full-bleed hero + booking bar, intro, facts, room carousel, pool/adventure/dining, gallery mosaic, getting here
├── rooms.html          Suite, Deluxe, Super Deluxe, Family, Standard — sticky specs beside each room's photos
├── resort.html         Pool, adventure, restaurant, lawns, arrival, the full amenity list, house rules
├── gallery.html        Filterable photo wall with a full-screen lightbox
├── contact.html        Contact lines, enquiry form, map
├── styles.css          The design system and every page style
├── script.js           Header, full-screen menu, booking deep link, carousel, scroll reveals, gallery, enquiry, WhatsApp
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

Booking is reachable from the header **Book** button on every page and the
hero booking bar on the homepage. On phones the header button gives way to a
fixed **Book your stay** bar. A small **WhatsApp** button (+91 94095 00041, the
property's public number — the booking engine has its WhatsApp contact button
switched on) sits bottom-right.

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

A quiet, editorial system in the manner of premium boutique hotel sites.
What it borrows from them, and what it drops from template-1:

- **Photography first.** Full-bleed hero with a slow settle-in zoom, a
  full-bleed band, large crops. No icon tiles, no cards with shadows.
- **Two typefaces, used with restraint.** Instrument Serif for statements and
  room names; Manrope for everything else. Small tracked uppercase labels
  carry the structure.
- **One accent.** Bone paper (`--paper: #F2EEE7`), charcoal ink
  (`--ink: #1E201D`), moss from the logo (`--moss: #2F4A3A`) for hover, and a
  touch of the logo's gold (`--gold: #B8924A`) on the roman numerals.
- **A centred wordmark and a full-screen menu** instead of a row of nav links;
  the only always-visible action is **Book**.
- **Hairlines, not boxes.** Facts, specs, lists and the house rules are set
  between 1px rules.
- **Motion is quiet** — fades on scroll, a slow zoom on hover — and switches off
  for `prefers-reduced-motion`.

Photo choices: the hero is the valley aerial; the two shots with water tanks on
a roof (`hero-cottages-hills.jpg`) are kept out of the hero and the band and
appear only in the gallery.

Breakpoints at 1080px, 860px and 600px. Tokens are at the top of `styles.css`.

## Credits

- Template-1 design by Dhruv (Digistay marketing lead)
- Photographs and logo: the property's own
