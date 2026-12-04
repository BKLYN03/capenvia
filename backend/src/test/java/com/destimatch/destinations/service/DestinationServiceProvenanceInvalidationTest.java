package com.destimatch.destinations.service;

import com.destimatch.destinations.api.dto.request.UpdateDestinationRequest;
import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.persistence.DestinationRepository;
import com.destimatch.destinations.persistence.DestinationTagRepository;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class DestinationServiceProvenanceInvalidationTest {

    @Test
    void changingSourcedFieldsClearsTheirProvenance() {
        Destination destination = destinationWithSources();

        serviceFor(destination).update(
                destination.id,
                updateRequest(
                        new BigDecimal("125.00"),
                        "December-March",
                        "Spanish",
                        "Spanish and Quechua",
                        "USD",
                        "high",
                        false,
                        "Visa rules changed"
                )
        );

        assertEquals(new BigDecimal("125.00"), destination.averageDailyCost);
        assertEquals("December-March", destination.bestPeriod);
        assertEquals("Spanish", destination.primaryLanguage);
        assertEquals("Spanish and Quechua", destination.spokenLanguages);
        assertEquals("USD", destination.currencyCode);
        assertEquals("high", destination.safetyLevel);
        assertEquals("Visa rules changed", destination.visaInfo);
        assertCleared(
                destination.averageDailyCostSourceName,
                destination.averageDailyCostSourceUrl,
                destination.averageDailyCostVerifiedOn
        );
        assertCleared(
                destination.bestPeriodSourceName,
                destination.bestPeriodSourceUrl,
                destination.bestPeriodVerifiedOn
        );
        assertCleared(
                destination.languageSourceName,
                destination.languageSourceUrl,
                destination.languageVerifiedOn
        );
        assertCleared(
                destination.safetySourceName,
                destination.safetySourceUrl,
                destination.safetyVerifiedOn
        );
        assertCleared(
                destination.visaSourceName,
                destination.visaSourceUrl,
                destination.visaVerifiedOn
        );
    }

    @Test
    void changingCurrencyWithoutANewAverageClearsTheOldAmount() {
        Destination destination = destinationWithSources();

        serviceFor(destination).update(
                destination.id,
                updateRequest(null, null, null, null, "USD", null, null, null)
        );

        assertNull(destination.averageDailyCost);
        assertCleared(
                destination.averageDailyCostSourceName,
                destination.averageDailyCostSourceUrl,
                destination.averageDailyCostVerifiedOn
        );
    }

    @Test
    void changingCoordinatesClearsTheirProvenance() {
        Destination destination = destinationWithSources();
        destination.latitude = 10.0;
        destination.longitude = 20.0;
        destination.coordinatesSourceName = "OpenStreetMap";
        destination.coordinatesSourceUrl = "https://www.openstreetmap.org/relation/1";
        destination.coordinatesVerifiedOn = LocalDate.of(2026, 12, 4);

        serviceFor(destination).update(
                destination.id,
                coordinatesUpdateRequest(11.0, 21.0)
        );

        assertEquals(11.0, destination.latitude);
        assertEquals(21.0, destination.longitude);
        assertCleared(
                destination.coordinatesSourceName,
                destination.coordinatesSourceUrl,
                destination.coordinatesVerifiedOn
        );
    }

    private Destination destinationWithSources() {
        Destination destination = new Destination();
        destination.id = UUID.randomUUID();
        destination.averageDailyCost = new BigDecimal("100.00");
        destination.averageDailyCostSourceName = "Source";
        destination.averageDailyCostSourceUrl = "https://example.org/cost";
        destination.averageDailyCostVerifiedOn = LocalDate.of(2026, 12, 3);
        destination.bestPeriod = "June-September";
        destination.bestPeriodSourceName = "Source";
        destination.bestPeriodSourceUrl = "https://example.org/period";
        destination.bestPeriodVerifiedOn = LocalDate.of(2026, 12, 3);
        destination.primaryLanguage = "English";
        destination.spokenLanguages = "English";
        destination.languageSourceName = "Source";
        destination.languageSourceUrl = "https://example.org/language";
        destination.languageVerifiedOn = LocalDate.of(2026, 12, 3);
        destination.currencyCode = "EUR";
        destination.safetyLevel = "medium";
        destination.safetySourceName = "Source";
        destination.safetySourceUrl = "https://example.org/safety";
        destination.safetyVerifiedOn = LocalDate.of(2026, 12, 3);
        destination.visaRequiredForFr = true;
        destination.visaInfo = "Current visa rules";
        destination.visaSourceName = "Source";
        destination.visaSourceUrl = "https://example.org/visa";
        destination.visaVerifiedOn = LocalDate.of(2026, 12, 3);
        return destination;
    }

    private DestinationService serviceFor(Destination destination) {
        DestinationRepository destinations = new DestinationRepository() {
            @Override
            public Destination findById(UUID id) {
                return destination;
            }
        };
        DestinationTagRepository tags = new DestinationTagRepository() {
            @Override
            public long countByDestinationId(UUID destinationId) {
                return 0;
            }
        };

        return new DestinationService(destinations, tags, null, null, null, null);
    }

    private UpdateDestinationRequest updateRequest(
            BigDecimal averageDailyCost,
            String bestPeriod,
            String primaryLanguage,
            String spokenLanguages,
            String currencyCode,
            String safetyLevel,
            Boolean visaRequiredForFr,
            String visaInfo
    ) {
        return new UpdateDestinationRequest(
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                averageDailyCost,
                null,
                null,
                null,
                null,
                bestPeriod,
                primaryLanguage,
                spokenLanguages,
                currencyCode,
                null,
                safetyLevel,
                null,
                visaRequiredForFr,
                visaInfo
        );
    }

    private UpdateDestinationRequest coordinatesUpdateRequest(
            Double latitude,
            Double longitude
    ) {
        return new UpdateDestinationRequest(
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                latitude,
                longitude,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null
        );
    }

    private void assertCleared(String sourceName, String sourceUrl, LocalDate verifiedOn) {
        assertNull(sourceName);
        assertNull(sourceUrl);
        assertNull(verifiedOn);
    }
}
