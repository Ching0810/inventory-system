package io.github.ching0810.inventory.stock;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

/**
 * Stock movements, through the stored procedures in DB/02_procedures.sql.
 *
 * Every value goes in as a bound parameter (`?`), never into the SQL text.
 */
@Repository
public class StockRepository {

    private static final RowMapper<StockTransaction> TRANSACTION = (rs, rowNum) -> new StockTransaction(
            rs.getLong("id"),
            rs.getLong("product_id"),
            rs.getString("product_name"),
            rs.getBoolean("product_deleted"),
            StockTransactionType.valueOf(rs.getString("type")),
            rs.getInt("quantity"),
            rs.getObject("created_at", OffsetDateTime.class));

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

    /** Newest first; every product's when productId is null. */
    public List<StockTransaction> findTransactions(Long productId) {
        return jdbc.query("SELECT * FROM fn_stock_transaction_list(?)", TRANSACTION, productId);
    }
}
