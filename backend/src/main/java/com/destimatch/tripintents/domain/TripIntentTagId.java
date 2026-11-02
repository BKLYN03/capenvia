package com.destimatch.tripintents.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public class TripIntentTagId implements Serializable {

    @Column(name = "trip_intent_id", nullable = false)
    public UUID tripIntentId;

    @Column(name = "tag_id", nullable = false)
    public UUID tagId;

    public TripIntentTagId() {
    }

    public TripIntentTagId(UUID tripIntentId, UUID tagId) {
        this.tripIntentId = tripIntentId;
        this.tagId = tagId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof TripIntentTagId that)) return false;
        return Objects.equals(tripIntentId, that.tripIntentId)
                && Objects.equals(tagId, that.tagId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(tripIntentId, tagId);
    }
}
