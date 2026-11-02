package com.destimatch.destinations.api.dto.response;

import com.destimatch.destinations.domain.DestinationTag;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record DestinationTagResponse(
        UUID destinationId,
        UUID tagId,
        String tagName,
        String tagSlug,
        String tagCategory,
        String source,
        BigDecimal confidence,
        BigDecimal weight,
        LocalDateTime createdAt
) {
    public static DestinationTagResponse from(DestinationTag destinationTag) {
        return new DestinationTagResponse(
                destinationTag.id.destinationId,
                destinationTag.id.tagId,
                destinationTag.tag.name,
                destinationTag.tag.slug,
                destinationTag.tag.category,
                destinationTag.id.source,
                destinationTag.confidence,
                destinationTag.weight,
                destinationTag.createdAt
        );
    }
}
