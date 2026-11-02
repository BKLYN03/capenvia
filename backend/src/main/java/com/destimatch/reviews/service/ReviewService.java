package com.destimatch.reviews.service;

import com.destimatch.destinations.persistence.DestinationRepository;
import com.destimatch.reviews.domain.ModerationStatus;
import com.destimatch.reviews.domain.Review;
import com.destimatch.reviews.persistence.ReviewRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.ws.rs.NotFoundException;
import java.util.List;
import com.destimatch.destinations.domain.Destination;
import com.destimatch.reviews.api.dto.request.CreateReviewRequest;
import com.destimatch.users.service.CurrentUserService;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import org.hibernate.Hibernate;

import java.util.UUID;

@ApplicationScoped
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final DestinationRepository destinationRepository;
    private final CurrentUserService currentUserService;
    private final RatingAggregationService ratingAggregationService;
    private final ReviewAIAnalysisService reviewAIAnalysisService;
    private final DestinationAISignalAggregationService destinationAISignalAggregationService;

    public ReviewService(
            ReviewRepository reviewRepository,
            DestinationRepository destinationRepository,
            CurrentUserService currentUserService,
            RatingAggregationService ratingAggregationService,
            ReviewAIAnalysisService reviewAIAnalysisService,
            DestinationAISignalAggregationService destinationAISignalAggregationService
    ) {
        this.reviewRepository = reviewRepository;
        this.destinationRepository = destinationRepository;
        this.currentUserService = currentUserService;
        this.ratingAggregationService = ratingAggregationService;
        this.reviewAIAnalysisService = reviewAIAnalysisService;
        this.destinationAISignalAggregationService = destinationAISignalAggregationService;
    }

    public List<Review> listApprovedByDestinationSlug(String slug) {
        boolean destinationExists = destinationRepository.find("slug", slug).firstResultOptional().isPresent();

        if (!destinationExists) {
            throw new NotFoundException("Destination not found.");
        }

        return reviewRepository.listApprovedByDestinationSlug(slug);
    }

    @Transactional
    public Review createConnectedReview(String slug, CreateReviewRequest request) {
        UUID userId = currentUserService.requireCurrentUserId();

        Destination destination = destinationRepository.find("slug", slug)
                .firstResultOptional()
                .orElseThrow(() -> new NotFoundException("Destination not found."));

        boolean alreadyReviewed = reviewRepository
                .findByUserIdAndDestinationId(userId, destination.id)
                .isPresent();

        if (alreadyReviewed) {
            throw new BadRequestException("You already reviewed this destination.");
        }

        Review review = new Review();
        review.userId = userId;
        review.destination = destination;
        review.rating = request.rating;
        review.content = request.content;
        review.detectedLanguage = null;
        review.moderationStatus = "pending";

        reviewRepository.persist(review);

        return review;
    }

    public List<Review> listMine() {
        UUID userId = currentUserService.requireCurrentUserId();

        return reviewRepository.listByUserId(userId);
    }

    public List<Review> listForAdmin(String moderationStatus) {
        if (moderationStatus == null || moderationStatus.isBlank()) {
            return reviewRepository.listAllForAdmin();
        }
        return reviewRepository.listByModerationStatus(
                ModerationStatus.fromDb(moderationStatus).dbValue()
        );
    }

    @Transactional
    public Review approve(UUID reviewId) {
        return transition(reviewId, ModerationStatus.APPROVED);
    }

    @Transactional
    public Review reject(UUID reviewId) {
        return transition(reviewId, ModerationStatus.REJECTED);
    }

    @Transactional
    public Review flag(UUID reviewId) {
        return transition(reviewId, ModerationStatus.FLAGGED);
    }

    private Review transition(UUID reviewId, ModerationStatus target) {
        Review review = reviewRepository.findById(reviewId);
        if (review == null) {
            throw new NotFoundException("Review not found.");
        }

        Hibernate.initialize(review.destination);

        ModerationStatus current = ModerationStatus.fromDb(review.moderationStatus);
        if (current == target) {
            return review;
        }
        if (!current.canTransitionTo(target)) {
            throw new ModerationTransitionException(current, target);
        }

        boolean wasApproved = current == ModerationStatus.APPROVED;
        boolean isApproved = target == ModerationStatus.APPROVED;

        review.moderationStatus = target.dbValue();

        if (wasApproved != isApproved) {
            ratingAggregationService.recompute(review.destination.id);
            destinationAISignalAggregationService.recompute(review.destination.id);
        }

        if (!wasApproved && isApproved) {
            reviewAIAnalysisService.analyzeAfterApproval(review.id);
        }

        return review;
    }
}
