package com.codewalnut.catalog.config;

import com.codewalnut.catalog.model.ProductCategory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Seeds the 7 explicit SearchHub fixtures plus 50,000 deterministic Item rows (50,007 total by default).
 */
@Component
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final int BATCH_SIZE = 1000;
    private static final String INSERT_SQL =
            "INSERT INTO products (id, name, name_key, category, price_cents, active) VALUES (?, ?, ?, ?, ?, ?)";

    private record SeedProduct(String id, String name, ProductCategory category, int priceCents, boolean active) {
        Object[] toRow() {
            return new Object[]{
                    id,
                    name,
                    name.toLowerCase(Locale.ROOT),
                    category.name(),
                    priceCents,
                    active
            };
        }
    }

    private static final List<SeedProduct> EXPLICIT_FIXTURES = List.of(
            new SeedProduct("FIX-001", "Alpha Drill", ProductCategory.TOOLS, 10000, true),
            new SeedProduct("FIX-002", "Alpha Drill", ProductCategory.TOOLS, 12000, true),
            new SeedProduct("FIX-003", "Alpha Driver", ProductCategory.TOOLS, 8500, true),
            new SeedProduct("FIX-004", "Alpha Hidden", ProductCategory.TOOLS, 9900, false),
            new SeedProduct("FIX-005", "A+B Adapter", ProductCategory.ELECTRONICS, 2499, true),
            new SeedProduct("FIX-006", "AB Adapter", ProductCategory.ELECTRONICS, 1999, true),
            new SeedProduct("FIX-007", "Alpha Notebook", ProductCategory.OFFICE, 1450, true)
    );

    private final JdbcTemplate jdbcTemplate;
    private final int generatedCount;

    public DataSeeder(
            JdbcTemplate jdbcTemplate,
            @Value("${catalog.seed.generated-count:50000}") int generatedCount
    ) {
        this.jdbcTemplate = jdbcTemplate;
        this.generatedCount = generatedCount;
    }

    @Override
    public void run(ApplicationArguments args) {
        Long existing = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM products", Long.class);
        if (existing != null && existing > 0) {
            return;
        }

        long startNanos = System.nanoTime();
        List<Object[]> fixtureRows = EXPLICIT_FIXTURES.stream().map(SeedProduct::toRow).toList();
        jdbcTemplate.batchUpdate(INSERT_SQL, fixtureRows);

        ProductCategory[] categories = ProductCategory.values();
        List<Object[]> batch = new ArrayList<>(BATCH_SIZE);
        for (int i = 1; i <= generatedCount; i++) {
            String id = String.format(Locale.ROOT, "ITEM-%05d", i);
            String name = String.format(Locale.ROOT, "Item %05d", i);
            ProductCategory category = categories[(i - 1) % categories.length];
            int priceCents = 500 + ((i - 1) % 200) * 50;
            batch.add(new Object[]{id, name, name.toLowerCase(Locale.ROOT), category.name(), priceCents, true});

            if (batch.size() == BATCH_SIZE) {
                jdbcTemplate.batchUpdate(INSERT_SQL, batch);
                batch.clear();
            }
        }
        if (!batch.isEmpty()) {
            jdbcTemplate.batchUpdate(INSERT_SQL, batch);
        }

        long elapsedMs = (System.nanoTime() - startNanos) / 1_000_000L;
        log.info("Seeded {} products ({} explicit fixtures + {} generated items) in {} ms",
                EXPLICIT_FIXTURES.size() + generatedCount, EXPLICIT_FIXTURES.size(), generatedCount, elapsedMs);
    }
}
