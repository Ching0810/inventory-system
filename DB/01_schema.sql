-- Schema (DDL) for the inventory system.
--
-- Run by Postgres on the first start of an empty volume (docker-compose.yml),
-- before 02_procedures.sql and 03_seed.sql.

-- A product and its current stock.
--
-- Stock changes only through stock in / stock out, never by editing the
-- product, so `quantity` always equals what the product's
-- stock_transaction rows add up to.
CREATE TABLE product (
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    category     VARCHAR(50)  NOT NULL,
    quantity     INT          NOT NULL DEFAULT 0,
    -- At or below this, the stock reads as low: what the stock-status
    -- filter is computed from.
    safety_stock INT          NOT NULL DEFAULT 0,
    -- Soft delete: a deleted product leaves the list, but its stock history
    -- stays readable.
    deleted_at   TIMESTAMPTZ,

    CONSTRAINT product_name_not_blank     CHECK (btrim(name) <> ''),
    CONSTRAINT product_category_not_blank CHECK (btrim(category) <> ''),
    -- The last line of defence against overselling: whatever the code does,
    -- the database never stores negative stock.
    CONSTRAINT product_quantity_non_negative     CHECK (quantity >= 0),
    CONSTRAINT product_safety_stock_non_negative CHECK (safety_stock >= 0)
);

-- The list filters by category, and only ever shows products not deleted.
CREATE INDEX product_category_idx ON product (category) WHERE deleted_at IS NULL;

-- One stock movement. Rows are only ever inserted: the history is a ledger,
-- not something to correct in place.
CREATE TABLE stock_transaction (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    -- RESTRICT: history must not vanish with its product. Products are soft
    -- deleted, so this only stops a manual DELETE.
    product_id  BIGINT      NOT NULL REFERENCES product (id) ON DELETE RESTRICT,
    type        VARCHAR(10) NOT NULL,
    quantity    INT         NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT stock_transaction_type_valid        CHECK (type IN ('IN', 'OUT')),
    CONSTRAINT stock_transaction_quantity_positive CHECK (quantity > 0)
);

-- "A product's history, newest first", which is how the history is read.
CREATE INDEX stock_transaction_product_created_idx
    ON stock_transaction (product_id, created_at DESC);
