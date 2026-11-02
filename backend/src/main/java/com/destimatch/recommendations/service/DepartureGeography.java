package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.api.dto.response.RecommendationResponse.GeographicContext;
import com.destimatch.tripintents.domain.TripIntent;
import java.util.Locale;

/** Presentation only: no transport provider, duration estimate or scoring adjustment. */
final class DepartureGeography {
    private DepartureGeography() {
    }

    static GeographicContext describe(Destination destination, TripIntent intent,
                                      boolean useDepartureCityOrigin) {
        var origin = DepartureOriginResolver.resolve(intent, useDepartureCityOrigin);
        String country = intent == null || intent.departureCountryCode == null
                ? "" : intent.departureCountryCode.trim().toUpperCase(Locale.ROOT);
        boolean supportedCountry = country.equals(origin.countryCode());
        boolean selectedCity = DepartureOriginResolver.usesSelectedCity(intent, useDepartureCityOrigin);
        String mode = !supportedCountry ? "default_reference"
                : !useDepartureCityOrigin ? "legacy_country_reference"
                : selectedCity ? "selected_city" : "country_reference";
        Integer distance = null;
        if (selectedCity && destination != null
                && valid(destination.latitude, 90) && valid(destination.longitude, 180)) {
            double lat = Math.toRadians(destination.latitude - origin.latitude());
            double lng = Math.toRadians(destination.longitude - origin.longitude());
            double h = Math.sin(lat / 2) * Math.sin(lat / 2)
                    + Math.cos(Math.toRadians(origin.latitude()))
                    * Math.cos(Math.toRadians(destination.latitude))
                    * Math.sin(lng / 2) * Math.sin(lng / 2);
            h = Math.max(0, Math.min(1, h));
            double km = 6_371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
            // An order of magnitude, rounded to 50 km; never a route length.
            distance = (int) (50 * Math.round(km / 50));
        }
        return new GeographicContext(mode, supportedCountry ? origin.countryCode() : null,
                selectedCity ? intent.departureCityName.trim() : null,
                selectedCity ? intent.departureCityRegionName : null, distance);
    }

    private static boolean valid(Double value, double limit) {
        return value != null && Double.isFinite(value) && Math.abs(value) <= limit;
    }
}
