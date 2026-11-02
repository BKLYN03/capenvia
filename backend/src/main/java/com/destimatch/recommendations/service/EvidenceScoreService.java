package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.reviews.persistence.ReviewRepository;
import jakarta.enterprise.context.ApplicationScoped;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@ApplicationScoped
public class EvidenceScoreService {

    private final ReviewRepository reviewRepository;

    public EvidenceScoreService(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    public int calculate(Destination destination) {
        if (
                destination == null
                        || destination.reviewCount == null
                        || destination.reviewCount <= 0
        ) {
            return 0;
        }

        int volumeScore = calculateVolumeScore(destination.reviewCount);

        Double averageAgeDays = reviewRepository
                .averageApprovedReviewAgeDaysByDestinationId(destination.id);
        int freshnessScore = calculateFreshnessScore(averageAgeDays);

        Double ratingStddev = reviewRepository
                .ratingStddevApprovedByDestinationId(destination.id);
        int coherenceScore = calculateCoherenceScore(
                destination.reviewCount,
                ratingStddev
        );

        int aiSignalScore = calculateAiSignalScore(destination);

        return clampScore((int) Math.round(
                volumeScore * 0.35
                        + freshnessScore * 0.20
                        + coherenceScore * 0.20
                        + aiSignalScore * 0.25
        ));
    }

    private int calculateVolumeScore(int reviewCount) {
        if (reviewCount <= 0) {
            return 0;
        }

        if (reviewCount == 1) {
            return 20;
        }

        if (reviewCount <= 4) {
            return 45;
        }

        if (reviewCount <= 9) {
            return 70;
        }

        if (reviewCount <= 24) {
            return 90;
        }

        return 100;
    }

    private int calculateFreshnessScore(Double averageAgeDays) {
        if (averageAgeDays == null) {
            return 0;
        }

        if (averageAgeDays <= 30) {
            return 100;
        }

        if (averageAgeDays <= 90) {
            return 80;
        }

        if (averageAgeDays <= 180) {
            return 60;
        }

        if (averageAgeDays <= 365) {
            return 40;
        }

        return 20;
    }

    private int calculateCoherenceScore(int reviewCount, Double ratingStddev) {
        if (reviewCount <= 0) {
            return 0;
        }

        if (reviewCount == 1 || ratingStddev == null) {
            return 50;
        }

        if (ratingStddev <= 0.50) {
            return 100;
        }

        if (ratingStddev <= 1.00) {
            return 75;
        }

        if (ratingStddev <= 1.50) {
            return 50;
        }

        return 25;
    }

    private int calculateAiSignalScore(Destination destination) {
        List<BigDecimal> scores = new ArrayList<>();

        addIfPresent(scores, destination.aiScoreCleanliness);
        addIfPresent(scores, destination.aiScorePrice);
        addIfPresent(scores, destination.aiScoreVibe);

        if (scores.isEmpty()) {
            return 0;
        }

        double average = scores.stream()
                .mapToDouble(BigDecimal::doubleValue)
                .average()
                .orElse(0);

        return clampScore((int) Math.round(average));
    }

    private void addIfPresent(List<BigDecimal> scores, BigDecimal score) {
        if (score != null) {
            scores.add(score);
        }
    }

    private int clampScore(int score) {
        return Math.clamp(score, 0, 100);
    }
}
