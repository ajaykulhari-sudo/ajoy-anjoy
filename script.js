// ─────────────────────────────────────────────────────────────
// Ajoy Anjoy Hill Resort — nav behaviour + DigiStay booking-engine deep link
// ─────────────────────────────────────────────────────────────

// Nav scroll behavior — solid background after 60px scroll.
// Inner pages can set <nav class="nav solid"> to skip scroll-watching.
(function () {
  const nav = document.getElementById('nav');
  if (!nav) return;
  if (nav.classList.contains('solid')) return;

  const onScroll = () => {
    if (window.scrollY > 60) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// Mobile menu — below 980px the nav links collapse behind the ☰ button.
(function () {
  const nav = document.getElementById('nav');
  const toggle = nav && nav.querySelector('.menu-toggle');
  const links = nav && nav.querySelector('.nav-links');
  if (!toggle || !links) return;

  const setOpen = (open) => {
    links.classList.toggle('open', open);
    nav.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '✕' : '☰';
  };

  toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => setOpen(!links.classList.contains('open')));

  // Close on Esc, and whenever the viewport grows back past the breakpoint —
  // otherwise the open state strands the desktop nav in its stacked layout.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) setOpen(false);
  });
})();

// ─────────────────────────────────────────────────────────────
// Booking engine
//
// Live rates, availability and checkout live on the DigiStay booking engine.
// This site never quotes an availability or a total — it hands the guest's
// dates over and lets the engine stay the source of truth.
//
// Verified contract (2026-12-18):
//   https://digibooking.in/hotel/<propertyId>?checkIn=DD-MM-YYYY&checkOut=DD-MM-YYYY&rooms=<adults>-<children>
//   https://digibooking.in/DSTAYAJOYANJ81597  → short code for the same property, no dates
// ─────────────────────────────────────────────────────────────
const BOOKING = {
  propertyId: '7202a855-0621-4965-8cba-96ebff44d250',
  base: 'https://digibooking.in/hotel/',
  shortLink: 'https://digibooking.in/DSTAYAJOYANJ81597',
};

// The engine expects DD-MM-YYYY; <input type="date"> gives YYYY-MM-DD.
function toEngineDate(isoDate) {
  const [y, m, d] = isoDate.split('-');
  return `${d}-${m}-${y}`;
}

function bookingUrl({ checkIn, checkOut, adults, children }) {
  const url = new URL(BOOKING.base + BOOKING.propertyId);
  if (checkIn) url.searchParams.set('checkIn', toEngineDate(checkIn));
  if (checkOut) url.searchParams.set('checkOut', toEngineDate(checkOut));
  url.searchParams.set('rooms', `${adults || 2}-${children || 0}`);
  return url.toString();
}

function isoShift(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

(function () {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const checkin = form.querySelector('#checkin');
  const checkout = form.querySelector('#checkout');

  // Default to tonight → tomorrow, and never allow a past arrival.
  checkin.min = isoShift(0);
  checkin.value = isoShift(0);
  checkout.min = isoShift(1);
  checkout.value = isoShift(1);

  // Departure always trails arrival by at least one night.
  checkin.addEventListener('change', () => {
    const next = new Date(checkin.value);
    next.setDate(next.getDate() + 1);
    const nextIso = next.toISOString().slice(0, 10);
    checkout.min = nextIso;
    if (checkout.value <= checkin.value) checkout.value = nextIso;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    window.open(
      bookingUrl({
        checkIn: checkin.value,
        checkOut: checkout.value,
        adults: form.querySelector('#adults').value,
        children: form.querySelector('#children').value,
      }),
      '_blank',
      'noopener'
    );
  });
})();

// Pages without the date form (rooms, facilities, gallery, contact) send their
// "Book" buttons straight to the engine; the guest picks dates there.
(function () {
  document.querySelectorAll('[data-book]').forEach((el) => {
    el.setAttribute('href', BOOKING.shortLink);
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener');
  });
})();

// ─────────────────────────────────────────────────────────────
// Enquiry form (contact page)
//
// The site is static — there is no server to POST to. Rather than swallow an
// enquiry silently, the form composes the email in the guest's own mail app so
// they can see it leave. Bookings don't come through here; they go to the
// engine, which can actually hold a room.
// ─────────────────────────────────────────────────────────────
const WHATSAPP = '919409500041';
const ENQUIRY_TO = 'ajoyanjoyhillresort@gmail.com';

(function () {
  const form = document.getElementById('enquiry-form');
  if (!form) return;

  const val = (id) => (form.querySelector('#' + id)?.value || '').trim();

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = `${val('name')} ${val('lname')}`.trim();
    const stay = val('checkin') && val('checkout')
      ? `${val('checkin')} to ${val('checkout')}`
      : 'Dates not fixed yet';

    const body = [
      `Name: ${name}`,
      `Email: ${val('email')}`,
      `Phone: ${val('phone') || '—'}`,
      '',
      `Stay: ${stay}`,
      `Guests: ${val('guests')}`,
      `Room preference: ${val('room')}`,
      '',
      'Message:',
      val('message') || '—',
    ].join('\n');

    window.location.href =
      `mailto:${ENQUIRY_TO}` +
      `?subject=${encodeURIComponent('Website enquiry — ' + (name || 'Ajoy Anjoy Hill Resort'))}` +
      `&body=${encodeURIComponent(body)}`;
  });
})();

// ─────────────────────────────────────────────────────────────
// Floating WhatsApp + Book Now buttons
//
// Book Now goes straight to the DigiStay booking engine, which is where a room
// is actually held. WhatsApp opens a chat with the resort's public number (the
// booking engine has the WhatsApp contact button switched on for this hotel).
// Injected here so the markup lives in one place, not five HTML files.
// ─────────────────────────────────────────────────────────────
(function () {
  const wrap = document.createElement('div');
  wrap.className = 'floating-actions';
  wrap.innerHTML = `
    <a class="fab fab-wa" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hi, I would like to know more about a stay at Ajoy Anjoy Hill Resort.')}" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 01-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.43 9.43 0 01-1.45-5.03c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.98 6.67 2.77a9.38 9.38 0 012.77 6.68c0 5.2-4.24 9.44-9.45 9.44zm8.04-17.48A11.3 11.3 0 0012.05.69C5.78.69.67 5.8.67 12.07c0 2 .52 3.97 1.52 5.7L.57 23.7l6.08-1.6a11.36 11.36 0 005.4 1.38h.01c6.27 0 11.38-5.1 11.38-11.38 0-3.04-1.18-5.9-3.33-8.05z"/></svg>
    </a>
    <a class="fab fab-book" href="${BOOKING.shortLink}" target="_blank" rel="noopener" aria-label="Book now on our booking page">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>
      <span>Book Now</span>
    </a>`;
  document.body.appendChild(wrap);
})();

// Copyright year, so the footer never goes stale.
(function () {
  const y = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = y));
})();
