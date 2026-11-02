package com.destimatch.admin.api;

import com.destimatch.admin.api.dto.response.AdminStatsResponse;
import com.destimatch.context.persistence.MonthlyContextRepository;
import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.service.DestinationService;
import com.destimatch.reviews.persistence.ReviewRepository;
import com.destimatch.tags.service.TagService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.persistence.EntityManager;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Path("/admin/stats")
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed("ADMIN")
public class AdminStatsResource {

    private static final Set<String> WARM_CLIMATE_SLUGS = Set.of(
            "bali",
            "zanzibar",
            "rio-de-janeiro",
            "singapour",
            "kuala-lumpur",
            "bangkok",
            "chiang-mai",
            "hanoi",
            "luang-prabang",
            "taipei",
            "dubai",
            "mascate"
    );

    private static final Set<String> COLD_CLIMATE_SLUGS = Set.of(
            "reykjavik",
            "quebec",
            "bergen",
            "montreal",
            "edimbourg",
            "copenhague",
            "vancouver",
            "queenstown"
    );

    private final TagService tagService;
    private final DestinationService destinationService;
    private final ReviewRepository reviewRepository;
    private final MonthlyContextRepository monthlyContextRepository;
    private final EntityManager entityManager;

    public AdminStatsResource(
            TagService tagService,
            DestinationService destinationService,
            ReviewRepository reviewRepository,
            MonthlyContextRepository monthlyContextRepository,
            EntityManager entityManager
    ) {
        this.tagService = tagService;
        this.destinationService = destinationService;
        this.reviewRepository = reviewRepository;
        this.monthlyContextRepository = monthlyContextRepository;
        this.entityManager = entityManager;
    }

    @GET
    public AdminStatsResponse getStats() {
        List<Destination> destinations = destinationService.listAll();

        List<Destination> publishedDestinations = destinations.stream()
                .filter(destination -> Boolean.TRUE.equals(destination.published))
                .toList();

        long publishedDestinationCount = publishedDestinations.size();
        long monthlyContextExpectedRowCount = publishedDestinationCount * 12;

        long monthlyContextRowCount = 0;
        long destinationsWithCompleteMonthlyContextCount = 0;
        long destinationsMissingCoordinatesCount = 0;

        List<AdminStatsResponse.ClimateAnomaly> climateAnomalies = new ArrayList<>();

        for (Destination destination : publishedDestinations) {
            long monthCount = monthlyContextRepository.countByDestinationId(destination.id);
            long monthWithClimateCount =
                    monthlyContextRepository.countWithClimateByDestinationId(destination.id);

            monthlyContextRowCount += monthCount;

            if (monthCount >= 12 && monthWithClimateCount >= 12) {
                destinationsWithCompleteMonthlyContextCount++;
            }

            if (destination.latitude == null || destination.longitude == null) {
                destinationsMissingCoordinatesCount++;

                climateAnomalies.add(new AdminStatsResponse.ClimateAnomaly(
                        destination.canonicalName,
                        destination.slug,
                        "Coordonnées manquantes",
                        null,
                        null,
                        null,
                        destination.latitude,
                        destination.longitude
                ));

                continue;
            }

            ClimateSummary climateSummary = loadClimateSummary(destination);

            detectClimateAnomaly(destination, climateSummary)
                    .stream()
                    .limit(1)
                    .forEach(climateAnomalies::add);
        }

        long destinationsMissingMonthlyContextCount =
                publishedDestinationCount - destinationsWithCompleteMonthlyContextCount;

        return new AdminStatsResponse(
                tagService.findAll().size(),
                destinations.size(),
                publishedDestinationCount,
                reviewRepository.countByModerationStatus("pending"),
                reviewRepository.countByModerationStatus("approved"),
                reviewRepository.countByModerationStatus("rejected"),
                monthlyContextExpectedRowCount,
                monthlyContextRowCount,
                destinationsWithCompleteMonthlyContextCount,
                destinationsMissingMonthlyContextCount,
                destinationsMissingCoordinatesCount,
                climateAnomalies.size(),
                climateAnomalies.stream()
                        .limit(10)
                        .toList()
        );
    }

    private List<AdminStatsResponse.ClimateAnomaly> detectClimateAnomaly(
            Destination destination,
            ClimateSummary climateSummary
    ) {
        List<AdminStatsResponse.ClimateAnomaly> anomalies = new ArrayList<>();

        if (destination == null || climateSummary == null || climateSummary.avgYearTemp() == null) {
            return anomalies;
        }

        String slug = destination.slug;
        double avgYearTemp = climateSummary.avgYearTemp();

        if (WARM_CLIMATE_SLUGS.contains(slug) && avgYearTemp < 22.0) {
            anomalies.add(new AdminStatsResponse.ClimateAnomaly(
                    destination.canonicalName,
                    destination.slug,
                    "Destination chaude ou tropicale avec température annuelle trop basse",
                    climateSummary.avgYearTemp(),
                    climateSummary.minMonthTemp(),
                    climateSummary.maxMonthTemp(),
                    destination.latitude,
                    destination.longitude
            ));
        }

        if (COLD_CLIMATE_SLUGS.contains(slug) && avgYearTemp > 15.0) {
            anomalies.add(new AdminStatsResponse.ClimateAnomaly(
                    destination.canonicalName,
                    destination.slug,
                    "Destination froide avec température annuelle trop élevée",
                    climateSummary.avgYearTemp(),
                    climateSummary.minMonthTemp(),
                    climateSummary.maxMonthTemp(),
                    destination.latitude,
                    destination.longitude
            ));
        }

        return anomalies;
    }

    private ClimateSummary loadClimateSummary(Destination destination) {
        Object[] row = (Object[]) entityManager.createNativeQuery("""
                        SELECT
                            COUNT(climate_avg_temp_c),
                            AVG(climate_avg_temp_c),
                            MIN(climate_avg_temp_c),
                            MAX(climate_avg_temp_c)
                        FROM destination_monthly_contexts
                        WHERE destination_id = :destinationId
                          AND climate_avg_temp_c IS NOT NULL
                        """)
                .setParameter("destinationId", destination.id)
                .getSingleResult();

        long climateMonthCount = toLong(row[0]);

        if (climateMonthCount == 0) {
            return new ClimateSummary(0, null, null, null);
        }

        return new ClimateSummary(
                climateMonthCount,
                toDouble(row[1]),
                toDouble(row[2]),
                toDouble(row[3])
        );
    }

    private long toLong(Object value) {
        if (value == null) {
            return 0;
        }

        return ((Number) value).longValue();
    }

    private Double toDouble(Object value) {
        if (value == null) {
            return null;
        }

        return Math.round(((Number) value).doubleValue() * 10.0) / 10.0;
    }

    private record ClimateSummary(
            long climateMonthCount,
            Double avgYearTemp,
            Double minMonthTemp,
            Double maxMonthTemp
    ) {
    }
}
