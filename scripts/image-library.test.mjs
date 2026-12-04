import assert from 'node:assert/strict';
import test from 'node:test';
import { SERVICE_AREAS } from '../content/service-areas.js';
import {
  ASSET_SLOTS,
  IMAGE_ACCEPT,
  MAX_IMAGE_BYTES,
  assetKeyFromPath,
  getAssetSlot,
  validateImageFile,
} from './site-images.js';

const file = (type, size) => ({ type, size });

test('asset catalog has unique, resolvable keys', () => {
  const keys = ASSET_SLOTS.map(slot => slot.key);
  assert.equal(new Set(keys).size, keys.length);
  for (const slot of ASSET_SLOTS) {
    assert.equal(getAssetSlot(slot.key), slot);
    assert.match(slot.fallback, /^assets\/(?:logo|textures|experiences|photos|locations|telah)\/.+\.(?:png|jpe?g|webp)$/);
  }
  assert.deepEqual(
    keys.filter(key => key.startsWith('location_')).sort(),
    SERVICE_AREAS.map(area => `location_${area.slug.replaceAll('-', '_')}`).sort(),
  );
  assert.ok(getAssetSlot('journey_background'));
  assert.ok(getAssetSlot('telah_portrait'));
});

test('asset paths resolve keys without accepting arbitrary filenames', () => {
  assert.equal(assetKeyFromPath('assets/textures/recipe3.png'), 'recipe3');
  assert.equal(assetKeyFromPath('../assets/logo/logo.png?cache=1'), 'logo');
  assert.equal(assetKeyFromPath('../assets/locations/location_troy_ny.png'), 'location_troy_ny');
  assert.equal(assetKeyFromPath('assets/textures/not-an-asset.png'), '');
});

test('browser upload validation matches the documented contract', () => {
  assert.ok(IMAGE_ACCEPT.includes('image/webp'));
  assert.equal(validateImageFile(file('image/png', 100)), '');
  assert.match(validateImageFile(file('image/svg+xml', 100)), /PNG/);
  assert.match(validateImageFile(file('image/png', MAX_IMAGE_BYTES + 1)), /5 MB/);
  assert.match(validateImageFile(null), /Choose/);
});
