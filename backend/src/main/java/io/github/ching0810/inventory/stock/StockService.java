package io.github.ching0810.inventory.stock;

import java.util.List;

import org.springframework.stereotype.Service;

/**
 * Stock in, stock out, and their history.
 *
 * No @Transactional: each is one procedure or function call. A stock in or
 * out changes the stock and records the movement in one statement, so the
 * database already runs the two as one transaction. Its stock check (room
 * to add, enough to take out) happens inside that call, under a row lock,
 * so it can't go stale before the update.
 */
@Service
public class StockService {

    private final StockRepository stock;

    public StockService(StockRepository stock) {
        this.stock = stock;
    }

    /** Refused with a 409 when the stock would go over ProductLimits.STOCK_MAX (IV410, see ApiExceptionHandler). */
    public void stockIn(long productId, int quantity) {
        stock.stockIn(productId, quantity);
    }

    /** Refused with a 409 when the stock is short (IV409, see ApiExceptionHandler). */
    public void stockOut(long productId, int quantity) {
        stock.stockOut(productId, quantity);
    }

    public List<StockTransaction> transactions(Long productId) {
        return stock.findTransactions(productId);
    }
}
