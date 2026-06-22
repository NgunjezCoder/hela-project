package com.hela.dto.response;

public record IngestSummaryResponse(
        int total,
        int saved,
        int duplicates,
        int failed,
        int needsReview
) {}
