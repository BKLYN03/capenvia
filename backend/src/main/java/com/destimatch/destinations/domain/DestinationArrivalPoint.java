package com.destimatch.destinations.domain;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/** Editorial arrival information, not an itinerary or a scoring input. */
@Entity
@Table(name = "destination_arrival_points")
public class DestinationArrivalPoint extends PanacheEntityBase {
    @Id
    @Column(nullable = false, updatable = false)
    public UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "destination_id", nullable = false)
    public Destination destination;
    @Column(nullable = false, length = 30)
    public String kind;
    @Column(nullable = false, length = 160)
    public String name;
    @Column(length = 30)
    public String code;
    @Column(name = "access_note", columnDefinition = "TEXT")
    public String accessNote;
    @Column(name = "source_name", nullable = false, length = 160)
    public String sourceName;
    @Column(name = "source_url", nullable = false, length = 2048)
    public String sourceUrl;
    @Column(name = "verified_on", nullable = false)
    public LocalDate verifiedOn;
    @Column(nullable = false)
    public Boolean published;
    @Column(nullable = false)
    public Integer position;
    @Column(name = "created_at", nullable = false, updatable = false)
    public LocalDateTime createdAt;
    @Column(name = "updated_at", nullable = false)
    public LocalDateTime updatedAt;

    @PrePersist
    void onCreate() {
        if (id == null) id = UUID.randomUUID();
        if (published == null) published = false;
        if (position == null) position = 0;
        if (createdAt == null) createdAt = LocalDateTime.now();
        updatedAt = createdAt;
        // A verification date must be supplied by the editor, never inferred here.
    }
    @PreUpdate
    void onUpdate() { updatedAt = LocalDateTime.now(); }
}
