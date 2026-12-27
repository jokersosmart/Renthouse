import { and, desc, eq, gte, lt } from "drizzle-orm";
import { bookings, InsertBooking, properties } from "../drizzle/schema";
import { getDb } from "./db";
import { viewingDateRange } from "../shared/viewingCalendar";

export async function createBooking(data: InsertBooking) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(bookings).values(data);
  return result;
}

export async function getBookingsByTenant(tenantId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select({ booking: bookings, property: properties })
    .from(bookings)
    .leftJoin(properties, eq(bookings.propertyId, properties.id))
    .where(eq(bookings.tenantId, tenantId))
    .orderBy(desc(bookings.createdAt));
}

export async function getBookingsByProperty(propertyId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select()
    .from(bookings)
    .where(eq(bookings.propertyId, propertyId))
    .orderBy(desc(bookings.createdAt));
}

export async function getBookingsByLandlord(landlordId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .select({ booking: bookings, property: properties })
    .from(bookings)
    .leftJoin(properties, eq(bookings.propertyId, properties.id))
    .where(eq(properties.landlordId, landlordId))
    .orderBy(desc(bookings.createdAt));
}

export async function updateBookingStatus(
  bookingId: number,
  status: "approved" | "rejected" | "cancelled",
  landlordNote?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(bookings)
    .set({ status, landlordNote: landlordNote ?? null, updatedAt: new Date() })
    .where(eq(bookings.id, bookingId));
}

export async function getBookingById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db
    .select({ booking: bookings, property: properties })
    .from(bookings)
    .leftJoin(properties, eq(bookings.propertyId, properties.id))
    .where(eq(bookings.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export async function getBookedSlots(propertyId: number, dateStr: string) {
  const { start, end } = viewingDateRange(dateStr);
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db
    .select({ timeSlot: bookings.timeSlot })
    .from(bookings)
    .where(
      and(
        eq(bookings.propertyId, propertyId),
        eq(bookings.status, "approved"),
        gte(bookings.visitDate, start),
        lt(bookings.visitDate, end)
      )
    );
  return Array.from(new Set(rows.map((r) => r.timeSlot)));
}

