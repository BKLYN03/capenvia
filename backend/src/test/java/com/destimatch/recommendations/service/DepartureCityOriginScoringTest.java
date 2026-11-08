package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.api.dto.response.RecommendationResponse;
import com.destimatch.recommendations.domain.RecommendationResult;
import com.destimatch.recommendations.domain.RecommendationSession;
import com.destimatch.recommendations.domain.ScoringVersion;
import com.destimatch.recommendations.persistence.ScoringVersionRepository;
import com.destimatch.tripintents.domain.TripIntent;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.function.Consumer;

import static org.junit.jupiter.api.Assertions.*;

class DepartureCityOriginScoringTest {
    private final AccessibilityScoreService accessibility = new AccessibilityScoreService();
    private final TripDurationFitService duration = new TripDurationFitService();
    private static final Set<String> TAGS = Set.of("city-break", "culture");

    @Test
    void shouldPreserveAllCountryReferencePoints() {
        for (DepartureOriginResolver.Origin expected : List.of(
                new DepartureOriginResolver.Origin("FR", "Europe", 48.8566, 2.3522),
                new DepartureOriginResolver.Origin("BE", "Europe", 50.8503, 4.3517),
                new DepartureOriginResolver.Origin("CH", "Europe", 46.2044, 6.1432),
                new DepartureOriginResolver.Origin("CA", "North America", 45.5017, -73.5673),
                new DepartureOriginResolver.Origin("US", "North America", 40.7128, -74.0060),
                new DepartureOriginResolver.Origin("MA", "Africa", 33.5731, -7.5898))) {
            TripIntent intent = intent(expected.countryCode());
            assertEquals(expected, DepartureOriginResolver.resolve(intent, true));
            assertEquals(expected, DepartureOriginResolver.resolve(intent, false));
        }
    }

    @Test
    void shouldUseCompleteCitySnapshotAndKeepCountryContext() {
        TripIntent intent = vancouver();
        intent.departureCountryCode = " ca ";
        assertEquals(new DepartureOriginResolver.Origin(
                "CA", "North America", 49.2827, -123.1207),
                DepartureOriginResolver.resolve(intent, true));
        assertEquals("Vancouver", intent.departureCityName);
        assertNull(intent.departureCityRegionName);
    }

    @Test
    void shouldFallBackForIncompleteOrInvalidSnapshots() {
        var expected = DepartureOriginResolver.resolve(intent("CA"), true);
        List<Consumer<TripIntent>> changes = List.of(
                i -> i.departureCityId = null,
                i -> i.departureCityId = 0L,
                i -> i.departureCityId = -1L,
                i -> i.departureCityId = 9_007_199_254_740_992L,
                i -> i.departureCityName = null,
                i -> i.departureCityName = " ",
                i -> i.departureCityLatitude = null,
                i -> i.departureCityLongitude = null,
                i -> i.departureCityLatitude = Double.NaN,
                i -> i.departureCityLongitude = Double.NaN,
                i -> i.departureCityLatitude = Double.POSITIVE_INFINITY,
                i -> i.departureCityLongitude = Double.NEGATIVE_INFINITY,
                i -> i.departureCityLatitude = 90.01,
                i -> i.departureCityLatitude = -90.01,
                i -> i.departureCityLongitude = 180.01,
                i -> i.departureCityLongitude = -180.01
        );
        for (Consumer<TripIntent> change : changes) {
            TripIntent intent = vancouver();
            change.accept(intent);
            assertEquals(expected, DepartureOriginResolver.resolve(intent, true));
            assertEquals(accessibility.calculate(porto(), intent("CA")),
                    accessibility.calculate(porto(), intent));
            assertEquals(duration.calculate(porto(), intent("CA"), TAGS),
                    duration.calculate(porto(), intent, TAGS));
        }
    }

    @Test
    void shouldNotUseCityWithoutSupportedCountry() {
        var france = DepartureOriginResolver.resolve(intent("FR"), true);
        for (String country : Arrays.asList(null, "", " ", "DE")) {
            TripIntent intent = vancouver();
            intent.departureCountryCode = country;
            assertEquals(france, DepartureOriginResolver.resolve(intent, true));
        }
        assertEquals(france, DepartureOriginResolver.resolve(null, true));
    }

    @Test
    void shouldIgnoreStoredCityInLegacyMode() {
        assertEquals(accessibility.calculate(porto(), intent("CA")),
                accessibility.calculate(porto(), vancouver(), false));
        assertEquals(duration.calculate(porto(), intent("CA"), TAGS),
                duration.calculate(porto(), vancouver(), TAGS, false));
    }

    @Test
    void shouldUseCityInBothExistingScoreTerms() {
        assertEquals(-1, accessibility.calculate(porto(), intent("CA")).score());
        assertEquals(-3, accessibility.calculate(porto(), vancouver()).score());
        assertEquals(2, duration.calculate(porto(), intent("CA"), TAGS).score());
        assertEquals(-4, duration.calculate(porto(), vancouver(), TAGS).score());
    }

    @Test
    void shouldNotAddBonusForSelectingCityAtSameReferencePoint() {
        TripIntent montreal = intent("CA");
        montreal.departureCityId = 6077243L;
        montreal.departureCityName = "Montreal";
        montreal.departureCityLatitude = 45.5017;
        montreal.departureCityLongitude = -73.5673;
        assertEquals(accessibility.calculate(porto(), intent("CA")),
                accessibility.calculate(porto(), montreal));
        assertEquals(duration.calculate(porto(), intent("CA"), TAGS),
                duration.calculate(porto(), montreal, TAGS));
    }

    @Test
    void shouldPreserveMissingInputBehavior() {
        assertEquals(0, accessibility.calculate(porto(), null).score());
        assertEquals(0, accessibility.calculate(null, vancouver()).score());
        assertEquals(0, duration.calculate(porto(), null, TAGS).score());
        TripIntent intent = vancouver();
        intent.durationDays = null;
        assertEquals(0, duration.calculate(porto(), intent, TAGS).score());
        Destination destination = porto();
        destination.latitude = null;
        assertEquals(0, accessibility.calculate(destination, vancouver()).score());
        assertEquals(0, duration.calculate(destination, vancouver(), TAGS).score());
    }

    @Test
    void shouldKeepExistingScoreBounds() {
        for (int days : new int[]{1, 3, 4, 5, 7, 8, 9, 14, 365}) {
            for (String traveler : List.of("solo", "family")) {
                for (double[] point : new double[][]{
                        {41.1579, -8.6291}, {35.6762, 139.6503}, {-8.3405, 115.0920}}) {
                    TripIntent intent = vancouver();
                    intent.durationDays = days;
                    intent.travelerType = traveler;
                    Destination destination = porto();
                    destination.latitude = point[0];
                    destination.longitude = point[1];
                    int a = accessibility.calculate(destination, intent).score();
                    int d = duration.calculate(destination, intent, TAGS).score();
                    assertTrue(a >= -8 && a <= 4);
                    assertTrue(d >= -18 && d <= 10);
                }
            }
        }
    }

    @Test
    void shouldRecognizeOnlyExplicitCityScoringVersion() throws Exception {
        assertFalse(new ScoringVersion().usesDepartureCityOrigin());
        assertFalse(version(new UUID(0, 1)).usesDepartureCityOrigin());
        assertTrue(version(ScoringVersion.DEPARTURE_CITY_ORIGIN_VERSION_ID)
                .usesDepartureCityOrigin());
        assertTrue(version(ScoringVersion.SUNSHINE_INDEPENDENCE_VERSION_ID)
                .usesDepartureCityOrigin());
        assertTrue(version(ScoringVersion.BUDGET_GASTRONOMY_SEPARATION_VERSION_ID)
                .usesDepartureCityOrigin());
    }

    @Test
    void shouldKeepHistoricalSummaryAlignedWithItsOriginMode() throws Exception {
        RecommendationResult result = new RecommendationResult();
        result.destination = porto();
        result.session = new RecommendationSession();
        result.session.tripIntent = vancouver();
        result.finalRankScore = BigDecimal.valueOf(81);
        result.session.scoringVersion = version(new UUID(0, 1));
        RecommendationService service = recommendationService(null);
        Method method = RecommendationService.class.getDeclaredMethod(
                "toAccessibilitySummary", RecommendationResult.class);
        method.setAccessible(true);
        var legacy = (RecommendationResponse.AccessibilitySummary) method.invoke(service, result);
        assertEquals("Transport aller-retour à vérifier pour confirmer le budget total",
                legacy.description());
        result.session.scoringVersion = version(ScoringVersion.DEPARTURE_CITY_ORIGIN_VERSION_ID);
        var current = (RecommendationResponse.AccessibilitySummary) method.invoke(service, result);
        assertEquals("Destination lointaine : transport à anticiper dans le budget total",
                current.description());
        result.session.scoringVersion = version(ScoringVersion.SUNSHINE_INDEPENDENCE_VERSION_ID);
        var next = (RecommendationResponse.AccessibilitySummary) method.invoke(service, result);
        assertEquals(current, next);
        result.session.scoringVersion = version(ScoringVersion.BUDGET_GASTRONOMY_SEPARATION_VERSION_ID);
        assertEquals(current, method.invoke(service, result));
        assertEquals(BigDecimal.valueOf(81), result.finalRankScore);
    }

    @Test
    void shouldChooseExplicitVersionInsteadOfFirstRepositoryRow() throws Exception {
        ScoringVersion expected = version(ScoringVersion.BUDGET_GASTRONOMY_SEPARATION_VERSION_ID);
        ScoringVersionRepository repository = new ScoringVersionRepository() {
            @Override
            public ScoringVersion findById(UUID id) {
                assertEquals(ScoringVersion.BUDGET_GASTRONOMY_SEPARATION_VERSION_ID, id);
                return expected;
            }
            @Override
            public List<ScoringVersion> listAll() {
                throw new AssertionError("Version must not depend on row ordering");
            }
        };
        Method method = RecommendationService.class.getDeclaredMethod("findDefaultScoringVersion");
        method.setAccessible(true);
        assertSame(expected, method.invoke(recommendationService(repository)));
    }

    private RecommendationService recommendationService(ScoringVersionRepository repository)
            throws Exception {
        Constructor<?> constructor = Arrays.stream(RecommendationService.class.getConstructors())
                .filter(c -> Arrays.asList(c.getParameterTypes())
                        .contains(AccessibilityScoreService.class))
                .findFirst().orElseThrow();
        Class<?>[] types = constructor.getParameterTypes();
        Object[] values = new Object[types.length];
        for (int i = 0; i < types.length; i++) {
            if (types[i] == AccessibilityScoreService.class) values[i] = accessibility;
            if (types[i] == ScoringVersionRepository.class) values[i] = repository;
        }
        return (RecommendationService) constructor.newInstance(values);
    }

    private static ScoringVersion version(UUID id) throws Exception {
        ScoringVersion version = new ScoringVersion();
        Field field = ScoringVersion.class.getDeclaredField("id");
        field.setAccessible(true);
        field.set(version, id);
        return version;
    }

    private static TripIntent intent(String country) {
        TripIntent intent = new TripIntent();
        intent.departureCountryCode = country;
        intent.travelerType = "solo";
        intent.durationDays = 7;
        return intent;
    }

    private static TripIntent vancouver() {
        TripIntent intent = intent("CA");
        intent.departureCityId = 6173331L;
        intent.departureCityName = "Vancouver";
        intent.departureCityLatitude = 49.2827;
        intent.departureCityLongitude = -123.1207;
        return intent;
    }

    private static Destination porto() {
        Destination destination = new Destination();
        destination.countryCode = "PT";
        destination.continent = "Europe";
        destination.latitude = 41.1579;
        destination.longitude = -8.6291;
        return destination;
    }
}
