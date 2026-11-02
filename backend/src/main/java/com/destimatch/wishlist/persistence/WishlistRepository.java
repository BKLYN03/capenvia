package com.destimatch.wishlist.persistence;

import com.destimatch.wishlist.domain.WishlistItem;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
public class WishlistRepository implements PanacheRepositoryBase<WishlistItem, UUID> {

    public List<WishlistItem> listByUserId(UUID userId) {
        return list("userId = ?1 order by createdAt desc", userId);
    }

    public Optional<WishlistItem> findByUserIdAndDestinationId(UUID userId, UUID destinationId) {
        return find("userId = ?1 and destination.id = ?2", userId, destinationId)
                .firstResultOptional();
    }

    public long deleteByUserIdAndDestinationId(UUID userId, UUID destinationId) {
        return delete("userId = ?1 and destination.id = ?2", userId, destinationId);
    }
}
