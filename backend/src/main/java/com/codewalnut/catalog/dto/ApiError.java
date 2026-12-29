package com.codewalnut.catalog.dto;

public record ApiError(
        int status,
        String error,
        String message
) {
}
