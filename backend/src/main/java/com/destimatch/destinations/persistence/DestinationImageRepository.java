package com.destimatch.destinations.persistence;

import com.destimatch.destinations.domain.DestinationImage;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class DestinationImageRepository
        implements PanacheRepositoryBase<DestinationImage, UUID> {

    public List<DestinationImage> listByDestinationId(UUID destinationId) {
        return list("destination.id = ?1 order by position asc", destinationId);
    }

    public void unsetHeroForDestination(UUID destinationId, UUID exceptImageId) {
        update(
                "isHero = false where destination.id = ?1 and id <> ?2",
                destinationId,
                exceptImageId
        );
    }
}
