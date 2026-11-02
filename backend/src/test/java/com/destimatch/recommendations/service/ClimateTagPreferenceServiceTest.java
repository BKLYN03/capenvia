package com.destimatch.recommendations.service;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class ClimateTagPreferenceServiceTest {

    private final ClimateTagPreferenceService service =
            new ClimateTagPreferenceService();

    @Test
    void shouldRewardColdDestinationWhenColdIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("froid", "culture", "city-break"),
                Set.of("froid", "culture", "city-break")
        );

        assertTrue(
                adjustment > 0,
                "Cold destination should be rewarded when cold climate is requested."
        );
    }

    @Test
    void shouldPenalizeWarmDestinationWhenColdIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("froid", "culture", "city-break"),
                Set.of("mediterraneen", "culture", "city-break")
        );

        assertTrue(
                adjustment <= -18,
                "Warm or Mediterranean destination should be strongly penalized when cold climate is requested."
        );
    }

    @Test
    void shouldPenalizeDestinationWithoutClimateMatchWhenColdIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("froid", "culture", "city-break"),
                Set.of("culture", "city-break")
        );

        assertTrue(
                adjustment <= -10,
                "Destination without matching cold climate should be meaningfully penalized when cold is requested."
        );
    }

    @Test
    void shouldRewardTropicalDestinationWhenTropicalIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("tropical", "plage"),
                Set.of("tropical", "plage")
        );

        assertTrue(adjustment > 0);
    }

    @Test
    void shouldNotAdjustWhenNoClimatePreferenceIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("culture", "city-break"),
                Set.of("mediterraneen", "culture", "city-break")
        );

        assertEquals(0, adjustment);
    }

    @Test
    void shouldDetectExplicitClimatePreference() {
        assertTrue(service.hasExplicitClimatePreference(Set.of("froid", "culture")));
        assertFalse(service.hasExplicitClimatePreference(Set.of("culture", "city-break")));
    }

    @Test
    void shouldDetectMatchingClimatePreference() {
        assertTrue(service.hasMatchingClimatePreference(
                Set.of("froid", "culture"),
                Set.of("froid", "city-break")
        ));

        assertFalse(service.hasMatchingClimatePreference(
                Set.of("froid", "culture"),
                Set.of("mediterraneen", "city-break")
        ));
    }

    @Test
    void shouldAcceptColdMonthlyClimateWhenColdIsRequestedEvenWithoutColdTag() {
        int adjustment = service.calculateAdjustment(
                Set.of("froid", "culture", "city-break"),
                Set.of("culture", "city-break"),
                BigDecimal.valueOf(3.0)
        );

        assertTrue(
                adjustment > 0,
                "Cold monthly climate should satisfy a cold preference even without an explicit cold tag."
        );
    }

    @Test
    void shouldStillPenalizeWarmMonthlyClimateWhenColdIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("froid", "culture", "city-break"),
                Set.of("culture", "city-break"),
                BigDecimal.valueOf(16.0)
        );

        assertTrue(
                adjustment < 0,
                "Warm monthly climate should not satisfy a cold preference."
        );
    }

    @Test
    void shouldAcceptSunnyMonthlyClimateWhenSunIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("soleil", "gastronomie"),
                Set.of("gastronomie"),
                BigDecimal.valueOf(24),
                BigDecimal.valueOf(35)
        );

        assertTrue(
                adjustment > 0,
                "Sunny monthly climate should satisfy a sun preference."
        );
    }

    @Test
    void shouldPenalizeRainyClimateWhenSunIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("soleil", "gastronomie"),
                Set.of("gastronomie"),
                BigDecimal.valueOf(24),
                BigDecimal.valueOf(180)
        );

        assertTrue(
                adjustment < 0,
                "Very rainy monthly climate should not satisfy a sun preference."
        );
    }

    @Test
    void shouldAcceptTropicalMonthlyClimateWhenTropicalIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("tropical", "plage"),
                Set.of("plage"),
                BigDecimal.valueOf(27),
                BigDecimal.valueOf(120)
        );

        assertTrue(
                adjustment > 0,
                "Hot monthly climate should satisfy a tropical preference."
        );
    }

    @Test
    void shouldAcceptTemperateMonthlyClimateWhenTemperateIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("tempere", "culture"),
                Set.of("culture"),
                BigDecimal.valueOf(18),
                BigDecimal.valueOf(60)
        );

        assertTrue(
                adjustment > 0,
                "Temperate monthly climate should satisfy a temperate preference."
        );
    }

    @Test
    void shouldAcceptHotDryMonthlyClimateWhenHotDryIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("chaud-sec", "aventure"),
                Set.of("aventure"),
                BigDecimal.valueOf(29),
                BigDecimal.valueOf(10)
        );

        assertTrue(
                adjustment > 0,
                "Hot and dry monthly climate should satisfy a hot dry preference."
        );
    }

    @Test
    void shouldAcceptHotHumidMonthlyClimateWhenHotHumidIsRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("chaud-humide", "nature"),
                Set.of("nature"),
                BigDecimal.valueOf(28),
                BigDecimal.valueOf(140)
        );

        assertTrue(
                adjustment > 0,
                "Hot and humid monthly climate should satisfy a hot humid preference."
        );
    }
}
