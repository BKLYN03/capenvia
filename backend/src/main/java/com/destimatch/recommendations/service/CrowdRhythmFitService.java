package com.destimatch.recommendations.service;

import com.destimatch.recommendations.service.result.CrowdRhythmFitResult;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@ApplicationScoped
public class CrowdRhythmFitService {

    public CrowdRhythmFitResult calculate(
            Set<String> intentTagSlugs,
            String rhythmPreference,
            String travelerType,
            String crowdLevel
    ) {
        if (crowdLevel == null || crowdLevel.isBlank()) {
            return CrowdRhythmFitResult.neutral();
        }

        List<String> reasons = new ArrayList<>();
        List<String> tradeoffs = new ArrayList<>();

        String normalizedCrowdLevel = crowdLevel.trim().toLowerCase();
        String normalizedRhythmPreference = rhythmPreference != null
                ? rhythmPreference.trim().toLowerCase()
                : null;
        String normalizedTravelerType = travelerType != null
                ? travelerType.trim().toLowerCase()
                : null;

        boolean wantsCalm = hasTag(intentTagSlugs, "calme")
                || "calme".equals(normalizedRhythmPreference)
                || "slow".equals(normalizedRhythmPreference)
                || "quiet".equals(normalizedRhythmPreference);

        boolean wantsFestive = hasTag(intentTagSlugs, "festif")
                || "festif".equals(normalizedRhythmPreference)
                || "anime".equals(normalizedRhythmPreference)
                || "animé".equals(normalizedRhythmPreference)
                || "lively".equals(normalizedRhythmPreference);

        boolean wantsCityBreak = hasTag(intentTagSlugs, "city-break")
                || "city-break".equals(normalizedRhythmPreference);

        int score = 0;

        if (wantsCalm) {
            score += calculateCalmFit(normalizedCrowdLevel, reasons, tradeoffs);
        }

        if (wantsFestive) {
            score += calculateFestiveFit(normalizedCrowdLevel, reasons, tradeoffs);
        }

        if (wantsCityBreak) {
            score += calculateCityBreakFit(normalizedCrowdLevel, reasons, tradeoffs);
        }

        score += calculateTravelerCrowdFit(
                normalizedTravelerType,
                normalizedCrowdLevel,
                reasons,
                tradeoffs
        );

        return new CrowdRhythmFitResult(
                Math.clamp(score, -6, 6),
                reasons.stream().distinct().limit(3).toList(),
                tradeoffs.stream().distinct().limit(3).toList()
        );
    }

    private int calculateCalmFit(
            String crowdLevel,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        return switch (crowdLevel) {
            case "low" -> {
                reasons.add("Affluence cohérente avec une envie de calme");
                yield 5;
            }
            case "medium" -> {
                reasons.add("Affluence modérée, compatible avec un rythme calme");
                yield 2;
            }
            case "high" -> {
                tradeoffs.add("Forte affluence à anticiper pour une envie de calme");
                yield -5;
            }
            default -> 0;
        };
    }

    private int calculateFestiveFit(
            String crowdLevel,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        return switch (crowdLevel) {
            case "high" -> {
                reasons.add("Période vivante, adaptée à une recherche animée");
                yield 4;
            }
            case "medium" -> {
                reasons.add("Affluence modérée, bon compromis pour sortir et explorer");
                yield 2;
            }
            case "low" -> {
                tradeoffs.add("Période plus calme que l’ambiance festive recherchée");
                yield -2;
            }
            default -> 0;
        };
    }

    private int calculateCityBreakFit(
            String crowdLevel,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        return switch (crowdLevel) {
            case "medium" -> {
                reasons.add("Affluence modérée, bon compromis pour explorer la ville");
                yield 3;
            }
            case "low" -> {
                reasons.add("Période plus calme pour visiter la ville");
                yield 1;
            }
            case "high" -> {
                tradeoffs.add("Période touristique chargée pour un city break");
                yield -1;
            }
            default -> 0;
        };
    }

    private int calculateTravelerCrowdFit(
            String travelerType,
            String crowdLevel,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        if (travelerType == null) {
            return 0;
        }

        if ("family".equals(travelerType) && "high".equals(crowdLevel)) {
            tradeoffs.add("Période touristique chargée pour un voyage en famille");
            return -2;
        }

        if ("family".equals(travelerType) && "low".equals(crowdLevel)) {
            reasons.add("Affluence faible, pratique pour un voyage en famille");
            return 2;
        }

        if ("friends".equals(travelerType) && "high".equals(crowdLevel)) {
            reasons.add("Période animée, adaptée à un voyage entre amis");
            return 1;
        }

        return 0;
    }

    private boolean hasTag(Set<String> intentTagSlugs, String tagSlug) {
        return intentTagSlugs != null && intentTagSlugs.contains(tagSlug);
    }
}
