package io.github.ching0810.inventory.stock;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Stock in and out, as actions on a product: POST, since each call records
 * a new movement rather than setting a value.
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
}
