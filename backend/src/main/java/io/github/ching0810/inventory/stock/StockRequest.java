package io.github.ching0810.inventory.stock;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import io.github.ching0810.inventory.product.ProductLimits;

/**
 * How many units to take in or out.
 *
 * Checked here as well as in the procedures, so a bad value is a 400 with
 * the field named, before any call to the database. No movement can be more
 * than a product may ever hold; whether this one fits the product's stock
 * now, only the procedure can tell, under its row lock.
 */
public record StockRequest(@NotNull @Positive @Max(ProductLimits.STOCK_MAX) Integer quantity) {
}
