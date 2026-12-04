import assert from 'node:assert/strict';
import test from 'node:test';
import { IMAGE_CATALOG, normalizeSheetUrl, parseImageSheet } from '../server.js';

const csvFor = rows => [
  'asset_key,title,alt_text,image_url',
  ...rows.map(row => [row.key, row.title, row.altText, row.imageUrl].map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')),
].join('\n');

test('Google Sheets URLs normalize to the CSV export endpoint', () => {
  assert.equal(
    normalizeSheetUrl('https://docs.google.com/spreadsheets/d/sheet-123/edit?gid=42'),
    'https://docs.google.com/spreadsheets/d/sheet-123/export?format=csv&gid=42',
  );
  assert.equal(normalizeSheetUrl('https://example.com/sheet.csv'), '');
});

test('image sheet parser accepts the complete catalog and quoted metadata', () => {
  const rows = IMAGE_CATALOG.map(asset => ({
    key: asset.key,
    title: `${asset.title}, seasonal`,
    altText: asset.altText,
    imageUrl: `https://cdn.example.test/${asset.key}.jpg`,
  }));
  const parsed = parseImageSheet(csvFor(rows));
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.rows.length, IMAGE_CATALOG.length);
  assert.equal(parsed.rows[0].title, `${IMAGE_CATALOG[0].title}, seasonal`);
});

test('image sheet parser rejects duplicate, missing, and unsafe rows', () => {
  const rows = IMAGE_CATALOG.slice(0, -1).map(asset => ({ key: asset.key, title: asset.title, altText: asset.altText, imageUrl: `https://cdn.example.test/${asset.key}.jpg` }));
  rows.push({ key: IMAGE_CATALOG[0].key, title: 'Duplicate', altText: 'Duplicate', imageUrl: 'http://unsafe.test/photo.jpg' });
  const parsed = parseImageSheet(csvFor(rows));
  assert.ok(parsed.errors.some(error => error.includes('duplicate')));
  assert.ok(parsed.errors.some(error => error.includes('public HTTPS')));
  assert.ok(parsed.errors.some(error => error.includes('Missing')));
});
