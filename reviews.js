'use strict';
// CUSTOMER REVIEWS
// Add only REAL reviews, and only with the customer's permission to publish.
// Use first name + initial (or "Family of ...") to protect privacy.
// Never include medical details the customer has not agreed to share.
//
// Example entry (copy, fill in, and remove the // marks):
// { name: "Ayesha K.", area: "Gulshan-e-Iqbal", service: "Home Physiotherapy", rating: 5, date: "2026-12", text: "Write the customer's own words here." },
window.SHIFA_REVIEWS = [

];

(() => {
  const list = document.querySelector('#review-list');
  const empty = document.querySelector('#review-empty');
  const summary = document.querySelector('#review-summary');
  if (!list) return;
  const reviews = window.SHIFA_REVIEWS.filter(r => r && r.name && r.text);
  if (!reviews.length) { empty.hidden = false; return; }

  const avg = reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length;
  summary.hidden = false;
  summary.querySelector('[data-avg]').textContent = avg.toFixed(1);
  const full = Math.round(avg);
  summary.querySelector('.review-stars').textContent = '★'.repeat(full) + '☆'.repeat(5 - full);
  summary.querySelector('.review-stars').setAttribute('aria-label', `Average ${avg.toFixed(1)} out of 5`);
  summary.querySelector('.review-stars').removeAttribute('aria-hidden');
  summary.querySelector('[data-count]').textContent = `${reviews.length} review${reviews.length === 1 ? '' : 's'}`;

  const fmtDate = d => {
    const m = /^(\d{4})-(\d{2})/.exec(d || '');
    return m ? new Date(+m[1], +m[2] - 1).toLocaleString('en', { month: 'long', year: 'numeric' }) : '';
  };
  reviews.forEach(r => {
    const card = document.createElement('article'); card.className = 'review-card';
    const rating = Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0)));
    const stars = document.createElement('div'); stars.className = 'review-stars';
    stars.setAttribute('aria-label', `${rating} out of 5 stars`);
    stars.textContent = '★'.repeat(rating) + '☆'.repeat(5 - rating);
    const text = document.createElement('p'); text.className = 'review-text'; text.textContent = `“${r.text}”`;
    const who = document.createElement('div'); who.className = 'review-who';
    const name = document.createElement('strong'); name.textContent = r.name;
    const meta = document.createElement('span');
    meta.textContent = [r.service, r.area, fmtDate(r.date)].filter(Boolean).join(' · ');
    who.append(name, meta);
    card.append(stars, text, who);
    list.append(card);
  });
})();
