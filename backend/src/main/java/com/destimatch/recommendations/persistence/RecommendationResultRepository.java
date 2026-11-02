package com.destimatch.recommendations.persistence;

import com.destimatch.recommendations.domain.RecommendationResult;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class RecommendationResultRepository implements PanacheRepositoryBase<RecommendationResult, UUID> {

    public List<RecommendationResult> listBySessionId(UUID sessionId) {
        return list("session.id = ?1 order by rankPosition", sessionId);
    }
}
