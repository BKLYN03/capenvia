package com.destimatch.admin.api.dto.response;

import java.util.List;

public class AdminStatsResponse {

    public long tagCount;
    public long destinationCount;
    public long publishedDestinationCount;
    public long pendingReviewCount;
    public long approvedReviewCount;
    public long rejectedReviewCount;

    public long monthlyContextExpectedRowCount;
    public long monthlyContextRowCount;
    public long destinationsWithCompleteMonthlyContextCount;
    public long destinationsMissingMonthlyContextCount;

    public long destinationsMissingCoordinatesCount;
    public long climateAnomalyCount;
    public List<ClimateAnomaly> climateAnomalies;

    public AdminStatsResponse(
            long tagCount,
            long destinationCount,
            long publishedDestinationCount,
            long pendingReviewCount,
            long approvedReviewCount,
            long rejectedReviewCount,
            long monthlyContextExpectedRowCount,
            long monthlyContextRowCount,
            long destinationsWithCompleteMonthlyContextCount,
            long destinationsMissingMonthlyContextCount,
            long destinationsMissingCoordinatesCount,
            long climateAnomalyCount,
            List<ClimateAnomaly> climateAnomalies
    ) {
        this.tagCount = tagCount;
        this.destinationCount = destinationCount;
        this.publishedDestinationCount = publishedDestinationCount;
        this.pendingReviewCount = pendingReviewCount;
        this.approvedReviewCount = approvedReviewCount;
        this.rejectedReviewCount = rejectedReviewCount;
        this.monthlyContextExpectedRowCount = monthlyContextExpectedRowCount;
        this.monthlyContextRowCount = monthlyContextRowCount;
        this.destinationsWithCompleteMonthlyContextCount = destinationsWithCompleteMonthlyContextCount;
        this.destinationsMissingMonthlyContextCount = destinationsMissingMonthlyContextCount;
        this.destinationsMissingCoordinatesCount = destinationsMissingCoordinatesCount;
        this.climateAnomalyCount = climateAnomalyCount;
        this.climateAnomalies = climateAnomalies;
    }

    public static class ClimateAnomaly {

        public String destinationName;
        public String slug;
        public String issue;
        public Double avgYearTemp;
        public Double minMonthTemp;
        public Double maxMonthTemp;
        public Double latitude;
        public Double longitude;

        public ClimateAnomaly(
                String destinationName,
                String slug,
                String issue,
                Double avgYearTemp,
                Double minMonthTemp,
                Double maxMonthTemp,
                Double latitude,
                Double longitude
        ) {
            this.destinationName = destinationName;
            this.slug = slug;
            this.issue = issue;
            this.avgYearTemp = avgYearTemp;
            this.minMonthTemp = minMonthTemp;
            this.maxMonthTemp = maxMonthTemp;
            this.latitude = latitude;
            this.longitude = longitude;
        }
    }
}
