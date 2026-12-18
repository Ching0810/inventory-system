package io.github.ching0810.inventory.stock;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Stock in and out, as actions on a product: POST, since each call records
 * a new movement rather than setting a value. And the movements' history.
 */
@RestController
public class StockController {

    private final StockService service;

    public StockController(StockService service) {
        this.service = service;
    }

    @PostMapping("/api/products/{id}/stock-in")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void stockIn(@PathVariable long id, @Valid @RequestBody StockRequest request) {
        service.stockIn(id, request.quantity());
    }

    @PostMapping("/api/products/{id}/stock-out")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void stockOut(@PathVariable long id, @Valid @RequestBody StockRequest request) {
        service.stockOut(id, request.quantity());
    }

    /**
     * The stock history, newest first: every product's, or one product's,
     * deleted ones included. A product with no movements, or no such
     * product, gives an empty list: a filter that matches nothing.
     */
    @GetMapping("/api/stock-transactions")
    public List<StockTransaction> transactions(@RequestParam(required = false) Long productId) {
        return service.transactions(productId);
    }
}
