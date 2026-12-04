package com.destimatch.destinations.domain;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "destination_budget_profiles")
public class DestinationBudgetProfile extends PanacheEntityBase {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    public UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destination_id", nullable = false)
    public Destination destination;

    @Column(name = "level", nullable = false, length = 50)
    public String level;

    @Column(name = "min_daily_cost", precision = 10, scale = 2)
    public BigDecimal minDailyCost;

    @Column(name = "typical_daily_cost", precision = 10, scale = 2)
    public BigDecimal typicalDailyCost;

    @Column(name = "max_daily_cost", precision = 10, scale = 2)
    public BigDecimal maxDailyCost;

    @Column(name = "currency_code", nullable = false, length = 3)
    public String currencyCode;

    @Column(name = "assumptions", columnDefinition = "TEXT")
    public String assumptions;

    @Column(name = "geographic_scope", nullable = false, length = 32)
    public String geographicScope;

    @Column(name = "source_name", length = 160)
    public String sourceName;

    @Column(name = "source_url", length = 2048)
    public String sourceUrl;

    @Column(name = "verified_on")
    public LocalDate verifiedOn;

    @Column(name = "position", nullable = false)
    public Integer position;

    @Column(name = "created_at", nullable = false, updatable = false)
    public LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    public LocalDateTime updatedAt;

    @PrePersist
    void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }

        if (geographicScope == null) {
            geographicScope = "city";
        }

        LocalDateTime now = LocalDateTime.now();

        if (createdAt == null) {
            createdAt = now;
        }

        updatedAt = now;

        if (position == null) {
            position = 0;
        }
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public boolean isCitySpecific() {
        return geographicScope == null || "city".equals(geographicScope);
    }
}
