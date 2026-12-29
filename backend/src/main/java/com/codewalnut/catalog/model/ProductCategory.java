package com.codewalnut.catalog.model;

import java.util.Optional;

public enum ProductCategory {
    TOOLS,
    OFFICE,
    ELECTRONICS;

    /**
     * Exact, case-sensitive match as required by the search specification.
     */
    public static Optional<ProductCategory> parseExact(String value) {
        for (ProductCategory category : values()) {
            if (category.name().equals(value)) {
                return Optional.of(category);
            }
        }
        return Optional.empty();
    }
}
