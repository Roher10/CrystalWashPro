/**
 * Storage abstraction layer.
 *
 * Default implementation uses localStorage with a 'shared:' prefix.
 * For production, replace this module with calls to a real backend
 * (Supabase, Firebase, your own API). Both apps import from the same
 * place, so you only need to change it here.
 *
 * The API matches the artifact storage spec:
 *   storage.get(key, shared?) → { key, value, shared } | null
 *   storage.set(key, value, shared?) → { key, value, shared }
 *   storage.delete(key, shared?) → { key, deleted, shared }
 *   storage.list(prefix?, shared?) → { keys, prefix?, shared }
 */

const NAMESPACE = 'cwp';

const fullKey = (key, shared) => `${NAMESPACE}:${shared ? 'shared' : 'private'}:${key}`;

export const storage = {
  async get(key, shared = false) {
    try {
      const value = localStorage.getItem(fullKey(key, shared));
      if (value === null) return null;
      return { key, value, shared };
    } catch (err) {
      console.error('storage.get failed:', err);
      return null;
    }
  },

  async set(key, value, shared = false) {
    try {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      localStorage.setItem(fullKey(key, shared), stringValue);
      return { key, value: stringValue, shared };
    } catch (err) {
      console.error('storage.set failed:', err);
      return null;
    }
  },

  async delete(key, shared = false) {
    try {
      localStorage.removeItem(fullKey(key, shared));
      return { key, deleted: true, shared };
    } catch (err) {
      console.error('storage.delete failed:', err);
      return null;
    }
  },

  async list(prefix = '', shared = false) {
    try {
      const fullPrefix = fullKey(prefix, shared);
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(fullPrefix)) {
          // Strip namespace + scope prefix to return the user-facing key
          const userKey = k.slice(`${NAMESPACE}:${shared ? 'shared' : 'private'}:`.length);
          keys.push(userKey);
        }
      }
      return { keys, prefix, shared };
    } catch (err) {
      console.error('storage.list failed:', err);
      return { keys: [], prefix, shared };
    }
  },
};
