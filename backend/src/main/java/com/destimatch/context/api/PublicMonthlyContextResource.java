package com.destimatch.context.api;

import com.destimatch.context.api.dto.response.PublicMonthlyContextResponse;
import com.destimatch.context.service.MonthlyContextService;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import java.util.List;

@Path("/api/destinations/{slug}/context")
@Produces(MediaType.APPLICATION_JSON)
public class PublicMonthlyContextResource {

    private final MonthlyContextService service;

    public PublicMonthlyContextResource(MonthlyContextService service) {
        this.service = service;
    }

    @GET
    public List<PublicMonthlyContextResponse> listByDestinationSlug(
            @PathParam("slug") String slug
    ) {
        return service.listByDestinationSlug(slug)
                .stream()
                .map(PublicMonthlyContextResponse::from)
                .toList();
    }
}
