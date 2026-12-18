package io.github.ching0810.inventory.product;

/**
 * A product's stock, as fn_product_list computes it: out of stock at 0, low
 * at or below its safety stock, normal above.
 */
public enum StockStatus {
    NORMAL,
    LOW,
    OUT_OF_STOCK
}
