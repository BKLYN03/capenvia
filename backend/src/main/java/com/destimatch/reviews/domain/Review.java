package com.destimatch.reviews.domain;

import com.destimatch.destinations.domain.Destination;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "reviews")
public class Review {

    @Id
    @GeneratedValue
    public UUID id;

    @Column(name = "user_id", nullable = false)
    public UUID userId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "destination_id", nullable = false)
    public Destination destination;

    @Column(name = "rating", nullable = false)
    public Integer rating;

    @Column(name = "content")
    public String content;

    @Column(name = "detected_language", length = 20)
    public String detectedLanguage;

    @Column(name = "moderation_status", nullable = false, length = 50)
    public String moderationStatus;

    @Column(name = "created_at", nullable = false)
    public LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    public LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        LocalDateTime now = LocalDateTime.now();

        if (createdAt == null) {
            createdAt = now;
        }

        if (updatedAt == null) {
            updatedAt = now;
        }

        if (moderationStatus == null) {
            moderationStatus = "pending";
        }
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
