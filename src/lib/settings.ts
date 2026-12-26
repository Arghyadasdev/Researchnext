import { allRows, oneRow, run, nowIso } from "./db";

/** Reads a value from the key/value settings table. Returns null when absent. */
export function getSetting(key: string): string | null {
  const row = oneRow<{ value: string }>("SELECT value FROM settings WHERE key = ?", key);
  return row ? row.value : null;
}

export function setSetting(key: string, value: string): void {
  run(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    key,
    value,
    nowIso(),
  );
}

export function deleteSetting(key: string): void {
  run("DELETE FROM settings WHERE key = ?", key);
}

export function listSettings(prefix: string): Array<{ key: string; value: string; updated_at: string }> {
  return allRows<{ key: string; value: string; updated_at: string }>(
    "SELECT key, value, updated_at FROM settings WHERE key LIKE ?",
    `${prefix}%`,
  );
}
