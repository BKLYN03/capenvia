package com.destimatch.context.api.dto.response;

import com.destimatch.context.domain.MonthlyContext;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

public record PublicMonthlyContextResponse(
        UUID id,
        Integer month,
        BigDecimal climateAvgTempC,
        BigDecimal climateMinTempC,
        BigDecimal climateMaxTempC,
        BigDecimal climatePrecipitationMm,
        String climateSource,
        String crowdLevel,
        String safetyLevel,
        String safetyAdvisoryText,
        String safetySource,
        BigDecimal costIndex,
        String costCurrency,
        String costSource,
        BigDecimal weatherScore,
        BigDecimal crowdIndex,
        BigDecimal seasonalCostMultiplier,
        BigDecimal eventDensityScore,
        BigDecimal safetyContextScore,
        Map<String, Object> bestForTags,
        BigDecimal sourceConfidence,
        LocalDateTime updatedAt
) {
    public static PublicMonthlyContextResponse from(MonthlyContext context) {
        return new PublicMonthlyContextResponse(
                context.id,
                context.month,
                context.climateAvgTempC,
                context.climateMinTempC,
                context.climateMaxTempC,
                context.climatePrecipitationMm,
                context.climateSource,
                context.crowdLevel,
                context.safetyLevel,
                context.safetyAdvisoryText,
                context.safetySource,
                context.costIndex,
                context.costCurrency,
                context.costSource,
                context.weatherScore,
                context.crowdIndex,
                context.seasonalCostMultiplier,
                context.eventDensityScore,
                context.safetyContextScore,
                context.bestForTags,
                context.sourceConfidence,
                context.updatedAt
        );
    }
}
