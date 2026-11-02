package com.destimatch.feedback.domain;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.domain.RecommendationSession;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "user_destination_feedback")
public class UserDestinationFeedback {

    @Id
    @GeneratedValue
    public UUID id;

    @Column(name = "user_id")
    public UUID userId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "destination_id", nullable = false)
    public Destination destination;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id")
    public RecommendationSession session;

    @Column(name = "feedback_type", nullable = false, length = 50)
    public String feedbackType;

    @Column(name = "reason")
    public String reason;

    @Column(name = "created_at", nullable = false)
    public LocalDateTime createdAt;

    @PrePersist
    void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
