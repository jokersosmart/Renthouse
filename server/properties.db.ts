import { eq } from "drizzle-orm";
import { InsertProperty, properties } from "../drizzle/schema";
import { getDb } from "./db";

export async function getAllActiveProperties() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(properties).where(eq(properties.isActive, "yes"));
}

export async function getPropertyById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.select().from(properties).where(eq(properties.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getPropertiesByLandlord(landlordId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(properties).where(eq(properties.landlordId, landlordId));
}

export async function createProperty(data: InsertProperty) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(properties).values(data);
}

