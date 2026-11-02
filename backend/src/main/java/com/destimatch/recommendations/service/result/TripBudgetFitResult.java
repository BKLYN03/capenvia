package com.destimatch.recommendations.service.result;

import java.math.BigDecimal;
import java.util.List;

public record TripBudgetFitResult(
        int score,
        BigDecimal estimatedDailyCostEur,
        BigDecimal estimatedStayCostEur,
        List<String> reasons,
        List<String> tradeoffs
) {
    public static TripBudgetFitResult empty() {
        return new TripBudgetFitResult(
                0,
                null,
                null,
                List.of(),
                List.of()
        );
    }
}
