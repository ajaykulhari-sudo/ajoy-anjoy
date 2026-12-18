// ─────────────────────────────────────────────────────────────
// Ajoy Anjoy Hill Resort — site behaviour
// Header, full-screen menu, booking-engine deep link, room carousel,
// scroll reveals, gallery filter + lightbox, enquiry form.
// ─────────────────────────────────────────────────────────────
document.documentElement.classList.add('js');

// ─────────────────────────────────────────────────────────────
// Booking engine
//
// Live rates, availability and checkout live on the DigiStay booking engine.
// This site never quotes a rate or a total — it hands the guest's dates over
// and lets the engine stay the source of truth.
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
const WHATSAPP = '919409500041';
const ENQUIRY_TO = 'ajoyanjoyhillresort@gmail.com';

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

// Local-date ISO string (toISOString() would shift to UTC and can land on
// yesterday for guests in India before 05:30).
function isoShift(days, from) {
  const d = from ? new Date(from + 'T00:00:00') : new Date();
  d.setDate(d.getDate() + days);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Header: transparent over the hero, solid once the page scrolls.
(function () {
  const header = document.querySelector('.header');
  if (!header || header.classList.contains('solid')) return;
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// Full-screen menu.
(function () {
  const btn = document.querySelector('.menu-btn');
  if (!btn) return;
  const setOpen = (open) => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    const txt = btn.querySelector('.txt');
    if (txt) txt.textContent = open ? 'Close' : 'Menu';
  };
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', () => setOpen(!document.body.classList.contains('menu-open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  document.querySelectorAll('.menu nav a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
})();

// Booking bar on the homepage hero.
(function () {
  const form = document.getElementById('booking-form');
  if (!form) return;
  const checkin = form.querySelector('#checkin');
  const checkout = form.querySelector('#checkout');

  checkin.min = isoShift(0);
  checkin.value = isoShift(0);
  checkout.min = isoShift(1);
  checkout.value = isoShift(1);

  // Departure always trails arrival by at least one night.
  checkin.addEventListener('change', () => {
    const next = isoShift(1, checkin.value);
    checkout.min = next;
    if (checkout.value <= checkin.value) checkout.value = next;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    window.open(bookingUrl({
      checkIn: checkin.value,
      checkOut: checkout.value,
      adults: form.querySelector('#adults').value,
      children: form.querySelector('#children').value,
    }), '_blank', 'noopener');
  });
})();

// Every [data-book] link goes straight to the engine; the guest picks dates there.
document.querySelectorAll('[data-book]').forEach((el) => {
  el.setAttribute('href', BOOKING.shortLink);
  el.setAttribute('target', '_blank');
  el.setAttribute('rel', 'noopener');
});

// Room carousel: arrows + "01 / 05" counter.
document.querySelectorAll('[data-carousel]').forEach((root) => {
  const track = root.querySelector('.track');
  const slides = [...track.children];
  const count = root.querySelector('.count');
  const step = () => slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
  const pad = (n) => String(n).padStart(2, '0');
  const update = () => {
    const i = Math.min(slides.length - 1, Math.round(track.scrollLeft / step()));
    if (count) count.textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
  };
  root.querySelector('[data-prev]')?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  root.querySelector('[data-next]')?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  update();
});

// Reveal on scroll.
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach((el) => io.observe(el));
})();

// Gallery: filter by area + lightbox.
(function () {
  const grid = document.querySelector('.masonry');
  if (!grid) return;
  const figures = [...grid.querySelectorAll('figure')];

  document.querySelectorAll('.filters button').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.filters button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const f = b.dataset.filter;
      figures.forEach((fig) => { fig.hidden = f !== 'all' && fig.dataset.group !== f; });
    });
  });

  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = `<img alt="" /><p></p>
    <button class="lb-close" type="button">Close</button>
    <button class="lb-prev" type="button" aria-label="Previous photo">‹</button>
    <button class="lb-next" type="button" aria-label="Next photo">›</button>`;
  document.body.appendChild(lb);
  const img = lb.querySelector('img');
  const cap = lb.querySelector('p');
  let idx = 0;
  const visible = () => figures.filter((f) => !f.hidden);
  const show = (i) => {
    const list = visible();
    idx = (i + list.length) % list.length;
    const src = list[idx].querySelector('img');
    img.src = src.src; img.alt = src.alt; cap.textContent = src.alt;
  };
  const close = () => lb.classList.remove('open');
  figures.forEach((fig) => fig.addEventListener('click', () => { show(visible().indexOf(fig)); lb.classList.add('open'); }));
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
})();

// Enquiry form (contact page). The site is static — there is no server to
// POST to — so the form composes the email in the guest's own mail app.
(function () {
  const form = document.getElementById('enquiry-form');
  if (!form) return;
  const val = (id) => (form.querySelector('#' + id)?.value || '').trim();
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = val('name');
    const stay = val('checkin') && val('checkout') ? `${val('checkin')} to ${val('checkout')}` : 'Dates not fixed yet';
    const body = [
      `Name: ${name}`, `Email: ${val('email')}`, `Phone: ${val('phone') || '—'}`, '',
      `Stay: ${stay}`, `Guests: ${val('guests')}`, `Room preference: ${val('room')}`, '',
      'Message:', val('message') || '—',
    ].join('\n');
    window.location.href = `mailto:${ENQUIRY_TO}?subject=${encodeURIComponent('Website enquiry — ' + (name || 'Ajoy Anjoy Hill Resort'))}&body=${encodeURIComponent(body)}`;
  });
})();

// Quiet fixed actions: a WhatsApp button everywhere, and a Book bar on phones.
(function () {
  const wa = document.createElement('a');
  wa.className = 'wa';
  wa.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hi, I would like to know more about a stay at Ajoy Anjoy Hill Resort.')}`;
  wa.target = '_blank'; wa.rel = 'noopener';
  wa.setAttribute('aria-label', 'Chat with us on WhatsApp');
  wa.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 01-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.43 9.43 0 01-1.45-5.03c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.98 6.67 2.77a9.38 9.38 0 012.77 6.68c0 5.2-4.24 9.44-9.45 9.44zm8.04-17.48A11.3 11.3 0 0012.05.69C5.78.69.67 5.8.67 12.07c0 2 .52 3.97 1.52 5.7L.57 23.7l6.08-1.6a11.36 11.36 0 005.4 1.38h.01c6.27 0 11.38-5.1 11.38-11.38 0-3.04-1.18-5.9-3.33-8.05z"/></svg>';
  document.body.appendChild(wa);

  const mb = document.createElement('a');
  mb.className = 'mobile-book';
  mb.href = BOOKING.shortLink; mb.target = '_blank'; mb.rel = 'noopener';
  mb.textContent = 'Book your stay';
  document.body.appendChild(mb);
})();

// Copyright year, so the footer never goes stale.
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));
