package com.destimatch.recommendations.service;

import com.destimatch.recommendations.service.result.CrowdRhythmFitResult;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CrowdRhythmFitServiceTest {

    private final CrowdRhythmFitService service = new CrowdRhythmFitService();

    @Test
    void shouldRewardCalmIntentWithLowCrowd() {
        CrowdRhythmFitResult result = service.calculate(
                Set.of("calme"),
                null,
                "solo",
                "low"
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Affluence cohérente avec une envie de calme"));
        assertTrue(result.tradeoffs().isEmpty());
    }

    @Test
    void shouldPenalizeCalmIntentWithHighCrowd() {
        CrowdRhythmFitResult result = service.calculate(
                Set.of("calme"),
                null,
                "couple",
                "high"
        );

        assertTrue(result.score() < 0);
        assertTrue(result.tradeoffs().contains("Forte affluence à anticiper pour une envie de calme"));
    }

    @Test
    void shouldRewardFestiveIntentWithHighCrowd() {
        CrowdRhythmFitResult result = service.calculate(
                Set.of("festif"),
                null,
                "friends",
                "high"
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Période vivante, adaptée à une recherche animée"));
    }

    @Test
    void shouldRewardCityBreakWithMediumCrowd() {
        CrowdRhythmFitResult result = service.calculate(
                Set.of("city-break"),
                "city-break",
                "solo",
                "medium"
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Affluence modérée, bon compromis pour explorer la ville"));
    }

    @Test
    void shouldPenalizeFamilyTripWithHighCrowd() {
        CrowdRhythmFitResult result = service.calculate(
                Set.of("culture"),
                null,
                "family",
                "high"
        );

        assertTrue(result.score() < 0);
        assertTrue(result.tradeoffs().contains("Période touristique chargée pour un voyage en famille"));
    }

    @Test
    void shouldReturnNeutralWithoutCrowdLevel() {
        CrowdRhythmFitResult result = service.calculate(
                Set.of("calme"),
                null,
                "solo",
                null
        );

        assertEquals(0, result.score());
        assertTrue(result.reasons().isEmpty());
        assertTrue(result.tradeoffs().isEmpty());
    }
}
