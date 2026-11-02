package com.destimatch.recommendations.api;

import com.destimatch.recommendations.api.dto.request.RecommendationRequest;
import com.destimatch.recommendations.api.dto.response.RecommendationResponse;
import com.destimatch.recommendations.service.RecommendationService;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import java.util.UUID;

@Path("/api/recommendations")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class PublicRecommendationResource {

    private final RecommendationService service;

    public PublicRecommendationResource(RecommendationService service) {
        this.service = service;
    }

    @POST
    public RecommendationResponse recommend(@Valid RecommendationRequest request) {
        return service.recommend(request);
    }

    @GET
    @Path("/{sessionId}")
    public RecommendationResponse getSession(@PathParam("sessionId") UUID sessionId) {
        return service.getSession(sessionId);
    }
}
