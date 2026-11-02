package com.destimatch.recommendations.service.result;

import java.util.List;

public record WeatherActivityFitResult(
        int score,
        List<String> reasons,
        List<String> tradeoffs
) {

    public static WeatherActivityFitResult neutral() {
        return new WeatherActivityFitResult(0, List.of(), List.of());
    }
}
