package com.destimatch.reviews.domain;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "review_ai_analyses")
public class ReviewAIAnalysis {

    @Id
    @GeneratedValue
    public UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "review_id", nullable = false, unique = true)
    public Review review;

    @Column(name = "model_name", nullable = false, length = 100)
    public String modelName;

    @Column(name = "model_version", length = 100)
    public String modelVersion;

    @Column(name = "prompt_version", length = 100)
    public String promptVersion;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "raw_response", nullable = false, columnDefinition = "jsonb")
    public Map<String, Object> rawResponse;

    @Column(name = "cleanliness_sentiment", length = 50)
    public String cleanlinessSentiment;

    @Column(name = "price_sentiment", length = 50)
    public String priceSentiment;

    @Column(name = "vibe_sentiment", length = 50)
    public String vibeSentiment;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "extracted_keywords", columnDefinition = "jsonb")
    public Map<String, Object> extractedKeywords;

    @Column(name = "confidence_score", precision = 5, scale = 2)
    public BigDecimal confidenceScore;

    @Column(name = "created_at", nullable = false)
    public LocalDateTime createdAt;

    @PrePersist
    void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
