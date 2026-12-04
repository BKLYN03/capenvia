package com.destimatch.destinations.api.dto.response;

import com.destimatch.destinations.domain.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record PublicDestinationView(
        UUID id,
        String name,
        String slug,
        String description,
        String countryCode,
        String countryName,
        String city,
        String continent,
        Double latitude,
        Double longitude,
        PublicDestinationContentSourceView coordinatesSource,
        BigDecimal averageDailyCost,
        PublicDestinationContentSourceView averageDailyCostSource,
        String budgetLevel,
        BigDecimal ratingAverage,
        Integer reviewCount,
        BigDecimal aiScoreCleanliness,
        BigDecimal aiScorePrice,
        BigDecimal aiScoreVibe,
        Integer aiSignalsReviewCount,
        BigDecimal weightedRating,
        String shortTagline,
        String sourceName,
        String sourceUrl,
        java.time.LocalDate verifiedOn,
        String heroImageUrl,
        String bestPeriod,
        PublicDestinationContentSourceView bestPeriodSource,
        String primaryLanguage,
        String spokenLanguages,
        PublicDestinationContentSourceView languageSource,
        String currencyCode,
        String timeZone,
        String safetyLevel,
        PublicDestinationContentSourceView safetySource,
        String englishProficiency,
        Boolean visaRequiredForFr,
        String visaInfo,
        PublicDestinationContentSourceView visaSource,
        List<PublicDestinationTagView> tags,
        List<PublicDestinationImageView> images,
        List<PublicDestinationBudgetProfileView> budgetProfiles,
        List<PublicDestinationHighlightView> highlights,
        List<PublicDestinationArrivalPointView> arrivalPoints
) {

    public static PublicDestinationView from(
            Destination destination,
            List<DestinationTag> tags
    ) {
        return from(destination, tags, List.of(), List.of(), List.of(), null);
    }

    public static PublicDestinationView from(
            Destination destination,
            List<DestinationTag> destinationTags,
            List<DestinationImage> images,
            List<DestinationBudgetProfile> budgetProfiles,
            List<DestinationHighlight> highlights,
            BigDecimal weightedRating
    ) {
        return from(destination, destinationTags, images, budgetProfiles,
                highlights, weightedRating, List.of());
    }

    public static PublicDestinationView from(
            Destination destination,
            List<DestinationTag> destinationTags,
            List<DestinationImage> images,
            List<DestinationBudgetProfile> budgetProfiles,
            List<DestinationHighlight> highlights,
            BigDecimal weightedRating,
            List<DestinationArrivalPoint> arrivalPoints
    ) {
        return new PublicDestinationView(
                destination.id,
                destination.canonicalName,
                destination.slug,
                destination.description,
                destination.countryCode,
                destination.countryName,
                destination.city,
                destination.continent,
                destination.latitude,
                destination.longitude,
                contentSource(
                        destination.coordinatesSourceName,
                        destination.coordinatesSourceUrl,
                        destination.coordinatesVerifiedOn),
                destination.averageDailyCost,
                contentSource(
                        destination.averageDailyCostSourceName,
                        destination.averageDailyCostSourceUrl,
                        destination.averageDailyCostVerifiedOn),
                destination.budgetLevel,
                destination.ratingAverage,
                destination.reviewCount,
                destination.aiScoreCleanliness,
                destination.aiScorePrice,
                destination.aiScoreVibe,
                destination.aiSignalsReviewCount,
                weightedRating,
                destination.shortTagline,
                destination.sourceName,
                destination.sourceUrl,
                destination.verifiedOn,
                destination.heroImageUrl,
                destination.bestPeriod,
                contentSource(
                        destination.bestPeriodSourceName,
                        destination.bestPeriodSourceUrl,
                        destination.bestPeriodVerifiedOn),
                destination.primaryLanguage,
                destination.spokenLanguages,
                contentSource(
                        destination.languageSourceName,
                        destination.languageSourceUrl,
                        destination.languageVerifiedOn),
                destination.currencyCode,
                destination.timeZone,
                destination.safetyLevel,
                contentSource(
                        destination.safetySourceName,
                        destination.safetySourceUrl,
                        destination.safetyVerifiedOn),
                destination.englishProficiency,
                destination.visaRequiredForFr,
                destination.visaInfo,
                contentSource(
                        destination.visaSourceName,
                        destination.visaSourceUrl,
                        destination.visaVerifiedOn),
                destinationTags.stream()
                        .map(PublicDestinationTagView::from)
                        .toList(),
                images.stream()
                        .map(PublicDestinationImageView::from)
                        .toList(),
                budgetProfiles.stream()
                        .map(PublicDestinationBudgetProfileView::from)
                        .toList(),
                highlights == null
                        ? List.of()
                        : highlights.stream()
                          .map(PublicDestinationHighlightView::from)
                          .toList(),
                arrivalPoints == null ? List.of() : arrivalPoints.stream()
                        .map(PublicDestinationArrivalPointView::from).toList()
        );
    }

    private static PublicDestinationContentSourceView contentSource(
            String sourceName,
            String sourceUrl,
            java.time.LocalDate verifiedOn
    ) {
        if (sourceName == null && sourceUrl == null && verifiedOn == null) {
            return null;
        }
        return new PublicDestinationContentSourceView(sourceName, sourceUrl, verifiedOn);
    }

    public record PublicDestinationContentSourceView(
            String sourceName,
            String sourceUrl,
            java.time.LocalDate verifiedOn
    ) {}

    public record PublicDestinationArrivalPointView(
            UUID id, String kind, String name, String code, String accessNote,
            String sourceName, String sourceUrl, java.time.LocalDate verifiedOn
    ) {
        public static PublicDestinationArrivalPointView from(DestinationArrivalPoint point) {
            return new PublicDestinationArrivalPointView(
                    point.id, point.kind, point.name.trim(), point.code, point.accessNote,
                    point.sourceName.trim(), point.sourceUrl.trim(), point.verifiedOn);
        }
    }

    public record PublicDestinationTagView(
            UUID id,
            String name,
            String slug,
            String category,
            String description
    ) {
        public static PublicDestinationTagView from(DestinationTag destinationTag) {
            return new PublicDestinationTagView(
                    destinationTag.tag.id,
                    destinationTag.tag.name,
                    destinationTag.tag.slug,
                    destinationTag.tag.category,
                    destinationTag.tag.description
            );
        }
    }

    public record PublicDestinationImageView(
            UUID id,
            String imageUrl,
            String altText,
            String creditLabel,
            String creditUrl,
            Integer position,
            Boolean isHero
    ) {
        public static PublicDestinationImageView from(DestinationImage image) {
            return new PublicDestinationImageView(
                    image.id,
                    image.imageUrl,
                    image.altText,
                    image.creditLabel,
                    image.creditUrl,
                    image.position,
                    image.isHero
            );
        }
    }

    public record PublicDestinationBudgetProfileView(
            UUID id,
            String level,
            BigDecimal minDailyCost,
            BigDecimal typicalDailyCost,
            BigDecimal maxDailyCost,
            String currencyCode,
            String assumptions,
            Integer position,
            String geographicScope,
            String sourceName,
            String sourceUrl,
            java.time.LocalDate verifiedOn
    ) {
        public static PublicDestinationBudgetProfileView from(
                DestinationBudgetProfile profile
        ) {
            return new PublicDestinationBudgetProfileView(
                    profile.id,
                    profile.level,
                    profile.minDailyCost,
                    profile.typicalDailyCost,
                    profile.maxDailyCost,
                    profile.currencyCode,
                    profile.assumptions,
                    profile.position,
                    profile.geographicScope,
                    profile.sourceName,
                    profile.sourceUrl,
                    profile.verifiedOn
            );
        }
    }

    public record PublicDestinationHighlightView(
            UUID id,
            String name,
            String type,
            String shortDescription,
            String imageUrl,
            String imageAlt,
            String creditLabel,
            String creditUrl,
            String bestForTags,
            String costLevel,
            String visitDuration,
            Double latitude,
            Double longitude,
            String locationNote,
            Integer position,
            String sourceName,
            String sourceUrl,
            java.time.LocalDate verifiedOn
    ) {
        public static PublicDestinationHighlightView from(
                DestinationHighlight highlight
        ) {
            return new PublicDestinationHighlightView(
                    highlight.id,
                    highlight.name,
                    highlight.type,
                    highlight.shortDescription,
                    highlight.imageUrl,
                    highlight.imageAlt,
                    highlight.creditLabel,
                    highlight.creditUrl,
                    highlight.bestForTags,
                    highlight.costLevel,
                    highlight.visitDuration,
                    highlight.latitude,
                    highlight.longitude,
                    highlight.locationNote,
                    highlight.position,
                    highlight.sourceName,
                    highlight.sourceUrl,
                    highlight.verifiedOn
            );
        }
    }
}
