package com.destimatch.reviews.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.persistence.DestinationRepository;
import com.destimatch.reviews.persistence.ReviewRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.NotFoundException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.UUID;

@ApplicationScoped
public class RatingAggregationService {

    private final DestinationRepository destinationRepository;
    private final ReviewRepository reviewRepository;

    public RatingAggregationService(
            DestinationRepository destinationRepository,
            ReviewRepository reviewRepository
    ) {
        this.destinationRepository = destinationRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional
    public void recompute(UUID destinationId) {
        Destination destination = destinationRepository.findById(destinationId);

        if (destination == null) {
            throw new NotFoundException("Destination not found.");
        }

        long approvedCount = reviewRepository.countApprovedByDestinationId(destinationId);
        Double approvedAverage = reviewRepository.averageApprovedRatingByDestinationId(destinationId);

        destination.reviewCount = Math.toIntExact(approvedCount);
        destination.ratingAverage = approvedCount == 0 || approvedAverage == null
                ? null
                : BigDecimal.valueOf(approvedAverage).setScale(2, RoundingMode.HALF_UP);
    }
}
