package com.destimatch.destinations.persistence;

import com.destimatch.destinations.domain.DestinationBudgetProfile;
import jakarta.enterprise.context.ApplicationScoped;

import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class DestinationBudgetProfileRepository
        implements PanacheRepositoryBase<DestinationBudgetProfile, UUID> {

    public List<DestinationBudgetProfile> listByDestinationId(UUID destinationId) {
        return list(
                "destination.id = ?1 order by position asc, level asc",
                destinationId
        );
    }
}
