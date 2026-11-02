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
