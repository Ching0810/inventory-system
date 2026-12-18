package io.github.ching0810.inventory.product;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/**
 * A product to create, or a product's new values. No quantity: stock changes
 * only through stock in and out.
 *
 * The limits match the columns in DB/01_schema.sql, so a bad value is a 400
 * here rather than a database error.
 */
public record ProductRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Size(max = 50) String category,
        @NotNull @PositiveOrZero Integer safetyStock) {
}
