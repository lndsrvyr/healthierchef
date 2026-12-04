/*
 * Backwards-compatible Blogger sync helper.
 *
 * The server now owns the external fetch, normalization, sanitization, and
 * cache. This browser helper remains for older consumers that expect a
 * syncBloggerPosts() function and mirrors the normalized records into the
 * existing IndexedDB store.
 */
export async function syncBloggerPosts({ dbName = 'telah-wellness' } = {}) {
  const response = await fetch('/api/blogger-posts?refresh=1', { cache: 'no-store', headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Blogger feed returned ${response.status}`);
  const body = await response.json();
  const posts = Array.isArray(body.posts) ? body.posts.map(post => ({
    id: post.id || post.canonicalUrl || post.title,
    bloggerId: post.id,
    slug: slugify(post.title),
    title: post.title,
    htmlContent: post.contentHtml || '',
    plainText: stripHTML(post.contentHtml || ''),
    excerpt: post.excerpt || stripHTML(post.contentHtml || '').slice(0, 180),
    canonicalURL: post.canonicalUrl || '',
    publishedDate: post.publishedAt || '',
    updatedDate: post.updatedAt || post.publishedAt || '',
    author: post.author || 'Healthier Chef',
    tags: Array.isArray(post.tags) ? post.tags : [],
    image: post.imageUrl || 'assets/photos/recipe1.jpg',
    importedAt: post.syncedAt || new Date().toISOString(),
    syncStatus: 'synced',
  })) : [];
  await saveToIndexedDB(dbName, posts);
  return posts;
}

function openDB(name) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('blogPosts')) request.result.createObjectStore('blogPosts', { keyPath: 'id', autoIncrement: true });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveToIndexedDB(dbName, posts) {
  if (typeof indexedDB === 'undefined' || !posts.length) return;
  const db = await openDB(dbName);
  await new Promise((resolve, reject) => {
    const transaction = db.transaction('blogPosts', 'readwrite');
    const store = transaction.objectStore('blogPosts');
    posts.forEach(post => store.put(post));
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
}

function slugify(value) { return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }
function stripHTML(value) { return String(value || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
