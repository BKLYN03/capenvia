package com.destimatch.recommendations.persistence;

import com.destimatch.recommendations.domain.RecommendationSession;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class RecommendationSessionRepository
        implements PanacheRepositoryBase<RecommendationSession, UUID> {

    public List<RecommendationSession> listByUserId(UUID userId) {
        return list("userId = ?1 order by createdAt desc", userId);
    }
}
