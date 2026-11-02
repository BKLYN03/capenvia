package com.destimatch.feedback.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.persistence.DestinationRepository;
import com.destimatch.feedback.api.dto.request.CreateFeedbackRequest;
import com.destimatch.feedback.domain.UserDestinationFeedback;
import com.destimatch.feedback.persistence.UserDestinationFeedbackRepository;
import com.destimatch.recommendations.domain.RecommendationSession;
import com.destimatch.recommendations.persistence.RecommendationSessionRepository;
import com.destimatch.users.service.CurrentUserService;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.NotFoundException;

import java.util.*;

@ApplicationScoped
public class FeedbackService {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "liked",
            "saved",
            "disliked",
            "too_expensive",
            "too_touristic",
            "not_my_style",
            "bad_period",
            "hidden"
    );

    private final UserDestinationFeedbackRepository feedbackRepository;
    private final DestinationRepository destinationRepository;
    private final RecommendationSessionRepository sessionRepository;

    private final CurrentUserService currentUserService;

    public FeedbackService(
            UserDestinationFeedbackRepository feedbackRepository,
            DestinationRepository destinationRepository,
            RecommendationSessionRepository sessionRepository,
            CurrentUserService currentUserService
    ) {
        this.feedbackRepository = feedbackRepository;
        this.destinationRepository = destinationRepository;
        this.sessionRepository = sessionRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public UserDestinationFeedback create(CreateFeedbackRequest request) {
        if (!ALLOWED_TYPES.contains(request.feedbackType)) {
            throw new BadRequestException("Unsupported feedback type.");
        }

        Destination destination = destinationRepository.findByIdOptional(request.destinationId)
                .orElseThrow(() -> new NotFoundException("Destination not found."));

        RecommendationSession session = null;

        if (request.sessionId != null) {
            session = sessionRepository.findByIdOptional(request.sessionId)
                    .orElseThrow(() -> new NotFoundException("Recommendation session not found."));
        }

        UserDestinationFeedback feedback = new UserDestinationFeedback();
        feedback.destination = destination;
        feedback.session = session;
        feedback.feedbackType = request.feedbackType;
        feedback.reason = request.reason;
        feedback.userId = currentUserService.getCurrentUserId().orElse(null);

        feedbackRepository.persist(feedback);

        return feedback;
    }

    public List<UserDestinationFeedback> listMine(UUID sessionId) {
        UUID userId = currentUserService.requireCurrentUserId();

        List<UserDestinationFeedback> feedbacks = sessionId != null
                ? feedbackRepository.listByUserIdAndSessionId(userId, sessionId)
                : feedbackRepository.listByUserId(userId);

        return keepLatestFeedbackByDestination(feedbacks);
    }

    private List<UserDestinationFeedback> keepLatestFeedbackByDestination(
            List<UserDestinationFeedback> feedbacks
    ) {
        HashSet<UUID> seenDestinationIds = new HashSet<>();
        List<UserDestinationFeedback> latestFeedbacks = new ArrayList<>();

        for (UserDestinationFeedback feedback : feedbacks) {
            if (feedback.destination == null || feedback.destination.id == null) {
                continue;
            }

            if (seenDestinationIds.add(feedback.destination.id)) {
                latestFeedbacks.add(feedback);
            }
        }

        return latestFeedbacks;
    }

    @Transactional
    public void deleteMineForDestination(UUID destinationId) {
        UUID userId = currentUserService.requireCurrentUserId();

        feedbackRepository.deleteByUserIdAndDestinationId(userId, destinationId);
    }
}
