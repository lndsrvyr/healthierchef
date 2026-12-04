const storageKey = 'healthier-chef-hero-photo';
const template = document.getElementById('heroPhotos');
const photos = Array.from(template.content.children);

function selectPhoto() {
  try {
    const previousId = sessionStorage.getItem(storageKey);
    const previousIndex = photos.findIndex(photo => photo.dataset.heroPhoto === previousId);
    const next = photos[(previousIndex + 1) % photos.length];
    sessionStorage.setItem(storageKey, next.dataset.heroPhoto);
    return next;
  } catch {
    return photos[Math.floor(Math.random() * photos.length)];
  }
}

const photo = document.importNode(selectPhoto(), true);
photo.className = 'hero-photo';

const fill = photo.cloneNode(true);
fill.className = 'hero-fill';
fill.alt = '';
fill.setAttribute('aria-hidden', 'true');

template.replaceWith(fill, photo);
