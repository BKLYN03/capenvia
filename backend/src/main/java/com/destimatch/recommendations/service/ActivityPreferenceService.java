package com.destimatch.recommendations.service;

import jakarta.enterprise.context.ApplicationScoped;

import java.util.Set;

@ApplicationScoped
public class ActivityPreferenceService {

    private static final Set<String> NATURE_RELATED_TAGS = Set.of(
            "nature-faune",
            "randonnee",
            "aventure",
            "road-trip",
            "photographie",
            "calme",
            "plage"
    );

    public int calculateAdjustment(
            Set<String> intentTagSlugs,
            Set<String> destinationTagSlugs
    ) {
        if (intentTagSlugs == null
                || intentTagSlugs.isEmpty()
                || destinationTagSlugs == null
                || destinationTagSlugs.isEmpty()) {
            return 0;
        }

        int adjustment = 0;

        if (intentTagSlugs.contains("nature-faune")) {
            adjustment += calculateNatureFaunaAdjustment(destinationTagSlugs);
        }

        return Math.clamp(adjustment, -8, 8);
    }

    public boolean hasExplicitNaturePreference(Set<String> intentTagSlugs) {
        return intentTagSlugs != null && intentTagSlugs.contains("nature-faune");
    }

    public boolean hasNatureSignal(Set<String> destinationTagSlugs) {
        return destinationTagSlugs != null
                && destinationTagSlugs.stream().anyMatch(NATURE_RELATED_TAGS::contains);
    }

    private int calculateNatureFaunaAdjustment(Set<String> destinationTagSlugs) {
        if (destinationTagSlugs.contains("nature-faune")) {
            return 8;
        }

        int score = 0;

        if (destinationTagSlugs.contains("randonnee")) {
            score += 4;
        }

        if (destinationTagSlugs.contains("aventure")
                || destinationTagSlugs.contains("road-trip")) {
            score += 3;
        }

        if (destinationTagSlugs.contains("photographie")
                || destinationTagSlugs.contains("calme")) {
            score += 2;
        }

        if (destinationTagSlugs.contains("plage")) {
            score += 1;
        }

        if (score > 0) {
            return Math.min(score, 6);
        }

        return -6;
    }
}
