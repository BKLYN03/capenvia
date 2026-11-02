package com.destimatch.reviews.api.dto.response;

import com.destimatch.reviews.domain.Review;
import java.time.LocalDateTime;
import java.util.UUID;

public class PublicReviewResponse {

    public UUID id;
    public Integer rating;
    public String content;
    public String detectedLanguage;
    public LocalDateTime createdAt;

    public static PublicReviewResponse from(Review review) {
        PublicReviewResponse response = new PublicReviewResponse();
        response.id = review.id;
        response.rating = review.rating;
        response.content = review.content;
        response.detectedLanguage = review.detectedLanguage;
        response.createdAt = review.createdAt;
        return response;
    }
}
