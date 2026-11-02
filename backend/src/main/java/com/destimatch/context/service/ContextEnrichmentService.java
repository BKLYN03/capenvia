package com.destimatch.context.service;

import com.destimatch.context.domain.MonthlyContext;
import com.destimatch.context.persistence.MonthlyContextRepository;
import com.destimatch.context.source.MonthlyClimateSummary;
import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.persistence.DestinationRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.NotFoundException;
import org.jboss.logging.Logger;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@ApplicationScoped
public class ContextEnrichmentService {

    private static final Logger LOGGER = Logger.getLogger(ContextEnrichmentService.class);

    private final DestinationRepository destinationRepository;
    private final MonthlyContextRepository monthlyContextRepository;
    private final OpenMeteoClimateService openMeteoClimateService;

    public ContextEnrichmentService(
            DestinationRepository destinationRepository,
            MonthlyContextRepository monthlyContextRepository,
            OpenMeteoClimateService openMeteoClimateService
    ) {
        this.destinationRepository = destinationRepository;
        this.monthlyContextRepository = monthlyContextRepository;
        this.openMeteoClimateService = openMeteoClimateService;
    }

    @Transactional
    public List<MonthlyContext> enrichDestination(UUID destinationId) {
        Destination destination = destinationRepository.findById(destinationId);

        if (destination == null) {
            throw new NotFoundException("Destination not found.");
        }

        Map<Integer, MonthlyClimateSummary> climateByMonth = fetchClimateByMonth(destination);

        for (int month = 1; month <= 12; month++) {
            MonthlyContext context = monthlyContextRepository.findOrCreate(
                    destination,
                    month
            );

            applyManualCost(destination, context);
            applyCrowdHeuristic(destination, context);
            applySafetyHeuristic(destination, context);
            applyClimate(context, climateByMonth.get(month));
            applySourceConfidence(context);
        }

        return monthlyContextRepository.listByDestinationId(destination.id);
    }

    private Map<Integer, MonthlyClimateSummary> fetchClimateByMonth(
            Destination destination
    ) {
        try {
            return openMeteoClimateService.fetchMonthlyClimate(destination)
                    .stream()
                    .collect(Collectors.toMap(
                            MonthlyClimateSummary::month,
                            Function.identity()
                    ));
        } catch (Exception exception) {
            LOGGER.warnf(
                    exception,
                    "Open-Meteo enrichment failed for destination %s",
                    destination.slug
            );

            return Map.of();
        }
    }

    private void applyClimate(
            MonthlyContext context,
            MonthlyClimateSummary climate
    ) {
        if (climate == null) {
            return;
        }

        context.climateAvgTempC = climate.avgTempC();
        context.climateMinTempC = climate.minTempC();
        context.climateMaxTempC = climate.maxTempC();
        context.climatePrecipitationMm = climate.precipitationMm();
        context.climateSource = "open-meteo-archive";
    }

    public int enrichAllPublishedDestinations() {
        List<Destination> destinations = destinationRepository.listPublished();

        int enriched = 0;

        for (Destination destination : destinations) {
            if (hasCompleteClimateContext(destination)) {
                continue;
            }

            enrichDestination(destination.id);
            enriched++;

            sleepBetweenOpenMeteoCalls();
        }

        return enriched;
    }

    private void sleepBetweenOpenMeteoCalls() {
        try {
            Thread.sleep(5_000L);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
        }
    }

    private void applyManualCost(Destination destination, MonthlyContext context) {
        if (destination.averageDailyCost == null) {
            context.costIndex = inferCostIndexFromBudgetLevel(destination.budgetLevel);
        } else {
            context.costIndex = inferCostIndexFromDailyCost(
                    destination.averageDailyCost,
                    destination.currencyCode
            );
        }

        context.costCurrency = destination.currencyCode;
        context.costSource = "manual-v1";

        context.seasonalCostMultiplier = BigDecimal.ONE.setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal inferCostIndexFromBudgetLevel(String budgetLevel) {
        if (budgetLevel == null) {
            return null;
        }

        return switch (budgetLevel) {
            case "low" -> BigDecimal.valueOf(45);
            case "medium" -> BigDecimal.valueOf(70);
            case "high" -> BigDecimal.valueOf(100);
            case "premium" -> BigDecimal.valueOf(130);
            default -> null;
        };
    }

    private BigDecimal inferCostIndexFromDailyCost(
            BigDecimal averageDailyCost,
            String currencyCode
    ) {
        double cost = averageDailyCost.doubleValue();
        double eurRate = eurRate(currencyCode);

        cost = cost * eurRate;

        return BigDecimal.valueOf(Math.clamp(cost, 0, 180))
                .setScale(2, RoundingMode.HALF_UP);
    }

    private double eurRate(String currencyCode) {
        if (currencyCode == null) {
            return 1.0;
        }

        return switch (currencyCode.toUpperCase(Locale.ROOT)) {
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

    private void applyCrowdHeuristic(Destination destination, MonthlyContext context) {
        String bestPeriod = normalize(destination.bestPeriod);
        int month = context.month;

        if (bestPeriod == null || bestPeriod.isBlank()) {
            context.crowdLevel = "medium";
            context.crowdIndex = BigDecimal.valueOf(50);
            return;
        }

        boolean peak = isMonthMentioned(bestPeriod, month);
        boolean adjacent = isMonthMentioned(bestPeriod, previousMonth(month))
                || isMonthMentioned(bestPeriod, nextMonth(month));

        if (peak) {
            context.crowdLevel = "high";
            context.crowdIndex = BigDecimal.valueOf(80);
        } else if (adjacent) {
            context.crowdLevel = "medium";
            context.crowdIndex = BigDecimal.valueOf(55);
        } else {
            context.crowdLevel = "low";
            context.crowdIndex = BigDecimal.valueOf(30);
        }
    }

    private void applySafetyHeuristic(Destination destination, MonthlyContext context) {
        String safetyLevel = destination.safetyLevel;

        switch (safetyLevel) {
            case "high" -> {
                context.safetyLevel = "safe";
                context.safetyContextScore = BigDecimal.valueOf(90);
                context.safetyAdvisoryText = "Niveau de vigilance normal pour un séjour touristique.";
            }
            case "medium" -> {
                context.safetyLevel = "caution";
                context.safetyContextScore = BigDecimal.valueOf(65);
                context.safetyAdvisoryText = "Quelques précautions sont recommandées selon le profil du voyage.";
            }
            case "low" -> {
                context.safetyLevel = "avoid";
                context.safetyContextScore = BigDecimal.valueOf(25);
                context.safetyAdvisoryText = "Destination à éviter ou à préparer avec une vigilance renforcée.";
            }
            case null, default -> {
                context.safetyLevel = null;
                context.safetyContextScore = null;
                context.safetyAdvisoryText = null;
            }
        }

        context.safetySource = "heuristic-v1";
    }

    private void applySourceConfidence(MonthlyContext context) {
        int filledSignals = 0;

        if (context.costIndex != null) {
            filledSignals++;
        }

        if (context.crowdLevel != null) {
            filledSignals++;
        }

        if (context.safetyLevel != null) {
            filledSignals++;
        }

        if (context.climateAvgTempC != null) {
            filledSignals++;
        }

        context.sourceConfidence = BigDecimal.valueOf(filledSignals * 25L);
    }

    private String normalize(String value) {
        if (value == null) {
            return null;
        }

        return java.text.Normalizer.normalize(
                        value.toLowerCase(Locale.ROOT),
                        java.text.Normalizer.Form.NFD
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

    private boolean hasCompleteClimateContext(Destination destination) {
        long months = monthlyContextRepository.countByDestinationId(destination.id);
        long monthsWithClimate = monthlyContextRepository.countWithClimateByDestinationId(destination.id);

        return months >= 12 && monthsWithClimate >= 12;
    }
}
