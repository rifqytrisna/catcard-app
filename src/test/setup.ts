import '@testing-library/jest-dom/vitest';

// Node's own built-in localStorage (present since Node 22) shadows jsdom's and
// throws without a --localstorage-file flag, so replace it with an in-memory store.
if (typeof localStorage === 'undefined' || !localStorage.setItem) {
  const store: Record<string, string> = {};

  const memoryStorage: Storage = {
    getItem(key: string) {
      return store[key] ?? null;
    },
    setItem(key: string, value: string) {
      store[key] = value;
    },
    removeItem(key: string) {
      delete store[key];
    },
    clear() {
      Object.keys(store).forEach((key) => {
        delete store[key];
      });
    },
    key(index: number) {
      const keys = Object.keys(store);
      return keys[index] ?? null;
    },
    get length() {
      return Object.keys(store).length;
    },
  };

  globalThis.localStorage = memoryStorage;
}
