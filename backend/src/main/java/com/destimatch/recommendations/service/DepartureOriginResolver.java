package com.destimatch.recommendations.service;

import com.destimatch.tripintents.domain.TripIntent;
import java.util.Locale;
import java.util.Map;

final class DepartureOriginResolver {
    private static final Map<String, Origin> COUNTRIES = Map.of(
            "FR", new Origin("FR", "Europe", 48.8566, 2.3522),
            "BE", new Origin("BE", "Europe", 50.8503, 4.3517),
            "CH", new Origin("CH", "Europe", 46.2044, 6.1432),
            "CA", new Origin("CA", "North America", 45.5017, -73.5673),
            "US", new Origin("US", "North America", 40.7128, -74.0060),
            "MA", new Origin("MA", "Africa", 33.5731, -7.5898)
    );

    private DepartureOriginResolver() {
    }

    static Origin resolve(TripIntent intent, boolean useDepartureCityOrigin) {
        String country = intent == null || intent.departureCountryCode == null
                ? "" : intent.departureCountryCode.trim().toUpperCase(Locale.ROOT);
        Origin reference = COUNTRIES.get(country);
        if (reference == null) {
            return COUNTRIES.get("FR");
        }
        if (!usesSelectedCity(intent, useDepartureCityOrigin)) {
            return reference;
        }
        // Snapshot valide a la creation : aucun GPS, catalogue ou appel reseau ici.
        return new Origin(reference.countryCode(), reference.continent(),
                intent.departureCityLatitude, intent.departureCityLongitude);
    }

    static boolean usesSelectedCity(TripIntent intent, boolean useDepartureCityOrigin) {
        return useDepartureCityOrigin && intent != null
                && intent.departureCountryCode != null
                && COUNTRIES.containsKey(intent.departureCountryCode.trim().toUpperCase(Locale.ROOT))
                && hasValidCitySnapshot(intent);
    }

    private static boolean hasValidCitySnapshot(TripIntent intent) {
        return intent.departureCityId != null
                && intent.departureCityId > 0
                && intent.departureCityId <= 9_007_199_254_740_991L
                && intent.departureCityName != null
                && !intent.departureCityName.isBlank()
                && validCoordinate(intent.departureCityLatitude, 90)
                && validCoordinate(intent.departureCityLongitude, 180);
    }

    private static boolean validCoordinate(Double value, double limit) {
        return value != null && Double.isFinite(value)
                && value >= -limit && value <= limit;
    }

    record Origin(String countryCode, String continent, double latitude, double longitude) {
    }
}
