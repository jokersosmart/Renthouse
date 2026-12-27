const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const assert=require("node:assert/strict");
// Run against a production build with isolated fixture responses. Install browser dependencies outside this repository.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base=path.resolve(__dirname,"../dist/public");
const contentTypes={".html":"text/html",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png"};
const srv=http.createServer((req,res)=>{
  if(req.method!=="GET"){res.writeHead(405).end(); return}
  const url=new URL(req.url,"http://127.0.0.1");
  if(url.pathname.startsWith("/api/") || url.pathname.startsWith("/__manus__/") || url.pathname.endsWith("/umami")){res.writeHead(404).end();return}
  let f=path.join(base,url.pathname);
  if(path.relative(base,f).startsWith("..")||!fs.existsSync(f)||fs.statSync(f).isDirectory())f=path.join(base,"index.html");
  res.setHeader("content-type",contentTypes[path.extname(f)]||"application/octet-stream");
  fs.createReadStream(f).pipe(res);
});
const sleep=t=>new Promise(r=>setTimeout(r,t));
(async()=>{
  const c=(await import(process.env.CHROMIUM_MODULE || "@sparticuz/chromium")).default;
  const exe=await c.executablePath();
  await new Promise(r=>srv.listen(0,"127.0.0.1",r));
  const origin="http://127.0.0.1:"+srv.address().port;
  const browser=await chromium.launch({executablePath:exe,args:c.args,headless:true});
  const results=[];
  for (const {width,timezoneId} of [{width:390,timezoneId:"America/Los_Angeles"},{width:1280,timezoneId:"Asia/Taipei"}]) {
    const context=await browser.newContext({viewport:{width,height:844},timezoneId});
    let queries=[],errors=[],blocked=0,localScriptStubs=0,mutationAttempts=0,phase="first",responseLatch=null;
    const page=await context.newPage();page.on("pageerror",err=>errors.push(err.message));
    const fixture={id:42,title:"Synthetic Listing",location:"Synthetic City",price:16000,bedrooms:1,bathrooms:1,area:10,type:"Studio",image:"data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22/%3E",description:"Synthetic",landlordId:99};
    const user={id:11,openId:"synthetic",name:"Synthetic Tester",email:"synthetic@example.invalid",loginMethod:"synthetic",role:"user"};
    const now=new Date("2026-12-31T16:01:00Z");
    await page.clock.install({time:now}); // fake clock, no credential or live date
    await page.route("**/*", async route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin!==origin){blocked++;await route.abort();return}
      if(url.pathname.endsWith("/umami") || url.pathname.startsWith("/__manus__/")){localScriptStubs++;await route.fulfill({status:200,body:"",contentType:"text/javascript"});return}
      if(!url.pathname.startsWith("/api/trpc/")){await route.continue();return}
      const names=url.pathname.split("/api/trpc/")[1].split(",");
      if(req.method()!=="GET"){mutationAttempts++;await route.fulfill({status:403,contentType:"application/json",body:"{}"});return}
      const input=JSON.parse(url.searchParams.get("input")||"{}");
      let err=false;
      const response=[];
      for(const [i,name] of names.entries()){
        const value=input[String(i)]?.json ?? null;
        queries.push({name,value});
        let ret=null;
        if(name==="auth.me")ret=user;
        else if(name==="properties.byId"){assert.deepEqual(value,{id:42});ret=fixture;}
        else if(name==="bookings.bookedSlots"){
          assert.equal(value.propertyId,42);
          if(phase==="first"){await new Promise(r=>responseLatch=r);ret=["09:00"];}
          else if(phase==="error"){err=true;response.push({error:{json:{message:"Synthetic availability failed",code:-32603,data:{code:"INTERNAL_SERVER_ERROR",httpStatus:500,path:name}}}});continue;}
          else if(phase==="retry")ret=["10:00"];
          else throw Error("unexpected phase "+phase);
        }else throw Error("Unexpected TRPC endpoint "+name);
        response.push({result:{data:{json:ret}}});
      }
      await route.fulfill({status:err?500:200,contentType:"application/json",body:JSON.stringify(response)});
    });
    await page.goto(origin+"/booking/42");
    await page.getByRole("heading",{name:"Synthetic Listing"}).waitFor();
    const form=page.locator("form");
    const dates=form.locator("button").filter({hasText:/^(週|周)/});
    const count=await dates.count(); assert.equal(count,14);
    const dateText=(await dates.allTextContents()).map(s=>s.trim());
    assert.match(dateText[0],/2$/);
    assert.match(dateText[13],/15$/);
    const submit=form.getByRole("button",{name:"送出預約申請"});
    await submit.waitFor();
    await form.getByPlaceholder("您的姓名").fill("Synthetic Tester");
    await form.getByPlaceholder("電子郵件").fill("synthetic@example.invalid");
    await dates.nth(0).click();
    await page.getByText("正在確認時段…",{exact:true}).waitFor();
    const slots=form.locator("button").filter({hasText:/^\d\d:\d\d$/});
    assert.equal(await slots.count(),8);
    assert.equal(await slots.evaluateAll(els=>els.every(e=>e.disabled)),true);
    assert.equal(await submit.isDisabled(),true);
    await form.evaluate(el=>el.requestSubmit()); await sleep(150); assert.equal(mutationAttempts,0);
    for(let i=0;i<100&&!responseLatch;i++)await sleep(10);
    assert.ok(responseLatch);
    responseLatch();
    await page.getByText("僅顯示已核准的占用時段；可選不代表已保留，仍須房東確認。",{exact:true}).waitFor();
    assert.equal(await form.getByRole("button",{name:"09:00",exact:true}).isDisabled(),true);
    assert.equal(await form.getByRole("button",{name:"10:00",exact:true}).isEnabled(),true);
    await form.getByRole("button",{name:"10:00",exact:true}).click();
    phase="error";
    await dates.nth(1).click();
    // Advance the page clock to let TanStack's retries happen, but never send mutation.
    for(let i=0;i<8;i++){await page.clock.runFor(2000);await sleep(100);}
    await page.getByText("無法取得時段，請重試。",{exact:true}).waitFor({timeout:15000});
    assert.equal(await slots.evaluateAll(els=>els.every(e=>e.disabled)),true);
    assert.equal(await submit.isDisabled(),true);
    await form.evaluate(el=>el.requestSubmit()); await sleep(150); assert.equal(mutationAttempts,0);
    phase="retry";
    await form.getByRole("button",{name:"重試",exact:true}).click();
    await page.getByText("僅顯示已核准的占用時段；可選不代表已保留，仍須房東確認。",{exact:true}).waitFor();
    assert.equal(await form.getByRole("button",{name:"10:00",exact:true}).isDisabled(),true);
    assert.equal(await form.getByRole("button",{name:"09:00",exact:true}).isEnabled(),true);
    const bookedDates=[...new Set(queries.filter(q=>q.name==="bookings.bookedSlots").map(q=>q.value.date))];
    assert.deepEqual(bookedDates,["2027-01-02","2027-01-03"]);
    const w=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
    assert.equal(w.width,w.scroll);
    assert.equal(mutationAttempts,0);
    assert.deepEqual(errors,[]);
    results.push({width,timezoneId,bookedDates,calendarDates:count,firstLoadingBlocked:true,firstOccupied:"09:00",secondFailureBlocked:true,retryOccupied:"10:00",scrollWidth:w.scroll,blockedExternal:blocked,localScriptStubs,apiQueries:queries.length,mutationAttempts,pageErrors:errors});
    await context.close();
  }
  console.log(JSON.stringify({chromium:browser.version(),results},null,2));
  await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.close());
