package com.destimatch.recommendations.service.result;

import java.util.List;

public record CrowdRhythmFitResult(
        int score,
        List<String> reasons,
        List<String> tradeoffs
) {

    public static CrowdRhythmFitResult neutral() {
        return new CrowdRhythmFitResult(0, List.of(), List.of());
    }
}
