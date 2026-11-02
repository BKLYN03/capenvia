package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.service.result.ReviewPromiseFitResult;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ReviewPromiseFitServiceTest {

    private final ReviewPromiseFitService service = new ReviewPromiseFitService();

    @Test
    void shouldRewardVibeSensitiveIntentWithStrongVibeSignals() {
        Destination destination = destinationWithSignals();
        destination.aiScoreVibe = BigDecimal.valueOf(82);

        ReviewPromiseFitResult result = service.calculate(
                destination,
                Set.of("calme", "culture"),
                "medium",
                "solo"
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Les avis confirment une ambiance favorable"));
    }

    @Test
    void shouldWarnWhenVibeSignalsAreWeakForVibeSensitiveIntent() {
        Destination destination = destinationWithSignals();
        destination.aiScoreVibe = BigDecimal.valueOf(35);

        ReviewPromiseFitResult result = service.calculate(
                destination,
                Set.of("festif"),
                "medium",
                "friends"
        );

        assertTrue(result.score() < 0);
        assertTrue(result.tradeoffs().contains("Ambiance moins confirmée par les avis"));
    }

    @Test
    void shouldRewardBudgetIntentWithStrongPriceSignals() {
        Destination destination = destinationWithSignals();
        destination.aiScorePrice = BigDecimal.valueOf(78);

        ReviewPromiseFitResult result = service.calculate(
                destination,
                Set.of("petit-budget"),
                "low",
                "solo"
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Les avis confirment un bon ressenti prix"));
    }

    @Test
    void shouldWarnBudgetIntentWithWeakPriceSignals() {
        Destination destination = destinationWithSignals();
        destination.aiScorePrice = BigDecimal.valueOf(30);

        ReviewPromiseFitResult result = service.calculate(
                destination,
                Set.of("budget-moyen"),
                "medium",
                "couple"
        );

        assertTrue(result.score() < 0);
        assertTrue(result.tradeoffs().contains("Prix perçu à surveiller dans les avis"));
    }

    @Test
    void shouldWarnFamilyWhenCleanlinessSignalsAreWeak() {
        Destination destination = destinationWithSignals();
        destination.aiScoreCleanliness = BigDecimal.valueOf(32);

        ReviewPromiseFitResult result = service.calculate(
                destination,
                Set.of("culture"),
                "medium",
                "family"
        );

        assertTrue(result.score() < 0);
        assertTrue(result.tradeoffs().contains("Propreté à vérifier selon les retours disponibles"));
    }

    @Test
    void shouldReturnNeutralWithoutAnalyzedReviewSignals() {
        Destination destination = new Destination();
        destination.aiSignalsReviewCount = 0;
        destination.aiScoreVibe = BigDecimal.valueOf(90);
        destination.aiScorePrice = BigDecimal.valueOf(90);
        destination.aiScoreCleanliness = BigDecimal.valueOf(90);

        ReviewPromiseFitResult result = service.calculate(
                destination,
                Set.of("calme"),
                "medium",
                "solo"
        );

        assertEquals(0, result.score());
        assertTrue(result.reasons().isEmpty());
        assertTrue(result.tradeoffs().isEmpty());
    }

    private Destination destinationWithSignals() {
        Destination destination = new Destination();
        destination.aiSignalsReviewCount = 8;
        destination.aiScoreVibe = BigDecimal.valueOf(50);
        destination.aiScorePrice = BigDecimal.valueOf(50);
        destination.aiScoreCleanliness = BigDecimal.valueOf(50);
        return destination;
    }
}
