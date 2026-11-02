package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.domain.DestinationBudgetProfile;
import com.destimatch.recommendations.service.result.TripBudgetFitResult;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class BudgetFitProfileCompatibilityRegressionTest {

    private final BudgetFitService service = new BudgetFitService();

    @Test
    void matchingProfileDoesNotTurnNegativeLevelFitIntoBonus() {
        assertEquals(-2, fit("low", "high"));
        assertEquals(-4, fit("low", "premium"));
        assertEquals(-2, fit("medium", "premium"));
        assertEquals(-1, fit("premium", "low"));
    }

    @Test
    void allLevelPairsKeepTheirExpectedCompatibility() {
        String[] levels = {"low", "medium", "high", "premium"};
        int[][] expected = {
                {10, 6, -2, -4},
                {7, 10, 6, -2},
                {4, 7, 10, 7},
                {-1, 4, 8, 10}
        };

        for (int intent = 0; intent < levels.length; intent++) {
            for (int destination = 0; destination < levels.length; destination++) {
                assertEquals(
                        expected[intent][destination],
                        fit(levels[intent], levels[destination]),
                        levels[intent] + " intent / " + levels[destination] + " destination"
                );
            }
        }
    }

    @Test
    void unrelatedProfileDoesNotEraseNegativeLevelFit() {
        assertEquals(-2, service.calculateDestinationFit(
                destination("high", "100", "EUR"),
                "low",
                List.of(profile("medium", "100", "EUR"))
        ));
    }

    @Test
    void missingProfilesKeepTheLevelFit() {
        Destination expensive = destination("high", "100", "EUR");
        assertEquals(-2, service.calculateDestinationFit(expensive, "low", List.of()));
        assertEquals(-2, service.calculateDestinationFit(expensive, "low", null));
        assertEquals(8, service.calculateDestinationFit(
                destination("low", "40", "EUR"), "low", List.of()
        ));
    }

    @Test
    void nonNegativeFitStillAccountsForAMissingMatchingProfile() {
        assertEquals(2, service.calculateDestinationFit(
                destination("medium", "70", "EUR"),
                "low",
                List.of(profile("medium", "70", "EUR"))
        ));
    }

    @Test
    void nullInputsRemainNeutral() {
        assertEquals(0, service.calculateDestinationFit(null, "low", List.of()));
        assertEquals(0, service.calculateDestinationFit(
                destination("low", "40", "EUR"), null, List.of()
        ));
    }

    @Test
    void reykjavikTripCostAndWarningRemainUnchanged() {
        TripBudgetFitResult result = service.calculateTripFit(
                destination("high", "26000", "ISK"),
                "low", 5,
                List.of(profile("low", "24000", "ISK"))
        );

        assertEquals(-4, result.score());
        assertTrue(result.reasons().isEmpty());
        assertTrue(result.tradeoffs().stream().anyMatch(text -> text.contains("804 €")));
    }

    @Test
    void bergenTripCostAndWarningRemainUnchanged() {
        TripBudgetFitResult result = service.calculateTripFit(
                destination("high", "1600", "NOK"),
                "low", 5,
                List.of(profile("low", "1120", "NOK"))
        );

        assertEquals(-4, result.score());
        assertTrue(result.tradeoffs().stream().anyMatch(text -> text.contains("482 €")));
    }

    @Test
    void affordableTripStillReceivesPositiveFit() {
        TripBudgetFitResult result = service.calculateTripFit(
                destination("low", "50", "EUR"),
                "low", 5,
                List.of(profile("low", "40", "EUR"))
        );

        assertEquals(6, result.score());
        assertTrue(result.tradeoffs().isEmpty());
    }

    private int fit(String intentLevel, String destinationLevel) {
        return service.calculateDestinationFit(
                destination(destinationLevel, "100", "EUR"),
                intentLevel,
                List.of(profile(intentLevel, "80", "EUR"))
        );
    }

    private static Destination destination(String level, String dailyCost, String currency) {
        Destination destination = new Destination();
        destination.budgetLevel = level;
        destination.averageDailyCost = new BigDecimal(dailyCost);
        destination.currencyCode = currency;
        return destination;
    }

    private static DestinationBudgetProfile profile(String level, String dailyCost, String currency) {
        DestinationBudgetProfile profile = new DestinationBudgetProfile();
        profile.level = level;
        profile.typicalDailyCost = new BigDecimal(dailyCost);
        profile.currencyCode = currency;
        return profile;
    }

}
