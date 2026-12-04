import { applySiteImages, startSiteImageSync } from './site-images.js';

applySiteImages().then(() => startSiteImageSync()).catch(error => console.warn('[Healthier Chef images] custom image sync skipped', error));
