package com.destimatch.context.persistence;

import com.destimatch.context.domain.MonthlyContext;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
public class MonthlyContextRepository
        implements PanacheRepositoryBase<MonthlyContext, UUID> {

    public List<MonthlyContext> listByDestinationId(UUID destinationId) {
        return list("destination.id = ?1 order by month", destinationId);
    }

    public Optional<MonthlyContext> findByDestinationIdAndMonth(
            UUID destinationId,
            int month
    ) {
        return find(
                "destination.id = ?1 and month = ?2",
                destinationId,
                month
        ).firstResultOptional();
    }

    public long countByDestinationId(UUID destinationId) {
        return count("destination.id = ?1", destinationId);
    }

    public long countWithClimateByDestinationId(UUID destinationId) {
        return count(
                "destination.id = ?1 and climateAvgTempC is not null",
                destinationId
        );
    }

    public MonthlyContext findOrCreate(
            com.destimatch.destinations.domain.Destination destination,
            int month
    ) {
        return findByDestinationIdAndMonth(destination.id, month)
                .orElseGet(() -> {
                    MonthlyContext context = new MonthlyContext();
                    context.destination = destination;
                    context.month = month;
                    persist(context);
                    return context;
                });
    }
}
