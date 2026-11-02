package com.destimatch.context.api;

import com.destimatch.context.api.dto.response.ContextEnrichmentResponse;
import com.destimatch.context.service.ContextEnrichmentService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import java.util.UUID;

@Path("/api/admin/destinations")
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed("ADMIN")
public class AdminContextEnrichmentResource {

    private final ContextEnrichmentService contextEnrichmentService;

    public AdminContextEnrichmentResource(
            ContextEnrichmentService contextEnrichmentService
    ) {
        this.contextEnrichmentService = contextEnrichmentService;
    }

    @POST
    @Path("/{id}/enrich-context")
    public ContextEnrichmentResponse enrichDestination(@PathParam("id") UUID id) {
        int rows = contextEnrichmentService.enrichDestination(id).size();

        return new ContextEnrichmentResponse(
                "ok",
                1,
                rows
        );
    }

    @POST
    @Path("/enrich-context-all")
    public ContextEnrichmentResponse enrichAllPublishedDestinations() {
        int destinations = contextEnrichmentService.enrichAllPublishedDestinations();

        return new ContextEnrichmentResponse(
                "ok",
                destinations,
                destinations * 12
        );
    }
}
