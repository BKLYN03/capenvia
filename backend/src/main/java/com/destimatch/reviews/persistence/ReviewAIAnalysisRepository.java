package com.destimatch.reviews.persistence;

import com.destimatch.reviews.domain.ReviewAIAnalysis;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
public class ReviewAIAnalysisRepository
    implements PanacheRepositoryBase<ReviewAIAnalysis, UUID> {

    public Optional<ReviewAIAnalysis> findByReviewId(UUID reviewId) {
        return find("review.id", reviewId).firstResultOptional();
    }

    public boolean existsByReviewId(UUID reviewId) {
        return count("review.id", reviewId) > 0;
    }

    public List<ReviewAIAnalysis> listApprovedByDestinationId(UUID destinationId) {
        return list(
                "review.destination.id = ?1 and review.moderationStatus = ?2",
                destinationId,
                "approved"
        );
    }
}
