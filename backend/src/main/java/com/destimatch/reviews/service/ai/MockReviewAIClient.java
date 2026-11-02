package com.destimatch.reviews.service.ai;

import jakarta.enterprise.context.ApplicationScoped;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@ApplicationScoped
public class MockReviewAIClient implements ReviewAIClient {

    @Override
    public ReviewAIResult analyze(ReviewAIInput input) {
        String content = input.content() == null ? "" : input.content();
        String normalized = normalize(content);

        String cleanliness = detectCleanliness(normalized);
        String price = detectPrice(normalized);
        String vibe = detectVibe(normalized);
        List<String> keywords = extractKeywords(normalized);

        return new ReviewAIResult(
                detectLanguage(normalized),
                cleanliness,
                price,
                vibe,
                keywords,
                72
        );
    }

    private String detectLanguage(String text) {
        if (
                text.toLowerCase().contains("tres")
                        || text.toLowerCase().contains("très")
                        || text.toLowerCase().contains("bonne")
                        || text.toLowerCase().contains("cher")
                        || text.toLowerCase().contains("calme")
                        || text.toLowerCase().contains("ambiance")
        ) {
            return "fr";
        }

        return "unknown";
    }

    private String detectCleanliness(String text) {
        if (text.toLowerCase().contains("sale") || text.toLowerCase().contains("dirty")) {
            return "negative";
        }

        if (
                text.toLowerCase().contains("propre")
                        || text.toLowerCase().contains("clean")
                        || text.toLowerCase().contains("soigne")
        ) {
            return "positive";
        }

        return "unknown";
    }

    private String detectPrice(String text) {
        if (
                text.toLowerCase().contains("cher")
                        || text.toLowerCase().contains("trop cher")
                        || text.toLowerCase().contains("expensive")
        ) {
            return "negative";
        }

        if (
                text.toLowerCase().contains("abordable")
                        || text.toLowerCase().contains("bon prix")
                        || text.toLowerCase().contains("budget")
                        || text.toLowerCase().contains("rapport qualite prix")
        ) {
            return "positive";
        }

        return "neutral";
    }

    private String detectVibe(String text) {
        if (
                text.toLowerCase().contains("bruyant")
                        || text.toLowerCase().contains("stressant")
                        || text.toLowerCase().contains("dangereux")
        ) {
            return "negative";
        }

        if (
                text.toLowerCase().contains("calme")
                        || text.toLowerCase().contains("agreable")
                        || text.toLowerCase().contains("ambiance")
                        || text.toLowerCase().contains("vivant")
                        || text.toLowerCase().contains("culturel")
        ) {
            return "positive";
        }

        return "neutral";
    }

    private List<String> extractKeywords(String text) {
        List<String> keywords = new ArrayList<>();

        addIfPresent(keywords, text, "calme");
        addIfPresent(keywords, text, "securite");
        addIfPresent(keywords, text, "budget");
        addIfPresent(keywords, text, "culturel");
        addIfPresent(keywords, text, "ambiance");
        addIfPresent(keywords, text, "propre");
        addIfPresent(keywords, text, "cher");
        addIfPresent(keywords, text, "touristique");

        if (keywords.size() < 2) {
            keywords.add("experience");
        }

        if (keywords.size() < 2) {
            keywords.add("voyage");
        }

        return keywords.stream()
                .distinct()
                .limit(5)
                .toList();
    }

    private void addIfPresent(List<String> keywords, String text, String keyword) {
        if (text.toLowerCase().contains(keyword)) {
            keywords.add(keyword);
        }
    }

    private String normalize(String value) {
        String lower = value.toLowerCase(Locale.ROOT);

        return Normalizer.normalize(lower, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replaceAll("[^a-z0-9\\s]", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }
}
