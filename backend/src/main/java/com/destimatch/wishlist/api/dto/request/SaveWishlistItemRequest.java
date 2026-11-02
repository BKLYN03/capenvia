package com.destimatch.wishlist.api.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public class SaveWishlistItemRequest {

    @NotNull
    public UUID destinationId;

    public String note;
}
