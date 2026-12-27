import { describe, expect, it, vi } from "vitest";
import { MySqlDialect } from "drizzle-orm/mysql-core";
import type { SQL } from "drizzle-orm";
import type { TrpcContext } from "./_core/context";
import { appRouter } from "./routers";
import { getDb } from "./db";
vi.mock("./db", () => ({ getDb: vi.fn() }));
const ctx={ user:null, req: { protocol:"https",headers:{} }, res:{} } as unknown as TrpcContext;
describe("guest tRPC bookings.bookedSlots actual resolver", ()=>{
  it("returns only unique times with date/property/status SQL boundaries", async()=>{
    let seen: SQL | null=null;
    const where=vi.fn(async (sql:SQL)=>{seen=sql; return [{timeSlot:"09:00"},{timeSlot:"09:00"},{timeSlot:"11:00"}]});
    vi.mocked(getDb).mockResolvedValue({select:()=>({from:()=>({where})})} as never);
    const result=await appRouter.createCaller(ctx).bookings.bookedSlots({propertyId:42,date:"2027-01-02"});
    expect(result).toEqual(["09:00","11:00"]);
    const query=new MySqlDialect().sqlToQuery(seen!);
    expect(query.params).toEqual([42,"approved","2027-01-02 00:00:00.000","2027-01-03 00:00:00.000"]);
    expect(query.sql).toContain("visitDate");
  });
  it("rejects invalid date before database access",async()=>{
    vi.mocked(getDb).mockClear();
    await expect(appRouter.createCaller(ctx).bookings.bookedSlots({propertyId:42,date:"2027-02-29"})).rejects.toThrow();
    expect(getDb).not.toHaveBeenCalled();
  });
  it("reports data-store failure rather than empty schedule",async()=>{
    vi.mocked(getDb).mockResolvedValue(undefined as never);
    await expect(appRouter.createCaller(ctx).bookings.bookedSlots({propertyId:42,date:"2027-01-02"})).rejects.toThrow("Database not available");
  });
});
