import { assetKeyFromPath, imageUrlForPath, loadSiteImages } from './assets.js';
import { startSiteImageSync } from './site-images.js';

export { assetKeyFromPath };

export async function prepareBlogImages() {
  await loadSiteImages();
  startSiteImageSync();
  return true;
}

export function blogImage(path) {
  return imageUrlForPath(path || 'assets/photos/recipe1.jpg');
}
