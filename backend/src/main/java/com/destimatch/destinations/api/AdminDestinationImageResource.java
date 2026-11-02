package com.destimatch.destinations.api;

import com.destimatch.destinations.api.dto.request.CreateDestinationImageRequest;
import com.destimatch.destinations.api.dto.response.AdminDestinationImageResponse;
import com.destimatch.destinations.domain.DestinationImage;
import com.destimatch.destinations.service.DestinationService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import java.util.List;
import java.util.UUID;

@Path("/admin/destinations")
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed("ADMIN")
public class AdminDestinationImageResource {

    private final DestinationService destinationService;

    public AdminDestinationImageResource(DestinationService destinationService) {
        this.destinationService = destinationService;
    }

    @GET
    @Path("/{id}/images")
    public List<AdminDestinationImageResponse> listImages(
            @PathParam("id") UUID destinationId
    ) {
        return destinationService.listImages(destinationId)
                .stream()
                .map(AdminDestinationImageResponse::from)
                .toList();
    }

    @POST
    @Path("/{id}/images")
    @Consumes(MediaType.APPLICATION_JSON)
    public AdminDestinationImageResponse createImage(
            @PathParam("id") UUID destinationId,
            @Valid CreateDestinationImageRequest request
    ) {
        DestinationImage image = destinationService.createImage(destinationId, request);

        return AdminDestinationImageResponse.from(image);
    }
}