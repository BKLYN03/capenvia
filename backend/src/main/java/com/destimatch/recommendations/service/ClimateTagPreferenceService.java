package com.destimatch.recommendations.service;

import jakarta.enterprise.context.ApplicationScoped;

import java.math.BigDecimal;
import java.util.Set;

@ApplicationScoped
public class ClimateTagPreferenceService {

    private static final Set<String> CLIMATE_TAGS = Set.of(
            "chaud-humide",
            "chaud-sec",
            "froid",
            "mediterraneen",
            "soleil",
            "tempere",
            "tropical"
    );

    private static final Set<String> WARM_TAGS = Set.of(
            "chaud-humide",
            "chaud-sec",
            "mediterraneen",
            "soleil",
            "tropical"
    );

    private static final Set<String> COLD_TAGS = Set.of("froid");

    private static final Set<String> SUNNY_TAGS = Set.of(
            "soleil",
            "chaud-sec",
            "mediterraneen",
            "tropical"
    );

    private static final Set<String> TROPICAL_TAGS = Set.of(
            "tropical",
            "chaud-humide"
    );

    private static final Set<String> TEMPERATE_TAGS = Set.of(
            "tempere",
            "mediterraneen"
    );

    public int calculateAdjustment(
            Set<String> intentTagSlugs,
            Set<String> destinationTagSlugs
    ) {
        return calculateAdjustment(intentTagSlugs, destinationTagSlugs, null, null);
    }

    public int calculateAdjustment(
            Set<String> intentTagSlugs,
            Set<String> destinationTagSlugs,
            BigDecimal monthlyAverageTemperature
    ) {
        return calculateAdjustment(
                intentTagSlugs,
                destinationTagSlugs,
                monthlyAverageTemperature,
                null
        );
    }

    public int calculateAdjustment(
            Set<String> intentTagSlugs,
            Set<String> destinationTagSlugs,
            BigDecimal monthlyAverageTemperature,
            BigDecimal monthlyPrecipitationMm
    ) {
        if (intentTagSlugs == null || intentTagSlugs.isEmpty()) {
            return 0;
        }

        Set<String> safeDestinationTagSlugs =
                destinationTagSlugs != null ? destinationTagSlugs : Set.of();

        int adjustment = 0;

        if (intentTagSlugs.contains("froid")) {
            adjustment += calculateColdPreferenceAdjustment(
                    safeDestinationTagSlugs,
                    monthlyAverageTemperature
            );
        }

        if (intentTagSlugs.contains("soleil")) {
            adjustment += calculateSunPreferenceAdjustment(
                    safeDestinationTagSlugs,
                    monthlyAverageTemperature,
                    monthlyPrecipitationMm
            );
        }

        if (intentTagSlugs.contains("tropical")) {
            adjustment += calculateTropicalPreferenceAdjustment(
                    safeDestinationTagSlugs,
                    monthlyAverageTemperature,
                    monthlyPrecipitationMm
            );
        }

        if (intentTagSlugs.contains("tempere")) {
            adjustment += calculateTemperatePreferenceAdjustment(
                    safeDestinationTagSlugs,
                    monthlyAverageTemperature
            );
        }

        if (intentTagSlugs.contains("mediterraneen")) {
            adjustment += calculateMediterraneanPreferenceAdjustment(
                    safeDestinationTagSlugs,
                    monthlyAverageTemperature,
                    monthlyPrecipitationMm
            );
        }

        if (intentTagSlugs.contains("chaud-sec")) {
            adjustment += calculateHotDryPreferenceAdjustment(
                    safeDestinationTagSlugs,
                    monthlyAverageTemperature,
                    monthlyPrecipitationMm
            );
        }

        if (intentTagSlugs.contains("chaud-humide")) {
            adjustment += calculateHotHumidPreferenceAdjustment(
                    safeDestinationTagSlugs,
                    monthlyAverageTemperature,
                    monthlyPrecipitationMm
            );
        }

        return Math.clamp(adjustment, -22, 10);
    }

    public boolean hasExplicitClimatePreference(Set<String> intentTagSlugs) {
        return intentTagSlugs != null
                && intentTagSlugs.stream().anyMatch(CLIMATE_TAGS::contains);
    }

    public boolean hasMatchingClimatePreference(
            Set<String> intentTagSlugs,
            Set<String> destinationTagSlugs
    ) {
        return hasMatchingClimatePreference(
                intentTagSlugs,
                destinationTagSlugs,
                null,
                null
        );
    }

    public boolean hasMatchingClimatePreference(
            Set<String> intentTagSlugs,
            Set<String> destinationTagSlugs,
            BigDecimal monthlyAverageTemperature,
            BigDecimal monthlyPrecipitationMm
    ) {
        if (!hasExplicitClimatePreference(intentTagSlugs)) {
            return false;
        }

        return calculateAdjustment(
                intentTagSlugs,
                destinationTagSlugs,
                monthlyAverageTemperature,
                monthlyPrecipitationMm
        ) > 0;
    }

    private int calculateColdPreferenceAdjustment(
            Set<String> destinationTagSlugs,
            BigDecimal monthlyAverageTemperature
    ) {
        if (containsAny(destinationTagSlugs, COLD_TAGS)) {
            return 8;
        }

        if (isColdMonthlyClimate(monthlyAverageTemperature)) {
            return 6;
        }

        if (containsAny(destinationTagSlugs, WARM_TAGS)
                || isWarmTemperature(monthlyAverageTemperature)) {
            return -18;
        }

        return -10;
    }

    private int calculateSunPreferenceAdjustment(
            Set<String> destinationTagSlugs,
            BigDecimal monthlyAverageTemperature,
            BigDecimal monthlyPrecipitationMm
    ) {
        if (isSunnyMonthlyClimate(monthlyAverageTemperature, monthlyPrecipitationMm)) {
            return 6;
        }

        if (containsAny(destinationTagSlugs, SUNNY_TAGS)
                && !isVeryRainy(monthlyPrecipitationMm)
                && !isColdTemperature(monthlyAverageTemperature)) {
            return 4;
        }

        if (isColdTemperature(monthlyAverageTemperature)
                || isVeryRainy(monthlyPrecipitationMm)) {
            return -8;
        }

        return -3;
    }

    private int calculateTropicalPreferenceAdjustment(
            Set<String> destinationTagSlugs,
            BigDecimal monthlyAverageTemperature,
            BigDecimal monthlyPrecipitationMm
    ) {
        if (isTropicalMonthlyClimate(monthlyAverageTemperature)) {
            return isWet(monthlyPrecipitationMm) ? 6 : 4;
        }

        if (containsAny(destinationTagSlugs, TROPICAL_TAGS)
                && !isColdTemperature(monthlyAverageTemperature)) {
            return 4;
        }

        if (isCoolTemperature(monthlyAverageTemperature)) {
            return -8;
        }

        return -3;
    }

    private int calculateTemperatePreferenceAdjustment(
            Set<String> destinationTagSlugs,
            BigDecimal monthlyAverageTemperature
    ) {
        if (isTemperateMonthlyClimate(monthlyAverageTemperature)) {
            return 6;
        }

        if (containsAny(destinationTagSlugs, TEMPERATE_TAGS)
                && !isExtremeTemperature(monthlyAverageTemperature)) {
            return 4;
        }

        if (isExtremeTemperature(monthlyAverageTemperature)) {
            return -6;
        }

        return -3;
    }

    private int calculateMediterraneanPreferenceAdjustment(
            Set<String> destinationTagSlugs,
            BigDecimal monthlyAverageTemperature,
            BigDecimal monthlyPrecipitationMm
    ) {
        if (isMediterraneanMonthlyClimate(
                monthlyAverageTemperature,
                monthlyPrecipitationMm
        )) {
            return 6;
        }

        if (containsAny(destinationTagSlugs, Set.of("mediterraneen", "soleil"))
                && !isColdTemperature(monthlyAverageTemperature)
                && !isVeryRainy(monthlyPrecipitationMm)) {
            return 4;
        }

        if (isColdTemperature(monthlyAverageTemperature)
                || isVeryRainy(monthlyPrecipitationMm)) {
            return -6;
        }

        return -3;
    }

    private int calculateHotDryPreferenceAdjustment(
            Set<String> destinationTagSlugs,
            BigDecimal monthlyAverageTemperature,
            BigDecimal monthlyPrecipitationMm
    ) {
        if (isHotDryMonthlyClimate(monthlyAverageTemperature, monthlyPrecipitationMm)) {
            return 6;
        }

        if (containsAny(destinationTagSlugs, Set.of("chaud-sec", "soleil"))
                && !isVeryRainy(monthlyPrecipitationMm)
                && !isCoolTemperature(monthlyAverageTemperature)) {
            return 4;
        }

        if (isCoolTemperature(monthlyAverageTemperature)
                || isWet(monthlyPrecipitationMm)) {
            return -6;
        }

        return -3;
    }

    private int calculateHotHumidPreferenceAdjustment(
            Set<String> destinationTagSlugs,
            BigDecimal monthlyAverageTemperature,
            BigDecimal monthlyPrecipitationMm
    ) {
        if (isHotHumidMonthlyClimate(monthlyAverageTemperature, monthlyPrecipitationMm)) {
            return 6;
        }

        if (containsAny(destinationTagSlugs, Set.of("chaud-humide", "tropical"))
                && !isCoolTemperature(monthlyAverageTemperature)) {
            return 4;
        }

        if (isCoolTemperature(monthlyAverageTemperature)
                || isVeryDry(monthlyPrecipitationMm)) {
            return -5;
        }

        return -3;
    }

    private boolean isColdMonthlyClimate(BigDecimal monthlyAverageTemperature) {
        if (monthlyAverageTemperature == null) {
            return false;
        }

        double temp = monthlyAverageTemperature.doubleValue();

        return temp >= -10 && temp <= 8;
    }

    private boolean isSunnyMonthlyClimate(
            BigDecimal monthlyAverageTemperature,
            BigDecimal monthlyPrecipitationMm
    ) {
        if (monthlyAverageTemperature == null) {
            return false;
        }

        double temp = monthlyAverageTemperature.doubleValue();

        return temp >= 18 && temp <= 32 && !isVeryRainy(monthlyPrecipitationMm);
    }

    private boolean isTropicalMonthlyClimate(BigDecimal monthlyAverageTemperature) {
        if (monthlyAverageTemperature == null) {
            return false;
        }

        return monthlyAverageTemperature.doubleValue() >= 24;
    }

    private boolean isTemperateMonthlyClimate(BigDecimal monthlyAverageTemperature) {
        if (monthlyAverageTemperature == null) {
            return false;
        }

        double temp = monthlyAverageTemperature.doubleValue();

        return temp >= 12 && temp <= 24;
    }

    private boolean isMediterraneanMonthlyClimate(
            BigDecimal monthlyAverageTemperature,
            BigDecimal monthlyPrecipitationMm
    ) {
        if (monthlyAverageTemperature == null) {
            return false;
        }

        double temp = monthlyAverageTemperature.doubleValue();

        return temp >= 15 && temp <= 30 && !isVeryRainy(monthlyPrecipitationMm);
    }

    private boolean isHotDryMonthlyClimate(
            BigDecimal monthlyAverageTemperature,
            BigDecimal monthlyPrecipitationMm
    ) {
        if (monthlyAverageTemperature == null) {
            return false;
        }

        return monthlyAverageTemperature.doubleValue() >= 24
                && !isWet(monthlyPrecipitationMm);
    }

    private boolean isHotHumidMonthlyClimate(
            BigDecimal monthlyAverageTemperature,
            BigDecimal monthlyPrecipitationMm
    ) {
        if (monthlyAverageTemperature == null || monthlyPrecipitationMm == null) {
            return false;
        }

        return monthlyAverageTemperature.doubleValue() >= 24
                && monthlyPrecipitationMm.doubleValue() >= 80;
    }

    private boolean isColdTemperature(BigDecimal monthlyAverageTemperature) {
        return monthlyAverageTemperature != null
                && monthlyAverageTemperature.doubleValue() < 10;
    }

    private boolean isCoolTemperature(BigDecimal monthlyAverageTemperature) {
        return monthlyAverageTemperature != null
                && monthlyAverageTemperature.doubleValue() < 20;
    }

    private boolean isWarmTemperature(BigDecimal monthlyAverageTemperature) {
        return monthlyAverageTemperature != null
                && monthlyAverageTemperature.doubleValue() > 15;
    }

    private boolean isExtremeTemperature(BigDecimal monthlyAverageTemperature) {
        if (monthlyAverageTemperature == null) {
            return false;
        }

        double temp = monthlyAverageTemperature.doubleValue();

        return temp < 5 || temp > 30;
    }

    private boolean isWet(BigDecimal monthlyPrecipitationMm) {
        return monthlyPrecipitationMm != null
                && monthlyPrecipitationMm.doubleValue() >= 90;
    }

    private boolean isVeryRainy(BigDecimal monthlyPrecipitationMm) {
        return monthlyPrecipitationMm != null
                && monthlyPrecipitationMm.doubleValue() >= 140;
    }

    private boolean isVeryDry(BigDecimal monthlyPrecipitationMm) {
        return monthlyPrecipitationMm != null
                && monthlyPrecipitationMm.doubleValue() <= 30;
    }

    private boolean containsAny(Set<String> values, Set<String> expectedValues) {
        return expectedValues.stream().anyMatch(values::contains);
    }
}
