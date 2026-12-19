package io.github.ching0810.inventory.product;

/**
 * The limits on a product, for the request checks: the same as the columns
 * in DB/01_schema.sql and the stock limit in sp_stock_in
 * (DB/02_procedures.sql), which have the final say.
 */
public final class ProductLimits {

    public static final int NAME_MAX_LENGTH = 100;
    public static final int CATEGORY_MAX_LENGTH = 50;

    /** The most stock a product may hold: c_max_stock in sp_stock_in. */
    public static final int STOCK_MAX = 1000;

    private ProductLimits() {
    }
}
