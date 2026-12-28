import { beforeEach, describe, expect, it, vi } from "vitest";
import { MySqlDialect } from "drizzle-orm/mysql-core";
import type { SQL } from "drizzle-orm";
import { getBookedSlots } from "./bookings.db";
import { getDb } from "./db";
import { getNextViewingDates, viewingDateRange } from "../shared/viewingCalendar";

vi.mock("./db", () => ({ getDb: vi.fn() }));

const dialect = new MySqlDialect();
const where = vi.fn(async (_predicate: SQL) => [
  { timeSlot: "09:00" }, { timeSlot: "09:00" }, { timeSlot: "11:00" },
]);
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getDb).mockResolvedValue({
    select: () => ({ from: () => ({ where }) }),
  } as never);
});

describe("rental showing occupancy query", () => {
  it("scopes the actual SQL predicate to property, approved status and requested day", async () => {
    await getBookedSlots(42, "2027-01-01");
    const query = dialect.sqlToQuery(where.mock.calls[0][0]);
    expect(query.sql).toContain("`bookings`.`propertyId` = ?");
    expect(query.sql).toContain("`bookings`.`status` = ?");
    expect(query.sql).toContain("`bookings`.`visitDate` >= ?");
    expect(query.sql).toContain("`bookings`.`visitDate` < ?");
    expect(query.params).toEqual([42, "approved", "2027-01-01 00:00:00.000", "2027-01-02 00:00:00.000"]);
  });

  it("returns one copy of each occupied slot", async () => {
    expect(await getBookedSlots(42, "2027-01-01")).toEqual(["09:00", "11:00"]);
  });

  it("rejects an impossible calendar day before querying the database", async () => {
    await expect(getBookedSlots(42, "2027-02-29")).rejects.toThrow();
    expect(getDb).not.toHaveBeenCalled();
  });

  it("propagates data-store failures instead of reporting an empty schedule", async () => {
    vi.mocked(getDb).mockResolvedValue(undefined as never);
    await expect(getBookedSlots(42, "2027-01-01")).rejects.toThrow("Database not available");
  });
});

describe("Taiwan calendar day keys", () => {
  it("uses Taiwan tomorrow rather than UTC tomorrow around midnight", () => {
    const dates = getNextViewingDates(new Date("2026-12-31T16:01:00Z"));
    expect(dates).toHaveLength(14);
    expect(dates[0]).toBe("2027-01-02");
    expect(dates[13]).toBe("2027-01-15");
  });
  it("correctly handles a valid leap day with exclusive end", () => {
    const { start, end } = viewingDateRange("2028-02-29");
    expect(start.toISOString()).toBe("2028-02-29T00:00:00.000Z");
    expect(end.toISOString()).toBe("2028-03-01T00:00:00.000Z");
  });
  it.each(["", "2027-01-01T00:00:00Z", "2027-04-31", "2027-1-1"])(
    "rejects invalid date %s", value => expect(() => viewingDateRange(value)).toThrow()
  );
});
