package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.domain.DestinationBudgetProfile;
import com.destimatch.recommendations.service.result.TripBudgetFitResult;
import jakarta.enterprise.context.ApplicationScoped;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;

@ApplicationScoped
public class BudgetFitService {

    public int calculateDestinationFit(
            Destination destination,
            String intentBudget,
            List<DestinationBudgetProfile> budgetProfiles
    ) {
        if (destination == null || intentBudget == null) {
            return 0;
        }

        int destinationLevelFit = calculateLevelFit(intentBudget, destination.budgetLevel);

        // A local spending profile does not make an expensive destination
        // compatible with a lower budget. Keep the level mismatch penalty.
        if (destinationLevelFit < 0) {
            return destinationLevelFit;
        }

        List<DestinationBudgetProfile> cityProfiles = citySpecificProfiles(budgetProfiles);
        if (!cityProfiles.isEmpty()) {
            boolean hasMatchingProfile = cityProfiles.stream()
                    .anyMatch(profile -> intentBudget.equals(profile.level));

            if (hasMatchingProfile) {
                return Math.min(10, Math.max(2, destinationLevelFit) + 2);
            }

            return Math.max(0, destinationLevelFit - 2);
        }

        return destinationLevelFit;
    }

    public TripBudgetFitResult calculateTripFit(
            Destination destination,
            String intentBudget,
            Integer durationDays,
            List<DestinationBudgetProfile> budgetProfiles
    ) {
        if (destination == null
                || intentBudget == null
                || durationDays == null
                || durationDays <= 0) {
            return TripBudgetFitResult.empty();
        }

        DailyCost dailyCost = resolveDailyCost(
                destination,
                intentBudget,
                budgetProfiles
        );

        if (dailyCost == null || dailyCost.amount() == null) {
            return TripBudgetFitResult.empty();
        }

        BigDecimal dailyCostEur = convertToEur(
                dailyCost.amount(),
                dailyCost.currencyCode()
        );

        BigDecimal stayCostEur = dailyCostEur
                .multiply(BigDecimal.valueOf(durationDays))
                .setScale(0, RoundingMode.HALF_UP);

        int score = calculateTripBudgetScore(
                intentBudget,
                dailyCostEur,
                stayCostEur,
                durationDays
        );

        String formattedStayCost = stayCostEur.toPlainString() + " €";
        String formattedDailyCost = dailyCostEur
                .setScale(0, RoundingMode.HALF_UP)
                .toPlainString() + " €/jour";

        if (score >= 4) {
            return new TripBudgetFitResult(
                    score,
                    dailyCostEur,
                    stayCostEur,
                    List.of("Budget cohérent avec la durée prévue"),
                    List.of()
            );
        }

        if (score > 0) {
            return new TripBudgetFitResult(
                    score,
                    dailyCostEur,
                    stayCostEur,
                    List.of("Budget raisonnable pour la durée prévue"),
                    List.of()
            );
        }

        if (score < 0) {
            return new TripBudgetFitResult(
                    score,
                    dailyCostEur,
                    stayCostEur,
                    List.of(),
                    List.of(
                            "Budget à surveiller sur "
                                    + durationDays
                                    + " jours : environ "
                                    + formattedStayCost
                                    + " sur place, hors transport international"
                    )
            );
        }

        return new TripBudgetFitResult(
                0,
                dailyCostEur,
                stayCostEur,
                List.of(),
                List.of(
                        "Budget sur place à vérifier : environ "
                                + formattedDailyCost
                                + ", hors transport international"
                )
        );
    }

    public int calculateLevelFit(String intentBudget, String destinationBudget) {
        if (intentBudget == null || destinationBudget == null) {
            return 0;
        }

        if (intentBudget.equals(destinationBudget)) {
            return 8;
        }

        return switch (intentBudget) {
            case "low" -> switch (destinationBudget) {
                case "medium" -> 4;
                case "high" -> -2;
                case "premium" -> -4;
                default -> 0;
            };

            case "medium" -> switch (destinationBudget) {
                case "low" -> 5;
                case "high" -> 4;
                case "premium" -> -2;
                default -> 0;
            };

            case "high" -> switch (destinationBudget) {
                case "medium" -> 5;
                case "premium" -> 5;
                case "low" -> 1;
                default -> 0;
            };

            case "premium" -> switch (destinationBudget) {
                case "high" -> 6;
                case "medium" -> 2;
                case "low" -> -1;
                default -> 0;
            };

            default -> 0;
        };
    }

    public boolean isMostlyExpensive(
            Destination destination,
            List<DestinationBudgetProfile> budgetProfiles
    ) {
        if (destination == null) {
            return false;
        }

        List<DestinationBudgetProfile> cityProfiles = citySpecificProfiles(budgetProfiles);
        if (!cityProfiles.isEmpty()) {
            boolean hasAffordableProfile = cityProfiles.stream()
                    .anyMatch(profile ->
                            "low".equals(profile.level) || "medium".equals(profile.level)
                    );

            return !hasAffordableProfile;
        }

        return "high".equals(destination.budgetLevel)
                || "premium".equals(destination.budgetLevel);
    }

    private DailyCost resolveDailyCost(
            Destination destination,
            String intentBudget,
            List<DestinationBudgetProfile> budgetProfiles
    ) {
        List<DestinationBudgetProfile> cityProfiles = citySpecificProfiles(budgetProfiles);
        if (!cityProfiles.isEmpty()) {
            DestinationBudgetProfile matchingProfile = cityProfiles.stream()
                    .filter(profile -> intentBudget.equals(profile.level))
                    .findFirst()
                    .orElse(null);

            if (matchingProfile != null && matchingProfile.typicalDailyCost != null) {
                return new DailyCost(
                        matchingProfile.typicalDailyCost,
                        matchingProfile.currencyCode
                );
            }
        }

        if (destination.averageDailyCost == null) {
            return null;
        }

        return new DailyCost(
                destination.averageDailyCost,
                destination.currencyCode
        );
    }

    private List<DestinationBudgetProfile> citySpecificProfiles(
            List<DestinationBudgetProfile> budgetProfiles
    ) {
        if (budgetProfiles == null || budgetProfiles.isEmpty()) {
            return List.of();
        }

        return budgetProfiles.stream()
                .filter(DestinationBudgetProfile::isCitySpecific)
                .toList();
    }

    private int calculateTripBudgetScore(
            String intentBudget,
            BigDecimal dailyCostEur,
            BigDecimal stayCostEur,
            int durationDays
    ) {
        double daily = dailyCostEur.doubleValue();
        double total = stayCostEur.doubleValue();

        int score = switch (intentBudget) {
            case "low" -> calculateLowBudgetScore(daily, total);
            case "medium" -> calculateMediumBudgetScore(daily, total);
            case "high" -> calculateHighBudgetScore(daily, total);
            case "premium" -> calculatePremiumBudgetScore(daily, total);
            default -> 0;
        };

        if (durationDays >= 10 && total > longStayPressureThreshold(intentBudget)) {
            score -= 2;
        }

        return Math.clamp(score, -10, 8);
    }

    private int calculateLowBudgetScore(double daily, double total) {
        if (daily <= 60 && total <= 600) {
            return 6;
        }

        if (daily <= 80 && total <= 900) {
            return 2;
        }

        if (total <= 1_300) {
            return -4;
        }

        return -8;
    }

    private int calculateMediumBudgetScore(double daily, double total) {
        if (daily <= 130 && total <= 1_200) {
            return 6;
        }

        if (daily <= 170 && total <= 1_800) {
            return 3;
        }

        if (total <= 2_500) {
            return -3;
        }

        return -7;
    }

    private int calculateHighBudgetScore(double daily, double total) {
        if (daily <= 250 && total <= 3_000) {
            return 5;
        }

        if (total <= 4_500) {
            return 2;
        }

        return -4;
    }

    private int calculatePremiumBudgetScore(double daily, double total) {
        if (daily <= 550 && total <= 7_000) {
            return 3;
        }

        if (total <= 10_000) {
            return 1;
        }

        return -2;
    }

    private double longStayPressureThreshold(String intentBudget) {
        return switch (intentBudget) {
            case "low" -> 900;
            case "medium" -> 1_800;
            case "high" -> 4_000;
            case "premium" -> 8_000;
            default -> 2_000;
        };
    }

    private BigDecimal convertToEur(BigDecimal amount, String currencyCode) {
        if (amount == null) {
            return null;
        }

        double rate = eurRate(currencyCode);

        return amount
                .multiply(BigDecimal.valueOf(rate))
                .setScale(2, RoundingMode.HALF_UP);
    }

    private double eurRate(String currencyCode) {
        if (currencyCode == null) {
            return 1.0;
        }

        return switch (currencyCode.toUpperCase(Locale.ROOT)) {
            case "EUR" -> 1.0;
            case "USD" -> 0.92;
            case "GBP" -> 1.17;
            case "CHF" -> 1.05;
            case "DKK" -> 0.13;
            case "ISK" -> 0.0067;
            case "NOK" -> 0.086;
            case "CZK" -> 0.040;

            case "JPY" -> 0.0062;
            case "KRW" -> 0.00067;
            case "THB" -> 0.025;
            case "VND" -> 0.000037;
            case "IDR" -> 0.000056;
            case "TWD" -> 0.028;
            case "SGD" -> 0.68;
            case "MYR" -> 0.20;
            case "LAK" -> 0.000043;

            case "MAD" -> 0.092;
            case "ZAR" -> 0.050;
            case "TZS" -> 0.00034;
            case "EGP" -> 0.018;
            case "JOD" -> 1.30;
            case "OMR" -> 2.39;
            case "ILS" -> 0.25;
            case "AED" -> 0.25;
            case "TRY" -> 0.029;

            case "CAD" -> 0.68;
            case "MXN" -> 0.050;
            case "ARS" -> 0.0010;
            case "COP" -> 0.00023;
            case "PEN" -> 0.25;
            case "BRL" -> 0.16;
            case "CLP" -> 0.00088;

            case "AUD" -> 0.60;
            case "NZD" -> 0.55;

            default -> 1.0;
        };
    }

    private record DailyCost(
            BigDecimal amount,
            String currencyCode
    ) {
    }
}
