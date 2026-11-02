package com.destimatch.destinations.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public class DestinationTagId implements Serializable {

    @Column(name = "destination_id", nullable = false)
    public UUID destinationId;

    @Column(name = "tag_id", nullable = false)
    public UUID tagId;

    @Column(name = "source", nullable = false, length = 50)
    public String source;

    public DestinationTagId() {
    }

    public DestinationTagId(UUID destinationId, UUID tagId, String source) {
        this.destinationId = destinationId;
        this.tagId = tagId;
        this.source = source;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof DestinationTagId that)) return false;
        return Objects.equals(destinationId, that.destinationId)
                && Objects.equals(tagId, that.tagId)
                && Objects.equals(source, that.source);
    }

    @Override
    public int hashCode() {
        return Objects.hash(destinationId, tagId, source);
    }
}
