package io.github.ching0810.inventory.web;

import java.sql.SQLException;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Every error as a ProblemDetail (RFC 9457): `{ status, title, detail }`.
 *
 * Spring's own errors (a body that fails validation, a status that isn't
 * one) come from ResponseEntityExceptionHandler. The procedures' errors are
 * told apart by the SQLSTATE they raise (DB/02_procedures.sql), never by
 * their message.
 *
 * The client gets a fixed message, never the database's: its text can name
 * tables, procedures and lines, which is no one's business outside.
 */
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    private record ProcedureError(HttpStatus status, String detail) {
    }

    /** What each SQLSTATE the procedures raise means to the client. */
    private static final Map<String, ProcedureError> PROCEDURE_ERRORS = Map.of(
            "IV400", new ProcedureError(HttpStatus.BAD_REQUEST, "Quantity must be positive"),
            "IV404", new ProcedureError(HttpStatus.NOT_FOUND, "Product not found"),
            "IV409", new ProcedureError(HttpStatus.CONFLICT, "Insufficient stock"),
            "IV410", new ProcedureError(HttpStatus.CONFLICT, "Stock limit exceeded"));

    @ExceptionHandler(DataAccessException.class)
    public ProblemDetail handleDataAccess(DataAccessException ex) {
        String sqlState = ex.getMostSpecificCause() instanceof SQLException sql ? sql.getSQLState() : null;
        ProcedureError known = sqlState == null ? null : PROCEDURE_ERRORS.get(sqlState);
        if (known != null) {
            // A new ProblemDetail each time: it is mutable, so one can't be shared.
            return ProblemDetail.forStatusAndDetail(known.status(), known.detail());
        }
        log.error("Database error", ex);
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected error");
    }
}
