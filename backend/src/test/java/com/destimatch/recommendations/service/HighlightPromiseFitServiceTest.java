package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.DestinationHighlight;
import com.destimatch.recommendations.service.result.HighlightPromiseFitResult;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class HighlightPromiseFitServiceTest {

    private final HighlightPromiseFitService service = new HighlightPromiseFitService();

    @Test
    void sunAloneDoesNotImplyABeachIntent() {
        var highlights = List.of(highlight("Plage", "plage", "mer"));
        var sun = service.calculate(Set.of("soleil"), highlights);
        assertEquals(0, sun.score());
        assertTrue(sun.reasons().isEmpty());
        var beach = service.calculate(Set.of("soleil", "plage"), highlights);
        assertTrue(beach.reasons().contains("Expériences balnéaires concrètes disponibles"));
    }

    @Test
    void shouldRewardCultureIntentWithCulturalHighlights() {
        HighlightPromiseFitResult result = service.calculate(
                Set.of("culture"),
                List.of(highlight(
                        "Palais Bahia",
                        "Palais historique",
                        "Architecture, histoire, culture"
                ))
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Expériences culturelles concrètes à explorer"));
    }

    @Test
    void shouldRewardGastronomyIntentWithMarketHighlights() {
        HighlightPromiseFitResult result = service.calculate(
                Set.of("gastronomie"),
                List.of(highlight(
                        "Marché Jean-Talon",
                        "Marché gourmand",
                        "Gastronomie, vie locale, marché"
                ))
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Expériences concrètes autour de la gastronomie"));
    }

    @Test
    void budgetTagsAloneDoNotImplyGastronomy() {
        var highlights = List.of(highlight("Marché Jean-Talon", "Marché gourmand", "Gastronomie"));
        for (String tag : List.of("petit-budget", "budget-moyen", "premium")) {
            var result = service.calculate(Set.of(tag), highlights);
            assertEquals(0, result.score(), tag);
            assertTrue(result.reasons().isEmpty(), tag);
        }
    }

    @Test
    void budgetWithGastronomyStillRewardsGastronomyOnlyOnce() {
        var highlights = List.of(highlight("Marché Jean-Talon", "Marché gourmand", "Gastronomie"));
        var gastronomy = service.calculate(Set.of("gastronomie"), highlights);
        var combined = service.calculate(Set.of("gastronomie", "petit-budget", "budget-moyen"), highlights);
        assertEquals(3, gastronomy.score());
        assertEquals(gastronomy, combined);
    }

    @Test
    void shouldRewardNatureIntentWithNaturalHighlights() {
        HighlightPromiseFitResult result = service.calculate(
                Set.of("nature-faune", "randonnee"),
                List.of(highlight(
                        "Mont Royal",
                        "Parc urbain",
                        "Nature, vue, marche"
                ))
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Lieux naturels cohérents avec vos envies"));
    }

    @Test
    void shouldRewardRomanticIntentWithViewHighlights() {
        HighlightPromiseFitResult result = service.calculate(
                Set.of("romantique"),
                List.of(highlight(
                        "Miradouro da Senhora do Monte",
                        "Point de vue",
                        "Vue, photographie, coucher de soleil"
                ))
        );

        assertTrue(result.score() > 0);
        assertTrue(result.reasons().contains("Cadre concret adapté à une escapade en couple"));
    }

    @Test
    void shouldReturnNeutralWithoutHighlights() {
        HighlightPromiseFitResult result = service.calculate(
                Set.of("culture"),
                List.of()
        );

        assertEquals(0, result.score());
        assertTrue(result.reasons().isEmpty());
        assertTrue(result.tradeoffs().isEmpty());
    }

    private DestinationHighlight highlight(
            String name,
            String type,
            String bestForTags
    ) {
        DestinationHighlight highlight = new DestinationHighlight();
        highlight.name = name;
        highlight.type = type;
        highlight.shortDescription = name + " description";
        highlight.bestForTags = bestForTags;
        return highlight;
    }
}
