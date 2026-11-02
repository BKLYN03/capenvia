package com.destimatch.context.service;

import com.destimatch.context.domain.MonthlyContext;
import com.destimatch.context.persistence.MonthlyContextRepository;
import com.destimatch.destinations.domain.Destination;
import com.destimatch.tripintents.domain.TripIntent;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class ContextScoreServiceClimateTest {

    @Test
    void shouldRewardColdClimateForWinterIntent() {
        UUID destinationId = UUID.randomUUID();

        ContextScoreService service = new ContextScoreService(
                repositoryReturning(monthlyContext(destinationId, 1, 3))
        );

        Destination destination = destination(destinationId, "janvier");
        TripIntent intent = tripIntent("janvier");

        ContextScoreResult result = service.calculate(destination, intent);

        assertFalse(result.hardExcluded());
        assertTrue(
                result.score() >= 15,
                "Cold or fresh climate in January should be coherent with a winter period."
        );
        assertTrue(
                result.reasons().stream().anyMatch(reason ->
                        reason.toLowerCase().contains("frais")
                                || reason.toLowerCase().contains("froid")
                                || reason.toLowerCase().contains("hivernale")
                ),
                "Winter coherent climate should produce an explicit cold/fresh reason."
        );
    }

    @Test
    void shouldPenalizeVeryHotClimateForWinterIntent() {
        UUID destinationId = UUID.randomUUID();

        ContextScoreService service = new ContextScoreService(
                repositoryReturning(monthlyContext(destinationId, 1, 31))
        );

        Destination destination = destination(destinationId, "janvier");
        TripIntent intent = tripIntent("janvier");

        ContextScoreResult result = service.calculate(destination, intent);

        assertFalse(result.hardExcluded());
        assertTrue(
                result.score() < 15,
                "Very hot climate in January should not be strongly rewarded for a winter intent."
        );
        assertTrue(
                result.reasons().stream().anyMatch(reason ->
                        reason.toLowerCase().contains("chaud")
                                || reason.toLowerCase().contains("fraicheur")
                                || reason.toLowerCase().contains("froid")
                ),
                "Very hot climate in winter should be explicitly mentioned."
        );
    }

    @Test
    void shouldRewardWarmClimateForSummerIntent() {
        UUID destinationId = UUID.randomUUID();

        ContextScoreService service = new ContextScoreService(
                repositoryReturning(monthlyContext(destinationId, 7, 27))
        );

        Destination destination = destination(destinationId, "juillet");
        TripIntent intent = tripIntent("juillet");

        ContextScoreResult result = service.calculate(destination, intent);

        assertFalse(result.hardExcluded());
        assertTrue(
                result.score() >= 15,
                "Warm climate in July should be coherent with a summer period."
        );
        assertTrue(
                result.reasons().stream().anyMatch(reason ->
                        reason.toLowerCase().contains("chaud")
                                || reason.toLowerCase().contains("agréable")
                                || reason.toLowerCase().contains("agreable")
                ),
                "Warm summer climate should produce an explicit positive reason."
        );
    }

    @Test
    void shouldHardExcludeAvoidSafetyPeriod() {
        UUID destinationId = UUID.randomUUID();

        MonthlyContext context = monthlyContext(destinationId, 1, 18);
        context.safetyLevel = "avoid";

        ContextScoreService service = new ContextScoreService(
                repositoryReturning(context)
        );

        Destination destination = destination(destinationId, "janvier");
        TripIntent intent = tripIntent("janvier");

        ContextScoreResult result = service.calculate(destination, intent);

        assertTrue(result.hardExcluded());
        assertEquals(0, result.score());
        assertFalse(result.reasons().isEmpty());
    }

    @Test
    void shouldReturnEmptyWhenMonthlyContextIsMissing() {
        UUID destinationId = UUID.randomUUID();

        ContextScoreService service = new ContextScoreService(
                new MonthlyContextRepository() {
                    @Override
                    public Optional<MonthlyContext> findByDestinationIdAndMonth(
                            UUID destinationId,
                            int month
                    ) {
                        return Optional.empty();
                    }
                }
        );

        Destination destination = destination(destinationId, "janvier");
        TripIntent intent = tripIntent("janvier");

        ContextScoreResult result = service.calculate(destination, intent);

        assertEquals(0, result.score());
        assertFalse(result.hardExcluded());
        assertTrue(result.reasons().isEmpty());
    }

    private MonthlyContextRepository repositoryReturning(MonthlyContext context) {
        return new MonthlyContextRepository() {
            @Override
            public Optional<MonthlyContext> findByDestinationIdAndMonth(
                    UUID destinationId,
                    int month
            ) {
                if (context.destination.id.equals(destinationId)
                        && context.month == month) {
                    return Optional.of(context);
                }

                return Optional.empty();
            }
        };
    }

    private MonthlyContext monthlyContext(
            UUID destinationId,
            int month,
            double averageTemperature
    ) {
        MonthlyContext context = new MonthlyContext();
        context.destination = destination(destinationId, "janvier");
        context.month = month;
        context.climateAvgTempC = BigDecimal.valueOf(averageTemperature);
        context.crowdLevel = "medium";
        context.safetyLevel = "safe";
        return context;
    }

    private Destination destination(UUID id, String bestPeriod) {
        Destination destination = new Destination();
        destination.id = id;
        destination.bestPeriod = bestPeriod;
        return destination;
    }

    private TripIntent tripIntent(String preferredPeriod) {
        TripIntent intent = new TripIntent();
        intent.preferredPeriod = preferredPeriod;
        return intent;
    }
}
