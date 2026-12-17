-- Sample data (DML): one product in each stock status, and one deleted.
--
-- Built by calling the procedures, not by inserting rows: stock enters only
-- through stock in and out, so every unit here has its history row, as it
-- would through the app. One transaction: the sample loads whole or not at
-- all.

BEGIN;

CALL sp_product_create('原子筆', '文具', 20, NULL);
CALL sp_product_create('筆記本', '文具', 10, NULL);
CALL sp_product_create('綠茶', '飲料', 12, NULL);
CALL sp_product_create('礦泉水', '飲料', 24, NULL);

-- 原子筆: 100 in, 30 out -> 70, above its safety stock of 20: NORMAL
CALL sp_stock_in(1, 100);
CALL sp_stock_out(1, 30);
-- 筆記本: 15 in, 7 out -> 8, at or below 10: LOW
CALL sp_stock_in(2, 15);
CALL sp_stock_out(2, 7);
-- 綠茶: 24 in, 24 out -> 0: OUT_OF_STOCK
CALL sp_stock_in(3, 24);
CALL sp_stock_out(3, 24);
-- 礦泉水: 10 in, then deleted: gone from the list, its history kept
CALL sp_stock_in(4, 10);
CALL sp_product_delete(4);

COMMIT;
