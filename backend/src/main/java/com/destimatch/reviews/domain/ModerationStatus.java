package com.destimatch.reviews.domain;

import jakarta.ws.rs.BadRequestException;
import java.util.Set;

public enum ModerationStatus {
    PENDING,
    APPROVED,
    REJECTED,
    FLAGGED;

    public String dbValue() {
        return name().toLowerCase();
    }

    public static ModerationStatus fromDb(String value) {
        if (value == null) {
            throw new BadRequestException("moderationStatus is required.");
        }
        try {
            return ModerationStatus.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid moderationStatus: " + value);
        }
    }

    public Set<ModerationStatus> allowedNext() {
        return switch (this) {
            case PENDING  -> Set.of(APPROVED, REJECTED, FLAGGED);
            case APPROVED -> Set.of(FLAGGED, REJECTED);
            case FLAGGED  -> Set.of(APPROVED, REJECTED);
            case REJECTED -> Set.of();
        };
    }

    public boolean canTransitionTo(ModerationStatus next) {
        return this == next || allowedNext().contains(next);
    }
}
