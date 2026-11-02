package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.DestinationHighlight;
import com.destimatch.recommendations.service.result.HighlightPromiseFitResult;
import jakarta.enterprise.context.ApplicationScoped;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@ApplicationScoped
public class HighlightPromiseFitService {

    private static final Set<String> CULTURE_TAGS = Set.of(
            "culture",
            "city-break",
            "authentique",
            "spirituel"
    );

    private static final Set<String> GASTRONOMY_TAGS = Set.of(
            "gastronomie",
            "petit-budget",
            "budget-moyen"
    );

    private static final Set<String> NATURE_TAGS = Set.of(
            "nature-faune",
            "randonnee",
            "aventure",
            "road-trip",
            "photographie"
    );

    private static final Set<String> BEACH_TAGS = Set.of(
            "plage",
            "tropical",
            "soleil"
    );

    private static final Set<String> ROMANTIC_TAGS = Set.of(
            "romantique",
            "couple",
            "calme"
    );

    public HighlightPromiseFitResult calculate(
            Set<String> intentTagSlugs,
            List<DestinationHighlight> highlights
    ) {
        if (intentTagSlugs == null
                || intentTagSlugs.isEmpty()
                || highlights == null
                || highlights.isEmpty()) {
            return HighlightPromiseFitResult.neutral();
        }

        List<String> reasons = new ArrayList<>();
        int score = 0;

        if (hasAny(intentTagSlugs, CULTURE_TAGS)) {
            HighlightMatch match = findMatch(highlights, Set.of(
                    "culture",
                    "patrimoine",
                    "histoire",
                    "architecture",
                    "monument",
                    "temple",
                    "sanctuaire",
                    "musee",
                    "musée",
                    "quartier historique",
                    "palais"
            ));

            if (match != null) {
                reasons.add("Expériences culturelles concrètes à explorer");
                score += 3;
            }
        }

        if (hasAny(intentTagSlugs, GASTRONOMY_TAGS)) {
            HighlightMatch match = findMatch(highlights, Set.of(
                    "gastronomie",
                    "food",
                    "cuisine",
                    "marche",
                    "marché",
                    "street food",
                    "restaurant",
                    "gourmand",
                    "produits locaux"
            ));

            if (match != null) {
                reasons.add("Expériences concrètes autour de la gastronomie");
                score += 3;
            }
        }

        if (hasAny(intentTagSlugs, NATURE_TAGS)) {
            HighlightMatch match = findMatch(highlights, Set.of(
                    "nature",
                    "montagne",
                    "fjords",
                    "parc",
                    "sentier",
                    "randonnee",
                    "randonnée",
                    "marche",
                    "vue",
                    "promenade",
                    "foret",
                    "forêt",
                    "bambou",
                    "rivière",
                    "cascade"
            ));

            if (match != null) {
                reasons.add("Lieux naturels cohérents avec vos envies");
                score += 3;
            }
        }

        if (hasAny(intentTagSlugs, BEACH_TAGS)) {
            HighlightMatch match = findMatch(highlights, Set.of(
                    "plage",
                    "mer",
                    "ocean",
                    "océan",
                    "bord de mer",
                    "crique",
                    "ile",
                    "île",
                    "lagon",
                    "baie",
                    "tropical"
            ));

            if (match != null) {
                reasons.add("Expériences balnéaires concrètes disponibles");
                score += 3;
            }
        }

        if (hasAny(intentTagSlugs, ROMANTIC_TAGS)) {
            HighlightMatch match = findMatch(highlights, Set.of(
                    "vue",
                    "coucher de soleil",
                    "panorama",
                    "ruelles",
                    "jardin",
                    "calme",
                    "promenade",
                    "quartier historique",
                    "bord de mer",
                    "détente",
                    "detente"
            ));

            if (match != null) {
                reasons.add("Cadre concret adapté à une escapade en couple");
                score += 2;
            }
        }

        return new HighlightPromiseFitResult(
                Math.clamp(score, 0, 6),
                reasons.stream().distinct().limit(3).toList(),
                List.of()
        );
    }

    private HighlightMatch findMatch(
            List<DestinationHighlight> highlights,
            Set<String> keywords
    ) {
        for (DestinationHighlight highlight : highlights) {
            String searchable = normalize(join(
                    highlight.name,
                    highlight.type,
                    highlight.shortDescription,
                    highlight.bestForTags
            ));

            if (searchable == null) {
                continue;
            }

            for (String keyword : keywords) {
                if (searchable.contains(normalize(keyword))) {
                    return new HighlightMatch(highlight.name);
                }
            }
        }

        return null;
    }

    private boolean hasAny(Set<String> values, Set<String> candidates) {
        return values.stream().anyMatch(candidates::contains);
    }

    private String join(String... values) {
        StringBuilder builder = new StringBuilder();

        for (String value : values) {
            if (value == null || value.isBlank()) {
                continue;
            }

            if (!builder.isEmpty()) {
                builder.append(" ");
            }

            builder.append(value);
        }

        return builder.isEmpty() ? null : builder.toString();
    }

    private String normalize(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        String withoutAccents = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");

        return withoutAccents.trim().toLowerCase(Locale.ROOT);
    }

    private record HighlightMatch(String name) {
    }
}
