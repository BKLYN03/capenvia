package com.destimatch.recommendations.service.result;

import java.util.List;

public record TripDurationFitResult(
        int score,
        List<String> reasons,
        List<String> tradeoffs
) {
    public static TripDurationFitResult empty() {
        return new TripDurationFitResult(0, List.of(), List.of());
    }
}
