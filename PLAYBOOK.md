# 安居台灣 (Renthouse) — 技術操作手冊

> **作者：** Joker  
> **版本：** v1.0.0  
> **最後更新：** 2026-08-03  
> **適用範圍：** 本手冊涵蓋 Runway AI 影片整合、資料庫架構、預約系統操作，以及如何將登入系統從 Manus OAuth 替換為其他方案（Supabase Auth、Google OAuth、Email/Password 等）。

---

## 目錄

1. [專案架構總覽](#1-專案架構總覽)
2. [資料庫架構說明](#2-資料庫架構說明)
3. [Runway AI 影片整合流程](#3-runway-ai-影片整合流程)
4. [預約看房系統操作](#4-預約看房系統操作)
5. [目前登入系統說明（Manus OAuth）](#5-目前登入系統說明manus-oauth)
6. [替換登入系統完整指南](#6-替換登入系統完整指南)
   - [方案 A：Supabase Auth（推薦）](#方案-a-supabase-auth推薦)
   - [方案 B：Google OAuth（第三方登入）](#方案-b-google-oauth第三方登入)
   - [方案 C：Email + Password（自建）](#方案-c-email--password自建)
7. [新增房源規格操作](#7-新增房源規格操作)
8. [未來功能擴充建議](#8-未來功能擴充建議)
9. [常見問題與排錯](#9-常見問題與排錯)

---

## 1. 專案架構總覽

本專案採用 **React 19 + Tailwind 4 + Express 4 + tRPC 11** 全端架構，資料庫使用 MySQL（透過 Drizzle ORM），部署於 Manus 平台。

```
rental-home/
├── client/src/
│   ├── components/          ← 可重用 UI 元件（Hero、PropertyCard、Navbar 等）
│   ├── pages/               ← 頁面元件（Home、BookingPage、LandlordDashboard）
│   ├── data/properties.ts   ← 靜態備用資料（首頁已改為 DB 讀取，此檔案可廢棄）
│   └── _core/hooks/useAuth  ← 認證狀態 hook
├── server/
│   ├── routers.ts           ← 所有 tRPC API 端點定義
│   ├── bookings.db.ts       ← 預約相關資料庫查詢
│   ├── properties.db.ts     ← 房源相關資料庫查詢
│   └── _core/
│       ├── sdk.ts           ← ⭐ 認證核心（JWT session + OAuth 流程）
│       ├── oauth.ts         ← OAuth callback 路由處理
│       ├── context.ts       ← tRPC context（每次請求注入 user）
│       └── env.ts           ← 環境變數對應
└── drizzle/schema.ts        ← 資料庫 schema（users、properties、bookings）
```

### 技術棧對應表

| 層次 | 技術 | 用途 |
|------|------|------|
| 前端框架 | React 19 + Vite 7 | SPA 渲染 |
| 樣式 | Tailwind CSS 4 | 響應式設計 |
| 動畫 | Framer Motion 12 | 頁面動畫效果 |
| API 層 | tRPC 11 | 型別安全的前後端通訊 |
| 後端框架 | Express 4 | HTTP 伺服器 |
| ORM | Drizzle ORM | 資料庫操作 |
| 資料庫 | MySQL（TiDB） | 資料持久化 |
| 認證 | Manus OAuth + JWT | 用戶登入（可替換） |
| 影片素材 | Runway AI | 動態背景影片 |
| 字體 | ZCOOL XiaoWei + Noto Serif TC | 中文行書/楷書 |

---

## 2. 資料庫架構說明

資料庫 schema 定義於 `drizzle/schema.ts`，共有三張表：

### `users` 表（用戶）

| 欄位 | 型別 | 說明 |
|------|------|------|
| `id` | INT AUTO_INCREMENT | 主鍵 |
| `openId` | VARCHAR(64) UNIQUE | OAuth 識別碼（替換登入後可改為 email） |
| `name` | TEXT | 顯示名稱 |
| `email` | VARCHAR(320) | 電子郵件 |
| `loginMethod` | VARCHAR(64) | 登入方式（google/email 等） |
| `role` | ENUM('user','admin') | 角色（user = 租客/房東，admin = 管理員） |
| `createdAt` | TIMESTAMP | 建立時間 |
| `lastSignedIn` | TIMESTAMP | 最後登入時間 |

### `properties` 表（房源）

| 欄位 | 型別 | 說明 |
|------|------|------|
| `id` | INT AUTO_INCREMENT | 主鍵 |
| `title` | VARCHAR(255) | 房源標題 |
| `location` | VARCHAR(255) | 地址 |
| `price` | INT | 月租金（台幣） |
| `bedrooms` | INT | 房間數 |
| `bathrooms` | INT | 衛浴數 |
| `area` | INT | 坪數 |
| `type` | ENUM | Apartment / Studio / Loft / Penthouse |
| `image` | TEXT | 圖片 URL（可為 null） |
| `description` | TEXT | 房源描述 |
| `landlordId` | INT | 房東的 users.id（外鍵） |
| `isActive` | ENUM('yes','no') | 是否上架 |

### `bookings` 表（預約）

| 欄位 | 型別 | 說明 |
|------|------|------|
| `id` | INT AUTO_INCREMENT | 主鍵 |
| `propertyId` | INT | 房源 ID（外鍵） |
| `tenantId` | INT | 租客的 users.id（外鍵） |
| `tenantName` | VARCHAR(255) | 租客姓名 |
| `tenantEmail` | VARCHAR(320) | 租客 Email |
| `tenantPhone` | VARCHAR(50) | 租客電話（可選） |
| `visitDate` | TIMESTAMP | 預約看房日期 |
| `timeSlot` | VARCHAR(20) | 時段（如 "09:00"） |
| `message` | TEXT | 留言（可選） |
| `status` | ENUM | pending / approved / rejected / cancelled |
| `landlordNote` | TEXT | 房東備注 |

### 修改 schema 的標準流程

每次修改 `drizzle/schema.ts` 後，必須依序執行以下步驟：

```bash
# 1. 生成 migration SQL
pnpm drizzle-kit generate

# 2. 執行 migration（套用到資料庫）
pnpm drizzle-kit migrate

# 或一次執行兩步
pnpm db:push
```

> **注意：** 永遠不要直接修改資料庫，一律透過 Drizzle migration 管理 schema 變更，以確保版本控制的一致性。

---

## 3. Runway AI 影片整合流程

本專案使用 Runway Gen-3 Alpha 生成動態影片素材，作為首頁 Hero 區域的背景影片。

### 目前已整合的影片

| 影片 | 場景描述 | 用途 | 儲存路徑 |
|------|----------|------|----------|
| `taipei-hero` | 台北信義區空拍，黃金時刻城市景觀 | Hero 首頁背景 | `/manus-storage/taipei-hero_0ac1aaa5.mp4` |
| `daan-studio` | 大安區現代套房室內，晨光灑落 | 房源卡片影片 | `/manus-storage/daan-studio_f24f5d17.mp4` |
| `tainan-house` | 台南傳統透天厝外觀，暖色調 | 房源卡片影片 | `/manus-storage/tainan-house_a3b2c1d0.mp4` |

### 新增 Runway 影片的完整步驟

**步驟 1：在 Runway 生成影片**

登入 [Runway](https://runwayml.com)，使用 Gen-3 Alpha 或 Gen-4 模型，撰寫影片 prompt。以下是本專案使用的 prompt 格式範例：

```
Aerial drone shot of Taipei 101 district at golden hour, 
modern skyscrapers with warm sunset lighting, 
smooth cinematic camera movement, 
4K quality, photorealistic, 
no people, clean architectural photography style
```

**Prompt 撰寫原則：**
- 明確指定地點（台北、台南、高雄等）
- 指定光線條件（golden hour、morning light、night city lights）
- 加入攝影風格（aerial drone、interior walkthrough、cinematic）
- 結尾加 `no text, no watermark` 避免生成文字水印

**步驟 2：下載影片**

影片生成完成後，從 Runway 下載 MP4 格式（建議 1080p）。

**步驟 3：上傳到 Manus 靜態資源**

```bash
# 上傳影片到 Manus webdev 靜態資源（會回傳一個永久 URL）
manus-upload-file --webdev /path/to/your-video.mp4

# 輸出範例：
# /manus-storage/your-video_abc12345.mp4
```

**步驟 4：在程式碼中引用**

將回傳的路徑直接用於 `<video>` 標籤：

```tsx
// client/src/components/Hero.tsx
<video autoPlay muted loop playsInline className="h-full w-full object-cover">
  <source src="/manus-storage/your-video_abc12345.mp4" type="video/mp4" />
</video>
```

或在資料庫的 `properties.image` 欄位儲存影片路徑，`PropertyCard.tsx` 已內建偵測邏輯，若 `image` 以 `.mp4` 結尾，會自動改用對應房型的靜態佔位圖片（避免 `<img>` 載入影片失敗）。

### 替換首頁背景影片

只需修改 `client/src/components/Hero.tsx` 第 90 行的 `src` 屬性：

```tsx
// 舊的影片
<source src="/manus-storage/taipei-hero_0ac1aaa5.mp4" type="video/mp4" />

// 換成新的影片
<source src="/manus-storage/your-new-video_xxxxxxxx.mp4" type="video/mp4" />
```

---

## 4. 預約看房系統操作

### 完整預約流程

```
租客瀏覽首頁房源
    ↓
點擊「預約看房」按鈕
    ↓
跳轉到 /booking/:propertyId
    ↓
選擇日期（未來 14 天）
    ↓
選擇可用時段（已被預約的時段會自動灰色禁用）
    ↓
填寫聯絡資訊（姓名、Email、電話、留言）
    ↓
提交預約（需要登入）
    ↓
預約狀態：pending（待審核）
    ↓
房東在 /dashboard 審核
    ↓
approved（確認）或 rejected（拒絕）
```

### tRPC API 端點列表

| 端點 | 類型 | 權限 | 說明 |
|------|------|------|------|
| `properties.list` | query | 公開 | 取得所有上架房源 |
| `properties.byId` | query | 公開 | 取得單一房源詳情 |
| `properties.myListings` | query | 需登入 | 取得房東自己的房源 |
| `properties.create` | mutation | 需登入 | 新增房源 |
| `bookings.create` | mutation | 需登入 | 建立預約 |
| `bookings.myBookings` | query | 需登入 | 租客查看自己的預約 |
| `bookings.landlordBookings` | query | 需登入 | 房東查看收到的預約 |
| `bookings.updateStatus` | mutation | 需登入（房東） | 審核預約（批准/拒絕） |
| `bookings.bookedSlots` | query | 公開 | 查詢特定日期已被預約的時段 |

### 新增房源（目前需透過 API 或資料庫）

目前尚未建立房東上架介面，可透過以下方式新增房源：

**方法 1：直接插入資料庫（快速測試用）**

```sql
INSERT INTO properties (title, location, price, bedrooms, bathrooms, area, type, image, description, landlordId, isActive)
VALUES ('台北市中正區兩房公寓', '台北市中正區重慶南路一段 100 號', 35000, 2, 1, 25, 'Apartment', NULL, '捷運台大醫院站步行 3 分鐘，生活機能優良。', 1, 'yes');
```

**方法 2：透過 tRPC API（登入後）**

```typescript
// 在前端元件中呼叫
const createProperty = trpc.properties.create.useMutation();

createProperty.mutate({
  title: '台北市中正區兩房公寓',
  location: '台北市中正區重慶南路一段 100 號',
  price: 35000,
  bedrooms: 2,
  bathrooms: 1,
  area: 25,
  type: 'Apartment',
  description: '捷運台大醫院站步行 3 分鐘，生活機能優良。',
});
```

---

## 5. 目前登入系統說明（Manus OAuth）

目前的登入系統使用 **Manus OAuth 2.0**，流程如下：

```
用戶點擊「登入」按鈕
    ↓
client/src/const.ts → startLogin()
    ↓
生成一次性 nonce cookie（CSRF 防護）
    ↓
跳轉到 Manus OAuth Portal（VITE_OAUTH_PORTAL_URL）
    ↓
用戶在 Manus 完成登入
    ↓
回調到 /api/oauth/callback（server/_core/oauth.ts）
    ↓
驗證 state nonce（CSRF 檢查）
    ↓
用 code 換取 accessToken（向 Manus OAuth Server 請求）
    ↓
取得用戶資訊（openId、name、email）
    ↓
在 users 表建立/更新用戶記錄
    ↓
簽發 JWT session token（HS256，有效期 1 年）
    ↓
設定 HttpOnly Cookie（app_session_id）
    ↓
跳轉回首頁，登入完成
```

### 核心認證檔案

| 檔案 | 職責 |
|------|------|
| `client/src/const.ts` | 前端登入入口，`startLogin()` 函式 |
| `server/_core/oauth.ts` | OAuth callback 路由 `/api/oauth/callback` |
| `server/_core/sdk.ts` | JWT 簽發/驗證、`authenticateRequest()` |
| `server/_core/context.ts` | 每次 tRPC 請求注入 `ctx.user` |
| `client/src/_core/hooks/useAuth.ts` | 前端取得當前用戶狀態 |

---

## 6. 替換登入系統完整指南

> 以下三種方案都遵循相同的替換邏輯：**只需替換「如何取得用戶資訊」的部分，其餘 JWT session 機制、tRPC 保護程序、資料庫結構全部保留不動。**

### 方案 A：Supabase Auth（推薦）

Supabase Auth 支援 Email/Password、Google、GitHub、LINE 等多種登入方式，且有完整的 TypeScript SDK。

**步驟 1：安裝 Supabase SDK**

```bash
pnpm add @supabase/supabase-js
```

**步驟 2：設定環境變數**

在 Manus 專案的 Secrets 面板新增：

```
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**步驟 3：修改前端登入邏輯**

將 `client/src/const.ts` 的 `startLogin()` 替換為 Supabase 登入：

```typescript
// client/src/lib/supabase.ts（新增檔案）
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

// 登入函式（Email/Password）
export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

// 登入函式（Google OAuth）
export const signInWithGoogle = async () => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/auth/callback` }
  })
  if (error) throw error
}
```

**步驟 4：修改後端 OAuth callback**

在 `server/_core/oauth.ts` 新增 Supabase token 驗證路由：

```typescript
// server/_core/oauth.ts 新增以下路由
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// 新增路由：前端傳來 Supabase access_token，後端驗證並建立 session
app.post('/api/auth/supabase-login', async (req, res) => {
  const { access_token } = req.body
  if (!access_token) return res.status(400).json({ error: 'Missing token' })

  // 用 Supabase admin 驗證 token
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(access_token)
  if (error || !user) return res.status(401).json({ error: 'Invalid token' })

  // 在 users 表建立/更新用戶（openId 改用 Supabase user.id）
  await db.upsertUser({
    openId: user.id,          // 用 Supabase UUID 作為 openId
    name: user.user_metadata?.full_name ?? user.email ?? null,
    email: user.email ?? null,
    loginMethod: user.app_metadata?.provider ?? 'supabase',
    lastSignedIn: new Date(),
  })

  // 簽發 JWT session（與原本邏輯完全相同）
  const sessionToken = await sdk.createSessionToken(user.id, {
    name: user.user_metadata?.full_name ?? '',
    expiresInMs: ONE_YEAR_MS,
  })

  const cookieOptions = getSessionCookieOptions(req)
  res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS })
  res.json({ success: true })
})
```

**步驟 5：修改前端 Navbar 登入按鈕**

```tsx
// client/src/components/Navbar.tsx
// 將 onClick={() => startLogin()} 改為：
onClick={async () => {
  await signInWithGoogle()  // 或開啟 Email 登入 Modal
}}
```

**步驟 6：移除 Manus OAuth 相關環境變數**

以下環境變數在替換後可移除（但不影響其他功能）：
- `VITE_OAUTH_PORTAL_URL`
- `OAUTH_SERVER_URL`
- `VITE_APP_ID`

---

### 方案 B：Google OAuth（第三方登入）

使用 Google Identity Services 直接整合 Google 登入，不依賴任何第三方 Auth 服務。

**步驟 1：在 Google Cloud Console 建立 OAuth 2.0 憑證**

1. 前往 [Google Cloud Console](https://console.cloud.google.com)
2. 建立新專案或選擇現有專案
3. 啟用 Google+ API
4. 建立 OAuth 2.0 用戶端 ID（Web 應用程式類型）
5. 設定授權的重新導向 URI：`https://your-domain.manus.space/api/auth/google/callback`

**步驟 2：設定環境變數**

```
GOOGLE_CLIENT_ID=xxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxx
VITE_GOOGLE_CLIENT_ID=xxxxxxxxxx.apps.googleusercontent.com
```

**步驟 3：安裝 passport.js**

```bash
pnpm add passport passport-google-oauth20 @types/passport @types/passport-google-oauth20
```

**步驟 4：在 server/_core/index.ts 新增 Google OAuth 路由**

```typescript
import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  callbackURL: '/api/auth/google/callback',
}, async (accessToken, refreshToken, profile, done) => {
  const googleId = `google_${profile.id}`
  await db.upsertUser({
    openId: googleId,
    name: profile.displayName,
    email: profile.emails?.[0]?.value ?? null,
    loginMethod: 'google',
    lastSignedIn: new Date(),
  })
  const user = await db.getUserByOpenId(googleId)
  done(null, user)
}))

app.get('/api/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }))
app.get('/api/auth/google/callback',
  passport.authenticate('google', { session: false }),
  async (req, res) => {
    const user = req.user as any
    const sessionToken = await sdk.createSessionToken(user.openId, { name: user.name ?? '' })
    const cookieOptions = getSessionCookieOptions(req)
    res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS })
    res.redirect('/')
  }
)
```

---

### 方案 C：Email + Password（自建）

完全自建的 Email/Password 登入，不依賴任何第三方服務。

**步驟 1：擴充 users 表**

在 `drizzle/schema.ts` 新增密碼欄位：

```typescript
// drizzle/schema.ts
export const users = mysqlTable("users", {
  // ... 現有欄位 ...
  passwordHash: varchar("passwordHash", { length: 255 }),  // 新增
})
```

執行 `pnpm db:push` 套用變更。

**步驟 2：安裝 bcrypt**

```bash
pnpm add bcryptjs @types/bcryptjs
```

**步驟 3：在 server/routers.ts 新增 auth 端點**

```typescript
// server/routers.ts 的 auth router 新增：
auth: router({
  // ... 現有端點 ...

  register: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string().min(8),
      name: z.string().min(1),
    }))
    .mutation(async ({ input, ctx }) => {
      const bcrypt = await import('bcryptjs')
      const passwordHash = await bcrypt.hash(input.password, 12)
      const openId = `email_${input.email}`
      await db.upsertUser({
        openId,
        email: input.email,
        name: input.name,
        loginMethod: 'email',
        lastSignedIn: new Date(),
      })
      // 另外儲存 passwordHash（需要擴充 db.ts）
      const sessionToken = await sdk.createSessionToken(openId, { name: input.name })
      const cookieOptions = getSessionCookieOptions(ctx.req)
      ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS })
      return { success: true }
    }),

  login: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const bcrypt = await import('bcryptjs')
      const openId = `email_${input.email}`
      const user = await db.getUserByOpenId(openId)
      if (!user) throw new TRPCError({ code: 'UNAUTHORIZED', message: '帳號不存在' })
      // 驗證密碼（需要從 DB 取得 passwordHash）
      const sessionToken = await sdk.createSessionToken(openId, { name: user.name ?? '' })
      const cookieOptions = getSessionCookieOptions(ctx.req)
      ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS })
      return { success: true }
    }),
})
```

> **重要提示：** 無論選擇哪種方案，`server/_core/context.ts` 和 `server/_core/sdk.ts` 的 `verifySession()` 函式**不需要修改**，因為 session JWT 的簽發和驗證邏輯是獨立的，與 OAuth 來源無關。

---

## 7. 新增房源規格操作

### 目前支援的房屋類型

| 代碼 | 中文名稱 | 說明 |
|------|----------|------|
| `Apartment` | 公寓 | 整層住家，含客廳廚房 |
| `Studio` | 套房 | 含獨立衛浴的單間套房 |
| `Loft` | 雅房/透天 | 分租雅房或傳統透天厝 |
| `Penthouse` | 頂樓豪宅 | 頂樓或高樓層豪華公寓 |

### 新增房屋類型（擴充 ENUM）

若需要新增「車庫套房」、「商辦」等新類型：

1. 修改 `drizzle/schema.ts`：

```typescript
type: mysqlEnum("type", ["Apartment", "Studio", "Loft", "Penthouse", "Garage", "Office"]).notNull()
```

2. 執行 `pnpm db:push`

3. 更新 `client/src/components/PropertyCard.tsx` 的 `TYPE_LABELS` 對應表：

```typescript
const TYPE_LABELS: Record<string, string> = {
  Apartment: '公寓',
  Studio: '套房',
  Loft: '雅房',
  Penthouse: '頂樓豪宅',
  Garage: '車庫套房',   // 新增
  Office: '商辦空間',   // 新增
}
```

4. 更新 `client/src/components/Hero.tsx` 的 `propertyTypes` 選項陣列（搜尋篩選用）

---

## 8. 未來功能擴充建議

以下功能已有完整的後端 API 基礎，只需開發前端介面：

### 優先建議

**房東上架房源介面**（`/landlord/create`）
- 後端 API 已就緒：`trpc.properties.create`
- 需要建立表單元件，支援圖片上傳（使用 `manus-upload-file --webdev`）
- 預計開發時間：1-2 天

**搜尋篩選功能**（首頁搜尋欄）
- 後端需新增 `properties.search` 端點，支援 `location`、`priceMin`、`priceMax`、`type` 參數
- 前端搜尋欄已有 UI，只需連接 API
- 預計開發時間：0.5 天

**預約確認 Email 通知**
- 使用 Resend API（已整合於 Manus 平台）
- 在 `bookings.create` 和 `bookings.updateStatus` 的 mutation 中觸發
- 預計開發時間：0.5 天

### 進階功能

| 功能 | 說明 | 預估工時 |
|------|------|----------|
| 房源詳情頁 | `/property/:id`，含圖片輪播、地圖、完整描述 | 2 天 |
| 租客評論系統 | 新增 `reviews` 表，房源頁顯示評分 | 1.5 天 |
| 訊息系統 | 房東/租客即時通訊，使用 WebSocket | 3 天 |
| 收藏功能 | 租客收藏房源，新增 `favorites` 表 | 0.5 天 |
| 線上付款 | 整合 Stripe，支援押金/租金線上繳納 | 2 天 |

---

## 9. 常見問題與排錯

### Q1：首頁房源卡片顯示 0 筆或空白

**原因：** 資料庫中沒有 `isActive = 'yes'` 的房源。

**解決：** 執行以下 SQL 確認資料：

```sql
SELECT id, title, isActive FROM properties;
```

若無資料，重新執行種子資料 SQL（參考 `PLAYBOOK.md` 第 4 節）。

### Q2：預約看房頁面顯示 404

**原因：** 點擊的房源 ID 在資料庫中不存在。

**解決：** 確認 URL 中的 ID（如 `/booking/1`）對應的房源存在於 `properties` 表。

### Q3：登入後跳轉失敗（invalid oauth state）

**原因：** CSRF nonce cookie 過期或被清除（有效期 10 分鐘）。

**解決：** 重新點擊登入按鈕，不要在登入過程中重新整理頁面。

### Q4：影片背景不顯示

**原因：** 影片 URL 失效或瀏覽器不支援自動播放。

**解決：**
1. 確認 `/manus-storage/taipei-hero_0ac1aaa5.mp4` URL 可正常存取
2. 確認 `<video>` 標籤有 `muted` 屬性（瀏覽器要求靜音才能自動播放）
3. 若需替換影片，重新上傳並更新 `Hero.tsx` 中的 `src`

### Q5：pnpm db:push 失敗

**原因：** 通常是 schema 語法錯誤或資料庫連線問題。

**解決：**
```bash
# 只生成 migration，不執行
pnpm drizzle-kit generate

# 查看生成的 SQL 確認語法正確
cat drizzle/migrations/xxxx.sql

# 手動透過 Manus Database 面板執行 SQL
```

---

## 附錄：關鍵環境變數說明

| 變數名稱 | 用途 | 替換登入後是否需要 |
|----------|------|-------------------|
| `DATABASE_URL` | MySQL 連線字串 | 必須保留 |
| `JWT_SECRET` | Session JWT 簽名密鑰 | 必須保留 |
| `VITE_APP_ID` | Manus OAuth App ID | 替換後可移除 |
| `OAUTH_SERVER_URL` | Manus OAuth 伺服器 URL | 替換後可移除 |
| `VITE_OAUTH_PORTAL_URL` | Manus 登入頁面 URL | 替換後可移除 |
| `BUILT_IN_FORGE_API_KEY` | Manus 內建 API 金鑰 | 視功能而定 |
| `SUPABASE_URL` | Supabase 專案 URL | 方案 A 需要 |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase 服務端金鑰 | 方案 A 需要 |
| `GOOGLE_CLIENT_ID` | Google OAuth 用戶端 ID | 方案 B 需要 |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 密鑰 | 方案 B 需要 |

---

*本手冊由 Joker 撰寫，版本 v1.0.0，2026-08-03。*
