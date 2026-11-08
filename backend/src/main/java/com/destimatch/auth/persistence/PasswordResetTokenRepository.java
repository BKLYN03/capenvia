package com.destimatch.auth.persistence;

import com.destimatch.auth.domain.PasswordResetToken;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.LockModeType;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
public class PasswordResetTokenRepository implements PanacheRepositoryBase<PasswordResetToken, UUID> {

    public boolean hasRecentActiveToken(UUID userId, Instant now, Instant since) {
        return find(
                "user.id = ?1 and usedAt is null and expiresAt > ?2 and createdAt > ?3",
                userId,
                now,
                since
        ).firstResultOptional().isPresent();
    }

    public Optional<PasswordResetToken> findByTokenHashForUpdate(String tokenHash) {
        return find("tokenHash", tokenHash)
                .withLock(LockModeType.PESSIMISTIC_WRITE)
                .firstResultOptional();
    }

    public long deleteOtherTokens(UUID userId, UUID tokenId) {
        return delete("user.id = ?1 and id <> ?2", userId, tokenId);
    }
}
