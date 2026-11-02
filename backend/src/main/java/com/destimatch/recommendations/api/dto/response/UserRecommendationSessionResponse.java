package com.destimatch.recommendations.api.dto.response;

import com.destimatch.recommendations.domain.RecommendationResult;
import com.destimatch.recommendations.domain.RecommendationSession;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class UserRecommendationSessionResponse {

    public UUID sessionId;
    public UUID tripIntentId;
    public String travelerType;
    public String budgetLevel;
    public Integer durationDays;
    public String preferredPeriod;
    public LocalDateTime createdAt;

    public String topDestinationName;
    public String topDestinationSlug;
    public Integer topScore;
    public boolean usedProfile;
    public boolean usedFeedback;
    public boolean usedWishlist;

    public static UserRecommendationSessionResponse from(
            RecommendationSession session,
            List<RecommendationResult> results
    ) {
        UserRecommendationSessionResponse response =
                new UserRecommendationSessionResponse();

        response.sessionId = session.id;
        response.tripIntentId = session.tripIntent.id;
        response.travelerType = session.tripIntent.travelerType;
        response.budgetLevel = session.tripIntent.budgetLevel;
        response.durationDays = session.tripIntent.durationDays;
        response.preferredPeriod = session.tripIntent.preferredPeriod;
        response.createdAt = session.createdAt;

        RecommendationResult topResult = results.isEmpty() ? null : results.getFirst();

        if (topResult != null) {
            response.topDestinationName = topResult.destination.canonicalName;
            response.topDestinationSlug = topResult.destination.slug;
            response.topScore = topResult.finalRankScore != null
                    ? topResult.finalRankScore.intValue()
                    : null;
        }

        response.usedProfile = results.stream()
                .anyMatch(result -> isNonZero(result.profileScore));

        response.usedFeedback = results.stream()
                .anyMatch(result -> isNonZero(result.feedbackScore));

        response.usedWishlist = results.stream()
                .anyMatch(result -> isNonZero(result.wishlistScore));

        return response;
    }

    private static boolean isNonZero(BigDecimal value) {
        return value != null && value.compareTo(BigDecimal.ZERO) != 0;
    }
}
