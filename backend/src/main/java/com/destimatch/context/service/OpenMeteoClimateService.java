package com.destimatch.context.service;

import com.destimatch.context.source.MonthlyClimateSummary;
import com.destimatch.context.source.OpenMeteoArchiveResponse;
import com.destimatch.context.source.OpenMeteoClient;
import com.destimatch.destinations.domain.Destination;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@ApplicationScoped
public class OpenMeteoClimateService {

    private final OpenMeteoClient openMeteoClient;
    private final boolean enabled;

    public OpenMeteoClimateService(
            OpenMeteoClient openMeteoClient,
            @ConfigProperty(name = "destimatch.context.open-meteo.enabled", defaultValue = "true")
            boolean enabled
    ) {
        this.openMeteoClient = openMeteoClient;
        this.enabled = enabled;
    }

    public List<MonthlyClimateSummary> fetchMonthlyClimate(Destination destination) {
        if (
                !enabled
                        || destination == null
                        || destination.latitude == null
                        || destination.longitude == null
        ) {
            return List.of();
        }

        OpenMeteoArchiveResponse response = openMeteoClient.fetchArchive(
                destination.latitude,
                destination.longitude
        );

        if (response == null || response.daily() == null) {
            return List.of();
        }

        return aggregateByMonth(response.daily());
    }

    private List<MonthlyClimateSummary> aggregateByMonth(
            OpenMeteoArchiveResponse.Daily daily
    ) {
        int size = minSize(
                daily.time(),
                daily.temperature2mMean(),
                daily.temperature2mMin(),
                daily.temperature2mMax(),
                daily.precipitationSum()
        );

        MonthlyAccumulator[] accumulators = new MonthlyAccumulator[13];

        for (int month = 1; month <= 12; month++) {
            accumulators[month] = new MonthlyAccumulator(month);
        }

        for (int index = 0; index < size; index++) {
            String dateValue = daily.time().get(index);

            if (dateValue == null) {
                continue;
            }

            LocalDate date = LocalDate.parse(dateValue);
            MonthlyAccumulator accumulator = accumulators[date.getMonthValue()];

            accumulator.years.add(date.getYear());
            accumulator.addMean(daily.temperature2mMean().get(index));
            accumulator.addMin(daily.temperature2mMin().get(index));
            accumulator.addMax(daily.temperature2mMax().get(index));
            accumulator.addPrecipitation(daily.precipitationSum().get(index));
        }

        List<MonthlyClimateSummary> summaries = new ArrayList<>();

        for (int month = 1; month <= 12; month++) {
            summaries.add(accumulators[month].toSummary());
        }

        return summaries;
    }

    @SafeVarargs
    private final int minSize(List<?>... lists) {
        int min = Integer.MAX_VALUE;

        for (List<?> list : lists) {
            if (list == null) {
                return 0;
            }

            min = Math.min(min, list.size());
        }

        return min == Integer.MAX_VALUE ? 0 : min;
    }

    private static class MonthlyAccumulator {

        private final int month;
        private final Set<Integer> years = new HashSet<>();

        private double meanSum;
        private int meanCount;

        private double minSum;
        private int minCount;

        private double maxSum;
        private int maxCount;

        private double precipitationSum;

        MonthlyAccumulator(int month) {
            this.month = month;
        }

        void addMean(Double value) {
            if (value != null) {
                meanSum += value;
                meanCount++;
            }
        }

        void addMin(Double value) {
            if (value != null) {
                minSum += value;
                minCount++;
            }
        }

        void addMax(Double value) {
            if (value != null) {
                maxSum += value;
                maxCount++;
            }
        }

        void addPrecipitation(Double value) {
            if (value != null) {
                precipitationSum += value;
            }
        }

        MonthlyClimateSummary toSummary() {
            int yearCount = Math.max(1, years.size());

            return new MonthlyClimateSummary(
                    month,
                    average(meanSum, meanCount),
                    average(minSum, minCount),
                    average(maxSum, maxCount),
                    round(precipitationSum / yearCount)
            );
        }

        private BigDecimal average(double sum, int count) {
            if (count <= 0) {
                return null;
            }

            return round(sum / count);
        }

        private BigDecimal round(double value) {
            return BigDecimal.valueOf(value)
                    .setScale(2, RoundingMode.HALF_UP);
        }
    }
}
