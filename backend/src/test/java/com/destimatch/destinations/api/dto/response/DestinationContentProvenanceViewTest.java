package com.destimatch.destinations.api.dto.response;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.domain.DestinationBudgetProfile;
import com.destimatch.destinations.domain.DestinationHighlight;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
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
    void budgetProfileViewExposesItsEvidence() {
        DestinationBudgetProfile profile = new DestinationBudgetProfile();
        profile.sourceName = "Official visitor guide";
        profile.sourceUrl = "https://example.org/budget";
        profile.verifiedOn = LocalDate.of(2026, 10, 30);

        var view = PublicDestinationView.PublicDestinationBudgetProfileView.from(profile);

        assertEquals(profile.sourceName, view.sourceName());
        assertEquals(profile.sourceUrl, view.sourceUrl());
        assertEquals(profile.verifiedOn, view.verifiedOn());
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
        assertNull(budget.sourceName());
        assertNull(budget.sourceUrl());
        assertNull(budget.verifiedOn());
        assertNull(highlight.sourceName());
        assertNull(highlight.sourceUrl());
        assertNull(highlight.verifiedOn());
    }
}
