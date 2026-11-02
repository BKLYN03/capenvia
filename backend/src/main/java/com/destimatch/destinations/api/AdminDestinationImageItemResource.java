package com.destimatch.destinations.api;

import com.destimatch.destinations.api.dto.request.UpdateDestinationImageRequest;
import com.destimatch.destinations.api.dto.response.AdminDestinationImageResponse;
import com.destimatch.destinations.service.DestinationService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.PATCH;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.UUID;

@Path("/admin/destination-images")
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed("ADMIN")
public class AdminDestinationImageItemResource {

    private final DestinationService destinationService;

    public AdminDestinationImageItemResource(DestinationService destinationService) {
        this.destinationService = destinationService;
    }

    @PATCH
    @Path("/{imageId}")
    @Consumes(MediaType.APPLICATION_JSON)
    public AdminDestinationImageResponse updateImage(
            @PathParam("imageId") UUID imageId,
            @Valid UpdateDestinationImageRequest request
    ) {
        return AdminDestinationImageResponse.from(
                destinationService.updateImage(imageId, request)
        );
    }

    @DELETE
    @Path("/{imageId}")
    public Response deleteImage(@PathParam("imageId") UUID imageId) {
        destinationService.deleteImage(imageId);

        return Response.noContent().build();
    }
}
