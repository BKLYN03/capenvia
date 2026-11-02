package com.destimatch.context.domain;

import com.destimatch.destinations.domain.Destination;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "destination_monthly_contexts")
public class MonthlyContext extends PanacheEntityBase {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    public UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "destination_id", nullable = false)
    public Destination destination;

    @Column(name = "month", nullable = false)
    public Integer month;

    @Column(name = "weather_score", precision = 5, scale = 2)
    public BigDecimal weatherScore;

    @Column(name = "crowd_index", precision = 5, scale = 2)
    public BigDecimal crowdIndex;

    @Column(name = "seasonal_cost_multiplier", precision = 5, scale = 2)
    public BigDecimal seasonalCostMultiplier;

    @Column(name = "event_density_score", precision = 5, scale = 2)
    public BigDecimal eventDensityScore;

    @Column(name = "safety_context_score", precision = 5, scale = 2)
    public BigDecimal safetyContextScore;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "best_for_tags", columnDefinition = "jsonb")
    public Map<String, Object> bestForTags;

    @Column(name = "source_confidence", precision = 5, scale = 2)
    public BigDecimal sourceConfidence;

    @Column(name = "climate_avg_temp_c", precision = 5, scale = 2)
    public BigDecimal climateAvgTempC;

    @Column(name = "climate_min_temp_c", precision = 5, scale = 2)
    public BigDecimal climateMinTempC;

    @Column(name = "climate_max_temp_c", precision = 5, scale = 2)
    public BigDecimal climateMaxTempC;

    @Column(name = "climate_precipitation_mm", precision = 8, scale = 2)
    public BigDecimal climatePrecipitationMm;

    @Column(name = "climate_source", length = 64)
    public String climateSource;

    @Column(name = "crowd_level", length = 16)
    public String crowdLevel;

    @Column(name = "safety_level", length = 16)
    public String safetyLevel;

    @Column(name = "safety_advisory_text", columnDefinition = "TEXT")
    public String safetyAdvisoryText;

    @Column(name = "safety_source", length = 64)
    public String safetySource;

    @Column(name = "cost_index", precision = 6, scale = 2)
    public BigDecimal costIndex;

    @Column(name = "cost_currency", length = 8)
    public String costCurrency;

    @Column(name = "cost_source", length = 64)
    public String costSource;

    @Column(name = "created_at", nullable = false, updatable = false)
    public LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    public LocalDateTime updatedAt;

    @PrePersist
    void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }

        LocalDateTime now = LocalDateTime.now();

        if (createdAt == null) {
            createdAt = now;
        }

        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
