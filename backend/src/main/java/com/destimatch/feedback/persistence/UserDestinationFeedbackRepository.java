package com.destimatch.feedback.persistence;

import com.destimatch.feedback.domain.UserDestinationFeedback;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class UserDestinationFeedbackRepository
        implements PanacheRepositoryBase<UserDestinationFeedback, UUID> {

    public List<UserDestinationFeedback> listByUserId(UUID userId) {
        return list("userId = ?1 order by createdAt desc", userId);
    }

    public List<UserDestinationFeedback> listByUserIdAndSessionId(UUID userId, UUID sessionId) {
        return list(
                "userId = ?1 and session.id = ?2 order by createdAt desc",
                userId, sessionId
        );
    }

    public long deleteByUserIdAndDestinationId(UUID userId, UUID destinationId) {
        return delete("userId = ?1 and destination.id = ?2", userId, destinationId);
    }
}
