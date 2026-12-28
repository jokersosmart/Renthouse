# 2026-12-28 — 看房日期占用隔離完整應用驗收

- 原 PR #1 的驗收程式 HEAD：`9f36e8b875aa5004b10e985894ea4f8bba9ff417`，base main `9b7254abc6106a56624075bec65221e5347da402`。取得完整 143 個 Git blob，逐檔計算 Git SHA-1 都相符（含 lockfile、template、debug collector），不讀真實資料。
- Node v24.24.0、pnpm 10.4.1；依原 `pnpm-lock.yaml` frozen lockfile / ignore-scripts 安裝 680 個依賴，總時間 3m59.5s（雲端沙盒一次實測，含套件下載與重試，不做速度保證）。鎖檔 Git blob `9a3f7a41112b9a9eedf0b3faaf11e9d73add08ab` 安裝後不變。
- `tsc --noEmit` 結束碼 0；Vitest 2.1.9 共 3 檔、14/14：現有 10 個 viewingCalendar、1 個 auth.logout，以及新增 3 個實際 appRouter.createCaller guest resolver（驗證同房源、日期半開區間、approved、去重；無效日期拒絕、資料庫不可用拋錯；**DB mock，不是實際 MySQL**）。新增測試在 repo 的 `server/viewingAvailability.route.test.ts`。
- Vite 7.1.9 production build 2,111 modules，結束碼 0；server esbuild bundle 結束碼 0。存在原本 HTML analytics script 未 bundle、較大 chunk 警告，不是本次修正。
- 真實 Chromium 158.0.8127.0，本機 production build 的 `/booking/42`。synthetic auth、房源、占用回覆，API 全部攔截，外網拒絕，任何 mutation 嘗試都會被本地拒絕。瀏覽器時間固定 `2026-12-31T16:01:00Z`，390×844 Los Angeles、1280×844 Taipei，兩次執行皆通過，不是真實手機或真人使用者。
- 兩 viewport 皆顯示台灣日曆 14 天 1/2–1/15，正確查詢 1/2、1/3。首日 09:00 已占用；改日使全部時間在 loading/error 時禁選，submit 禁用，`requestSubmit()` 防護也沒有產生 create；錯誤可重試，重試後第二日 10:00 已占用而 09:00 恢復可選。每 viewport 8 筆合成 tRPC 查詢，0 mutation、0 pageerror，scrollWidth = viewport width，各阻擋 1 外部請求與 stub 1 本地 analytics script。保留「可選不代表已保留」文案。
- 未啟動真後端、未用任何租客／房東資料、未送出預約、不部署。mock API 不代表真資料庫、真登入或正式路由驗收。

## 限制與下一個 gate

目前 PR 仍為 draft。沒有 MySQL/MariaDB server 或 client，本次沒有真 DB 連線、跨 session 時區測試、交易或競爭核准。現行 schema 依 `visitDate timestamp`；`server/db.ts` 直接 drizzle(connection URL)，原始 `updateBookingStatus` 依 booking id 無條件 update，`create` 只檢查房源後寫 pending。兩個同房源同時段申請都可能被核准，是目前未解 scope；不可把查詢正確誤稱鎖位。下一次僅在隔離真 MySQL/TiDB 與虛構 fixture 明確可用時做：記錄 DB/session/driver timezone，對 UTC 午夜前後資料逐項比對兩個日期的已核准集合；以兩獨立 session 同一房源同一時段核准，記錄重疊順序、返回狀態、最後核准數，未能證明重疊不算驗收，預期至多一個核准（待官方規格確認與正式修正）。不可藉此自行增加交易鎖定功能或 migration。

## 兩輪 ChatPRD 審查（獨立文件、實際讀回）

- 第一輪：[策略與反方審查](https://app.chatprd.ai/chat/6dd04a81-54b0-4ab2-98c6-78675b78542b?doc=8c309670-9639-4c36-a4fc-d29f745b58fa)。
- 第二輪：[採納、拒絕與停止門檻](https://app.chatprd.ai/chat/7a5ebba4-2917-44a6-9790-6fc4379e2b88?doc=23a03858-f07a-42fb-8574-69bbc95fb68c)。
- 採納：同等事實與平衡順序的合成對照、誤認核准即重測、替代「直接詢問／共享日曆」與實際成本未知；不能用 mock 補真 DB gate。
- 反駁第一輪的歧義：Git PR draft 不是租客填表草稿保存，不聲稱跨 reload 或真 pending 申請被保存，並不新增此功能；第二輪已更正。
- 後續 30 秒任務只可證明限定情境的可理解性與操作摩擦；若未有真人受試只能報專家/工程，不能報使用者表現。零誤認是**預先提議的**安全門檻，低於替代完成率 10 個百分點時暫停擴試是**待預先核定假說**，不代表已觀測數據、統計顯著或市場證據；先記樣本與投入人時上限。未驗需求、轉換、收入、願付，無市場/護城河保證。

## 重現

在無真實服務憑證的隔離 checkout 執行：

```sh
corepack pnpm install --frozen-lockfile --ignore-scripts
corepack pnpm check
corepack pnpm test
VITE_OAUTH_PORTAL_URL=https://example.invalid VITE_APP_ID=synthetic \
  VITE_ANALYTICS_ENDPOINT=/verification-analytics VITE_ANALYTICS_WEBSITE_ID=synthetic \
  corepack pnpm build
# 另於隔離 QA 工具資料夾安裝 Playwright（供應自己的 module path）、@sparticuz/chromium@158.0.1。
# 不變更此 repo 套件或 lockfile。以實際 module 路徑替代占位：
PLAYWRIGHT_MODULE=/isolated/tools/node_modules/playwright \
  CHROMIUM_MODULE=/isolated/tools/node_modules/@sparticuz/chromium/build/index.js \
  node qa/viewing-availability-browser.cjs
```

瀏覽器第二次實測原始輸出：

```json
{
  "chromium": "158.0.8127.0",
  "results": [
    {
      "width": 390,
      "timezoneId": "America/Los_Angeles",
      "bookedDates": [
        "2027-01-02",
        "2027-01-03"
      ],
      "calendarDates": 14,
      "firstLoadingBlocked": true,
      "firstOccupied": "09:00",
      "secondFailureBlocked": true,
      "retryOccupied": "10:00",
      "scrollWidth": 390,
      "blockedExternal": 1,
      "localScriptStubs": 1,
      "apiQueries": 8,
      "mutationAttempts": 0,
      "pageErrors": []
    },
    {
      "width": 1280,
      "timezoneId": "Asia/Taipei",
      "bookedDates": [
        "2027-01-02",
        "2027-01-03"
      ],
      "calendarDates": 14,
      "firstLoadingBlocked": true,
      "firstOccupied": "09:00",
      "secondFailureBlocked": true,
      "retryOccupied": "10:00",
      "scrollWidth": 1280,
      "blockedExternal": 1,
      "localScriptStubs": 1,
      "apiQueries": 8,
      "mutationAttempts": 0,
      "pageErrors": []
    }
  ]
}
```
