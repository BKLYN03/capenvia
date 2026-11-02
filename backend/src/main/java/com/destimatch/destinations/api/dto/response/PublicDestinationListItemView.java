package com.destimatch.destinations.api.dto.response;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.domain.DestinationTag;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record PublicDestinationListItemView(
        UUID id,
        String name,
        String slug,
        String countryName,
        String city,
        String continent,
        BigDecimal averageDailyCost,
        String budgetLevel,
        String shortTagline,
        String heroImageUrl,
        String bestPeriod,
        String currencyCode,
        String safetyLevel,
        BigDecimal aiScoreCleanliness,
        BigDecimal aiScorePrice,
        BigDecimal aiScoreVibe,
        Integer aiSignalsReviewCount,
        List<TagView> tags
) {

    public static PublicDestinationListItemView from(
            Destination destination,
            List<DestinationTag> destinationTags
    ) {
        return new PublicDestinationListItemView(
                destination.id,
                destination.canonicalName,
                destination.slug,
                destination.countryName,
                destination.city,
                destination.continent,
                destination.averageDailyCost,
                destination.budgetLevel,
                destination.shortTagline,
                destination.heroImageUrl,
                destination.bestPeriod,
                destination.currencyCode,
                destination.safetyLevel,
                destination.aiScoreCleanliness,
                destination.aiScorePrice,
                destination.aiScoreVibe,
                destination.aiSignalsReviewCount,
                destinationTags.stream()
                        .map(TagView::from)
                        .toList()
        );
    }

    public record TagView(
            UUID id,
            String name,
            String slug,
            String category,
            String description
    ) {
        public static TagView from(DestinationTag destinationTag) {
            return new TagView(
                    destinationTag.tag.id,
                    destinationTag.tag.name,
                    destinationTag.tag.slug,
                    destinationTag.tag.category,
                    destinationTag.tag.description
            );
        }
    }
}
