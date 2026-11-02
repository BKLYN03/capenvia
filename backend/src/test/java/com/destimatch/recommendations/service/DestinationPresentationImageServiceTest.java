package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.api.dto.response.RecommendationResponse;
import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class DestinationPresentationImageServiceTest {
    private static final UUID ID = UUID.fromString("00000000-0000-0000-0000-000000000001");
    private static final String A = "https://images.unsplash.com/photo-a";
    private static final String B = "https://images.unsplash.com/photo-b";
    private Destination destination() {
        var d = new Destination(); d.id = ID; d.published = true;
        d.canonicalName = "Porto"; d.heroImageUrl = B; return d;
    }
    private DestinationPresentationImageService.Candidate image(int order, int id, String url) {
        return new DestinationPresentationImageService.Candidate(ID, url, "  Douro  ",
                "Auteur", "https://unsplash.com/@a", order, new UUID(0, id));
    }
    @Test void positionThenUuidAndNoMutation() {
        var d = destination();
        var rows = new ArrayList<>(List.of(image(9, 1, B), image(0, 3, B), image(0, 2, A)));
        var before = List.copyOf(rows);
        var result = DestinationPresentationImageService.select(List.of(d), rows).get(ID);
        assertEquals(A, result.imageUrl()); assertEquals("Douro", result.altText());
        assertEquals("Auteur", result.creditLabel()); assertEquals("https://unsplash.com/@a", result.creditUrl());
        assertEquals(before, rows); assertEquals(B, d.heroImageUrl);
    }
    @Test void emptyAlbumUsesHeroWithoutInventingCredit() {
        var result = DestinationPresentationImageService.select(List.of(destination()), List.of()).get(ID);
        assertEquals(B, result.imageUrl()); assertEquals("Vue de Porto", result.altText());
        assertNull(result.creditLabel()); assertNull(result.creditUrl());
    }
    @Test void invalidAlbumDoesNotPreventFallback() {
        var result = DestinationPresentationImageService.select(List.of(destination()),
                List.of(image(0, 1, "javascript:alert(1)"))).get(ID);
        assertEquals(B, result.imageUrl());
    }
    @Test void absentAndUnpublishedAreOmitted() {
        var d = destination(); d.heroImageUrl = null;
        assertTrue(DestinationPresentationImageService.select(List.of(d), List.of()).isEmpty());
        d.published = false;
        assertTrue(DestinationPresentationImageService.select(List.of(d), List.of(image(0, 1, A))).isEmpty());
    }
    @Test void unsafeCreditsAreNotLinkedAndAltFallsBack() {
        var row = new DestinationPresentationImageService.Candidate(ID, A, "  ", "Auteur",
                "javascript:alert(1)", 0, ID);
        var result = DestinationPresentationImageService.select(List.of(destination()), List.of(row)).get(ID);
        assertEquals("Vue de Porto", result.altText()); assertNull(result.creditUrl());
        assertEquals("Auteur", result.creditLabel());
    }
    @Test void duplicatesAndForeignRowsDoNotLeak() {
        var foreign = new DestinationPresentationImageService.Candidate(UUID.randomUUID(), A,
                null, null, null, 0, ID);
        assertEquals(1, DestinationPresentationImageService.select(
                List.of(destination(), destination()), List.of(foreign, image(1, 2, A))).size());
    }
    @Test void emptyBatchDoesNotNeedEntityManager() {
        assertTrue(new DestinationPresentationImageService(null).load(List.of()).isEmpty());
    }
    @Test void batchUsesOneScalarQueryForDuplicateDestinations() {
        int[] calls = {0};
        Object[] bound = {null};
        var query = (jakarta.persistence.TypedQuery<?>) java.lang.reflect.Proxy.newProxyInstance(
                getClass().getClassLoader(), new Class<?>[]{jakarta.persistence.TypedQuery.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "setParameter" -> { bound[0] = args[1]; yield proxy; }
                    case "getResultList" -> List.<Object[]>of(new Object[]{ID, A, null, null, null, 0, ID});
                    default -> throw new UnsupportedOperationException(method.getName());
                });
        var em = (jakarta.persistence.EntityManager) java.lang.reflect.Proxy.newProxyInstance(
                getClass().getClassLoader(), new Class<?>[]{jakarta.persistence.EntityManager.class},
                (proxy, method, args) -> {
                    assertEquals("createQuery", method.getName());
                    assertTrue(((String) args[0]).contains("select i.destination.id"));
                    calls[0]++; return query;
                });
        var result = new DestinationPresentationImageService(em).load(List.of(destination(), destination()));
        assertEquals(1, calls[0]); assertEquals(List.of(ID), bound[0]);
        assertEquals(A, result.get(ID).imageUrl());
    }
    @Test void oldDtoConstructorRemainsAvailable() {
        var old = new RecommendationResponse.RecommendationResult(ID, "Porto", "porto",
                "Portugal", "EUROPE", null, null, null, null, null, null, null,
                null, 42, null, null, null, List.of(), List.of(), List.of());
        assertNull(old.presentationImage()); assertEquals(42, old.score());
    }
}
