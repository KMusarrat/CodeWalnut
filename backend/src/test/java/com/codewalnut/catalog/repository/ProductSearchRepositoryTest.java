package com.codewalnut.catalog.repository;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ProductSearchRepositoryTest {

    @Test
    void escapesLikeWildcardsAndBackslashWhileKeepingRegexCharsLiteral() {
        assertEquals("a+b%", ProductSearchRepository.toLiteralPrefixLikePattern("a+b"));
        assertEquals(".*%", ProductSearchRepository.toLiteralPrefixLikePattern(".*"));
        assertEquals("100\\%%", ProductSearchRepository.toLiteralPrefixLikePattern("100%"));
        assertEquals("foo\\_bar%", ProductSearchRepository.toLiteralPrefixLikePattern("foo_bar"));
        assertEquals("a\\\\b%", ProductSearchRepository.toLiteralPrefixLikePattern("a\\b"));
    }
}
