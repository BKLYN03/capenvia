package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.domain.DestinationBudgetProfile;
import com.destimatch.recommendations.service.result.TripBudgetFitResult;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class BudgetFitServiceTest {

    private final BudgetFitService service = new BudgetFitService();

    @Test
    void shouldRewardExactBudgetMatch() {
        assertEquals(8, service.calculateLevelFit("medium", "medium"));
        assertEquals(8, service.calculateLevelFit("low", "low"));
        assertEquals(8, service.calculateLevelFit("premium", "premium"));
    }

    @Test
    void shouldPenalizePremiumDestinationForLowBudget() {
        int fit = service.calculateLevelFit("low", "premium");

        assertTrue(
                fit < 0,
                "Premium destination should be penalized for low budget intent."
        );
    }

    @Test
    void shouldAcceptLowDestinationForMediumBudget() {
        int fit = service.calculateLevelFit("medium", "low");

        assertTrue(
                fit >= 5,
                "Low budget destination should remain acceptable for medium budget intent."
        );
    }

    @Test
    void shouldAcceptHighDestinationForMediumBudgetButNotOverRewardIt() {
        int fit = service.calculateLevelFit("medium", "high");

        assertEquals(
                4,
                fit,
                "High budget destination can be acceptable for medium budget, but should not be over-rewarded."
        );
    }

    @Test
    void shouldAcceptPremiumForHighBudget() {
        int fit = service.calculateLevelFit("high", "premium");

        assertTrue(
                fit >= 5,
                "Premium destination should be acceptable for high budget intent."
        );
    }

    @Test
    void shouldBoostDestinationWhenMatchingBudgetProfileExists() {
        Destination destination = destination("high");

        DestinationBudgetProfile mediumProfile = budgetProfile("medium");

        int fit = service.calculateDestinationFit(
                destination,
                "medium",
                List.of(mediumProfile)
        );

        assertTrue(
                fit >= 6,
                "Matching budget profile should improve destination fit even if general destination level is higher."
        );
    }

    @Test
    void shouldReduceFitWhenBudgetProfilesExistButNoneMatch() {
        Destination destination = destination("medium");

        int withoutProfiles = service.calculateDestinationFit(
                destination,
                "medium",
                List.of()
        );

        int withNonMatchingProfiles = service.calculateDestinationFit(
                destination,
                "medium",
                List.of(budgetProfile("premium"))
        );

        assertTrue(
                withNonMatchingProfiles < withoutProfiles,
                "Existing budget profiles without a match should reduce confidence in budget fit."
        );
    }

    @Test
    void countryLevelProfilesDoNotAffectCityRecommendations() {
        Destination destination = destination("medium");
        destination.averageDailyCost = BigDecimal.valueOf(50);
        destination.currencyCode = "EUR";
        DestinationBudgetProfile nationalProfile = budgetProfile("medium");
        nationalProfile.geographicScope = "country_or_territory";
        nationalProfile.typicalDailyCost = BigDecimal.valueOf(500);
        nationalProfile.currencyCode = "EUR";

        assertEquals(
                service.calculateDestinationFit(destination, "medium", List.of()),
                service.calculateDestinationFit(
                        destination,
                        "medium",
                        List.of(nationalProfile)
                )
        );

        TripBudgetFitResult result = service.calculateTripFit(
                destination,
                "medium",
                1,
                List.of(nationalProfile)
        );
        assertEquals(BigDecimal.valueOf(50).setScale(2), result.estimatedDailyCostEur());

        Destination premium = destination("premium");
        assertTrue(service.isMostlyExpensive(premium, List.of(nationalProfile)));
    }

    @Test
    void shouldDetectMostlyExpensiveDestinationWithoutAffordableProfiles() {
        Destination destination = destination("premium");

        boolean mostlyExpensive = service.isMostlyExpensive(
                destination,
                List.of(budgetProfile("high"), budgetProfile("premium"))
        );

        assertTrue(mostlyExpensive);
    }

    @Test
    void shouldNotDetectMostlyExpensiveDestinationWhenAffordableProfileExists() {
        Destination destination = destination("premium");

        boolean mostlyExpensive = service.isMostlyExpensive(
                destination,
                List.of(budgetProfile("medium"), budgetProfile("premium"))
        );

        assertFalse(mostlyExpensive);
    }

    @Test
    void shouldReturnNeutralFitWhenBudgetIsMissing() {
        assertEquals(0, service.calculateLevelFit(null, "medium"));
        assertEquals(0, service.calculateLevelFit("medium", null));
        assertEquals(0, service.calculateDestinationFit(null, "medium", List.of()));
    }

    private Destination destination(String budgetLevel) {
        Destination destination = new Destination();
        destination.budgetLevel = budgetLevel;
        return destination;
    }

    private DestinationBudgetProfile budgetProfile(String level) {
        DestinationBudgetProfile profile = new DestinationBudgetProfile();
        profile.level = level;
        return profile;
    }

    @Test
    void shouldAcceptModerateBudgetForShortStayWithMediumDailyCost() {
        Destination destination = destination("medium");
        DestinationBudgetProfile profile = budgetProfile("medium");
        profile.typicalDailyCost = BigDecimal.valueOf(120);
        profile.currencyCode = "EUR";

        TripBudgetFitResult result = service.calculateTripFit(
                destination,
                "medium",
                3,
                List.of(profile)
        );

        assertTrue(result.score() > 0);
        assertFalse(result.reasons().isEmpty());
        assertTrue(result.tradeoffs().isEmpty());
    }

    @Test
    void shouldPenalizeModerateBudgetForLongStayWithHighTotalCost() {
        Destination destination = destination("medium");
        DestinationBudgetProfile profile = budgetProfile("medium");
        profile.typicalDailyCost = BigDecimal.valueOf(170);
        profile.currencyCode = "EUR";

        TripBudgetFitResult result = service.calculateTripFit(
                destination,
                "medium",
                14,
                List.of(profile)
        );

        assertTrue(
                result.score() < 0,
                "A moderate budget should be penalized when total stay cost becomes high."
        );

        assertFalse(result.tradeoffs().isEmpty());
    }

    @Test
    void shouldRewardLowBudgetForLongAffordableStay() {
        Destination destination = destination("low");
        DestinationBudgetProfile profile = budgetProfile("low");
        profile.typicalDailyCost = BigDecimal.valueOf(40);
        profile.currencyCode = "EUR";

        TripBudgetFitResult result = service.calculateTripFit(
                destination,
                "low",
                10,
                List.of(profile)
        );

        assertTrue(result.score() > 0);
        assertFalse(result.reasons().isEmpty());
    }

    @Test
    void shouldPenalizeLowBudgetForExpensiveLongStay() {
        Destination destination = destination("high");
        DestinationBudgetProfile profile = budgetProfile("low");
        profile.typicalDailyCost = BigDecimal.valueOf(120);
        profile.currencyCode = "EUR";

        TripBudgetFitResult result = service.calculateTripFit(
                destination,
                "low",
                10,
                List.of(profile)
        );

        assertTrue(result.score() < 0);
        assertFalse(result.tradeoffs().isEmpty());
    }

    @Test
    void shouldUseDestinationAverageDailyCostWhenNoMatchingProfileExists() {
        Destination destination = destination("medium");
        destination.averageDailyCost = BigDecimal.valueOf(75);
        destination.currencyCode = "EUR";

        TripBudgetFitResult result = service.calculateTripFit(
                destination,
                "medium",
                7,
                List.of()
        );

        assertTrue(result.score() > 0);
        assertNotNull(result.estimatedStayCostEur());
    }

    @Test
    void shouldConvertForeignCurrencyToEurForTripBudget() {
        Destination destination = destination("medium");
        DestinationBudgetProfile profile = budgetProfile("medium");
        profile.typicalDailyCost = BigDecimal.valueOf(1500000);
        profile.currencyCode = "IDR";

        TripBudgetFitResult result = service.calculateTripFit(
                destination,
                "medium",
                10,
                List.of(profile)
        );

        assertTrue(result.score() > 0);
        assertNotNull(result.estimatedDailyCostEur());
        assertNotNull(result.estimatedStayCostEur());
    }
}
