package com.destimatch.destinations.api.dto.response;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.domain.DestinationBudgetProfile;
import com.destimatch.destinations.domain.DestinationHighlight;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;

class DestinationContentProvenanceViewTest {

    @Test
    void destinationViewExposesItsDescriptionEvidence() {
        Destination destination = new Destination();
        destination.sourceName = "Official visitor guide";
        destination.sourceUrl = "https://example.org/destination";
        destination.verifiedOn = LocalDate.of(2026, 11, 9);

        var view = PublicDestinationView.from(destination, List.of());

        assertEquals(destination.sourceName, view.sourceName());
        assertEquals(destination.sourceUrl, view.sourceUrl());
        assertEquals(destination.verifiedOn, view.verifiedOn());
    }

    @Test
    void destinationViewExposesPracticalInformationEvidence() {
        Destination destination = new Destination();
        LocalDate verifiedOn = LocalDate.of(2026, 12, 3);
        destination.averageDailyCostSourceName = "Budget source";
        destination.averageDailyCostSourceUrl = "https://example.org/cost";
        destination.averageDailyCostVerifiedOn = verifiedOn;
        destination.coordinatesSourceName = "© OpenStreetMap contributors (ODbL)";
        destination.coordinatesSourceUrl = "https://www.openstreetmap.org/relation/1";
        destination.coordinatesVerifiedOn = verifiedOn;
        destination.bestPeriodSourceName = "Climate source";
        destination.bestPeriodSourceUrl = "https://example.org/period";
        destination.bestPeriodVerifiedOn = verifiedOn;
        destination.languageSourceName = "Language source";
        destination.languageSourceUrl = "https://example.org/language";
        destination.languageVerifiedOn = verifiedOn;
        destination.safetySourceName = "Safety source";
        destination.safetySourceUrl = "https://example.org/safety";
        destination.safetyVerifiedOn = verifiedOn;
        destination.visaSourceName = "Visa source";
        destination.visaSourceUrl = "https://example.org/visa";
        destination.visaVerifiedOn = verifiedOn;

        var view = PublicDestinationView.from(destination, List.of());

        assertSource(
                view.averageDailyCostSource(),
                "Budget source",
                "https://example.org/cost",
                verifiedOn
        );
        assertSource(
                view.coordinatesSource(),
                "© OpenStreetMap contributors (ODbL)",
                "https://www.openstreetmap.org/relation/1",
                verifiedOn
        );
        assertSource(
                view.bestPeriodSource(),
                "Climate source",
                "https://example.org/period",
                verifiedOn
        );
        assertSource(
                view.languageSource(),
                "Language source",
                "https://example.org/language",
                verifiedOn
        );
        assertSource(
                view.safetySource(),
                "Safety source",
                "https://example.org/safety",
                verifiedOn
        );
        assertSource(
                view.visaSource(),
                "Visa source",
                "https://example.org/visa",
                verifiedOn
        );
    }

    @Test
    void budgetProfileViewExposesItsEvidence() {
        DestinationBudgetProfile profile = new DestinationBudgetProfile();
        profile.geographicScope = "country_or_territory";
        profile.sourceName = "Official visitor guide";
        profile.sourceUrl = "https://example.org/budget";
        profile.verifiedOn = LocalDate.of(2026, 10, 30);

        var view = PublicDestinationView.PublicDestinationBudgetProfileView.from(profile);

        assertEquals(profile.sourceName, view.sourceName());
        assertEquals(profile.sourceUrl, view.sourceUrl());
        assertEquals(profile.verifiedOn, view.verifiedOn());
        assertEquals(profile.geographicScope, view.geographicScope());
    }

    @Test
    void highlightViewExposesItsEvidenceSeparatelyFromImageCredit() {
        DestinationHighlight highlight = new DestinationHighlight();
        highlight.sourceName = "Official visitor guide";
        highlight.sourceUrl = "https://example.org/highlight";
        highlight.verifiedOn = LocalDate.of(2026, 10, 30);
        highlight.creditLabel = "Photographer";
        highlight.creditUrl = "https://example.org/photo";

        var view = PublicDestinationView.PublicDestinationHighlightView.from(highlight);

        assertEquals(highlight.sourceName, view.sourceName());
        assertEquals(highlight.sourceUrl, view.sourceUrl());
        assertEquals(highlight.verifiedOn, view.verifiedOn());
        assertEquals(highlight.creditLabel, view.creditLabel());
        assertEquals(highlight.creditUrl, view.creditUrl());
    }

    @Test
    void absentEvidenceRemainsExplicitlyAbsent() {
        var budget = PublicDestinationView.PublicDestinationBudgetProfileView.from(
                new DestinationBudgetProfile()
        );
        var highlight = PublicDestinationView.PublicDestinationHighlightView.from(
                new DestinationHighlight()
        );
        var destination = PublicDestinationView.from(new Destination(), List.of());

        assertNull(destination.sourceName());
        assertNull(destination.sourceUrl());
        assertNull(destination.verifiedOn());
        assertNull(destination.coordinatesSource());
        assertNull(destination.averageDailyCostSource());
        assertNull(destination.bestPeriodSource());
        assertNull(destination.languageSource());
        assertNull(destination.safetySource());
        assertNull(destination.visaSource());
        assertNull(budget.sourceName());
        assertNull(budget.sourceUrl());
        assertNull(budget.verifiedOn());
        assertNull(highlight.sourceName());
        assertNull(highlight.sourceUrl());
        assertNull(highlight.verifiedOn());
    }

    private void assertSource(
            PublicDestinationView.PublicDestinationContentSourceView source,
            String expectedName,
            String expectedUrl,
            LocalDate expectedDate
    ) {
        assertNotNull(source);
        assertEquals(expectedName, source.sourceName());
        assertEquals(expectedUrl, source.sourceUrl());
        assertEquals(expectedDate, source.verifiedOn());
    }
}
