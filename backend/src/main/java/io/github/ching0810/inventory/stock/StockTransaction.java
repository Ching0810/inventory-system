package io.github.ching0810.inventory.stock;

import java.time.OffsetDateTime;

/**
 * One stock movement in the history. Carries the product's name, so a
 * deleted product's movements still say what they moved.
 */
public record StockTransaction(
        long id,
        long productId,
        String productName,
        StockTransactionType type,
        int quantity,
        OffsetDateTime createdAt) {
}
