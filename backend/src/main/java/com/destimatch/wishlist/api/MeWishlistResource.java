package com.destimatch.wishlist.api;

import com.destimatch.wishlist.api.dto.request.SaveWishlistItemRequest;
import com.destimatch.wishlist.api.dto.response.WishlistItemResponse;
import com.destimatch.wishlist.service.WishlistService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;
import java.util.UUID;

@Path("/api/me/wishlist")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed("USER")
public class MeWishlistResource {

    private final WishlistService wishlistService;

    public MeWishlistResource(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GET
    public List<WishlistItemResponse> listMine() {
        return wishlistService.listMine()
                .stream()
                .map(WishlistItemResponse::from)
                .toList();
    }

    @POST
    public WishlistItemResponse save(@Valid SaveWishlistItemRequest request) {
        return WishlistItemResponse.from(wishlistService.save(request));
    }

    @DELETE
    @Path("/{destinationId}")
    public Response delete(@PathParam("destinationId") UUID destinationId) {
        wishlistService.delete(destinationId);

        return Response.noContent().build();
    }
}
