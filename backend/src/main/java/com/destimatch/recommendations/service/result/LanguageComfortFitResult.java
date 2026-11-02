package com.destimatch.recommendations.service.result;

import java.util.List;

public record LanguageComfortFitResult(
        int score,
        List<String> reasons,
        List<String> tradeoffs
) {

    public static LanguageComfortFitResult neutral() {
        return new LanguageComfortFitResult(0, List.of(), List.of());
    }
}
