package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.service.result.TripDurationFitResult;
import com.destimatch.tripintents.domain.TripIntent;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class TripDurationFitServiceTest {

    private final TripDurationFitService service = new TripDurationFitService();

    @Test
    void shouldRewardEuropeanCityBreakForShortTripFromFrance() {
        TripIntent intent = tripIntent("FR", "solo", 3);
        Destination porto = destination("PT", "Europe", 41.1579, -8.6291);

        TripDurationFitResult result = service.calculate(
                porto,
                intent,
                Set.of("city-break", "culture", "gastronomie")
        );

        assertTrue(result.score() > 0);
        assertFalse(result.reasons().isEmpty());
        assertTrue(result.tradeoffs().isEmpty());
    }

    @Test
    void shouldStronglyPenalizeLongHaulForThreeDayTripFromFrance() {
        TripIntent intent = tripIntent("FR", "solo", 3);
        Destination bali = destination("ID", "Asia", -8.3405, 115.0920);

        TripDurationFitResult result = service.calculate(
                bali,
                intent,
                Set.of("plage", "tropical")
        );

        assertTrue(
                result.score() <= -12,
                "Very long-haul destination should be strongly penalized for a 3-day trip."
        );

        assertFalse(result.tradeoffs().isEmpty());
    }

    @Test
    void shouldAcceptLongHaulBetterForLongTrip() {
        TripIntent intent = tripIntent("FR", "solo", 12);
        Destination bali = destination("ID", "Asia", -8.3405, 115.0920);

        TripDurationFitResult result = service.calculate(
                bali,
                intent,
                Set.of("plage", "nature", "aventure")
        );

        assertTrue(
                result.score() > 0,
                "Long-haul destination should become coherent for a long trip."
        );

        assertFalse(result.reasons().isEmpty());
    }

    @Test
    void shouldPenalizePureCityBreakForLongTrip() {
        TripIntent intent = tripIntent("FR", "solo", 14);
        Destination porto = destination("PT", "Europe", 41.1579, -8.6291);

        TripDurationFitResult result = service.calculate(
                porto,
                intent,
                Set.of("city-break", "culture", "gastronomie")
        );

        assertTrue(
                result.score() <= 0,
                "Pure city break should not be strongly rewarded for a long trip."
        );

        assertFalse(result.tradeoffs().isEmpty());
    }

    @Test
    void shouldPenalizeLongHaulFamilyTripForOneWeek() {
        TripIntent intent = tripIntent("FR", "family", 7);
        Destination tokyo = destination("JP", "Asia", 35.6762, 139.6503);

        TripDurationFitResult result = service.calculate(
                tokyo,
                intent,
                Set.of("culture", "gastronomie", "city-break")
        );

        assertTrue(
                result.score() < 0,
                "Long-haul family trip for one week should be penalized."
        );

        assertTrue(
                result.tradeoffs().stream().anyMatch(tradeoff ->
                        tradeoff.toLowerCase().contains("famille")
                                || tradeoff.toLowerCase().contains("longue distance")
                                || tradeoff.toLowerCase().contains("destination lointaine")
                )
        );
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
