# 開發決策紀錄

## 2026-12-28 — 修正租屋看房日期占用查詢
- 基準 main: 9b7254abc6106a56624075bec65221e5347da402。
- 證據：server/bookings.db.ts 原本只依 propertyId 與 approved 過濾；由 Vitest 實際取出 Drizzle MySqlDialect SQL 驗證缺少 date 條件。BookingPage.tsx 原本 bookedSlots 預設 []，尚未查詢成功即顯示可選。
- 決策：日期鍵使用 UTC 午夜儲存慣例、日期選項依台灣日曆。SQL 加入大於等於當日及小於翌日的查詢條件，無效日期在 DB 前拒絕，時段去重；讀取失敗不假裝是空時段，UI 明示需房東審核且可重試。保留原本 pending／approved 規則，不改寫合約或預約資料。
- 測試：使用來源鎖檔版本 drizzle-orm 0.44.7、mysql2 3.23.2、vitest 2.1.9；mock DB，無 DATABASE_URL。回歸測試（新增日曆 helper 已存在、原始 DB 函數）3 fail/7 pass，修正後 10/10 pass；BookingPage TSX esbuild 單檔語法轉譯成功。未做實際 MySQL/TiDB、完整應用 build/typecheck、瀏覽器及實際多租客並行驗收；保留草稿，不當作已上線。
- PRD: docs/PRD_VIEWING_AVAILABILITY.md。未讀取實際人員/房源資料、未聯絡任何人、未送出真實預約。
