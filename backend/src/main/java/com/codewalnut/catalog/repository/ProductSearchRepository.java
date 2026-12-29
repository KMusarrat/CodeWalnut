package com.codewalnut.catalog.repository;

import com.codewalnut.catalog.dto.ProductResponse;
import com.codewalnut.catalog.model.ProductCategory;
import com.codewalnut.catalog.model.SearchCriteria;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;

@Repository
public class ProductSearchRepository {

    private static final RowMapper<ProductResponse> PRODUCT_ROW_MAPPER = (rs, rowNum) ->
            new ProductResponse(
                    rs.getString("id"),
                    rs.getString("name"),
                    ProductCategory.valueOf(rs.getString("category")),
                    rs.getInt("price_cents")
            );

    private final JdbcTemplate jdbcTemplate;

    public ProductSearchRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public long countMatching(SearchCriteria criteria) {
        List<Object> params = new ArrayList<>();
        String whereClause = buildWhereClause(criteria, params);
        String sql = "SELECT COUNT(*) FROM products" + whereClause;
        Long count = jdbcTemplate.queryForObject(sql, Long.class, params.toArray());
        return count == null ? 0L : count;
    }

    public List<ProductResponse> findPage(SearchCriteria criteria) {
        List<Object> params = new ArrayList<>();
        String whereClause = buildWhereClause(criteria, params);
        String sql = "SELECT id, name, category, price_cents FROM products"
                + whereClause
                + " ORDER BY name_key ASC, id ASC LIMIT ? OFFSET ?";
        params.add(criteria.size());
        params.add(criteria.offset());
        return jdbcTemplate.query(sql, PRODUCT_ROW_MAPPER, params.toArray());
    }

    private String buildWhereClause(SearchCriteria criteria, List<Object> params) {
        StringBuilder where = new StringBuilder(" WHERE active = TRUE");
        if (criteria.category() != null) {
            where.append(" AND category = ?");
            params.add(criteria.category().name());
        }
        if (!criteria.namePrefix().isEmpty()) {
            // Parameterized literal prefix match using ESCAPE '\' so regex/wildcard chars are treated literally.
            where.append(" AND name_key LIKE ? ESCAPE '\\'");
            params.add(toLiteralPrefixLikePattern(criteria.namePrefix()));
        }
        return where.toString();
    }

    static String toLiteralPrefixLikePattern(String normalizedPrefix) {
        StringBuilder pattern = new StringBuilder(normalizedPrefix.length() + 4);
        for (int i = 0; i < normalizedPrefix.length(); i++) {
            char c = normalizedPrefix.charAt(i);
            if (c == '\\' || c == '%' || c == '_') {
                pattern.append('\\');
            }
            pattern.append(c);
        }
        pattern.append('%');
        return pattern.toString();
    }
}
