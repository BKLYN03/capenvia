package com.destimatch.destinations.persistence;

import com.destimatch.destinations.domain.DestinationTag;
import com.destimatch.destinations.domain.DestinationTagId;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class DestinationTagRepository implements PanacheRepositoryBase<DestinationTag, DestinationTagId> {

    public List<DestinationTag> listByDestinationId(UUID destinationId) {
        return list("id.destinationId", destinationId);
    }

    public boolean exists(UUID destinationId, UUID tagId, String source) {
        return count(
                "id.destinationId = ?1 and id.tagId = ?2 and id.source = ?3",
                destinationId,
                tagId,
                source
        ) > 0;
    }

    public long deleteByDestinationTagAndSource(UUID destinationId, UUID tagId, String source) {
        return delete(
                "id.destinationId = ?1 and id.tagId = ?2 and id.source = ?3",
                destinationId,
                tagId,
                source
        );
    }

    public long countByDestinationId(UUID destinationId) {
        return count("id.destinationId", destinationId);
    }
}
