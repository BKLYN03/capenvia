package com.destimatch.destinations.domain;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "destination_images")
public class DestinationImage extends PanacheEntityBase {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    public UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "destination_id", nullable = false)
    public Destination destination;

    @Column(name = "image_url", nullable = false, columnDefinition = "TEXT")
    public String imageUrl;

    @Column(name = "alt_text", columnDefinition = "TEXT")
    public String altText;

    @Column(name = "credit_label", length = 255)
    public String creditLabel;

    @Column(name = "credit_url", columnDefinition = "TEXT")
    public String creditUrl;

    @Column(name = "position", nullable = false)
    public Integer position;

    @Column(name = "is_hero", nullable = false)
    public Boolean isHero;

    @Column(name = "created_at", nullable = false, updatable = false)
    public LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }

        if (position == null) {
            position = 0;
        }

        if (isHero == null) {
            isHero = false;
        }

        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
