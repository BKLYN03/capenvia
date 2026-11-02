package com.destimatch.reviews.service.ai;

import java.util.UUID;

public record ReviewAIInput(
        UUID reviewId,
        String content,
        String promptVersion
) {
}
