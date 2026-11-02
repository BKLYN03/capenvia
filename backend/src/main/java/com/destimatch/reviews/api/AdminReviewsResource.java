package com.destimatch.reviews.api;

import com.destimatch.reviews.api.dto.response.ReviewAIAnalysisStatusResponse;
import com.destimatch.reviews.api.dto.response.UserReviewResponse;
import com.destimatch.reviews.service.ReviewAIAnalysisService;
import com.destimatch.reviews.service.ReviewService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Path("/api/admin/reviews")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed("ADMIN")
public class AdminReviewsResource {

    private final ReviewService reviewService;
    private final ReviewAIAnalysisService reviewAIAnalysisService;

    public AdminReviewsResource(
            ReviewService reviewService,
            ReviewAIAnalysisService reviewAIAnalysisService
    ) {
        this.reviewService = reviewService;
        this.reviewAIAnalysisService = reviewAIAnalysisService;
    }

    @GET
    public List<UserReviewResponse> list(@QueryParam("status") String status) {
        return reviewService.listForAdmin(status)
                .stream()
                .map(UserReviewResponse::from)
                .toList();
    }

    @GET
    @Path("/ai-analysis/status")
    public ReviewAIAnalysisStatusResponse getAIAnalysisStatus() {
        return reviewAIAnalysisService.getAnalysisStatus();
    }

    @POST
    @Path("/analyze-approved")
    public Map<String, Object> analyzeApprovedReviews(
            @QueryParam("limit") @DefaultValue("5") int limit
    ) {
        var result = reviewAIAnalysisService.analyzeApprovedReviewsWithoutAnalysisDetailed(limit);

        return Map.of(
                "status", result.failedReviews() > 0 ? "partial" : "ok",
                "analyzedReviews", result.analyzedReviews(),
                "skippedReviews", result.skippedReviews(),
                "failedReviews", result.failedReviews(),
                "stoppedReason", result.stoppedReason() == null ? "" : result.stoppedReason(),
                "limit", Math.clamp(limit, 1, 10)
        );
    }

    @PATCH
    @Path("/{id}/approve")
    public UserReviewResponse approve(@PathParam("id") UUID id) {
        return UserReviewResponse.from(reviewService.approve(id));
    }

    @PATCH
    @Path("/{id}/reject")
    public UserReviewResponse reject(@PathParam("id") UUID id) {
        return UserReviewResponse.from(reviewService.reject(id));
    }

    @PATCH
    @Path("/{id}/flag")
    public UserReviewResponse flag(@PathParam("id") UUID id) {
        return UserReviewResponse.from(reviewService.flag(id));
    }
}
