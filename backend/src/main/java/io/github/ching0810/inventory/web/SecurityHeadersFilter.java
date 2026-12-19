package io.github.ching0810.inventory.web;

import java.io.IOException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Headers on every response that keep a browser from treating the API's
 * JSON as anything else, should someone open an API URL directly:
 *
 * - X-Content-Type-Options: nosniff: the browser takes the Content-Type as
 *   given (application/json), never guessing HTML or script from the body.
 * - Content-Security-Policy: default-src 'none': a response loads and runs
 *   nothing; frame-ancestors 'none': no page can frame it.
 */
@Component
public class SecurityHeadersFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
        chain.doFilter(request, response);
    }
}
