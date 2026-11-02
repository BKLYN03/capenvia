package com.destimatch.destinations.service;

import com.destimatch.destinations.api.dto.response.PublicDestinationView;
import com.destimatch.destinations.domain.*;
import org.junit.jupiter.api.Test;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;

class DestinationArrivalPointServiceTest {
    private DestinationArrivalPoint point() {
        var p = new DestinationArrivalPoint(); p.id = UUID.randomUUID();
        p.kind = "airport"; p.name = " Point de test "; p.published = true;
        p.sourceName = " Source de test "; p.sourceUrl = " https://example.org/access ";
        p.verifiedOn = LocalDate.of(2026, 1, 15); return p;
    }
    @Test void completePublishedPointIsVisible() {
        assertTrue(DestinationArrivalPointService.isPublishable(point()));
    }
    @Test void supportsOnlyTheThreeDeclaredKinds() {
        for (String kind : List.of("airport", "train_station", "port")) {
            var p = point(); p.kind = kind;
            assertTrue(DestinationArrivalPointService.isPublishable(p));
        }
        var p = point(); p.kind = "nearest_airport";
        assertFalse(DestinationArrivalPointService.isPublishable(p));
        p.kind = null; assertFalse(DestinationArrivalPointService.isPublishable(p));
    }
    @Test void draftsAndNullsAreNotVisible() {
        assertFalse(DestinationArrivalPointService.isPublishable(null));
        var p = point(); p.published = false;
        assertFalse(DestinationArrivalPointService.isPublishable(p));
        p.published = null; assertFalse(DestinationArrivalPointService.isPublishable(p));
    }
    @Test void requiresEditorialNameSourceAndDate() {
        for (int n = 0; n < 5; n++) {
            var p = point();
            switch (n) {
                case 0 -> p.name = " "; case 1 -> p.sourceName = " ";
                case 2 -> p.verifiedOn = null; case 3 -> p.sourceUrl = null;
                case 4 -> p.name = null;
            }
            assertFalse(DestinationArrivalPointService.isPublishable(p));
        }
    }
    @Test void sourceLinkMustUseHttpsWithoutCredentials() {
        for (String url : List.of("http://example.org", "javascript:alert(1)",
                "//example.org", "https://user:secret@example.org", "https://", "https://exa mple.org")) {
            assertFalse(DestinationArrivalPointService.safeSourceUrl(url));
        }
        assertTrue(DestinationArrivalPointService.safeSourceUrl("https://example.org/access#train"));
    }
    @Test void mappingKeepsSourceDateAndOptionalInformation() {
        var p = point(); p.code = "TEST"; p.accessNote = "Texte éditorial de test.";
        var view = PublicDestinationView.PublicDestinationArrivalPointView.from(p);
        assertEquals(p.id, view.id()); assertEquals("Point de test", view.name());
        assertEquals("TEST", view.code()); assertEquals(p.accessNote, view.accessNote());
        assertEquals("Source de test", view.sourceName());
        assertEquals("https://example.org/access", view.sourceUrl());
        assertEquals(p.verifiedOn, view.verifiedOn());
    }
    @Test void olderFactoryRemainsAvailableWithAnEmptyCollection() {
        var view = PublicDestinationView.from(new Destination(), List.of(), List.of(), List.of(), List.of(), null);
        assertTrue(view.arrivalPoints().isEmpty());
    }
    @Test void twoArgumentFactoryRemainsAvailable() {
        assertTrue(PublicDestinationView.from(new Destination(), List.of()).arrivalPoints().isEmpty());
    }
    @Test void newFactoryMapsPointsAndAcceptsAbsentCollection() {
        var input = List.of(point());
        var view = PublicDestinationView.from(new Destination(), List.of(), List.of(), List.of(), List.of(), null, input);
        assertEquals(1, view.arrivalPoints().size()); assertEquals(1, input.size());
        assertTrue(PublicDestinationView.from(new Destination(), List.of(), List.of(), List.of(), List.of(), null, null)
                .arrivalPoints().isEmpty());
    }
}
