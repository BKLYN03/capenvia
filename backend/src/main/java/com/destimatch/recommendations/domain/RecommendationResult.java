package com.destimatch.recommendations.domain;

import com.destimatch.destinations.domain.Destination;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import org.hibernate.annotations.ColumnTransformer;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "recommendation_results")
public class RecommendationResult extends PanacheEntityBase {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    public UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    public RecommendationSession session;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destination_id", nullable = false)
    public Destination destination;

    @Column(name = "affinity_score", nullable = false, precision = 5, scale = 2)
    public BigDecimal affinityScore;

    @Column(name = "context_score", nullable = false, precision = 5, scale = 2)
    public BigDecimal contextScore;

    @Column(name = "evidence_score", nullable = false, precision = 5, scale = 2)
    public BigDecimal evidenceScore;

    @Column(name = "confidence_score", nullable = false, precision = 5, scale = 2)
    public BigDecimal confidenceScore;

    @Column(name = "profile_score", nullable = false, precision = 5, scale = 2)
    public BigDecimal profileScore;

    @Column(name = "feedback_score", nullable = false, precision = 5, scale = 2)
    public BigDecimal feedbackScore;

    @Column(name = "wishlist_score", nullable = false, precision = 5, scale = 2)
    public BigDecimal wishlistScore;

    @Column(name = "final_rank_score", nullable = false, precision = 5, scale = 2)
    public BigDecimal finalRankScore;

    @Column(name = "explanations", columnDefinition = "jsonb")
    @ColumnTransformer(write = "?::jsonb")
    public String explanations;

    @Column(name = "warnings", columnDefinition = "jsonb")
    @ColumnTransformer(write = "?::jsonb")
    public String warnings;

    @Column(name = "rank_position", nullable = false)
    public Integer rankPosition;

    @Column(name = "created_at", nullable = false, updatable = false)
    public LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }

        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
