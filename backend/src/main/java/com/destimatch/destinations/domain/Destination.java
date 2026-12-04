package com.destimatch.destinations.domain;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "destinations")
public class Destination extends PanacheEntityBase {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    public UUID id;

    @Column(name = "canonical_name", nullable = false, length = 255)
    public String canonicalName;

    @Column(name = "slug", nullable = false, unique = true, length = 255)
    public String slug;

    @Column(name = "description", columnDefinition = "TEXT")
    public String description;

    @Column(name = "country_code", length = 2)
    public String countryCode;

    @Column(name = "country_name", length = 255)
    public String countryName;

    @Column(name = "city", length = 255)
    public String city;

    @Column(name = "continent", length = 100)
    public String continent;

    @Column(name = "latitude")
    public Double latitude;

    @Column(name = "longitude")
    public Double longitude;

    @Column(name = "coordinates_source_name", length = 160)
    public String coordinatesSourceName;

    @Column(name = "coordinates_source_url", length = 2048)
    public String coordinatesSourceUrl;

    @Column(name = "coordinates_verified_on")
    public LocalDate coordinatesVerifiedOn;

    @Column(name = "average_daily_cost", precision = 10, scale = 2)
    public BigDecimal averageDailyCost;

    @Column(name = "average_daily_cost_source_name", length = 160)
    public String averageDailyCostSourceName;

    @Column(name = "average_daily_cost_source_url", length = 2048)
    public String averageDailyCostSourceUrl;

    @Column(name = "average_daily_cost_verified_on")
    public LocalDate averageDailyCostVerifiedOn;

    @Column(name = "budget_level", length = 50)
    public String budgetLevel;

    @Column(name = "rating_average", precision = 3, scale = 2)
    public BigDecimal ratingAverage;

    @Column(name = "review_count", nullable = false)
    public Integer reviewCount;

    @Column(name = "ai_score_cleanliness", precision = 5, scale = 2)
    public BigDecimal aiScoreCleanliness;

    @Column(name = "ai_score_price", precision = 5, scale = 2)
    public BigDecimal aiScorePrice;

    @Column(name = "ai_score_vibe", precision = 5, scale = 2)
    public BigDecimal aiScoreVibe;

    @Column(name = "ai_signals_review_count", nullable = false)
    public Integer aiSignalsReviewCount;

    @Column(name = "ai_signals_updated_at")
    public LocalDateTime aiSignalsUpdatedAt;

    @Column(name = "data_quality_score", precision = 5, scale = 2)
    public BigDecimal dataQualityScore;

    @Column(name = "published", nullable = false)
    public Boolean published;

    @Column(name = "short_tagline", length = 200)
    public String shortTagline;

    @Column(name = "source_name", length = 160)
    public String sourceName;

    @Column(name = "source_url", length = 2048)
    public String sourceUrl;

    @Column(name = "verified_on")
    public LocalDate verifiedOn;

    @Column(name = "hero_image_url", columnDefinition = "TEXT")
    public String heroImageUrl;

    @Column(name = "best_period", length = 255)
    public String bestPeriod;

    @Column(name = "best_period_source_name", length = 160)
    public String bestPeriodSourceName;

    @Column(name = "best_period_source_url", length = 2048)
    public String bestPeriodSourceUrl;

    @Column(name = "best_period_verified_on")
    public LocalDate bestPeriodVerifiedOn;

    @Column(name = "primary_language", length = 100)
    public String primaryLanguage;

    @Column(name = "spoken_languages", columnDefinition = "TEXT")
    public String spokenLanguages;

    @Column(name = "language_source_name", length = 160)
    public String languageSourceName;

    @Column(name = "language_source_url", length = 2048)
    public String languageSourceUrl;

    @Column(name = "language_verified_on")
    public LocalDate languageVerifiedOn;

    @Column(name = "currency_code", length = 3)
    public String currencyCode;

    @Column(name = "time_zone", length = 100)
    public String timeZone;

    @Column(name = "safety_level", length = 50)
    public String safetyLevel;

    @Column(name = "safety_source_name", length = 160)
    public String safetySourceName;

    @Column(name = "safety_source_url", length = 2048)
    public String safetySourceUrl;

    @Column(name = "safety_verified_on")
    public LocalDate safetyVerifiedOn;

    @Column(name = "english_proficiency", length = 50)
    public String englishProficiency;

    @Column(name = "visa_required_for_fr")
    public Boolean visaRequiredForFr;

    @Column(name = "visa_info", columnDefinition = "TEXT")
    public String visaInfo;

    @Column(name = "visa_source_name", length = 160)
    public String visaSourceName;

    @Column(name = "visa_source_url", length = 2048)
    public String visaSourceUrl;

    @Column(name = "visa_verified_on")
    public LocalDate visaVerifiedOn;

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

        if (reviewCount == null) {
            reviewCount = 0;
        }

        if (published == null) {
            published = false;
        }

        if (aiSignalsReviewCount == null) {
            aiSignalsReviewCount = 0;
        }
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
