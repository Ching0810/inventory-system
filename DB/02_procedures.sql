-- Stored procedures and functions: every read and write the backend makes.
--
-- Writes are PROCEDUREs, called with CALL. Reads are FUNCTIONs, as only a
-- function can return rows: SELECT * FROM fn_...(...).
--
-- Errors carry their own SQLSTATE, which the backend maps to an HTTP status,
-- so it never has to match on a message:
--
--   IV400  invalid input, e.g. a quantity of 0       -> 400
--   IV404  no such product, or it was deleted         -> 404
--   IV409  not enough stock to take out               -> 409
--   IV410  stock in would take the stock over 1000   -> 409

-- A LIKE pattern matching `term` anywhere, case aside, with its own % and _
-- taken literally: searching for "50%" finds "50%", not every name with "50".
CREATE FUNCTION fn_contains_pattern(term TEXT)
RETURNS TEXT
LANGUAGE sql IMMUTABLE AS $$
    SELECT '%' || replace(replace(replace(term, '\', '\\'), '%', '\%'), '_', '\_') || '%';
$$;

-- The products not deleted, each with its stock status, filtered by any of:
-- part of the name, part of the category, a status. A filter left NULL or
-- blank doesn't filter.
--
-- The status is computed, never stored, so it can't drift from the stock:
--   OUT_OF_STOCK  quantity is 0
--   LOW           quantity is at or below the safety stock
--   NORMAL        otherwise
CREATE FUNCTION fn_product_list(
    p_name     TEXT DEFAULT NULL,
    p_category TEXT DEFAULT NULL,
    p_status   TEXT DEFAULT NULL
)
RETURNS TABLE (
    id           BIGINT,
    name         VARCHAR,
    category     VARCHAR,
    quantity     INT,
    safety_stock INT,
    stock_status TEXT
)
LANGUAGE sql STABLE AS $$
    SELECT p.id, p.name, p.category, p.quantity, p.safety_stock, s.stock_status
    FROM product p
    CROSS JOIN LATERAL (
        SELECT CASE
            WHEN p.quantity = 0 THEN 'OUT_OF_STOCK'
            WHEN p.quantity <= p.safety_stock THEN 'LOW'
            ELSE 'NORMAL'
        END AS stock_status
    ) s
    WHERE p.deleted_at IS NULL
      AND (NULLIF(btrim(p_name), '') IS NULL
           OR p.name ILIKE fn_contains_pattern(btrim(p_name)))
      AND (NULLIF(btrim(p_category), '') IS NULL
           OR p.category ILIKE fn_contains_pattern(btrim(p_category)))
      AND (NULLIF(btrim(p_status), '') IS NULL
           OR s.stock_status = btrim(p_status))
    ORDER BY p.id;
$$;

-- A new product. Its stock starts at 0: stock comes in only through
-- sp_stock_in, so every unit has a history row.
CREATE PROCEDURE sp_product_create(
    p_name         VARCHAR,
    p_category     VARCHAR,
    p_safety_stock INT,
    OUT p_id       BIGINT
)
LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO product (name, category, safety_stock)
    VALUES (btrim(p_name), btrim(p_category), p_safety_stock)
    RETURNING id INTO p_id;
END;
$$;

-- A product's name, category and safety stock. Never its stock, which
-- changes only through stock in and out.
CREATE PROCEDURE sp_product_update(
    p_id           BIGINT,
    p_name         VARCHAR,
    p_category     VARCHAR,
    p_safety_stock INT
)
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE product
    SET name = btrim(p_name),
        category = btrim(p_category),
        safety_stock = p_safety_stock
    WHERE id = p_id AND deleted_at IS NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Product % not found', p_id USING ERRCODE = 'IV404';
    END IF;
END;
$$;

-- Soft delete: the product leaves the list, its history stays.
CREATE PROCEDURE sp_product_delete(p_id BIGINT)
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE product
    SET deleted_at = now()
    WHERE id = p_id AND deleted_at IS NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Product % not found', p_id USING ERRCODE = 'IV404';
    END IF;
END;
$$;

-- Stock in: refused when the stock would go over 1000, the most a product
-- may hold; otherwise adds to the stock and records it, in the caller's
-- transaction, so the two happen together or not at all.
--
-- FOR UPDATE locks the product's row before the stock is read, as in
-- sp_stock_out: two stock-ins at once can't both pass the check on the same
-- stock and together go over the limit.
CREATE PROCEDURE sp_stock_in(p_id BIGINT, p_quantity INT)
LANGUAGE plpgsql AS $$
DECLARE
    c_max_stock CONSTANT INT := 1000;
    v_quantity  INT;
BEGIN
    IF p_quantity IS NULL OR p_quantity <= 0 THEN
        RAISE EXCEPTION 'Quantity must be positive' USING ERRCODE = 'IV400';
    END IF;

    SELECT quantity INTO v_quantity
    FROM product
    WHERE id = p_id AND deleted_at IS NULL
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Product % not found', p_id USING ERRCODE = 'IV404';
    END IF;

    -- Compared as a difference: a quantity near the INT maximum would
    -- overflow the sum into a bare database error.
    IF p_quantity > c_max_stock - v_quantity THEN
        RAISE EXCEPTION 'Stock limit exceeded: % in stock, % to add, at most %',
            v_quantity, p_quantity, c_max_stock
            USING ERRCODE = 'IV410';
    END IF;

    UPDATE product
    SET quantity = quantity + p_quantity
    WHERE id = p_id;

    INSERT INTO stock_transaction (product_id, type, quantity)
    VALUES (p_id, 'IN', p_quantity);
END;
$$;

-- Stock out: refused when the stock is short; otherwise takes from the
-- stock and records it, in the caller's transaction.
--
-- FOR UPDATE locks the product's row before the stock is read. Two
-- stock-outs at once can't both read the same stock and both take it: the
-- second waits until the first commits, then reads what is left.
CREATE PROCEDURE sp_stock_out(p_id BIGINT, p_quantity INT)
LANGUAGE plpgsql AS $$
DECLARE
    v_quantity INT;
BEGIN
    IF p_quantity IS NULL OR p_quantity <= 0 THEN
        RAISE EXCEPTION 'Quantity must be positive' USING ERRCODE = 'IV400';
    END IF;

    SELECT quantity INTO v_quantity
    FROM product
    WHERE id = p_id AND deleted_at IS NULL
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Product % not found', p_id USING ERRCODE = 'IV404';
    END IF;

    IF v_quantity < p_quantity THEN
        RAISE EXCEPTION 'Insufficient stock: % in stock, % requested', v_quantity, p_quantity
            USING ERRCODE = 'IV409';
    END IF;

    UPDATE product
    SET quantity = quantity - p_quantity
    WHERE id = p_id;

    INSERT INTO stock_transaction (product_id, type, quantity)
    VALUES (p_id, 'OUT', p_quantity);
END;
$$;

-- The stock history, newest first: every product's, or one product's. A
-- deleted product's history is still shown, with its name, and says so.
CREATE FUNCTION fn_stock_transaction_list(p_product_id BIGINT DEFAULT NULL)
RETURNS TABLE (
    id              BIGINT,
    product_id      BIGINT,
    product_name    VARCHAR,
    product_deleted BOOLEAN,
    type            VARCHAR,
    quantity        INT,
    created_at      TIMESTAMPTZ
)
LANGUAGE sql STABLE AS $$
    SELECT t.id, t.product_id, p.name, p.deleted_at IS NOT NULL, t.type, t.quantity, t.created_at
    FROM stock_transaction t
    JOIN product p ON p.id = t.product_id
    WHERE p_product_id IS NULL OR t.product_id = p_product_id
    ORDER BY t.created_at DESC, t.id DESC;
$$;
