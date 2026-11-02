package com.destimatch.tripintents.persistence;

import com.destimatch.tripintents.domain.TripIntentTag;
import com.destimatch.tripintents.domain.TripIntentTagId;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class TripIntentTagRepository implements PanacheRepositoryBase<TripIntentTag, TripIntentTagId> {

    public List<TripIntentTag> listByTripIntentId(UUID tripIntentId) {
        return list("id.tripIntentId", tripIntentId);
    }
}
