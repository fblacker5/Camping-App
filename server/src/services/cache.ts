import NodeCache from 'node-cache';

// 15-minute TTL for Recreation.gov responses
const cache = new NodeCache({ stdTTL: 900, checkperiod: 120 });

export function getFromCache<T>(key: string): T | undefined {
  return cache.get<T>(key);
}

export function setInCache<T>(key: string, value: T): void {
  cache.set(key, value);
}

export function deleteFromCache(key: string): void {
  cache.del(key);
}

export function buildCacheKey(...parts: (string | number | undefined)[]): string {
  return parts.filter(Boolean).join(':');
}
