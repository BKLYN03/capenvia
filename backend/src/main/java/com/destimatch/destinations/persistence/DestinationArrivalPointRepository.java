package com.destimatch.destinations.persistence;

import com.destimatch.destinations.domain.DestinationArrivalPoint;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class DestinationArrivalPointRepository
        implements PanacheRepositoryBase<DestinationArrivalPoint, UUID> {
    public List<DestinationArrivalPoint> listPublishedByDestinationId(UUID destinationId) {
        return list("destination.id = ?1 and published = true order by position asc, name asc, id asc",
                destinationId);
    }
}
