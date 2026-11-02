package com.destimatch.wishlist.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.persistence.DestinationRepository;
import com.destimatch.users.service.CurrentUserService;
import com.destimatch.wishlist.api.dto.request.SaveWishlistItemRequest;
import com.destimatch.wishlist.domain.WishlistItem;
import com.destimatch.wishlist.persistence.WishlistRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.NotFoundException;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final DestinationRepository destinationRepository;
    private final CurrentUserService currentUserService;

    public WishlistService(
            WishlistRepository wishlistRepository,
            DestinationRepository destinationRepository,
            CurrentUserService currentUserService
    ) {
        this.wishlistRepository = wishlistRepository;
        this.destinationRepository = destinationRepository;
        this.currentUserService = currentUserService;
    }

    public List<WishlistItem> listMine() {
        UUID userId = currentUserService.requireCurrentUserId();

        return wishlistRepository.listByUserId(userId);
    }

    @Transactional
    public WishlistItem save(SaveWishlistItemRequest request) {
        UUID userId = currentUserService.requireCurrentUserId();

        Destination destination = destinationRepository.findByIdOptional(request.destinationId)
                .orElseThrow(() -> new NotFoundException("Destination not found."));

        return wishlistRepository.findByUserIdAndDestinationId(userId, request.destinationId)
                .map(existingItem -> {
                    existingItem.note = request.note;
                    return existingItem;
                })
                .orElseGet(() -> {
                    WishlistItem item = new WishlistItem();
                    item.userId = userId;
                    item.destination = destination;
                    item.note = request.note;

                    wishlistRepository.persist(item);

                    return item;
                });
    }

    @Transactional
    public void delete(UUID destinationId) {
        UUID userId = currentUserService.requireCurrentUserId();

        wishlistRepository.deleteByUserIdAndDestinationId(userId, destinationId);
    }
}
