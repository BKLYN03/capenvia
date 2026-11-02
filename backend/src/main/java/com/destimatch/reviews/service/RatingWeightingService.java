package com.destimatch.reviews.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.reviews.persistence.ReviewRepository;
import jakarta.enterprise.context.ApplicationScoped;

import java.math.BigDecimal;
import java.math.RoundingMode;

@ApplicationScoped
public class RatingWeightingService {

    private static final int MIN_REVIEW_THRESHOLD = 5;

    private final ReviewRepository reviewRepository;

    public RatingWeightingService(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    public BigDecimal computeWeightedRating(Destination destination) {
        if (
                destination == null
                        || destination.ratingAverage == null
                        || destination.reviewCount == null
                        || destination.reviewCount <= 0
        ) {
            return null;
        }

        Double globalAverage = reviewRepository.averageApprovedRating();

        if (globalAverage == null) {
            return destination.ratingAverage.setScale(2, RoundingMode.HALF_UP);
        }

        double r = destination.ratingAverage.doubleValue();
        int v = destination.reviewCount;
        int m = MIN_REVIEW_THRESHOLD;
        double c = globalAverage;

        double weighted =
                ((double) v / (v + m)) * r
                        + ((double) m / (v + m)) * c;

        return BigDecimal.valueOf(weighted).setScale(2, RoundingMode.HALF_UP);
    }
}
