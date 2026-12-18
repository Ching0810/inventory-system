package io.github.ching0810.inventory.stock;

import org.springframework.stereotype.Service;

/**
 * Stock in and stock out.
 *
 * No @Transactional: each is one procedure call, which changes the stock
 * and records the movement in one statement, so the database already runs
 * the two as one transaction. The stock check for stock out happens inside
 * that call, under a row lock, so it can't go stale before the update.
 */
@Service
public class StockService {

    private final StockRepository stock;

    public StockService(StockRepository stock) {
        this.stock = stock;
    }

    public void stockIn(long productId, int quantity) {
        stock.stockIn(productId, quantity);
    }

    /** Refused with a 409 when the stock is short (IV409, see ApiExceptionHandler). */
    public void stockOut(long productId, int quantity) {
        stock.stockOut(productId, quantity);
    }
}
