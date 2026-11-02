package com.destimatch.reviews.api;

import com.destimatch.reviews.api.dto.response.UserReviewResponse;
import com.destimatch.reviews.service.ReviewService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import java.util.List;

@Path("/api/me/reviews")
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed("USER")
public class MeReviewsResource {

    private final ReviewService reviewService;

    public MeReviewsResource(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GET
    public List<UserReviewResponse> listMine() {
        return reviewService.listMine()
                .stream()
                .map(UserReviewResponse::from)
                .toList();
    }
}
