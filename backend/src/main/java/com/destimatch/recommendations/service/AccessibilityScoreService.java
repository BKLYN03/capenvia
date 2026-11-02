package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.service.result.AccessibilityScoreResult;
import com.destimatch.tripintents.domain.TripIntent;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.ArrayList;
import java.util.List;

@ApplicationScoped
public class AccessibilityScoreService {

    public AccessibilityScoreResult calculate(
            Destination destination,
            TripIntent tripIntent
    ) {
        return calculate(destination, tripIntent, true);
    }

    public AccessibilityScoreResult calculate(
            Destination destination,
            TripIntent tripIntent,
            boolean useDepartureCityOrigin
    ) {
        if (destination == null || tripIntent == null) {
            return AccessibilityScoreResult.empty();
        }

        DepartureOriginResolver.Origin origin =
                DepartureOriginResolver.resolve(tripIntent, useDepartureCityOrigin);

        if (origin == null) {
            return AccessibilityScoreResult.empty();
        }

        if (destination.latitude == null || destination.longitude == null) {
            return AccessibilityScoreResult.empty();
        }

        int durationDays = tripIntent.durationDays != null
                ? tripIntent.durationDays
                : 7;

        double distanceKm = calculateDistanceKm(
                origin.latitude(),
                origin.longitude(),
                destination.latitude,
                destination.longitude
        );

        boolean sameCountry = origin.countryCode().equalsIgnoreCase(destination.countryCode);
        boolean sameContinent = origin.continent().equalsIgnoreCase(destination.continent);

        boolean shortStay = durationDays <= 4;
        boolean mediumStay = durationDays <= 8;
        boolean familyTrip = "family".equals(tripIntent.travelerType);

        int score = 0;
        List<String> reasons = new ArrayList<>();
        List<String> tradeoffs = new ArrayList<>();

        if (sameCountry) {
            score += 4;
            reasons.add("Destination très accessible depuis votre pays de départ");
        } else if (shortStay) {
            if (sameContinent && distanceKm <= 1_500) {
                score += 3;
                reasons.add("Distance cohérente pour un court séjour");
            } else if (sameContinent && distanceKm <= 3_000) {
                score += 1;
                reasons.add("Destination envisageable pour un court séjour, transport à vérifier");
            } else {
                score -= 6;
                tradeoffs.add("Destination lointaine pour un court séjour : transport à vérifier séparément");
            }
        } else if (mediumStay) {
            if (sameContinent && distanceKm <= 2_500) {
                score += 3;
                reasons.add("Accessibilité cohérente pour une semaine de voyage");
            } else if (sameContinent) {
                score += 1;
                reasons.add("Distance raisonnable pour la durée envisagée");
            } else if (distanceKm <= 6_000) {
                score -= 1;
                tradeoffs.add("Transport aller-retour à vérifier pour confirmer le budget total");
            } else {
                score -= 3;
                tradeoffs.add("Destination lointaine : transport à anticiper dans le budget total");
            }
        } else {
            if (sameContinent) {
                score += 1;
                reasons.add("Accessibilité correcte pour un séjour long");
            } else if (distanceKm > 8_000) {
                score -= 1;
                tradeoffs.add("Long-courrier à prévoir, acceptable surtout pour un séjour long");
            }
        }

        if (familyTrip && distanceKm > 6_000) {
            score -= 2;
            tradeoffs.add("Accessibilité moins évidente pour un voyage en famille");
        }

        if (distanceKm > 10_000 && durationDays <= 8) {
            score -= 2;
            tradeoffs.add("Très longue distance pour la durée prévue");
        }

        return new AccessibilityScoreResult(
                Math.clamp(score, -8, 4),
                reasons.stream().distinct().limit(2).toList(),
                tradeoffs.stream().distinct().limit(2).toList()
        );
    }

    private double calculateDistanceKm(
            double originLatitude,
            double originLongitude,
            double destinationLatitude,
            double destinationLongitude
    ) {
        double earthRadiusKm = 6_371;

        double latitudeDistance = Math.toRadians(destinationLatitude - originLatitude);
        double longitudeDistance = Math.toRadians(destinationLongitude - originLongitude);

        double originLatitudeRadians = Math.toRadians(originLatitude);
        double destinationLatitudeRadians = Math.toRadians(destinationLatitude);

        double haversine =
                Math.sin(latitudeDistance / 2) * Math.sin(latitudeDistance / 2)
                        + Math.cos(originLatitudeRadians)
                        * Math.cos(destinationLatitudeRadians)
                        * Math.sin(longitudeDistance / 2)
                        * Math.sin(longitudeDistance / 2);

        return earthRadiusKm
                * 2
                * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
    }

}
