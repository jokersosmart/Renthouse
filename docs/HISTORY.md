# 開發決策紀錄

## 2026-12-28 — 修正租屋看房日期占用查詢
- 基準 main: 9b7254abc6106a56624075bec65221e5347da402。
- 證據：server/bookings.db.ts 原本只依 propertyId 與 approved 過濾；由 Vitest 實際取出 Drizzle MySqlDialect SQL 驗證缺少 date 條件。BookingPage.tsx 原本 bookedSlots 預設 []，尚未查詢成功即顯示可選。
- 決策：日期鍵使用 UTC 午夜儲存慣例、日期選項依台灣日曆。SQL 加入大於等於當日及小於翌日的查詢條件，無效日期在 DB 前拒絕，時段去重；讀取失敗不假裝是空時段，UI 明示需房東審核且可重試。保留原本 pending／approved 規則，不改寫合約或預約資料。
- 測試：使用來源鎖檔版本 drizzle-orm 0.44.7、mysql2 3.23.2、vitest 2.1.9；mock DB，無 DATABASE_URL。回歸測試（新增日曆 helper 已存在、原始 DB 函數）3 fail/7 pass，修正後 10/10 pass；BookingPage TSX esbuild 單檔語法轉譯成功。未做實際 MySQL/TiDB、完整應用 build/typecheck、瀏覽器及實際多租客並行驗收；保留草稿，不當作已上線。
- PRD: docs/PRD_VIEWING_AVAILABILITY.md。未讀取實際人員/房源資料、未聯絡任何人、未送出真實預約。

## 2026-12-28 — 完整應用合成驗收與產品反方審查

- 143/143 原始 Git blob 與 PR HEAD 9f36e8b875aa5004b10e985894ea4f8bba9ff417 相符；pnpm10.4.1 frozen 680 依賴、lock blob 9a3f7a41112b9a9eedf0b3faaf11e9d73add08ab 不變。全量 tsc、Vitest14/14（含實際 guest tRPC resolver 三案，DB mock）、client/server production build 通過。
- 真 Chromium 158.0.8127.0，390/1280 合成房源與假使用者：台灣跨年、日期選擇、pending/error/retry、不同日期的占用；0 mutation、0 pageerror、無水平溢出；外部請求拒絕。本次不更動產品程式、schema 或帳號資料。
- 詳 [驗收與重現](reports/2026-12-28-viewing-availability-app-verification.md)，新增可攜 browser harness 及 route 測試。原歷史的「未做完整 build/瀏覽器」由本次補上；仍未做真 DB 時區、真 session、競爭核准，真實產業需求未驗，維持草稿。
- ChatPRD 兩輪實際往返，接受可理解性對照與安全停止門檻，糾正 draft PR/租客草稿歧義，不擴功能或新增付費；PRD 補充待證據假說及下一 gate。
