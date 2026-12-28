import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import mysql, {type RowDataPacket} from "mysql2/promise";
import { sql } from "drizzle-orm";

const datadir = process.env.RENT_QA_DATADIR ?? "";
const port = Number(process.env.RENT_QA_PORT);
const adminPass=process.env.RENT_QA_ADMIN ?? "",appPass=process.env.RENT_QA_APP ?? "";
if (process.env.DATABASE_URL || !/^\/tmp\/renthouse-gate\.[A-Za-z0-9]+\/data$/.test(datadir)
    || !Number.isInteger(port) || port<=1023 || port>65535 || ![adminPass,appPass].every(s=>/^[a-f0-9]{60}$/.test(s)))
  throw Error("Run via viewing-mysql-gate.sh, without inherited DATABASE_URL");
const dbName = "renthouse_gate", host = "127.0.0.1";
const args = process.argv.slice(2);
const open = (database?: string) => mysql.createConnection({ host,port,user:"gate_admin",password:adminPass,database,timezone:"Z" });
const sleep = (ms: number) => new Promise(r => setTimeout(r,ms));
const ctx = (id?: number) => ({
  user: id ? { id, openId: "qa-owner", name: "Test owner", role: "user" } : null, req: {}, res: {},
}) as unknown as import("../server/_core/context").TrpcContext;

async function child(mode: string) {
  process.env.DATABASE_URL = "mysql://gate_app:"+appPass+"@127.0.0.1:"+port+"/"+dbName+"?timezone=Z";
  const {appRouter} = await import("../server/routers");
  const {getDb} = await import("../server/db");
  const db = await getDb();
  assert(db);
  const admin = await open(dbName);
  try {
    const [session] = await db.execute(sql`SELECT @@session.time_zone AS zone, @@bind_address AS bindAddr`);
    const info=(session as unknown as {zone:string,bindAddr:string}[])[0];
    assert.equal(info.bindAddr,host);
    if(mode==="dates") {
      assert.equal(info.zone,args[1]);
      const caller=appRouter.createCaller(ctx());
      const expected={"2027-01-01":["01:00"],"2027-01-02":["02:00","03:00","04:00"],"2027-01-03":["05:00"]};
      let mismatches=0;
      for(const [date,want] of Object.entries(expected)) {
        const observed=(await caller.bookings.bookedSlots({propertyId:41,date})).sort();
        console.log(JSON.stringify({gate:"date",session:info.zone,date,want,observed}));
        if(JSON.stringify(want)!==JSON.stringify(observed)) mismatches++;
      }
      assert.equal(mismatches,0,"wrong adjacent-day sets for "+info.zone);
    } else if(mode==="writeRead") {
      // Exercise the existing write convention as well: a read fix must not
      // silently move a viewing created through the actual application.
      assert.equal(info.zone,args[1]);
      const ix=["+00:00","+08:00","-08:00"].indexOf(info.zone);
      assert(ix>=0);
      const date="2027-01-"+(12+ix);
      const slot="10:00"; const owner=appRouter.createCaller(ctx(7));
      await appRouter.createCaller(ctx(99)).bookings.create({propertyId:41,tenantName:"QA",tenantEmail:"qa@example.invalid",visitDate:date,timeSlot:slot});
      const [newRows]=await admin.query<RowDataPacket[]>("SELECT id,UNIX_TIMESTAMP(visitDate) AS storedEpoch FROM bookings WHERE propertyId=41 AND tenantId=99 AND timeSlot=? AND status='pending'",[slot]);
      assert.equal(newRows.length,1);
      const id=Number(newRows[0].id);
      const ownerCanRead=(await owner.bookings.landlordBookings()).some(r=>r.booking.id===id);
      const outsiderCanRead=(await appRouter.createCaller(ctx(8)).bookings.landlordBookings()).some(r=>r.booking.id===id);
      assert.equal(ownerCanRead,true); assert.equal(outsiderCanRead,false);
      await owner.bookings.updateStatus({bookingId:id,status:"approved"});
      const got=await appRouter.createCaller(ctx()).bookings.bookedSlots({propertyId:41,date});
      const stored=Number(newRows[0].storedEpoch),expected=Date.parse(date+"T00:00:00Z")/1000;
      console.log(JSON.stringify({gate:"writeRead",session:info.zone,date,storedMinusExpectedSeconds:stored-expected,visibleOnRequestedDay:got.includes(slot),ownerCanRead,outsiderCanRead}));
      assert.equal(stored,expected,"created UTC day key differs from requested midnight");
      assert(got.includes(slot),"approved application invisible on requested date");
    } else if(mode==="race") {
      // A controller locks the two different request rows. Normal tRPC calls
      // may read them but both real UPDATEs must be waiting before release.
      await admin.beginTransaction();
      await admin.query("SELECT id FROM bookings WHERE id IN (20,21) FOR UPDATE");
      const caller=appRouter.createCaller(ctx(7));
      const both=Promise.allSettled([20,21].map(bookingId=>caller.bookings.updateStatus({bookingId,status:"approved"})));
      let overlap=0;
      try {
        for(let i=0;i<120;i++) {
          const [waiters]=await admin.query<RowDataPacket[]>(`SELECT COUNT(DISTINCT w.REQUESTING_THREAD_ID) AS n
            FROM performance_schema.data_lock_waits w JOIN performance_schema.data_locks l
            ON w.REQUESTING_ENGINE_LOCK_ID=l.ENGINE_LOCK_ID AND w.ENGINE=l.ENGINE
            JOIN performance_schema.threads t ON t.THREAD_ID=w.REQUESTING_THREAD_ID
            WHERE t.PROCESSLIST_USER='gate_app' AND l.OBJECT_SCHEMA=? AND l.OBJECT_NAME IN ('bookings','properties')`,[dbName]);
          overlap=Number(waiters[0].n); if(overlap>=2) break; await sleep(50);
        }
      } finally { await admin.rollback(); }
      const results=await both;
      const [final]=await admin.query<RowDataPacket[]>("SELECT id,status FROM bookings WHERE id IN (20,21) ORDER BY id");
      const fulfilled=results.filter(x=>x.status==="fulfilled").length;
      console.log(JSON.stringify({gate:"race",blockedDistinctDbThreads:overlap,routeResults:results.map(r=>r.status),final:final.map(r=>[r.id,r.status])}));
      assert.equal(overlap,2,"overlap not established");
      assert.equal(final.filter(r=>r.status==="approved").length,1,"two approved requests for the same slot");
      assert.equal(fulfilled,1,"two clients saw success");
    } else throw Error("unknown gate");
  } finally { await admin.end(); await db.$client.end(); }
}

async function run(mode:string,zone:string) {
  return new Promise<number>((resolve,reject)=>{
    const child=spawn(process.execPath,["--import","tsx","qa/viewing-mysql-gate.ts",mode,zone],{stdio:"inherit"});
    child.on("error",reject); child.on("close",code=>resolve(code??1));
  });
}

async function main() {
  if(args.length) return child(args[0]);
  const admin=await open();
  const failures:string[]=[];
  try {
    const [rows]=await admin.query<RowDataPacket[]>("SELECT VERSION() version, @@bind_address bindAddr, @@port port, @@datadir datadir, @@socket socket, @@default_storage_engine engine");
    assert.equal(rows[0].bindAddr,host); assert.equal(Number(rows[0].port),port); assert.equal(rows[0].datadir,datadir+"/"); assert.equal(rows[0].socket,""); assert.equal(rows[0].engine,"InnoDB");
    console.log(JSON.stringify({version:rows[0].version,engine:rows[0].engine,bind:host,verifiedDisposableInstance:true,nodeTZ:process.env.TZ,driverTimezone:"Z",auth:"synthetic context",provider:"unused"}));
    await admin.query("CREATE DATABASE "+dbName); await admin.query("USE "+dbName);
    await admin.query("SET SESSION time_zone = '+00:00'");
    const schema=await readFile(new URL("../drizzle/0000_nosy_ender_wiggin.sql",import.meta.url),"utf8");
    for(const stmt of schema.split("--> statement-breakpoint")) if(stmt.trim()) await admin.query(stmt);
    await admin.query("INSERT INTO properties (id,title,location,price,landlordId) VALUES (41,'QA A','fixture',1,7),(42,'QA B','fixture',1,7)");
    const fixtures=[
      [1,41,"2027-01-01 23:59:59","01:00","approved"], [2,41,"2027-01-02 00:00:00","02:00","approved"],
      [3,41,"2027-01-02 12:00:00","03:00","approved"], [4,41,"2027-01-02 23:59:59","04:00","approved"],
      [5,41,"2027-01-03 00:00:00","05:00","approved"], [6,41,"2027-01-02 12:00:00","03:00","approved"],
      [7,42,"2027-01-02 12:00:00","06:00","approved"], [8,41,"2027-01-02 12:00:00","07:00","pending"],
      [20,41,"2027-01-06 00:00:00","08:00","pending"], [21,41,"2027-01-06 00:00:00","08:00","pending"]
    ];
    for(const f of fixtures) await admin.execute("INSERT INTO bookings (id,propertyId,visitDate,timeSlot,status,tenantId,tenantName,tenantEmail) VALUES (?,?,?,?,?,99,'QA','qa@example.invalid')",f);
    for(const z of ["+00:00","+08:00","-08:00"]) {
      await admin.query("SET GLOBAL time_zone = ?",[z]);
      if(await run("dates",z)) failures.push("dates "+z);
      if(await run("writeRead",z)) failures.push("write/read "+z);
    }
    await admin.query("SET GLOBAL time_zone = '+00:00'");
    if(await run("race","+00:00")) failures.push("same-slot concurrent approvals");
    console.log(JSON.stringify({failedGates:failures}));
    if(failures.length) process.exitCode=1;
  } finally { await admin.end(); }
}
main().catch(e=>{ console.error(e.message); process.exitCode=1; });
