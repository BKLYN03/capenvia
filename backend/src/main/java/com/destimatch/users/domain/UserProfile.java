package com.destimatch.users.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "user_profiles")
public class UserProfile {

    @Id
    @GeneratedValue
    public UUID id;

    @Column(name = "user_id", nullable = false, unique = true)
    public UUID userId;

    @Column(name = "primary_persona", nullable = false, length = 50)
    public String primaryPersona;

    @Column(name = "budget_level", length = 50)
    public String budgetLevel;

    @Column(name = "base_daily_budget", precision = 10, scale = 2)
    public BigDecimal baseDailyBudget;

    @Column(name = "budget_flexibility_percent", precision = 5, scale = 2)
    public BigDecimal budgetFlexibilityPercent;

    @Column(name = "crowd_tolerance", length = 50)
    public String crowdTolerance;

    @Column(name = "safety_sensitivity", length = 50)
    public String safetySensitivity;

    @Column(name = "accessibility_needs")
    public String accessibilityNeeds;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "preferred_continents", columnDefinition = "jsonb")
    public List<String> preferredContinents;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "excluded_continents", columnDefinition = "jsonb")
    public List<String> excludedContinents;

    @Column(name = "created_at", nullable = false)
    public LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    public LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        LocalDateTime now = LocalDateTime.now();

        if (primaryPersona == null || primaryPersona.isBlank()) {
            primaryPersona = "solo";
        }

        if (createdAt == null) {
            createdAt = now;
        }

        if (updatedAt == null) {
            updatedAt = now;
        }
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
