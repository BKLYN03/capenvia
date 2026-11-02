package com.destimatch.recommendations.service;

import com.destimatch.recommendations.service.result.WeatherActivityFitResult;
import jakarta.enterprise.context.ApplicationScoped;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@ApplicationScoped
public class WeatherActivityFitService {

    private static final Set<String> BEACH_ACTIVITY_TAGS = Set.of(
            "plage",
            "tropical",
            "soleil"
    );

    private static final Set<String> OUTDOOR_ACTIVITY_TAGS = Set.of(
            "nature-faune",
            "randonnee",
            "aventure",
            "road-trip",
            "photographie"
    );

    private static final Set<String> URBAN_ACTIVITY_TAGS = Set.of(
            "city-break",
            "culture",
            "gastronomie"
    );

    public WeatherActivityFitResult calculate(
            Set<String> intentTagSlugs,
            BigDecimal climateAvgTempC,
            BigDecimal climatePrecipitationMm
    ) {
        if (intentTagSlugs == null
                || intentTagSlugs.isEmpty()
                || climateAvgTempC == null) {
            return WeatherActivityFitResult.neutral();
        }

        double temp = climateAvgTempC.doubleValue();
        double precipitation = climatePrecipitationMm != null
                ? climatePrecipitationMm.doubleValue()
                : 0.0;

        List<String> reasons = new ArrayList<>();
        List<String> tradeoffs = new ArrayList<>();

        int score = 0;

        if (hasAny(intentTagSlugs, BEACH_ACTIVITY_TAGS)) {
            score += calculateBeachFit(temp, precipitation, reasons, tradeoffs);
        }

        if (hasAny(intentTagSlugs, OUTDOOR_ACTIVITY_TAGS)) {
            score += calculateOutdoorFit(temp, precipitation, reasons, tradeoffs);
        }

        if (hasAny(intentTagSlugs, URBAN_ACTIVITY_TAGS)) {
            score += calculateUrbanFit(temp, precipitation, reasons, tradeoffs);
        }

        return new WeatherActivityFitResult(
                Math.clamp(score, -8, 8),
                reasons.stream().distinct().limit(3).toList(),
                tradeoffs.stream().distinct().limit(3).toList()
        );
    }

    private int calculateBeachFit(
            double temp,
            double precipitation,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        int score = 0;

        if (temp >= 24 && temp <= 32 && precipitation < 180) {
            reasons.add("Conditions météo cohérentes pour plage et détente");
            score += 4;
        }

        if (temp < 22) {
            tradeoffs.add("Température moins idéale pour une envie plage");
            score -= 3;
        }

        if (temp > 34) {
            tradeoffs.add("Chaleur forte à anticiper pour les activités plage");
            score -= 2;
        }

        if (precipitation >= 250) {
            tradeoffs.add("Période très pluvieuse pour une envie plage");
            score -= 5;
        } else if (precipitation >= 180) {
            tradeoffs.add("Période humide pour une envie plage");
            score -= 3;
        }

        return score;
    }

    private int calculateOutdoorFit(
            double temp,
            double precipitation,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        int score = 0;

        if (temp >= 12 && temp <= 26 && precipitation < 140) {
            reasons.add("Météo favorable aux activités extérieures");
            score += 4;
        }

        if (precipitation >= 220) {
            tradeoffs.add("Pluie importante à anticiper pour les activités nature");
            score -= 4;
        } else if (precipitation >= 160) {
            tradeoffs.add("Météo humide pour les activités nature");
            score -= 2;
        }

        if (temp > 32) {
            tradeoffs.add("Chaleur à anticiper pour randonnée et activités extérieures");
            score -= 4;
        }

        if (temp < 5) {
            tradeoffs.add("Froid marqué à anticiper pour les activités extérieures");
            score -= 3;
        }

        return score;
    }

    private int calculateUrbanFit(
            double temp,
            double precipitation,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        int score = 0;

        if (temp >= 12 && temp <= 28) {
            reasons.add("Température adaptée aux visites et balades");
            score += 3;
        }

        if (temp > 32) {
            tradeoffs.add("Chaleur à anticiper pour les visites urbaines");
            score -= 3;
        }

        if (precipitation >= 240) {
            tradeoffs.add("Période pluvieuse, moins confortable pour explorer la ville");
            score -= 2;
        }

        return score;
    }

    private boolean hasAny(Set<String> values, Set<String> candidates) {
        return values.stream().anyMatch(candidates::contains);
    }
}
