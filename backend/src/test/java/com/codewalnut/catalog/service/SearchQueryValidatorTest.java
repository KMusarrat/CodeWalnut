package com.codewalnut.catalog.service;

import com.codewalnut.catalog.exception.InvalidSearchParameterException;
import com.codewalnut.catalog.model.ProductCategory;
import com.codewalnut.catalog.model.SearchCriteria;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

class SearchQueryValidatorTest {

    private final SearchQueryValidator validator = new SearchQueryValidator();

    @Test
    void normalizesQueryWithTrimAndLocaleRootLowercase() {
        SearchCriteria criteria = validator.validateAndNormalize("  ALPHA  ", " TOOLS ", "0", "2");
        assertEquals("alpha", criteria.namePrefix());
        assertEquals(ProductCategory.TOOLS, criteria.category());
        assertEquals(0, criteria.page());
        assertEquals(2, criteria.size());
        assertEquals(0L, criteria.offset());
    }

    @Test
    void appliesDefaultsWhenParametersAreMissingOrBlank() {
        SearchCriteria criteria = validator.validateAndNormalize(null, "   ", null, "");
        assertEquals("", criteria.namePrefix());
        assertNull(criteria.category());
        assertEquals(0, criteria.page());
        assertEquals(20, criteria.size());
    }

    @Test
    void allowsExactlyEightyCharactersAfterTrimAndRejectsEightyOne() {
        String eighty = "a".repeat(80);
        assertEquals(eighty, validator.normalizeQuery("  " + eighty + "  "));

        String eightyOne = "a".repeat(81);
        assertThrows(InvalidSearchParameterException.class, () -> validator.normalizeQuery(eightyOne));
    }

    @ParameterizedTest
    @ValueSource(strings = {"TO", "tools", "Office", "UNKNOWN"})
    void rejectsUnknownOrWrongCaseCategory(String rawCategory) {
        assertThrows(InvalidSearchParameterException.class, () -> validator.parseCategory(rawCategory));
    }

    @ParameterizedTest
    @ValueSource(strings = {"-1", "1001", "abc", "1.5", "999999999999"})
    void rejectsInvalidPageValues(String rawPage) {
        assertThrows(
                InvalidSearchParameterException.class,
                () -> validator.validateAndNormalize("", "", rawPage, "20")
        );
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "-5", "101", "abc", "2.0"})
    void rejectsInvalidSizeValues(String rawSize) {
        assertThrows(
                InvalidSearchParameterException.class,
                () -> validator.validateAndNormalize("", "", "0", rawSize)
        );
    }

    @Test
    void calculatesTotalPagesCorrectly() {
        assertEquals(0, SearchQueryValidator.calculateTotalPages(0, 20));
        assertEquals(1, SearchQueryValidator.calculateTotalPages(1, 20));
        assertEquals(2, SearchQueryValidator.calculateTotalPages(3, 2));
        assertEquals(2501, SearchQueryValidator.calculateTotalPages(50006, 20));
    }
}
