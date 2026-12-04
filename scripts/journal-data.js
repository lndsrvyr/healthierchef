import { fetchJSON } from './runtime-diagnostics.js';

const FALLBACK_SOURCE = 'content/blog.json';

function normalizePost(post) {
  const content = post.contentHtml || post.content || '';
  const date = post.publishedAt || post.date || '';
  const tags = Array.isArray(post.tags) ? post.tags : [];
  return {
    id: post.id || post.bloggerId || post.canonicalUrl || post.title,
    title: String(post.title || 'Untitled story'),
    content,
    excerpt: String(post.excerpt || '').trim(),
    date,
    updatedDate: post.updatedAt || post.updatedDate || date,
    author: post.author || 'Healthier Chef',
    tags,
    image: post.imageUrl || post.image || 'assets/photos/recipe1.jpg',
    canonicalUrl: post.canonicalUrl || '',
  };
}

export function journalType(post, index = 0) {
  const tags = (post.tags || []).map(tag => String(tag).toLowerCase());
  if (tags.some(tag => /recipe|recipes|cooking|food/.test(tag))) return 'recipe';
  if (tags.some(tag => /wellness|health|ritual|nutrition|mindful/.test(tag))) return 'wellness';
  return index % 2 === 0 ? 'wellness' : 'recipe';
}

export function formatJournalDate(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value || 'Seasonal note';
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(parsed);
}

export async function loadJournalPosts({ force = false, limit = 50, fallbackSource = FALLBACK_SOURCE } = {}) {
  try {
    const query = force ? '?refresh=1' : '';
    const response = await fetchJSON(`/api/blogger-posts${query}`, { timeout: 12000, cache: force ? 'no-store' : 'default' });
    if (!Array.isArray(response.posts)) throw new Error('Blogger response did not contain posts');
    return {
      posts: response.posts.slice(0, limit).map(normalizePost),
      source: 'blogger',
      fetchedAt: response.fetchedAt || '',
      stale: Boolean(response.stale),
      blogId: response.blogId || '',
    };
  } catch (error) {
    console.warn('[Healthier Chef journal] Blogger feed unavailable; using local archive', error);
    const fallback = await fetchJSON(fallbackSource, { timeout: 10000 });
    if (!Array.isArray(fallback)) throw new Error('Journal fallback was not an array');
    return { posts: fallback.slice(0, limit).map(normalizePost), source: 'local', fetchedAt: '', stale: true, blogId: '' };
  }
}
