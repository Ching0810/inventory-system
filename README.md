# 商品庫存管理系統

## 系統介紹

三層式商品庫存管理系統：Vue 3 前端、Spring Boot 後端以 REST API 溝通，資料存於 PostgreSQL，所有讀寫經由 Stored Procedure。

### 功能

1. 商品列表：顯示目前庫存與庫存狀態（正常 / 庫存偏低 / 缺貨）
2. 新增、編輯、刪除商品（軟刪除，異動紀錄保留）
3. 商品入庫、出庫：庫存不足時拒絕出庫
4. 庫存異動紀錄：所有入庫 / 出庫紀錄，新到舊排列
5. 篩選：依商品名稱、分類、庫存狀態即時查詢
6. 支援桌機與手機版面

### 重點

- **交易**：入庫 / 出庫的「改庫存 + 寫紀錄」在同一個 procedure 內，一次 `CALL` 即一個 transaction，失敗時由資料庫整筆 rollback；`SELECT … FOR UPDATE` 鎖定商品資料列，避免同時出庫造成超賣。
- **SQL Injection**：所有 SQL 以 `JdbcTemplate` 參數綁定（`?`）傳值，不拼接字串。
- **XSS**：前端以 Vue `{{ }}` 輸出（不使用 `v-html`）；後端拒絕含 `<` `>` 的名稱與分類，並加上 `X-Content-Type-Options`、`Content-Security-Policy` 標頭。

## 技術與執行需求

| 層 | 技術 |
| --- | --- |
| 前端 | Vue 3、TypeScript、Vite、Element Plus、TanStack Vue Query |
| 後端 | Java 21、Spring Boot 4、Maven、JdbcTemplate |
| 資料庫 | PostgreSQL 16（Docker） |

執行需求：Docker（含 Docker Compose）。開發模式另需 JDK 21+、Node.js 22.18+。

## 資料表設計

### `product`：商品

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `id` | `BIGINT` PK | 自動產生 |
| `name` | `VARCHAR(100)` | 商品名稱 |
| `category` | `VARCHAR(50)` | 分類 |
| `quantity` | `INT` | 目前庫存，`CHECK (quantity >= 0)` |
| `safety_stock` | `INT` | 安全庫存，庫存 ≤ 此值即為「庫存偏低」 |
| `deleted_at` | `TIMESTAMPTZ` | 軟刪除時間，`NULL` 為未刪除 |

### `stock_transaction`：庫存異動紀錄

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `id` | `BIGINT` PK | 自動產生 |
| `product_id` | `BIGINT` FK | 對應 `product.id` |
| `type` | `VARCHAR(10)` | `IN` 入庫 / `OUT` 出庫 |
| `quantity` | `INT` | 異動數量，`CHECK (quantity > 0)` |
| `created_at` | `TIMESTAMPTZ` | 異動時間 |

SQL 檔案位於 `DB/`：`01_schema.sql`（DDL）、`02_procedures.sql`（Stored Procedures）、`03_seed.sql`（範例資料）。範例資料含一項已刪除商品「礦泉水」：示範刪除為軟刪除，商品從列表消失，異動紀錄保留並標示「已刪除」。

## 啟動方式

只需要 Docker（含 Docker Compose）：

```bash
docker compose up -d --build
```

開啟 `http://localhost:3000`。第一次啟動時資料庫會自動執行 `DB/` 內的 SQL 檔，建立資料表、Stored Procedure 與範例資料。

| 指令 | 用途 |
| --- | --- |
| `docker compose down` | 停止 |
| `docker compose down -v && docker compose up -d --build` | 清空資料，重新執行 SQL 檔 |

### 開發模式

前端修改即時生效，需要 JDK 21+、Node.js 22.18+。三行各開一個終端機，從專案根目錄執行：

```bash
docker compose up -d postgres                # 資料庫
cd backend && ./mvnw spring-boot:run         # 後端 http://localhost:8080
cd frontend && npm install && npm run dev    # 前端 http://localhost:5173
```

## API 列表

| 方法 | 路徑 | 說明 |
| --- | --- | --- |
| `GET` | `/api/products?name=&category=&status=` | 商品列表與篩選 |
| `POST` | `/api/products` | 新增商品 |
| `PUT` | `/api/products/{id}` | 編輯商品 |
| `DELETE` | `/api/products/{id}` | 刪除商品 |
| `POST` | `/api/products/{id}/stock-in` | 商品入庫 |
| `POST` | `/api/products/{id}/stock-out` | 商品出庫（庫存不足回傳 `409`） |
| `GET` | `/api/stock-transactions` | 庫存異動紀錄 |
