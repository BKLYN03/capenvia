package com.destimatch.tags.persistence;

import com.destimatch.tags.domain.Tag;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
public class TagRepository implements PanacheRepositoryBase<Tag, UUID> {

    public Optional<Tag> findBySlug(String slug) {
        return find("slug", slug).firstResultOptional();
    }

    public Optional<Tag> findByName(String name) {
        return find("name", name).firstResultOptional();
    }

    public boolean existsBySlug(String slug) {
        return findBySlug(slug).isPresent();
    }

    public boolean existsByName(String name) {
        return findByName(name).isPresent();
    }
}
