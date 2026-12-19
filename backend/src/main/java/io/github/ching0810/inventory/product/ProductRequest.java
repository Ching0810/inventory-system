package io.github.ching0810.inventory.product;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/**
 * A product to create, or a product's new values. No quantity: stock changes
 * only through stock in and out.
 *
 * The limits (ProductLimits) match the columns in DB/01_schema.sql, so a bad
 * value is a 400 here rather than a database error. The safety stock goes no
 * higher than the most stock a product may hold (sp_stock_in): above it, the
 * stock would always read as low.
 */
public record ProductRequest(
        @NotBlank @Size(max = ProductLimits.NAME_MAX_LENGTH) String name,
        @NotBlank @Size(max = ProductLimits.CATEGORY_MAX_LENGTH) String category,
        @NotNull @PositiveOrZero @Max(ProductLimits.STOCK_MAX) Integer safetyStock) {
}
