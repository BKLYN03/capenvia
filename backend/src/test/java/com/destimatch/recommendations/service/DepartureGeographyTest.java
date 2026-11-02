package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.api.dto.response.RecommendationResponse;
import com.destimatch.tripintents.domain.TripIntent;
import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class DepartureGeographyTest {
    private TripIntent city() {
        var i = new TripIntent();
        i.departureCountryCode = "CA";
        i.departureCityId = 6173331L;
        i.departureCityName = "Vancouver";
        i.departureCityRegionName = "British Columbia";
        i.departureCityLatitude = 49.24966;
        i.departureCityLongitude = -123.11934;
        return i;
    }

    private Destination porto() {
        var d = new Destination();
        d.latitude = 41.14961;
        d.longitude = -8.61099;
        return d;
    }

    @Test void selectedCityUsesSnapshotAndRoundedDistance() {
        var g = DepartureGeography.describe(porto(), city(), true);
        assertEquals("selected_city", g.originMode());
        assertEquals("CA", g.countryCode());
        assertEquals("Vancouver", g.cityName());
        assertEquals("British Columbia", g.regionName());
        assertEquals(8_100, g.approximateDistanceKm().intValue());
        assertEquals(0, g.approximateDistanceKm() % 50);
    }

    @Test void countryOnlyDoesNotExposeProxyCityOrDistance() {
        var i = new TripIntent(); i.departureCountryCode = "CA";
        var g = DepartureGeography.describe(porto(), i, true);
        assertEquals("country_reference", g.originMode());
        assertEquals("CA", g.countryCode());
        assertNull(g.cityName()); assertNull(g.regionName()); assertNull(g.approximateDistanceKm());
    }

    @Test void historicalModeNeverUsesSelectedCityDistance() {
        var g = DepartureGeography.describe(porto(), city(), false);
        assertEquals("legacy_country_reference", g.originMode());
        assertNull(g.cityName()); assertNull(g.regionName()); assertNull(g.approximateDistanceKm());
    }

    @Test void normalizedSupportedCountryKeepsCity() {
        var i = city(); i.departureCountryCode = " ca ";
        assertEquals("selected_city", DepartureGeography.describe(porto(), i, true).originMode());
    }

    @Test void unknownCountryNeverAdvertisesFallbackAsSelectedCity() {
        var i = city(); i.departureCountryCode = "DE";
        var g = DepartureGeography.describe(porto(), i, true);
        assertEquals("default_reference", g.originMode());
        assertNull(g.countryCode()); assertNull(g.cityName()); assertNull(g.approximateDistanceKm());
    }

    @Test void absentOriginUsesExplicitDefaultMode() {
        var g = DepartureGeography.describe(porto(), null, true);
        assertEquals("default_reference", g.originMode());
        assertNull(g.countryCode()); assertNull(g.approximateDistanceKm());
    }

    @Test void invalidCitySnapshotFallsBackWithoutDistance() {
        for (int n = 0; n < 7; n++) {
            var i = city();
            switch (n) {
                case 0 -> i.departureCityId = null;
                case 1 -> i.departureCityId = 0L;
                case 2 -> i.departureCityName = " ";
                case 3 -> i.departureCityLatitude = null;
                case 4 -> i.departureCityLongitude = Double.NaN;
                case 5 -> i.departureCityLatitude = 91.0;
                case 6 -> i.departureCityId = 9_007_199_254_740_992L;
            }
            var g = DepartureGeography.describe(porto(), i, true);
            assertEquals("country_reference", g.originMode());
            assertNull(g.cityName()); assertNull(g.approximateDistanceKm());
        }
    }

    @Test void missingOrInvalidDestinationKeepsOriginButNotDistance() {
        for (int n = 0; n < 5; n++) {
            var d = porto();
            switch (n) {
                case 0 -> d = null;
                case 1 -> d.latitude = null;
                case 2 -> d.longitude = Double.POSITIVE_INFINITY;
                case 3 -> d.latitude = -91.0;
                case 4 -> d.longitude = 181.0;
            }
            var g = DepartureGeography.describe(d, city(), true);
            assertEquals("selected_city", g.originMode());
            assertEquals("Vancouver", g.cityName()); assertNull(g.approximateDistanceKm());
        }
    }

    @Test void nearbyDistanceCanBeZeroWithoutMeaningZeroTravel() {
        var i = city(); var d = porto();
        d.latitude = i.departureCityLatitude; d.longitude = i.departureCityLongitude;
        assertEquals(0, DepartureGeography.describe(d, i, true).approximateDistanceKm().intValue());
    }

    @Test void antipodalCoordinatesStayFinite() {
        var i = city(); i.departureCityLatitude = 0.0; i.departureCityLongitude = 0.0;
        var d = porto(); d.latitude = 0.0; d.longitude = 180.0;
        assertEquals(20_000, DepartureGeography.describe(d, i, true).approximateDistanceKm().intValue());
    }

    @Test void regionIsOptional() {
        var i = city(); i.departureCityRegionName = null;
        var g = DepartureGeography.describe(porto(), i, true);
        assertEquals("selected_city", g.originMode()); assertNull(g.regionName());
    }

    @Test void previousSummaryConstructorRemainsCompatible() {
        var s = new RecommendationResponse.AccessibilitySummary("neutral", "Label", "Description", List.of());
        assertNull(s.geographicContext()); assertEquals("Description", s.description());
    }
}
