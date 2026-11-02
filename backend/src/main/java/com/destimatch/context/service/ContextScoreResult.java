package com.destimatch.context.service;

import java.math.BigDecimal;
import java.util.List;

public record ContextScoreResult(
        int score,
        boolean hardExcluded,
        List<String> reasons,
        Integer month,
        BigDecimal climateAvgTempC,
        BigDecimal climatePrecipitationMm,
        String crowdLevel
) {
    public static ContextScoreResult empty() {
        return new ContextScoreResult(0, false, List.of(), null, null, null, null);
    }
}
