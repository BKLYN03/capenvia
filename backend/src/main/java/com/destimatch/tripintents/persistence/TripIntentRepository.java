package com.destimatch.tripintents.persistence;

import com.destimatch.tripintents.domain.TripIntent;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.UUID;

@ApplicationScoped
public class TripIntentRepository implements PanacheRepositoryBase<TripIntent, UUID> {
}
