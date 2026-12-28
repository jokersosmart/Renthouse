/** Taiwan viewing-calendar dates are stored as UTC-midnight day keys, not instants. */
export function viewingDateRange(date: string): { start: Date; end: Date } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("日期格式必須為 YYYY-MM-DD");
  }
  const start = new Date(date + "T00:00:00.000Z");
  if (!Number.isFinite(start.getTime()) || start.toISOString().slice(0, 10) !== date) {
    throw new Error("日期不存在");
  }
  const end = new Date(start.getTime() + 86_400_000);
  return { start, end };
}

export function getNextViewingDates(now = new Date()): string[] {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find(p => p.type === type)?.value;
  const { start } = viewingDateRange(`${part("year")}-${part("month")}-${part("day")}`);
  return Array.from({ length: 14 }, (_, i) =>
    new Date(start.getTime() + (i + 1) * 86_400_000).toISOString().slice(0, 10)
  );
}
