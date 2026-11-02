package com.destimatch.tripintents.domain;

import com.destimatch.tags.domain.Tag;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;

@Entity
@Table(name = "trip_intent_tags")
public class TripIntentTag extends PanacheEntityBase {

    @EmbeddedId
    public TripIntentTagId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("tripIntentId")
    @JoinColumn(name = "trip_intent_id", nullable = false)
    public TripIntent tripIntent;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("tagId")
    @JoinColumn(name = "tag_id", nullable = false)
    public Tag tag;
}
