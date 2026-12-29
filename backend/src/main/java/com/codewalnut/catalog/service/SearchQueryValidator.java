package com.codewalnut.catalog.service;

import com.codewalnut.catalog.exception.InvalidSearchParameterException;
import com.codewalnut.catalog.model.ProductCategory;
import com.codewalnut.catalog.model.SearchCriteria;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.regex.Pattern;

@Component
public class SearchQueryValidator {

    public static final int MAX_QUERY_LENGTH = 80;
    public static final int DEFAULT_PAGE = 0;
    public static final int MIN_PAGE = 0;
    public static final int MAX_PAGE = 1000;
    public static final int DEFAULT_SIZE = 20;
    public static final int MIN_SIZE = 1;
    public static final int MAX_SIZE = 100;

    private static final Pattern STRICT_INTEGER = Pattern.compile("^-?[0-9]+$");

    public SearchCriteria validateAndNormalize(
            String rawQuery,
            String rawCategory,
            String rawPage,
            String rawSize
    ) {
        String namePrefix = normalizeQuery(rawQuery);
        ProductCategory category = parseCategory(rawCategory);
        int page = parseBoundedInt(rawPage, "page", DEFAULT_PAGE, MIN_PAGE, MAX_PAGE);
        int size = parseBoundedInt(rawSize, "size", DEFAULT_SIZE, MIN_SIZE, MAX_SIZE);
        return new SearchCriteria(namePrefix, category, page, size);
    }

    public String normalizeQuery(String rawQuery) {
        if (rawQuery == null) {
            return "";
        }
        String trimmed = rawQuery.trim();
        if (trimmed.length() > MAX_QUERY_LENGTH) {
            throw new InvalidSearchParameterException(
                    "q must be at most " + MAX_QUERY_LENGTH + " characters after trimming"
            );
        }
        return trimmed.toLowerCase(Locale.ROOT);
    }

    public ProductCategory parseCategory(String rawCategory) {
        if (rawCategory == null) {
            return null;
        }
        String trimmed = rawCategory.trim();
        if (trimmed.isEmpty()) {
            return null;
        }
        return ProductCategory.parseExact(trimmed)
                .orElseThrow(() -> new InvalidSearchParameterException(
                        "category must be one of: TOOLS, OFFICE, ELECTRONICS"
                ));
    }

    public int parseBoundedInt(String rawValue, String paramName, int defaultValue, int min, int max) {
        if (rawValue == null) {
            return defaultValue;
        }
        String trimmed = rawValue.trim();
        if (trimmed.isEmpty()) {
            return defaultValue;
        }
        if (!STRICT_INTEGER.matcher(trimmed).matches()) {
            throw new InvalidSearchParameterException(paramName + " must be an integer");
        }
        int parsed;
        try {
            parsed = Integer.parseInt(trimmed);
        } catch (NumberFormatException ex) {
            throw new InvalidSearchParameterException(
                    paramName + " must be an integer between " + min + " and " + max
            );
        }
        if (parsed < min || parsed > max) {
            throw new InvalidSearchParameterException(
                    paramName + " must be between " + min + " and " + max + " inclusive"
            );
        }
        return parsed;
    }

    public static int calculateTotalPages(long total, int size) {
        if (total <= 0) {
            return 0;
        }
        return Math.toIntExact((total + size - 1) / size);
    }
}
