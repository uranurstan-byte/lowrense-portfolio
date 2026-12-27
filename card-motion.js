(() => {
  const cards = document.getElementById('projectCards');
  if (!cards) return;
  const items = Array.from(cards.querySelectorAll('.project-card'));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mode = document.getElementById('viewMode');
  let observer;
  function syncMotion() {
    if (observer) observer.disconnect();
    cards.classList.remove('reveal-ready');
    const paused = mode && mode.getAttribute('aria-pressed') === 'false';
    cards.classList.toggle('cards-paused', Boolean(paused));
    if (reduced.matches || paused || !('IntersectionObserver' in window)) {
      items.forEach(card => card.classList.add('is-visible'));
      return;
    }
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
    items.forEach((card, index) => {
      card.style.setProperty('--reveal-delay', Math.min(index % 3, 2) * 85 + 'ms');
      if (!card.classList.contains('is-visible')) observer.observe(card);
    });
    cards.classList.add('reveal-ready');
  }
  cards.addEventListener('focusin', event => {
    const card = event.target.closest('.project-card');
    if (card) {
      card.classList.add('is-visible');
      if (observer) observer.unobserve(card);
    }
  });
  if (mode) new MutationObserver(syncMotion).observe(mode, { attributes: true, attributeFilter: ['aria-pressed'] });
  if (reduced.addEventListener) reduced.addEventListener('change', syncMotion);
  syncMotion();
})();
