package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.service.result.ReviewPromiseFitResult;
import jakarta.enterprise.context.ApplicationScoped;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@ApplicationScoped
public class ReviewPromiseFitService {

    private static final Set<String> VIBE_SENSITIVE_TAGS = Set.of(
            "calme",
            "festif",
            "romantique",
            "couple",
            "city-break",
            "culture",
            "authentique",
            "depaysant"
    );

    private static final Set<String> BUDGET_SENSITIVE_TAGS = Set.of(
            "petit-budget",
            "budget-moyen"
    );

    public ReviewPromiseFitResult calculate(
            Destination destination,
            Set<String> intentTagSlugs,
            String budgetLevel,
            String travelerType
    ) {
        if (destination == null
                || destination.aiSignalsReviewCount == null
                || destination.aiSignalsReviewCount <= 0) {
            return ReviewPromiseFitResult.neutral();
        }

        List<String> reasons = new ArrayList<>();
        List<String> tradeoffs = new ArrayList<>();

        int score = 0;

        score += calculateVibePromiseFit(
                destination,
                intentTagSlugs,
                travelerType,
                reasons,
                tradeoffs
        );

        score += calculatePricePromiseFit(
                destination,
                intentTagSlugs,
                budgetLevel,
                reasons,
                tradeoffs
        );

        score += calculateCleanlinessPromiseFit(
                destination,
                travelerType,
                reasons,
                tradeoffs
        );

        return new ReviewPromiseFitResult(
                Math.clamp(score, -6, 6),
                reasons.stream().distinct().limit(3).toList(),
                tradeoffs.stream().distinct().limit(3).toList()
        );
    }

    private int calculateVibePromiseFit(
            Destination destination,
            Set<String> intentTagSlugs,
            String travelerType,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        if (destination.aiScoreVibe == null) {
            return 0;
        }

        boolean vibeSensitiveIntent =
                hasAny(intentTagSlugs, VIBE_SENSITIVE_TAGS)
                        || "couple".equals(travelerType)
                        || "friends".equals(travelerType);

        if (!vibeSensitiveIntent) {
            return 0;
        }

        double vibeScore = destination.aiScoreVibe.doubleValue();

        if (vibeScore >= 75) {
            reasons.add("Les avis confirment une ambiance favorable");
            return 3;
        }

        if (vibeScore < 45) {
            tradeoffs.add("Ambiance moins confirmée par les avis");
            return -3;
        }

        return 0;
    }

    private int calculatePricePromiseFit(
            Destination destination,
            Set<String> intentTagSlugs,
            String budgetLevel,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        if (destination.aiScorePrice == null) {
            return 0;
        }

        boolean budgetSensitiveIntent =
                hasAny(intentTagSlugs, BUDGET_SENSITIVE_TAGS)
                        || "low".equals(budgetLevel)
                        || "medium".equals(budgetLevel);

        if (!budgetSensitiveIntent) {
            return 0;
        }

        double priceScore = destination.aiScorePrice.doubleValue();

        if (priceScore >= 70) {
            reasons.add("Les avis confirment un bon ressenti prix");
            return 2;
        }

        if (priceScore < 45) {
            tradeoffs.add("Prix perçu à surveiller dans les avis");
            return -2;
        }

        return 0;
    }

    private int calculateCleanlinessPromiseFit(
            Destination destination,
            String travelerType,
            List<String> reasons,
            List<String> tradeoffs
    ) {
        if (destination.aiScoreCleanliness == null) {
            return 0;
        }

        boolean cleanlinessSensitiveIntent =
                "family".equals(travelerType)
                        || "couple".equals(travelerType);

        if (!cleanlinessSensitiveIntent) {
            return 0;
        }

        double cleanlinessScore = destination.aiScoreCleanliness.doubleValue();

        if (cleanlinessScore >= 75) {
            reasons.add("Les avis rassurent sur la propreté");
            return 2;
        }

        if (cleanlinessScore < 45) {
            tradeoffs.add("Propreté à vérifier selon les retours disponibles");
            return -3;
        }

        return 0;
    }

    private boolean hasAny(Set<String> values, Set<String> candidates) {
        return values != null && values.stream().anyMatch(candidates::contains);
    }
}
