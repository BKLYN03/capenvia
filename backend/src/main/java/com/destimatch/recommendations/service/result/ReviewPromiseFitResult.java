package com.destimatch.recommendations.service.result;

import java.util.List;

public record ReviewPromiseFitResult(
        int score,
        List<String> reasons,
        List<String> tradeoffs
) {

    public static ReviewPromiseFitResult neutral() {
        return new ReviewPromiseFitResult(0, List.of(), List.of());
    }
}
