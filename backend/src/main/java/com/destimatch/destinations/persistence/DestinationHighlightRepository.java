package com.destimatch.destinations.persistence;

import com.destimatch.destinations.domain.DestinationHighlight;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class DestinationHighlightRepository
        implements PanacheRepositoryBase<DestinationHighlight, UUID> {

    public List<DestinationHighlight> listByDestinationId(UUID destinationId) {
        return list("destination.id = ?1 order by position asc, name asc", destinationId);
    }
}
