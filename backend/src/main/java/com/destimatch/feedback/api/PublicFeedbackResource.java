package com.destimatch.feedback.api;

import com.destimatch.feedback.api.dto.request.CreateFeedbackRequest;
import com.destimatch.feedback.api.dto.response.FeedbackResponse;
import com.destimatch.feedback.service.FeedbackService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.util.List;
import java.util.UUID;

@Path("/api/feedback")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class PublicFeedbackResource {

    private final FeedbackService feedbackService;

    public PublicFeedbackResource(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @POST
    public FeedbackResponse create(@Valid CreateFeedbackRequest request) {
        return FeedbackResponse.from(feedbackService.create(request));
    }

    @GET
    @Path("/mine")
    @RolesAllowed("USER")
    public List<FeedbackResponse> listMine(@QueryParam("sessionId")UUID sessionId) {
        return feedbackService.listMine(sessionId)
                .stream()
                .map(FeedbackResponse::from)
                .toList();
    }

    @DELETE
    @Path("/mine")
    @RolesAllowed("USER")
    public void deleteMineForDestination(
            @QueryParam("destinationId") UUID destinationId
    ) {
        if (destinationId == null) {
            throw new BadRequestException("destinationId is required.");
        }

        feedbackService.deleteMineForDestination(destinationId);
    }
}
