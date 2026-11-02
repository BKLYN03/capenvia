package com.destimatch.feedback.api.dto.response;

import com.destimatch.feedback.domain.UserDestinationFeedback;
import java.time.LocalDateTime;
import java.util.UUID;

public class FeedbackResponse {

    public UUID id;
    public UUID destinationId;
    public UUID sessionId;
    public String feedbackType;
    public String reason;
    public LocalDateTime createdAt;

    public static FeedbackResponse from(UserDestinationFeedback feedback) {
        FeedbackResponse response = new FeedbackResponse();
        response.id = feedback.id;
        response.destinationId = feedback.destination.id;
        response.sessionId = feedback.session != null ? feedback.session.id : null;
        response.feedbackType = feedback.feedbackType;
        response.reason = feedback.reason;
        response.createdAt = feedback.createdAt;
        return response;
    }
}
