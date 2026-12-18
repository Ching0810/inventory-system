package io.github.ching0810.inventory.stock;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/**
 * How many units to take in or out.
 *
 * Checked here as well as in the procedures, so a bad value is a 400 with
 * the field named, before any call to the database.
 */
public record StockRequest(@NotNull @Positive Integer quantity) {
}
