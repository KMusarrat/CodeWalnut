package com.codewalnut.catalog.service;

import com.codewalnut.catalog.dto.ProductResponse;
import com.codewalnut.catalog.dto.ProductSearchResponse;
import com.codewalnut.catalog.model.SearchCriteria;
import com.codewalnut.catalog.repository.ProductSearchRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductSearchService {

    private final SearchQueryValidator validator;
    private final ProductSearchRepository repository;

    public ProductSearchService(SearchQueryValidator validator, ProductSearchRepository repository) {
        this.validator = validator;
        this.repository = repository;
    }

    public ProductSearchResponse search(String rawQuery, String rawCategory, String rawPage, String rawSize) {
        SearchCriteria criteria = validator.validateAndNormalize(rawQuery, rawCategory, rawPage, rawSize);
        long total = repository.countMatching(criteria);
        int totalPages = SearchQueryValidator.calculateTotalPages(total, criteria.size());

        List<ProductResponse> items = (total == 0 || criteria.offset() >= total)
                ? List.of()
                : repository.findPage(criteria);

        return new ProductSearchResponse(items, criteria.page(), criteria.size(), total, totalPages);
    }
}
