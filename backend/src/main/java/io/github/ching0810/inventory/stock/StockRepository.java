package io.github.ching0810.inventory.stock;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/**
 * Stock movements, through the stored procedures in DB/02_procedures.sql.
 *
 * Every value goes in as a bound parameter (`?`), never into the SQL text.
 */
@Repository
public class StockRepository {

    private final JdbcTemplate jdbc;

    public StockRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public void stockIn(long productId, int quantity) {
        jdbc.update("CALL sp_stock_in(?, ?)", productId, quantity);
    }

    public void stockOut(long productId, int quantity) {
        jdbc.update("CALL sp_stock_out(?, ?)", productId, quantity);
    }
}
