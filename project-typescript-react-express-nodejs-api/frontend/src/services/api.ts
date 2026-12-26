interface CacheEntry {
  data: unknown;
  updatedAt: number;
}

const cache = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();

const DEFAULT_STALE_MS = 5 * 60_000; // serve stale immediately up to 5 min while revalidating

function currentToken() {
  return typeof window === 'undefined' ? '' : localStorage.getItem('token') || '';
}

function cacheKey(url: string) {
  return `${currentToken()}:${url}`;
}

export function getCached<T>(url: string, maxAgeMs = DEFAULT_STALE_MS): T | undefined {
  const entry = cache.get(cacheKey(url));
  if (!entry) return undefined;
  if (Date.now() - entry.updatedAt > maxAgeMs) {
    cache.delete(cacheKey(url));
    return undefined;
  }
  return entry.data as T;
}

export function invalidateCache(prefix?: string) {
  if (!prefix) {
    cache.clear();
    return;
  }
  for (const key of cache.keys()) {
    const idx = key.indexOf(':');
    const path = idx >= 0 ? key.slice(idx + 1) : key;
    if (path.startsWith(prefix)) cache.delete(key);
  }
}

export async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const isGet = method === 'GET';
  const token = currentToken();
  const key = `${token}:${url}`;

  // Deduplicate identical concurrent GET requests (unless caller passed an AbortSignal)
  if (isGet && !options.signal) {
    const pending = inflight.get(key);
    if (pending) return pending as Promise<T>;
  }

  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const request = (async () => {
    const response = await fetch('/api' + url, { ...options, headers, cache: 'no-store' });
    if (!response.ok) {
      let message = 'เกิดข้อผิดพลาดในการทำรายการ';
      try {
        const data = await response.json();
        message = data.message || message;
      } catch {}
      throw new Error(message);
    }
    const json = (await response.json()) as T;
    if (isGet) {
      cache.set(key, { data: json, updatedAt: Date.now() });
    } else {
      // Clear cached GET responses so subsequent views reflect fresh mutations
      invalidateCache();
    }
    return json;
  })();

  if (isGet && !options.signal) {
    inflight.set(key, request);
    request.finally(() => inflight.delete(key)).catch(() => {});
  }

  return request;
}

/** Silently warm the in-memory cache so the next click renders instantly. */
export function prefetchApi(url: string) {
  if (typeof window === 'undefined') return;
  const cached = getCached(url, 30_000);
  if (cached !== undefined) return;
  apiRequest(url).catch(() => {});
}

export function imageUrl(file: string | null | undefined) {
  if (!file) return '/image/pic_default.jpg';
  if (/^https?:\/\//i.test(file)) return file;
  return `/uploads/${encodeURIComponent(file.split(/[\\/]/).pop() || '')}`;
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
}
