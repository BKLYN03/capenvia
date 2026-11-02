package com.destimatch.context.api.dto.response;

public record ContextEnrichmentResponse(
        String status,
        int enrichedDestinations,
        int enrichedMonthlyContexts
) {
}
