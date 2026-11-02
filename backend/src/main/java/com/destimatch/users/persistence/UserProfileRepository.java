package com.destimatch.users.persistence;

import com.destimatch.users.domain.UserProfile;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;

import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
public class UserProfileRepository implements PanacheRepositoryBase<UserProfile, UUID> {

    private final EntityManager entityManager;

    public UserProfileRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public Optional<UserProfile> findByUserId(UUID userId) {
        return find("userId", userId).firstResultOptional();
    }

    public void insertDefaultProfileIfMissing(UUID userId) {
        entityManager.createNativeQuery("""
            INSERT INTO user_profiles (
                user_id,
                primary_persona
            )
            VALUES (
                ?1,
                'solo'
            )
            ON CONFLICT (user_id) DO NOTHING
            """)
                .setParameter(1, userId)
                .executeUpdate();
    }
}
