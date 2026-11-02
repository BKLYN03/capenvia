package com.destimatch.reviews.api.dto.response;

public record ReviewAIAnalysisStatusResponse(
        boolean enabled,
        String provider,
        String modelName,
        String modelVersion,
        String promptVersion,
        long approvedReviews,
        long analyzedReviews,
        long pendingAnalysisReviews
) {
}
