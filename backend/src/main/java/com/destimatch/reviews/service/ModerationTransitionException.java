package com.destimatch.reviews.service;

import com.destimatch.reviews.domain.ModerationStatus;

public class ModerationTransitionException extends RuntimeException {
    public final ModerationStatus from;
    public final ModerationStatus to;

    public ModerationTransitionException(ModerationStatus from, ModerationStatus to) {
        super("Forbidden moderation transition: " + from + " → " + to);
        this.from = from;
        this.to = to;
    }
}
