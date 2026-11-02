package com.destimatch.feedback.api.dto.request;

import io.smallrye.common.constraint.NotNull;
import jakarta.validation.constraints.NotBlank;

import java.util.UUID;

public class CreateFeedbackRequest {

    @NotNull
    public UUID destinationId;

    public UUID sessionId;

    @NotBlank
    public String feedbackType;

    public String reason;
}
