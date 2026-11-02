package com.destimatch.recommendations.api.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record RecommendationRequest(
        @NotNull
        UUID tripIntentId
) {
}
