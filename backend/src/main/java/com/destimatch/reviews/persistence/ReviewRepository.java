package com.destimatch.reviews.persistence;

import com.destimatch.reviews.domain.Review;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class ReviewRepository implements PanacheRepositoryBase<Review, UUID> {

    private final EntityManager entityManager;

    public ReviewRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public List<Review> listApprovedByDestinationSlug(String slug) {
        return list(
            "destination.slug = ?1 and moderationStatus = ?2 order by createdAt desc",
            slug,
            "approved"
        );
    }

    public java.util.Optional<Review> findByUserIdAndDestinationId(
            UUID userId,
            UUID destinationId
    ) {
        return find("userId = ?1 and destination.id = ?2", userId, destinationId)
                .firstResultOptional();
    }

    public List<Review> listByUserId(UUID userId) {
        return list("userId = ?1 order by createdAt desc", userId);
    }

    public List<Review> listAllForAdmin() {
        return list("order by createdAt desc");
    }

    public List<Review> listByModerationStatus(String moderationStatus) {
        return list("moderationStatus = ?1 order by createdAt desc", moderationStatus);
    }

    public long countByModerationStatus(String moderationStatus) {
        return count("moderationStatus = ?1", moderationStatus);
    }

    public long countApprovedByDestinationId(UUID destinationId) {
        return count(
                "destination.id = ?1 and moderationStatus = ?2",
                destinationId,
                "approved"
        );
    }

    public Double averageApprovedRatingByDestinationId(UUID destinationId) {
        return entityManager.createQuery("""
            select avg(r.rating)
            from Review r
            where r.destination.id = :destinationId
              and r.moderationStatus = :moderationStatus
            """, Double.class)
                .setParameter("destinationId", destinationId)
                .setParameter("moderationStatus", "approved")
                .getSingleResult();
    }

    public Double averageApprovedRating() {
        return entityManager.createQuery("""
            select avg(r.rating)
            from Review r
            where r.moderationStatus = :moderationStatus
            """, Double.class)
                .setParameter("moderationStatus", "approved")
                .getSingleResult();
    }

    public Double ratingStddevApprovedByDestinationId(UUID destinationId) {
        Object result = entityManager.createNativeQuery("""
            SELECT stddev_pop(rating)::double precision
            FROM reviews
            WHERE destination_id = :destinationId
              AND moderation_status = 'approved'
            """)
                .setParameter("destinationId", destinationId)
                .getSingleResult();

        return result == null ? null : ((Number) result).doubleValue();
    }

    public Double averageApprovedReviewAgeDaysByDestinationId(UUID destinationId) {
        Object result = entityManager.createNativeQuery("""
            SELECT avg(extract(epoch from (now() - created_at)) / 86400.0)::double precision
            FROM reviews
            WHERE destination_id = :destinationId
              AND moderation_status = 'approved'
            """)
                .setParameter("destinationId", destinationId)
                .getSingleResult();

        return result == null ? null : ((Number) result).doubleValue();
    }
}
