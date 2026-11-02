package com.destimatch.recommendations.service;

import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class ActivityPreferenceServiceTest {

    private final ActivityPreferenceService service = new ActivityPreferenceService();

    @Test
    void shouldStronglyRewardNatureFaunaExactMatch() {
        int adjustment = service.calculateAdjustment(
                Set.of("nature-faune", "culture"),
                Set.of("nature-faune", "randonnee", "photographie")
        );

        assertTrue(adjustment > 0);
        assertEquals(8, adjustment);
    }

    @Test
    void shouldRewardRelatedNatureSignals() {
        int adjustment = service.calculateAdjustment(
                Set.of("nature-faune", "culture"),
                Set.of("randonnee", "aventure", "photographie")
        );

        assertTrue(
                adjustment > 0,
                "Related outdoor tags should partially satisfy a nature and fauna preference."
        );
    }

    @Test
    void shouldPenalizeDestinationWithoutNatureSignals() {
        int adjustment = service.calculateAdjustment(
                Set.of("nature-faune", "culture"),
                Set.of("culture", "city-break", "gastronomie")
        );

        assertTrue(
                adjustment < 0,
                "Destination without nature signals should be penalized when nature and fauna is requested."
        );
    }

    @Test
    void shouldNotAdjustWhenNatureFaunaIsNotRequested() {
        int adjustment = service.calculateAdjustment(
                Set.of("culture", "city-break"),
                Set.of("culture", "city-break")
        );

        assertEquals(0, adjustment);
    }

    @Test
    void shouldDetectNatureSignal() {
        assertTrue(service.hasNatureSignal(Set.of("randonnee")));
        assertTrue(service.hasNatureSignal(Set.of("nature-faune")));
        assertFalse(service.hasNatureSignal(Set.of("culture", "city-break")));
    }
}
