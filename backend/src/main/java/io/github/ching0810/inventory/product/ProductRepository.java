package io.github.ching0810.inventory.product;

import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

/**
 * Products, through the stored procedures in DB/02_procedures.sql.
 *
 * Every value goes in as a bound parameter (`?`), never into the SQL text,
 * so input can't change the statement: no SQL injection.
 */
@Repository
public class ProductRepository {

    private static final RowMapper<Product> PRODUCT = (rs, rowNum) -> new Product(
            rs.getLong("id"),
            rs.getString("name"),
            rs.getString("category"),
            rs.getInt("quantity"),
            rs.getInt("safety_stock"),
            StockStatus.valueOf(rs.getString("stock_status")));

    private final JdbcTemplate jdbc;

    public ProductRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Product> findAll(String name, String category, StockStatus status) {
        return jdbc.query(
                "SELECT * FROM fn_product_list(?, ?, ?)",
                PRODUCT,
                name, category, status == null ? null : status.name());
    }

    /** The new product's id, the procedure's OUT parameter. */
    public long create(ProductRequest request) {
        return jdbc.queryForObject(
                "CALL sp_product_create(?, ?, ?, NULL)",
                Long.class,
                request.name(), request.category(), request.safetyStock());
    }

    public void update(long id, ProductRequest request) {
        jdbc.update(
                "CALL sp_product_update(?, ?, ?, ?)",
                id, request.name(), request.category(), request.safetyStock());
    }

    public void delete(long id) {
        jdbc.update("CALL sp_product_delete(?)", id);
    }
}
