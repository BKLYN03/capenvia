package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.service.result.AccessibilityScoreResult;
import com.destimatch.tripintents.domain.TripIntent;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AccessibilityScoreServiceTest {

    private final AccessibilityScoreService service = new AccessibilityScoreService();

    @Test
    void shouldRewardEuropeanDestinationForShortTripFromFrance() {
        TripIntent intent = tripIntent("FR", "solo", 5);
        Destination porto = destination(
                "PT",
                "Europe",
                41.1579,
                -8.6291
        );

        AccessibilityScoreResult result = service.calculate(porto, intent);

        assertTrue(
                result.score() > 0,
                "A European destination from France for a 5-day trip should receive a positive accessibility score."
        );

        assertFalse(
                result.reasons().isEmpty(),
                "A positive accessibility result should provide at least one reason."
        );

        assertTrue(
                result.tradeoffs().isEmpty(),
                "A coherent European trip should not produce transport tradeoffs."
        );
    }

    @Test
    void shouldPenalizeVeryLongDistanceForShortTripFromFrance() {
        TripIntent intent = tripIntent("FR", "solo", 3);
        Destination taipei = destination(
                "TW",
                "Asia",
                25.0330,
                121.5654
        );

        AccessibilityScoreResult result = service.calculate(taipei, intent);

        assertTrue(
                result.score() < 0,
                "A very long-distance destination for a 3-day trip should be penalized."
        );

        assertFalse(
                result.tradeoffs().isEmpty(),
                "A long-distance short trip should expose a transport tradeoff."
        );
    }

    @Test
    void shouldPenalizeLongDistanceFamilyTrip() {
        TripIntent intent = tripIntent("FR", "family", 7);
        Destination rio = destination(
                "BR",
                "South America",
                -22.9068,
                -43.1729
        );

        AccessibilityScoreResult result = service.calculate(rio, intent);

        assertTrue(
                result.score() < 0,
                "A long-distance family trip should be penalized."
        );

        assertTrue(
                result.tradeoffs().stream().anyMatch(
                        tradeoff -> tradeoff.toLowerCase().contains("famille")
                                || tradeoff.toLowerCase().contains("lointaine")
                                || tradeoff.toLowerCase().contains("transport")
                ),
                "A long-distance family trip should mention family, distance or transport in tradeoffs."
        );
    }

    @Test
    void shouldUseDepartureCountryAndNotHardcodeFrance() {
        TripIntent intentFromCanada = tripIntent("CA", "solo", 5);
        Destination porto = destination(
                "PT",
                "Europe",
                41.1579,
                -8.6291
        );

        AccessibilityScoreResult result = service.calculate(porto, intentFromCanada);

        assertTrue(
                result.score() <= 0,
                "Europe from Canada for a 5-day trip should not receive the same positive accessibility bonus as Europe from France."
        );

        assertFalse(
                result.tradeoffs().isEmpty(),
                "A transatlantic trip from Canada to Europe should expose a transport tradeoff."
        );
    }

    @Test
    void shouldFallbackToFranceWhenDepartureCountryIsMissing() {
        TripIntent intent = tripIntent(null, "solo", 5);
        Destination porto = destination(
                "PT",
                "Europe",
                41.1579,
                -8.6291
        );

        AccessibilityScoreResult result = service.calculate(porto, intent);

        assertTrue(
                result.score() > 0,
                "Missing departure country should fallback to France and reward accessible European destinations."
        );
    }

    @Test
    void shouldReturnEmptyWhenDestinationCoordinatesAreMissing() {
        TripIntent intent = tripIntent("FR", "solo", 5);

        Destination destination = new Destination();
        destination.countryCode = "PT";
        destination.continent = "Europe";
        destination.latitude = null;
        destination.longitude = null;

        AccessibilityScoreResult result = service.calculate(destination, intent);

        assertEquals(0, result.score());
        assertTrue(result.reasons().isEmpty());
        assertTrue(result.tradeoffs().isEmpty());
    }

    private TripIntent tripIntent(
            String departureCountryCode,
            String travelerType,
            Integer durationDays
    ) {
        TripIntent intent = new TripIntent();
        intent.departureCountryCode = departureCountryCode;
        intent.travelerType = travelerType;
        intent.durationDays = durationDays;
        return intent;
    }

    private Destination destination(
            String countryCode,
            String continent,
            Double latitude,
            Double longitude
    ) {
        Destination destination = new Destination();
        destination.countryCode = countryCode;
        destination.continent = continent;
        destination.latitude = latitude;
        destination.longitude = longitude;
        return destination;
    }
}
