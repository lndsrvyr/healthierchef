import express from 'express';
import { existsSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import worker from './server.js';

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = process.cwd();

// D1-compatible SQLite wrapper using Node 22's built-in node:sqlite
function createD1Database(filename = ':memory:') {
  const sqlite = new DatabaseSync(filename);
  sqlite.exec('PRAGMA foreign_keys = ON;');

  const coerceParam = value => {
    if (value === undefined) return null;
    if (typeof value === 'boolean') return value ? 1 : 0;
    return value;
  };

  function makeBound(sql, params = []) {
    const cleanParams = params.map(coerceParam);
    return {
      run() {
        const stmt = sqlite.prepare(sql);
        const info = stmt.run(...cleanParams);
        return Promise.resolve({
          success: true,
          meta: {
            changes: Number(info.changes ?? 0),
            last_row_id: Number(info.lastInsertRowid ?? 0),
          },
        });
      },
      first(column) {
        const stmt = sqlite.prepare(sql);
        const row = stmt.get(...cleanParams);
        if (!row) return Promise.resolve(null);
        if (typeof column === 'string') return Promise.resolve(row[column] ?? null);
        return Promise.resolve(row);
      },
      all() {
        const stmt = sqlite.prepare(sql);
        const results = stmt.all(...cleanParams);
        return Promise.resolve({ success: true, results });
      },
    };
  }

  return {
    exec(sql) {
      sqlite.exec(sql);
      return Promise.resolve({ count: 0, duration: 0 });
    },
    prepare(sql) {
      return {
        bind(...params) {
          return makeBound(sql, params);
        },
        run() {
          return makeBound(sql, []).run();
        },
        first(column) {
          return makeBound(sql, []).first(column);
        },
        all() {
          return makeBound(sql, []).all();
        },
      };
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const results = [];
        for (const stmt of statements) {
          results.push(await stmt.run());
        }
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        try { sqlite.exec('ROLLBACK'); } catch {}
        throw error;
      }
    },
  };
}

// In-memory blob storage for uploaded admin images
const blobStore = new Map();
function createBlobStore(getOrigin) {
  return {
    async put(key, data, options = {}) {
      const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data);
      blobStore.set(key, {
        buffer,
        contentType: options.contentType || 'application/octet-stream',
      });
      return { url: `${getOrigin()}/api/blobs/${key}` };
    },
    async delete(key) {
      blobStore.delete(key);
    },
  };
}

const DB = createD1Database(':memory:');
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);

function requestOrigin(req) {
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`).split(',')[0].trim();
  return `${proto}://${host}`;
}

// Serve uploaded blobs
app.get(/^\/api\/blobs\/(.+)$/, (req, res) => {
  const key = req.params[0];
  const entry = blobStore.get(key);
  if (!entry) return res.status(404).json({ error: 'Not found.' });
  res.setHeader('Content-Type', entry.contentType);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  return res.send(entry.buffer);
});

// Forward all /api/* requests to the Cloudflare Workers-style handler in server.js
app.all(/^\/api\/.*/, async (req, res) => {
  try {
    const origin = requestOrigin(req);
    const url = `${origin}${req.originalUrl}`;
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) value.forEach(v => headers.append(key, v));
      else headers.set(key, String(value));
    }

    const hasBody = !['GET', 'HEAD'].includes(req.method);
    let bodyBuffer;
    if (hasBody) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      bodyBuffer = Buffer.concat(chunks);
    }

    const webRequest = new Request(url, {
      method: req.method,
      headers,
      body: hasBody && bodyBuffer?.length ? bodyBuffer : undefined,
    });

    const env = {
      DB,
      BLOB: createBlobStore(() => origin),
      RESEND_API_KEY: process.env.RESEND_API_KEY || '',
      INQUIRY_TO_EMAIL: process.env.INQUIRY_TO_EMAIL || '',
      INQUIRY_FROM_EMAIL: process.env.INQUIRY_FROM_EMAIL || '',
    };

    const webResponse = await worker.fetch(webRequest, env);
    res.status(webResponse.status);
    webResponse.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'transfer-encoding') return;
      res.setHeader(key, value);
    });
    const arrayBuffer = await webResponse.arrayBuffer();
    return res.send(Buffer.from(arrayBuffer));
  } catch (error) {
    console.error('[app] API error:', error);
    return res.status(500).json({ error: 'The service is temporarily unavailable.' });
  }
});

// Map /assets/* paths to the checked-in asset directories (logo, photos, telah, textures)
// and provide local fallbacks for generated assets not committed to git.
const ASSET_FALLBACKS = new Map([
  ['experiences/meal-plans.webp', 'photos/seasonal-salads-1600.webp'],
  ['experiences/meal-plans-900.webp', 'photos/seasonal-salads-900.webp'],
  ['experiences/flower-to-table.webp', 'photos/service_flower_table-900.webp'],
  ['gallery/curry-lime.jpg', 'textures/recipe1.png'],
  ['gallery/quinoa-green-beans.jpg', 'textures/recipe4.png'],
  ['gallery/potato-arugula.jpg', 'textures/recipe2.png'],
  ['icons/apple-touch-icon.png', 'apple-touch-icon.png'],
  ['icons/icon-192.png', 'logo/logo.png'],
  ['icons/icon-512.png', 'logo/logo.png'],
]);

function resolveAssetFile(relPath) {
  const safeRel = relPath.replace(/^\/+/, '');
  const directAssets = resolve(ROOT, 'assets', safeRel);
  if (directAssets.startsWith(resolve(ROOT, 'assets')) && existsSync(directAssets)) return directAssets;

  const directRoot = resolve(ROOT, safeRel);
  if (directRoot.startsWith(ROOT) && existsSync(directRoot)) return directRoot;

  if (ASSET_FALLBACKS.has(safeRel)) {
    const mapped = resolve(ROOT, ASSET_FALLBACKS.get(safeRel));
    if (existsSync(mapped)) return mapped;
  }

  if (safeRel.startsWith('locations/')) {
    const fallback = resolve(ROOT, 'textures/hero-background.jpeg');
    if (existsSync(fallback)) return fallback;
  }

  return null;
}

app.get(/^\/assets\/(.+)$/, (req, res, next) => {
  const relPath = req.params[0] || '';
  const target = resolveAssetFile(relPath);
  if (!target) return next();
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.sendFile(target);
});

// Special headers from vercel.json
app.get('/sw.js', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  next();
});
app.get('/src/sw.js', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Service-Worker-Allowed', '/');
  next();
});
app.get('/sitemap.xml', (req, res, next) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  next();
});
app.get('/geositemap.xml', (req, res, next) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  next();
});
app.get('/locations.kml', (req, res, next) => {
  res.setHeader('Content-Type', 'application/vnd.google-earth.kml+xml; charset=utf-8');
  next();
});

// Serve static HTML, CSS, JS, JSON, and media files with clean URL support
app.use(express.static(ROOT, {
  extensions: ['html'],
  index: 'index.html',
  setHeaders(res, filePath) {
    if (extname(filePath) === '.xml') res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  },
}));

// Custom 404 page
app.use((req, res) => {
  const notFound = join(ROOT, '404.html');
  if (existsSync(notFound) && req.accepts('html')) {
    return res.status(404).sendFile(notFound);
  }
  return res.status(404).send('Not found');
});

app.listen(PORT, HOST, () => {
  console.log(`Healthier Chef running on http://${HOST}:${PORT}`);
});
