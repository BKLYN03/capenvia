package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.service.result.TripDurationFitResult;
import com.destimatch.tripintents.domain.TripIntent;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@ApplicationScoped
public class TripDurationFitService {

    public TripDurationFitResult calculate(
            Destination destination,
            TripIntent tripIntent,
            Set<String> destinationTagSlugs
    ) {
        return calculate(destination, tripIntent, destinationTagSlugs, true);
    }

    public TripDurationFitResult calculate(
            Destination destination,
            TripIntent tripIntent,
            Set<String> destinationTagSlugs,
            boolean useDepartureCityOrigin
    ) {
        if (destination == null || tripIntent == null || tripIntent.durationDays == null) {
            return TripDurationFitResult.empty();
        }

        DepartureOriginResolver.Origin origin =
                DepartureOriginResolver.resolve(tripIntent, useDepartureCityOrigin);

        if (origin == null || destination.latitude == null || destination.longitude == null) {
            return TripDurationFitResult.empty();
        }

        int durationDays = tripIntent.durationDays;
        double distanceKm = calculateDistanceKm(
                origin.latitude(),
                origin.longitude(),
                destination.latitude,
                destination.longitude
        );

        boolean sameCountry = origin.countryCode().equalsIgnoreCase(destination.countryCode);
        boolean sameContinent =
                origin.continent().equalsIgnoreCase(destination.continent);
        boolean familyTrip = "family".equals(tripIntent.travelerType);

        Set<String> tags = destinationTagSlugs != null ? destinationTagSlugs : Set.of();

        int score;
        List<String> reasons = new ArrayList<>();
        List<String> tradeoffs = new ArrayList<>();

        if (durationDays <= 4) {
            score = calculateShortStayScore(
                    distanceKm,
                    sameCountry,
                    sameContinent,
                    familyTrip,
                    tags,
                    reasons,
                    tradeoffs
            );
        } else if (durationDays <= 8) {
            score = calculateMediumStayScore(
                    distanceKm,
                    sameCountry,
                    sameContinent,
                    familyTrip,
                    tags,
                    reasons,
                    tradeoffs
            );
        } else {
            score = calculateLongStayScore(
                    distanceKm,
                    sameCountry,
                    sameContinent,
                    familyTrip,
                    tags,
                    reasons,
                    tradeoffs
            );
        }

        return new TripDurationFitResult(
                Math.clamp(score, -18, 10),
                reasons.stream().distinct().limit(3).toList(),
                tradeoffs.stream().distinct().limit(3).toList()
        );
    }

    private int calculateShortStayScore(
            double distanceKm,
            boolean sameCountry,
            boolean sameContinent,
            boolean familyTrip,
            Set<String> tags,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        int score = 0;

        if (sameCountry || (sameContinent && distanceKm <= 1_500)) {
            score += 5;
            reasons.add("Distance cohérente avec un court séjour");
        } else if (sameContinent && distanceKm <= 2_500) {
            score += 2;
            reasons.add("Court séjour envisageable, transport à vérifier");
        } else {
            score -= 12;
            tradeoffs.add("Durée courte pour une destination éloignée");
        }

        if (hasAnyTag(tags, "city-break")) {
            score += 5;
            reasons.add("Format adapté à un city break court");
        }

        if (hasAnyTag(tags, "culture", "gastronomie", "shopping", "vie-nocturne")) {
            score += 2;
        }

        if (hasAnyTag(tags, "aventure", "randonnee", "nature", "plage")) {
            score -= 3;
            tradeoffs.add("Programme potentiellement ambitieux pour un court séjour");
        }

        if (distanceKm > 6_000) {
            score -= 6;
            tradeoffs.add("Long-courrier peu cohérent avec un séjour très court");
        }

        if (familyTrip && distanceKm > 3_000) {
            score -= 3;
            tradeoffs.add("Court séjour plus contraignant en famille");
        }

        return score;
    }

    private int calculateMediumStayScore(
            double distanceKm,
            boolean sameCountry,
            boolean sameContinent,
            boolean familyTrip,
            Set<String> tags,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        int score = 0;

        if (sameCountry || (sameContinent && distanceKm <= 2_500)) {
            score += 4;
            reasons.add("Durée cohérente avec la distance");
        } else if (sameContinent) {
            score += 2;
            reasons.add("Distance raisonnable pour une semaine de voyage");
        } else if (distanceKm <= 6_000) {
            score -= 2;
            tradeoffs.add("Transport à vérifier pour une semaine de voyage");
        } else {
            score -= 5;
            tradeoffs.add("Destination lointaine pour une semaine de voyage");
        }

        if (hasAnyTag(tags, "city-break", "culture", "gastronomie", "plage", "nature")) {
            score += 4;
            reasons.add("Durée adaptée au type d’expérience recherchée");
        }

        if (hasAnyTag(tags, "randonnee", "aventure")) {
            score += 1;
        }

        if (distanceKm > 8_000) {
            score -= 3;
            tradeoffs.add("Très longue distance pour la durée prévue");
        }

        if (familyTrip && distanceKm > 6_000) {
            score -= 3;
            tradeoffs.add("Trajet long à anticiper pour un voyage en famille");
        }

        return score;
    }

    private int calculateLongStayScore(
            double distanceKm,
            boolean sameCountry,
            boolean sameContinent,
            boolean familyTrip,
            Set<String> tags,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        int score = 0;

        if (!sameContinent && distanceKm > 4_000) {
            score += 4;
            reasons.add("Durée suffisante pour justifier un voyage lointain");
        } else if (sameContinent) {
            score += 2;
            reasons.add("Durée confortable pour explorer la destination");
        }

        if (hasAnyTag(tags, "nature", "aventure", "randonnee", "plage")) {
            score += 5;
            reasons.add("Format intéressant pour un séjour long");
        }

        if (hasAnyTag(tags, "city-break")
                && !hasAnyTag(tags, "nature", "aventure", "randonnee", "plage")) {
            score -= 4;
            tradeoffs.add("Séjour long pour une destination surtout city break");
        }

        if (familyTrip && distanceKm > 8_000) {
            score -= 2;
            tradeoffs.add("Long trajet à préparer pour un voyage en famille");
        }

        return score;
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

    private boolean hasAnyTag(Set<String> destinationTagSlugs, String... expectedSlugs) {
        if (destinationTagSlugs == null || destinationTagSlugs.isEmpty()) {
            return false;
        }

        for (String expectedSlug : expectedSlugs) {
            if (destinationTagSlugs.contains(expectedSlug)) {
                return true;
            }
        }

        return false;
    }

}
