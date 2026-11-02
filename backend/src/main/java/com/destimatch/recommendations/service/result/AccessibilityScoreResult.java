package com.destimatch.recommendations.service.result;

import java.util.List;

public record AccessibilityScoreResult(
        int score,
        List<String> reasons,
        List<String> tradeoffs
) {
    public static AccessibilityScoreResult empty() {
        return new AccessibilityScoreResult(0, List.of(), List.of());
    }
}
