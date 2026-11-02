package com.destimatch.reviews.service;

import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;

class ReviewAIAnalysisServiceDisabledTest {

    @Test
    void disabledApprovalDoesNotUseRepositoriesOrClients() {
        ReviewAIAnalysisService service = disabledService();
        assertDoesNotThrow(() -> service.analyzeAfterApproval(UUID.randomUUID()));
    }

    @Test
    void disabledBatchReturnsWithoutUsingRepositoriesOrClients() {
        ReviewAIAnalysisService.BatchAnalysisResult result =
                disabledService().analyzeApprovedReviewsWithoutAnalysisDetailed(5);
        assertEquals(0, result.analyzedReviews());
        assertEquals(0, result.skippedReviews());
        assertEquals(0, result.failedReviews());
        assertEquals("ai_reviews_disabled", result.stoppedReason());
    }

    private ReviewAIAnalysisService disabledService() {
        // A disabled path must return before touching these dependencies.
        ReviewAIAnalysisService service = new ReviewAIAnalysisService(null, null, null, null, null);
        service.enabled = false;
        return service;
    }
}
