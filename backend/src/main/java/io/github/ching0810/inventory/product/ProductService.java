package io.github.ching0810.inventory.product;

import java.util.List;

import org.springframework.stereotype.Service;

/**
 * Product operations.
 *
 * No @Transactional: each method makes one procedure call, which the
 * database runs in a transaction of its own, so it is already all or
 * nothing. A transaction here would only hold a connection longer.
 */
@Service
public class ProductService {

    private final ProductRepository products;

    public ProductService(ProductRepository products) {
        this.products = products;
    }

    public List<Product> list(String name, String category, StockStatus status) {
        return products.findAll(name, category, status);
    }

    public long create(ProductRequest request) {
        return products.create(request);
    }

    public void update(long id, ProductRequest request) {
        products.update(id, request);
    }

    public void delete(long id) {
        products.delete(id);
    }
}
