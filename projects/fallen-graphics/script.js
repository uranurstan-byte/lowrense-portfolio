const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.querySelectorAll('a').forEach(item => item.classList.remove('active'));
  link.classList.add('active');
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}));
const dialog = document.querySelector('dialog');
document.querySelectorAll('.card').forEach(card => card.addEventListener('click', () => {
  dialog.querySelector('h2').textContent = card.dataset.title;
  dialog.querySelector('.description').textContent = card.dataset.description;
  dialog.showModal();
}));
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const hero = document.querySelector('.hero');
const statue = document.querySelector('.angel');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(pointer: fine)');
hero.addEventListener('pointermove', event => {
  if (reducedMotion.matches || !finePointer.matches) return;
  const bounds = hero.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  statue.style.setProperty('--px', (x * 24) + 'px');
  statue.style.setProperty('--py', (y * 14) + 'px');
  statue.style.setProperty('--tilt', (x * 2) + 'deg');
});
function resetStatue() {
  ['--px','--py','--tilt'].forEach(property => statue.style.removeProperty(property));
}
hero.addEventListener('pointerleave', resetStatue);
reducedMotion.addEventListener('change', resetStatue);
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll('.section h2, .section .label, .cards, .about > p:not(.label)').forEach(element => {
    element.classList.add('reveal');
    observer.observe(element);
  });
}
