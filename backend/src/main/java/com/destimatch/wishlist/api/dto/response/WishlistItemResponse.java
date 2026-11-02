package com.destimatch.wishlist.api.dto.response;

import com.destimatch.wishlist.domain.WishlistItem;

import java.time.LocalDateTime;
import java.util.UUID;

public class WishlistItemResponse {

    public UUID id;
    public UUID destinationId;
    public String destinationName;
    public String destinationSlug;
    public String countryName;
    public String note;
    public LocalDateTime createdAt;

    public static WishlistItemResponse from(WishlistItem item) {
        WishlistItemResponse response = new WishlistItemResponse();

        response.id = item.id;
        response.destinationId = item.destination.id;
        response.destinationName = item.destination.canonicalName;
        response.destinationSlug = item.destination.slug;
        response.countryName = item.destination.countryName;
        response.note = item.note;
        response.createdAt = item.createdAt;

        return response;
    }
}
