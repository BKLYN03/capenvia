package com.destimatch.reviews.api.dto.response;

import com.destimatch.reviews.domain.Review;

import java.time.LocalDateTime;
import java.util.UUID;

public class UserReviewResponse {

    public UUID id;
    public UUID destinationId;
    public String destinationName;
    public String destinationSlug;
    public Integer rating;
    public String content;
    public String moderationStatus;
    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    public static UserReviewResponse from(Review review) {
        UserReviewResponse response = new UserReviewResponse();

        response.id = review.id;
        response.destinationId = review.destination.id;
        response.destinationName = review.destination.canonicalName;
        response.destinationSlug = review.destination.slug;
        response.rating = review.rating;
        response.content = review.content;
        response.moderationStatus = review.moderationStatus;
        response.createdAt = review.createdAt;
        response.updatedAt = review.updatedAt;

        return response;
    }
}
