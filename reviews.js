'use strict';
// ─────────────────────────────────────────────────────────────
// 1) Paste your Google Apps Script web app URL here (see REVIEWS-SETUP.md).
//    Until it is set, the form sends reviews through WhatsApp instead.
const REVIEWS_API_URL = '';

// 2) Optional: reviews collected elsewhere (WhatsApp, Google) can be added here
//    by hand. Real reviews only, with the customer's permission.
//    Example:
//    { name: "Ayesha K.", area: "Gulshan-e-Iqbal", service: "Home Physiotherapy", rating: 5, date: "2026-12", text: "Customer's own words." },
window.SHIFA_REVIEWS = [

];
// ─────────────────────────────────────────────────────────────

(() => {
  const list = document.querySelector('#review-list');
  const empty = document.querySelector('#review-empty');
  const summary = document.querySelector('#review-summary');
  const form = document.querySelector('#review-form');
  const status = document.querySelector('#review-status');
  const WHATSAPP = (window.SHIFA_BUSINESS && window.SHIFA_BUSINESS.whatsapp) || '923373228088';

  const fmtDate = d => {
    const m = /^(\d{4})-(\d{2})/.exec(d || '');
    return m ? new Date(+m[1], +m[2] - 1).toLocaleString('en', { month: 'long', year: 'numeric' }) : '';
  };
  const starText = n => '★'.repeat(n) + '☆'.repeat(5 - n);

  function render(all) {
    const reviews = all.filter(r => r && r.name && r.text);
    list.replaceChildren();
    if (!reviews.length) { empty.hidden = false; summary.hidden = true; return; }
    empty.hidden = true;
    const avg = reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length;
    summary.hidden = false;
    summary.querySelector('[data-avg]').textContent = avg.toFixed(1);
    const stars = summary.querySelector('.review-stars');
    stars.textContent = starText(Math.round(avg));
    stars.removeAttribute('aria-hidden');
    stars.setAttribute('aria-label', `Average ${avg.toFixed(1)} out of 5`);
    summary.querySelector('[data-count]').textContent = `${reviews.length} review${reviews.length === 1 ? '' : 's'}`;
    reviews.forEach(r => {
      const rating = Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0)));
      const card = document.createElement('article'); card.className = 'review-card';
      const s = document.createElement('div'); s.className = 'review-stars';
      s.setAttribute('aria-label', `${rating} out of 5 stars`); s.textContent = starText(rating);
      const text = document.createElement('p'); text.className = 'review-text'; text.textContent = `“${r.text}”`;
      const who = document.createElement('div'); who.className = 'review-who';
      const name = document.createElement('strong'); name.textContent = r.name;
      const meta = document.createElement('span'); meta.textContent = [r.service, r.area, fmtDate(r.date)].filter(Boolean).join(' · ');
      who.append(name, meta); card.append(s, text, who); list.append(card);
    });
  }

  async function load() {
    let remote = [];
    if (REVIEWS_API_URL) {
      try {
        const res = await fetch(REVIEWS_API_URL);
        const data = await res.json();
        if (data && Array.isArray(data.reviews)) remote = data.reviews;
      } catch (err) { console.warn('Could not load reviews', err); }
    }
    render([...remote, ...window.SHIFA_REVIEWS]);
  }

  // Fill the service list from business.js
  const serviceSelect = document.querySelector('#review-service');
  if (serviceSelect && window.SHIFA_BUSINESS) {
    window.SHIFA_BUSINESS.services.forEach(s => { const o = document.createElement('option'); o.value = o.textContent = s.name; serviceSelect.append(o); });
  }

  function showStatus(msg, ok) { status.textContent = msg; status.className = 'review-status ' + (ok ? 'is-ok' : 'is-error'); status.hidden = false; }

  if (form) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const data = new FormData(form);
      if (!data.get('rating')) { showStatus('Please choose a star rating.', false); form.querySelector('#r5').focus(); return; }
      if (!form.reportValidity()) return;
      const button = form.querySelector('button[type=submit]');

      if (!REVIEWS_API_URL) {
        const msg = ['Hello Shifa Health Care, here is my review:', '',
          'Name: ' + data.get('name'), 'Area: ' + (data.get('area') || '-'), 'Service: ' + (data.get('service') || '-'),
          'Rating: ' + data.get('rating') + '/5', 'Review: ' + data.get('text'), '', 'I give permission to publish this review on your website.'].join('\n');
        window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
        return;
      }

      button.disabled = true; button.textContent = 'Sending…';
      try {
        // Sent as a simple form post so Google Apps Script accepts it from any website.
        await fetch(REVIEWS_API_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) });
        form.reset();
        showStatus('Thank you! Your review has been received and will appear here after our team checks it.', true);
      } catch (err) {
        showStatus('Sorry, your review could not be sent. Please check your internet connection and try again.', false);
      } finally {
        button.disabled = false; button.textContent = 'Submit Review';
      }
    });
  }

  load();
})();
