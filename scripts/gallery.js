// Swipeable photo strip: native scroll-snap for touch, arrows and dots for
// everything else, and a slow auto-advance that stops once someone interacts.
const track = document.querySelector('#galleryTrack');
const dots = document.querySelector('#galleryDots');

if (track) {
  const slides = [...track.querySelectorAll('.gallery-slide')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;
  let timer = 0;

  dots.replaceChildren(...slides.map(() => document.createElement('span')));

  const goTo = next => {
    index = (next + slides.length) % slides.length;
    track.scrollTo({ left: slides[index].offsetLeft - slides[0].offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  const stop = () => window.clearInterval(timer);

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.intersectionRatio < 0.6) return;
      index = slides.indexOf(entry.target);
      [...dots.children].forEach((dot, i) => dot.classList.toggle('is-active', i === index));
    });
  }, { root: track, threshold: 0.6 });
  slides.forEach(slide => observer.observe(slide));

  document.querySelector('[data-gallery-prev]')?.addEventListener('click', () => { stop(); goTo(index - 1); });
  document.querySelector('[data-gallery-next]')?.addEventListener('click', () => { stop(); goTo(index + 1); });
  ['pointerdown', 'wheel', 'keydown'].forEach(type => track.addEventListener(type, stop, { passive: true }));
  track.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') goTo(index + 1);
    if (event.key === 'ArrowLeft') goTo(index - 1);
  });

  if (!reduceMotion) {
    timer = window.setInterval(() => {
      const bounds = track.getBoundingClientRect();
      if (document.visibilityState === 'visible' && bounds.top < window.innerHeight && bounds.bottom > 0) goTo(index + 1);
    }, 5000);
  }
}
