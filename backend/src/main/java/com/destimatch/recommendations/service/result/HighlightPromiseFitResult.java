package com.destimatch.recommendations.service.result;

import java.util.List;

public record HighlightPromiseFitResult(
        int score,
        List<String> reasons,
        List<String> tradeoffs
) {

    public static HighlightPromiseFitResult neutral() {
        return new HighlightPromiseFitResult(0, List.of(), List.of());
    }
}
