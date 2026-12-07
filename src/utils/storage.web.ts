// The web build saves to the browser instead of SQLite (no WASM setup needed).

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
}

export function clear(keys: string[]) {
  if (typeof localStorage !== 'undefined') keys.forEach((key) => localStorage.removeItem(key));
}
