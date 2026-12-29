package com.codewalnut.catalog.dto;

import com.codewalnut.catalog.model.ProductCategory;

/**
 * Public product projection returned by the search endpoint.
 * Internal fields (nameKey, active) are intentionally excluded.
 */
public record ProductResponse(
        String id,
        String name,
        ProductCategory category,
        int priceCents
) {
}
