package io.github.ching0810.inventory.product;

/** A product in the list, with its current stock and stock status. */
public record Product(
        long id,
        String name,
        String category,
        int quantity,
        int safetyStock,
        StockStatus stockStatus) {
}
