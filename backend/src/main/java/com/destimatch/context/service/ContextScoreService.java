package com.destimatch.context.service;

import com.destimatch.context.domain.MonthlyContext;
import com.destimatch.context.persistence.MonthlyContextRepository;
import com.destimatch.destinations.domain.Destination;
import com.destimatch.tripintents.domain.TripIntent;
import jakarta.enterprise.context.ApplicationScoped;

import java.text.Normalizer;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@ApplicationScoped
public class ContextScoreService {

    private final MonthlyContextRepository monthlyContextRepository;

    public ContextScoreService(MonthlyContextRepository monthlyContextRepository) {
        this.monthlyContextRepository = monthlyContextRepository;
    }

    public ContextScoreResult calculate(
            Destination destination,
            TripIntent tripIntent
    ) {
        if (destination == null || destination.id == null) {
            return ContextScoreResult.empty();
        }

        int targetMonth = resolveTargetMonth(destination, tripIntent);

        MonthlyContext context = monthlyContextRepository
                .findByDestinationIdAndMonth(destination.id, targetMonth)
                .orElse(null);

        if (context == null) {
            return ContextScoreResult.empty();
        }

        if ("avoid".equals(context.safetyLevel)) {
            return new ContextScoreResult(
                    0,
                    true,
                    List.of("Destination écartée par sécurité pour la période ciblée"),
                    targetMonth,
                    context.climateAvgTempC,
                    context.climatePrecipitationMm,
                    context.crowdLevel
            );
        }

        List<String> reasons = new ArrayList<>();
        int score = 0;

        score += calculateSeasonScore(destination, targetMonth, reasons);
        score += calculateClimateScore(context, targetMonth, tripIntent, reasons);
        score += calculateCrowdScore(context, reasons);
        score += calculateSafetyScore(context, reasons);

        return new ContextScoreResult(
                Math.clamp(score, 0, 25),
                false,
                reasons,
                targetMonth,
                context.climateAvgTempC,
                context.climatePrecipitationMm,
                context.crowdLevel
        );
    }

    private int calculateSeasonScore(
            Destination destination,
            int targetMonth,
            List<String> reasons
    ) {
        if (destination.bestPeriod == null || destination.bestPeriod.isBlank()) {
            return 3;
        }

        String bestPeriod = normalize(destination.bestPeriod);

        if (isMonthMentioned(bestPeriod, targetMonth)) {
            reasons.add("Période cohérente avec le meilleur moment pour partir");
            return 7;
        }

        if (
                isMonthMentioned(bestPeriod, previousMonth(targetMonth))
                        || isMonthMentioned(bestPeriod, nextMonth(targetMonth))
        ) {
            reasons.add("Période proche d’un bon moment pour partir");
            return 5;
        }

        return 2;
    }

    private int calculateClimateScore(
            MonthlyContext context,
            int targetMonth,
            TripIntent tripIntent,
            List<String> reasons
    ) {
        if (context.climateAvgTempC == null) {
            return 3;
        }

        double temp = context.climateAvgTempC.doubleValue();

        if (isColdPeriodIntent(tripIntent, targetMonth)) {
            return calculateColdPeriodClimateScore(temp, reasons);
        }

        if (isSummerPeriod(targetMonth)) {
            return calculateWarmPeriodClimateScore(temp, reasons);
        }

        return calculateNeutralClimateScore(temp, reasons);
    }

    private int calculateColdPeriodClimateScore(
            double temp,
            List<String> reasons
    ) {
        if (temp >= -5 && temp <= 8) {
            reasons.add("Climat frais ou froid cohérent avec une période hivernale");
            return 7;
        }

        if (temp > 8 && temp <= 15) {
            reasons.add("Climat frais à doux sur la période ciblée");
            return 5;
        }

        if (temp > 15 && temp <= 22) {
            reasons.add("Climat doux, moins hivernal que la période ciblée");
            return 3;
        }

        if (temp > 22 && temp <= 28) {
            reasons.add("Climat chaud pour une période normalement fraîche");
            return 1;
        }

        if (temp > 28) {
            reasons.add("Climat très chaud, peu cohérent avec une envie de fraîcheur");
            return -4;
        }

        return 2;
    }

    private int calculateWarmPeriodClimateScore(
            double temp,
            List<String> reasons
    ) {
        if (temp >= 20 && temp <= 30) {
            reasons.add("Climat chaud et agréable sur la période ciblée");
            return 7;
        }

        if (temp >= 15 && temp < 20) {
            reasons.add("Climat doux sur la période ciblée");
            return 5;
        }

        if (temp > 30 && temp <= 34) {
            reasons.add("Climat chaud, à vérifier selon votre tolérance");
            return 3;
        }

        if (temp > 34) {
            reasons.add("Climat très chaud sur la période ciblée");
            return 1;
        }

        if (temp >= 8 && temp < 15) {
            reasons.add("Climat plutôt frais pour une période estivale");
            return 2;
        }

        return 1;
    }

    private int calculateNeutralClimateScore(
            double temp,
            List<String> reasons
    ) {
        if (temp >= 18 && temp <= 26) {
            reasons.add("Climat agréable sur la période ciblée");
            return 7;
        }

        if (temp >= 12 && temp <= 30) {
            reasons.add("Climat globalement confortable sur la période ciblée");
            return 5;
        }

        if (temp >= 5 && temp <= 35) {
            return 3;
        }

        return 1;
    }

    private int calculateCrowdScore(
            MonthlyContext context,
            List<String> reasons
    ) {
        if (context.crowdLevel == null) {
            return 2;
        }

        return switch (context.crowdLevel) {
            case "low" -> {
                reasons.add("Affluence faible sur la période ciblée");
                yield 5;
            }
            case "medium" -> {
                reasons.add("Affluence modérée sur la période ciblée");
                yield 3;
            }
            case "high" -> 1;
            default -> 2;
        };
    }

    private int calculateSafetyScore(
            MonthlyContext context,
            List<String> reasons
    ) {
        if (context.safetyLevel == null) {
            return 2;
        }

        return switch (context.safetyLevel) {
            case "safe" -> {
                reasons.add("Contexte sécurité favorable");
                yield 6;
            }
            case "caution" -> 3;
            case "avoid" -> 0;
            default -> 2;
        };
    }

    private int resolveTargetMonth(Destination destination, TripIntent tripIntent) {
        if (tripIntent != null && tripIntent.preferredPeriod != null) {
            String normalizedPeriod = normalize(tripIntent.preferredPeriod);

            if ("flexible".equals(normalizedPeriod)) {
                return resolveFlexibleMonth(destination);
            }

            Integer parsedMonth = parseMonth(normalizedPeriod);

            if (parsedMonth != null) {
                return parsedMonth;
            }

            Integer legacySeasonMonth = parseLegacySeasonMonth(normalizedPeriod);

            if (legacySeasonMonth != null) {
                return legacySeasonMonth;
            }
        }

        return resolveFlexibleMonth(destination);
    }

    private int resolveFlexibleMonth(Destination destination) {
        if (destination != null && destination.bestPeriod != null) {
            Integer bestPeriodMonth = parseMonth(destination.bestPeriod);

            if (bestPeriodMonth != null) {
                return bestPeriodMonth;
            }
        }

        return LocalDate.now().getMonthValue();
    }

    private boolean isColdPeriodIntent(TripIntent tripIntent, int targetMonth) {
        if (isWinterPeriod(targetMonth)) {
            return true;
        }

        if (tripIntent == null || tripIntent.preferredPeriod == null) {
            return false;
        }

        String normalizedPeriod = normalize(tripIntent.preferredPeriod);

        return normalizedPeriod.contains("hiver")
                || normalizedPeriod.contains("winter")
                || normalizedPeriod.contains("froid")
                || normalizedPeriod.contains("cold")
                || normalizedPeriod.contains("neige")
                || normalizedPeriod.contains("snow");
    }

    private boolean isWinterPeriod(int month) {
        return month == 12 || month == 1 || month == 2;
    }

    private boolean isSummerPeriod(int month) {
        return month == 6 || month == 7 || month == 8;
    }

    private Integer parseMonth(String value) {
        String normalized = normalize(value);

        for (int month = 1; month <= 12; month++) {
            if (isMonthMentioned(normalized, month)) {
                return month;
            }
        }

        return null;
    }

    private Integer parseLegacySeasonMonth(String value) {
        String normalized = normalize(value);

        if (normalized.contains("printemps") || normalized.contains("spring")) {
            return 4;
        }

        if (normalized.contains("ete") || normalized.contains("summer")) {
            return 7;
        }

        if (normalized.contains("automne")
                || normalized.contains("autumn")
                || normalized.contains("fall")) {
            return 10;
        }

        if (normalized.contains("hiver") || normalized.contains("winter")) {
            return 1;
        }

        return null;
    }

    private String normalize(String value) {
        if (value == null) {
            return "";
        }

        return Normalizer.normalize(
                        value.toLowerCase(),
                        Normalizer.Form.NFD
                )
                .replaceAll("\\p{M}", "")
                .trim();
    }

    private boolean isMonthMentioned(String text, int month) {
        return switch (month) {
            case 1 -> text.contains("janvier") || text.contains("january");
            case 2 -> text.contains("fevrier") || text.contains("february");
            case 3 -> text.contains("mars") || text.contains("march");
            case 4 -> text.contains("avril") || text.contains("april");
            case 5 -> text.contains("mai") || text.contains("may");
            case 6 -> text.contains("juin") || text.contains("june");
            case 7 -> text.contains("juillet") || text.contains("july");
            case 8 -> text.contains("aout") || text.contains("august");
            case 9 -> text.contains("septembre") || text.contains("september");
            case 10 -> text.contains("octobre") || text.contains("october");
            case 11 -> text.contains("novembre") || text.contains("november");
            case 12 -> text.contains("decembre") || text.contains("december");
            default -> false;
        };
    }

    private int previousMonth(int month) {
        return month == 1 ? 12 : month - 1;
    }

    private int nextMonth(int month) {
        return month == 12 ? 1 : month + 1;
    }
}
