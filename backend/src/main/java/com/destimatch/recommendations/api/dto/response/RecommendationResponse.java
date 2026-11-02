package com.destimatch.recommendations.api.dto.response;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record RecommendationResponse(
        UUID sessionId,
        UUID tripIntentId,
        SearchContext searchContext,
        List<RecommendationResult> results
) {
    public record SearchContext(
            List<String> preferredContinents,
            boolean continentFilterApplied,
            int publishedDestinationCount,
            int eligibleDestinationCount
    ) {
    }

    public record RecommendationResult(
            UUID destinationId,
            String destinationName,
            String slug,
            String countryName,
            String continent,
            Double latitude,
            Double longitude,
            String shortTagline,
            BigDecimal averageDailyCost,
            String currencyCode,
            String budgetLevel,
            MatchedBudgetProfile matchedBudgetProfile,
            String safetyLevel,
            int score,
            AccessibilitySummary accessibilitySummary,
            TravelerSignals travelerSignals,
            ScoreBreakdown scoreBreakdown,
            List<String> matchedTags,
            List<String> reasons,
            List<String> tradeoffs,
            PresentationImage presentationImage
    ) {
        // Compatibility with existing Java callers.
        public RecommendationResult(
            UUID destinationId,
            String destinationName,
            String slug,
            String countryName,
            String continent,
            Double latitude,
            Double longitude,
            String shortTagline,
            BigDecimal averageDailyCost,
            String currencyCode,
            String budgetLevel,
            MatchedBudgetProfile matchedBudgetProfile,
            String safetyLevel,
            int score,
            AccessibilitySummary accessibilitySummary,
            TravelerSignals travelerSignals,
            ScoreBreakdown scoreBreakdown,
            List<String> matchedTags,
            List<String> reasons,
            List<String> tradeoffs
        ) {
            this(destinationId, destinationName, slug, countryName, continent, latitude, longitude, shortTagline, averageDailyCost, currencyCode, budgetLevel, matchedBudgetProfile, safetyLevel, score, accessibilitySummary, travelerSignals, scoreBreakdown, matchedTags, reasons, tradeoffs, null);
        }
    }

    public record PresentationImage(
            String imageUrl, String altText, String creditLabel, String creditUrl
    ) {
    }

    public record AccessibilitySummary(
            String level,
            String label,
            String description,
            List<String> tradeoffs,
            GeographicContext geographicContext
    ) {
        public AccessibilitySummary(String level, String label, String description,
                                    List<String> tradeoffs) {
            this(level, label, description, tradeoffs, null);
        }
    }

    public record GeographicContext(
            String originMode,
            String countryCode,
            String cityName,
            String regionName,
            Integer approximateDistanceKm
    ) {
    }

    public record TravelerSignals(
            Integer analyzedReviewCount,
            BigDecimal cleanlinessScore,
            BigDecimal priceScore,
            BigDecimal vibeScore
    ) {
    }

    public record MatchedBudgetProfile(
            String level,
            BigDecimal typicalDailyCost,
            String currencyCode
    ) {
    }

    public record ScoreBreakdown(
            int tagAffinity,
            int contextFit,
            int dataConfidence,
            int profileFit,
            int feedbackFit,
            int wishlistFit,
            int evidenceScore
    ) {
    }
}
