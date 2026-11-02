package com.destimatch.reviews.api;

import com.destimatch.reviews.api.dto.request.CreateReviewRequest;
import com.destimatch.reviews.api.dto.response.PublicReviewResponse;
import com.destimatch.reviews.api.dto.response.UserReviewResponse;
import com.destimatch.reviews.service.ReviewService;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import java.util.List;

@Path("/api/destinations/{slug}/reviews")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class PublicReviewResource {

    private final ReviewService reviewService;

    public PublicReviewResource(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GET
    @PermitAll
    public List<PublicReviewResponse> listApproved(@PathParam("slug") String slug) {
        return reviewService.listApprovedByDestinationSlug(slug)
                .stream()
                .map(PublicReviewResponse::from)
                .toList();
    }

    @POST
    @RolesAllowed("USER")
    public UserReviewResponse create(
            @PathParam("slug") String slug,
            @Valid CreateReviewRequest request
    ) {
        return UserReviewResponse.from(
                reviewService.createConnectedReview(slug, request)
        );
    }
}
