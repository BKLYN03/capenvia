package com.destimatch.context.source;

import java.math.BigDecimal;

public record MonthlyClimateSummary(
        int month,
        BigDecimal avgTempC,
        BigDecimal minTempC,
        BigDecimal maxTempC,
        BigDecimal precipitationMm
) {
}
