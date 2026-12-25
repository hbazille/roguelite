const KEY = "last-hope.tutorial";

/** The chapters that the player has finished, kept in the browser. */
export function finished(): string[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export const finish = (id: string) => localStorage.setItem(KEY, JSON.stringify([...new Set([...finished(), id])]));
