# 看房日期與並行核准：真實資料庫的兩個反例

結論：保留 draft。日曆沒有適用所有已知寫入方式的讀取端單行修正；同時段的兩筆申請可被同一位房東在不同連線同時核准。這是**合成資料的工程結果**，不是發生過的租客事件。

## 測哪一版

- 原 PR head：`40f32789ce33c10abfc56f036f2ae5df4fff2b1d`。此驗收提交只增加探針與文件，不改客戶端、後端產品程式或 schema。
- 原 `server/bookings.db.ts` blob `b607a28bbb14dd3b605071f7292094f39c9212ef`；本機實驗的讀取候選 blob `653e06dedb7b85f7f284a5df12de22b0b6e746a1`（**已否決，未套用**）。
- 原 migration blob `43d1a15b3754540b45c6a2fbedf5b9e6fb210b23`、lockfile blob `9a3f7a41112b9a9eedf0b3faaf11e9d73add08ab`；Node 24.24.0、pnpm 10.4.1 frozen / ignore-scripts，680 個相依套件；MySQL Community Server 8.4.13，InnoDB。實際透過 `appRouter.createCaller`、Drizzle 0.44.7 與 mysql2 3.23.2。登入以合成 context 替代；沒有測外部 OAuth、HTTP、通知或正式環境。
- 使用一組固定 UTC 樣本（含兩側午夜前一秒、午夜整點、同日重複時段、其他房源與 pending），不是以待測函式產生期望值。每次改變全域時區後開新的子程序、連線池，從該應用連線讀回 session 時區；Node TZ=UTC，mysql2 timezone=Z。

## 讀取日期：相同資料，不同 SQL session

| MySQL session 時區 | 原版正確集合／3 天 | 只改讀取候選 |
|---|---:|---:|
| +00:00 | 3/3 | 3/3 |
| +08:00 | 0/3 | 3/3 |
| −08:00 | 0/3 | 3/3 |

例：1 月 2 日的 UTC 樣本應回傳 02:00、03:00、04:00。現行 SQL 對 +08:00 回傳 01:00、02:00、03:00，對 −08:00 回傳 03:00、04:00、05:00。原因是 query 綁定的日期字串沒有時區，TIMESTAMP 依 session 解讀。未列舉所有時區或夏令時間。

## 從實際新增申請，再查日期（反證只修讀取足夠）

每種 session 各由房客建立一筆不同日期的全新合成 pending 申請；其房東的清單看得到、另一個房東的清單看不到（3/3）；由房東核准後，guest 查指定日，並以獨立 SQL 讀取儲存時刻。欄位偏差 = 實際 UNIX_TIMESTAMP − 指定日期 UTC 午夜。不讀正式資料。

| MySQL session | 實際偏差（秒） | 原版：指定日可見 | 候選：指定日可見 |
|---|---:|---|---|
| +00:00 | 0 | 是 | 是 |
| +08:00 | −28,800 | 是 | **否** |
| −08:00 | +28,800 | 是 | 是（儲存時刻仍不對） |

本機候選只把 `gte/lt(bookings.visitDate, Date)` 邊界換成 `FROM_UNIXTIME(起／迄 UTC Unix 秒)`。單看預置正規化資料的 9/9 會誤判：寫入端仍傳不帶時區的時間字串。真實新增／讀回在 +08:00 反而退步，故沒有推這項產品變更。此實驗不等於已查過歷史資料，也無法替歷史紀錄猜測寫入時區。

## 競爭核准：不能以「有等待」當作唯一性

讓同房源、同一日期、同一個 08:00 的兩筆合成 pending 申請使用**不同 booking id**。控制交易對兩列 `SELECT ... FOR UPDATE` 暫時持鎖；由兩個相同虛構房東身分的 tRPC 呼叫送出 `approved`。控制交易從 `performance_schema.data_lock_waits`／`data_locks` 觀測到 2 條不同的應用 DB 連線等鎖，才釋放。兩個呼叫都 fulfilled，兩列最後都是 approved，與期望「最多一列 approved，另一呼叫不得假成功」相反。未證實重疊則不得報告通過；此方式驗的是不同申請的同槽核准，不是取消流程或所有排程交錯。

讀取端的 Set 去重只會遮住重複時段，不能證明狀態正確。狀態機、交易隔離策略及是否需要 schema 變更需要獨立規格，本 PR 不修改。

## 安全重現

在**測試環境**準備本機 MySQL 8.4.13 二進位檔與相符的資料／語系目錄、Node 24 及專案鎖定相依套件。先確認未設定 `DATABASE_URL`；腳本會拒絕沿用既有值。不要把任何正式連線字串或密碼提供給腳本。

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm exec vitest run
MYSQL_BASEDIR=/path/to/local/mysql-distribution bash qa/viewing-mysql-gate.sh
```

腳本建立 mode 0700 的全新空目錄，僅綁 127.0.0.1 的臨時埠，停用 Unix socket、X Plugin 與 local infile；實例帳密隨機且僅供此次使用。執行前核對資料目錄、監聽位址、埠、socket 與儲存引擎；最後關閉子程序並刪除臨時資料。測試包含合成身分，不會傳送通知。原產品的 Vitest 此輪 14/14；本整合驗收目前**預期以 1 結束**，不可把預期紅燈改寫為 CI 成功。既有 build／Chromium 見[上一輪](2026-12-28-viewing-availability-app-verification.md)，不是本輪重新通過。

獨立複核：另一個執行程序使用同一套最終探針與全新實例重跑，亦以 1 結束：`dates +08:00`、`write/read +08:00`、`dates -08:00`、`write/read -08:00`、`same-slot concurrent approvals` 五個 gate 失敗。競爭同樣觀測 2 個等待的應用連線、2 個成功回應與 2 筆核准；臨時實例已清除。
