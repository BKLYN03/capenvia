package com.destimatch.destinations.domain;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "destination_highlights")
public class DestinationHighlight extends PanacheEntityBase {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    public UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "destination_id", nullable = false)
    public Destination destination;

    @Column(name = "name", nullable = false, length = 160)
    public String name;

    @Column(name = "type", length = 80)
    public String type;

    @Column(name = "short_description", columnDefinition = "TEXT")
    public String shortDescription;

    @Column(name = "image_url", columnDefinition = "TEXT")
    public String imageUrl;

    @Column(name = "image_alt", columnDefinition = "TEXT")
    public String imageAlt;

    @Column(name = "credit_label", length = 255)
    public String creditLabel;

    @Column(name = "credit_url", columnDefinition = "TEXT")
    public String creditUrl;

    @Column(name = "best_for_tags", columnDefinition = "TEXT")
    public String bestForTags;

    @Column(name = "cost_level", length = 50)
    public String costLevel;

    @Column(name = "visit_duration", length = 120)
    public String visitDuration;

    @Column(name = "latitude")
    public Double latitude;

    @Column(name = "longitude")
    public Double longitude;

    @Column(name = "location_note", length = 255)
    public String locationNote;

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

        if (position == null) {
            position = 0;
        }

        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }

        if (updatedAt == null) {
            updatedAt = createdAt;
        }
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
