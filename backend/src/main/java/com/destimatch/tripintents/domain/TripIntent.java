package com.destimatch.tripintents.domain;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "trip_intents")
public class TripIntent extends PanacheEntityBase {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    public UUID id;

    @Column(name = "user_id")
    public UUID userId;

    @Column(name = "traveler_type", nullable = false, length = 50)
    public String travelerType;

    @Column(name = "departure_country_code", length = 2)
    public String departureCountryCode;

    @Column(name = "departure_city_geoname_id")
    public Long departureCityId;

    @Column(name = "departure_city_name", length = 200)
    public String departureCityName;

    @Column(name = "departure_city_region_name", length = 200)
    public String departureCityRegionName;

    @Column(name = "departure_city_latitude")
    public Double departureCityLatitude;

    @Column(name = "departure_city_longitude")
    public Double departureCityLongitude;

    @Column(name = "budget_level", length = 50)
    public String budgetLevel;

    @Column(name = "duration_days")
    public Integer durationDays;

    @Column(name = "preferred_period", length = 100)
    public String preferredPeriod;

    @Column(name = "preferred_continents", columnDefinition = "TEXT")
    public String preferredContinents;

    @Column(name = "climate_preference", length = 100)
    public String climatePreference;

    @Column(name = "rhythm_preference", length = 100)
    public String rhythmPreference;

    @Column(name = "safety_importance", length = 50)
    public String safetyImportance;

    @Column(name = "language_comfort", length = 50)
    public String languageComfort;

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
