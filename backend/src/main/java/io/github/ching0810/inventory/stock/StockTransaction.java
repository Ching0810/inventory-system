package io.github.ching0810.inventory.stock;

import java.time.OffsetDateTime;

/**
 * One stock movement in the history. Carries the product's name, so a
 * deleted product's movements still say what they moved, and whether the
 * product has since been deleted.
 */
public record StockTransaction(
        long id,
        long productId,
        String productName,
        boolean productDeleted,
        StockTransactionType type,
        int quantity,
        OffsetDateTime createdAt) {
}
