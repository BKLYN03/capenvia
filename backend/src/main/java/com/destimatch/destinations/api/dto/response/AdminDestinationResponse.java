package com.destimatch.destinations.api.dto.response;

import com.destimatch.destinations.domain.Destination;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record AdminDestinationResponse(
        UUID id,
        String canonicalName,
        String slug,
        String description,
        String countryCode,
        String countryName,
        String city,
        String continent,
        Double latitude,
        Double longitude,
        BigDecimal averageDailyCost,
        String budgetLevel,
        BigDecimal ratingAverage,
        Integer reviewCount,
        BigDecimal dataQualityScore,
        BigDecimal aiScoreCleanliness,
        BigDecimal aiScorePrice,
        BigDecimal aiScoreVibe,
        Integer aiSignalsReviewCount,
        LocalDateTime aiSignalsUpdatedAt,
        Boolean published,
        String shortTagline,
        String heroImageUrl,
        String bestPeriod,
        String primaryLanguage,
        String spokenLanguages,
        String currencyCode,
        String timeZone,
        String safetyLevel,
        String englishProficiency,
        Boolean visaRequiredForFr,
        String visaInfo,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static AdminDestinationResponse from(Destination d) {
        return new AdminDestinationResponse(
                d.id,
                d.canonicalName,
                d.slug,
                d.description,
                d.countryCode,
                d.countryName,
                d.city,
                d.continent,
                d.latitude,
                d.longitude,
                d.averageDailyCost,
                d.budgetLevel,
                d.ratingAverage,
                d.reviewCount,
                d.dataQualityScore,
                d.aiScoreCleanliness,
                d.aiScorePrice,
                d.aiScoreVibe,
                d.aiSignalsReviewCount,
                d.aiSignalsUpdatedAt,
                d.published,
                d.shortTagline,
                d.heroImageUrl,
                d.bestPeriod,
                d.primaryLanguage,
                d.spokenLanguages,
                d.currencyCode,
                d.timeZone,
                d.safetyLevel,
                d.englishProficiency,
                d.visaRequiredForFr,
                d.visaInfo,
                d.createdAt,
                d.updatedAt
        );
    }
}
