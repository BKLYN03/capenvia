package com.destimatch.destinations.persistence;

import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import com.destimatch.destinations.domain.Destination;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
public class DestinationRepository implements PanacheRepositoryBase<Destination, UUID> {

    public Optional<Destination> findBySlug(String slug) {
        return find("slug", slug).firstResultOptional();
    }

    public boolean existsBySlug(String slug) {
        return count("slug", slug) > 0;
    }

    public List<Destination> listPublished() {
        return list("published", true);
    }

    public Optional<Destination> findPublishedBySlug(String slug) {
        return find("slug = ?1 and published = true", slug).firstResultOptional();
    }
}
