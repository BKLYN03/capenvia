package com.destimatch.recommendations.api;

import com.destimatch.recommendations.api.dto.response.UserRecommendationSessionResponse;
import com.destimatch.recommendations.service.RecommendationService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import java.util.List;

@Path("/api/me/recommendation-sessions")
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed("USER")
public class MeRecommendationSessionResource {

    private final RecommendationService recommendationService;

    public MeRecommendationSessionResource(
            RecommendationService recommendationService
    ) {
        this.recommendationService = recommendationService;
    }

    @GET
    public List<UserRecommendationSessionResponse> listMine() {
        return recommendationService.listMineWithResults();
    }
}
