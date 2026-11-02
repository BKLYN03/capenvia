package com.destimatch.destinations.domain;

import com.destimatch.tags.domain.Tag;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "destination_tags")
public class DestinationTag extends PanacheEntityBase {

    @EmbeddedId
    public DestinationTagId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("destinationId")
    @JoinColumn(name = "destination_id", nullable = false)
    public Destination destination;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("tagId")
    @JoinColumn(name = "tag_id", nullable = false)
    public Tag tag;

    @Column(name = "confidence", precision = 5, scale = 2)
    public BigDecimal confidence;

    @Column(name = "weight", precision = 5, scale = 2)
    public BigDecimal weight;

    @Column(name = "created_at", nullable = false, updatable = false)
    public LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public String source() {
        return id != null ? id.source : null;
    }
}
