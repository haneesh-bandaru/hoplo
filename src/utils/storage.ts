import Storage from 'expo-sqlite/kv-store';

/** Read saved JSON synchronously, so screens can start from saved state. */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = Storage.getItemSync(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  Storage.setItemSync(key, JSON.stringify(value));
}

export function clear(keys: string[]) {
  keys.forEach((key) => Storage.removeItemSync(key));
}
