package com.destimatch.recommendations.persistence;

import com.destimatch.recommendations.domain.ScoringVersion;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.UUID;

@ApplicationScoped
public class ScoringVersionRepository implements PanacheRepositoryBase<ScoringVersion, UUID> {
}
