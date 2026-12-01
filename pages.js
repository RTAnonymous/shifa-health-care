'use strict';
// Small script for sub pages: mobile menu and footer year.
(() => {
  const toggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#navigation');
  if (toggle && navigation) {
    const closeMenu = () => { navigation.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open navigation'); };
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      navigation.classList.toggle('open', !expanded);
      toggle.setAttribute('aria-expanded', String(!expanded));
      toggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
    });
    navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  }
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
})();

// Doctor search (doctors.html)
(() => {
  const input = document.querySelector('[data-doctor-search]');
  if (!input) return;
  const cards = [...document.querySelectorAll('[data-doctor]')];
  const empty = document.querySelector('[data-doctor-empty]');
  const count = document.querySelector('[data-doctor-count]');
  const norm = t => t.toLowerCase().replace(/\bdr\.?\s*/g, '').replace(/\s+/g, ' ').trim();
  const update = () => {
    const words = norm(input.value).split(' ').filter(Boolean);
    let shown = 0;
    cards.forEach(card => {
      const hay = norm((card.dataset.search || '') + ' ' + card.textContent);
      const match = words.every(w => hay.includes(w));
      card.hidden = !match; if (match) shown++;
    });
    empty.hidden = shown > 0;
    count.textContent = words.length ? `${shown} doctor${shown === 1 ? '' : 's'} found` : `${cards.length} doctor${cards.length === 1 ? '' : 's'}`;
  };
  input.addEventListener('input', update);
  update();
})();
