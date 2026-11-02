package com.destimatch.reviews.service.ai;

import java.util.List;

public record ReviewAIResult(
        String language,
        String cleanlinessSentiment,
        String priceSentiment,
        String vibeSentiment,
        List<String> keywords,
        int confidenceScore
) {
}
