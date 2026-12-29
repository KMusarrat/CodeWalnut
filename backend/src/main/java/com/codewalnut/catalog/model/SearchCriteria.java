package com.codewalnut.catalog.model;

/**
 * Validated, normalized search parameters passed from service to repository.
 *
 * @param namePrefix lowercased (Locale.ROOT), trimmed literal prefix; empty string matches all active products
 * @param category   exact category filter, or {@code null} for all categories
 * @param page       zero-based page index in [0, 1000]
 * @param size       page size in [1, 100]
 */
public record SearchCriteria(
        String namePrefix,
        ProductCategory category,
        int page,
        int size
) {
    public long offset() {
        return (long) page * size;
    }
}
