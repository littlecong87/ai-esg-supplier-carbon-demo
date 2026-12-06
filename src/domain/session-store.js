export function createSafeSessionStore(storage) {
  const memory = new Map();
  return {
    getItem(key) {
      try {
        const value = storage?.getItem(key);
        return value ?? memory.get(key) ?? null;
      } catch {
        return memory.get(key) ?? null;
      }
    },
    setItem(key, value) {
      memory.set(key, String(value));
      try {
        storage?.setItem(key, String(value));
      } catch {
        // Browser storage can be unavailable in strict privacy contexts.
      }
    },
    removeItem(key) {
      memory.delete(key);
      try {
        storage?.removeItem(key);
      } catch {
        // The in-memory fallback is already cleared.
      }
    },
  };
}

