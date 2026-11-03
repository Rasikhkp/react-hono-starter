const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const dayStart = (day: string) => {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 0, 0, 0, 0).toISOString();
};

const dayEnd = (day: string) => {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 23, 59, 59, 999).toISOString();
};

/**
 * Rewrites date-only range params (e.g. `createdAt=2025-01-01,2025-01-31`)
 * into absolute instants in the viewer's timezone, so timestamp filters match
 * the calendar days the user picked in the table.
 *
 * Calendar-date columns must not be passed here.
 */
export function toApiSearch<
  T extends Record<string, string | number | undefined>,
>(search: T, instantKeys: readonly string[]): T {
  const out: Record<string, string | number | undefined> = { ...search };

  for (const key of instantKeys) {
    const raw = out[key];
    if (typeof raw !== "string") continue;

    const [from, to] = raw.split(",");
    if (!DAY_ONLY.test(from) || !DAY_ONLY.test(to)) continue;

    out[key] = `${dayStart(from)},${dayEnd(to)}`;
  }

  return out as T;
}
