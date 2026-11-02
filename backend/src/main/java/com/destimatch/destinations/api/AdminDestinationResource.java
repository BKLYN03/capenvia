package com.destimatch.destinations.api;

import com.destimatch.destinations.api.dto.request.AssignDestinationTagRequest;
import com.destimatch.destinations.api.dto.request.CreateDestinationRequest;
import com.destimatch.destinations.api.dto.request.UpdateDestinationRequest;
import com.destimatch.destinations.api.dto.response.AdminDestinationResponse;
import com.destimatch.destinations.api.dto.response.DestinationTagResponse;
import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.service.DestinationService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@Path("/admin/destinations")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed("ADMIN")
public class AdminDestinationResource {

    private final DestinationService service;

    public AdminDestinationResource(DestinationService service) {
        this.service = service;
    }

    @GET
    public List<AdminDestinationResponse> list() {
        return service.listAll()
                .stream()
                .map(AdminDestinationResponse::from)
                .toList();
    }

    @GET
    @Path("/{id}")
    public AdminDestinationResponse getOne(@PathParam("id") UUID id) {
        return AdminDestinationResponse.from(service.findById(id));
    }

    @POST
    public Response create(@Valid CreateDestinationRequest request, @Context UriInfo uriInfo) {
        Destination destination = service.create(request);

        URI location = uriInfo.getAbsolutePathBuilder()
                .path(destination.id.toString())
                .build();

        return Response.created(location)
                .entity(AdminDestinationResponse.from(destination))
                .build();
    }

    @PUT
    @Path("/{id}")
    public AdminDestinationResponse update(
            @PathParam("id") UUID id,
            @Valid UpdateDestinationRequest request
    ) {
        return AdminDestinationResponse.from(service.update(id, request));
    }

    @GET
    @Path("/{id}/tags")
    public List<DestinationTagResponse> listTags(@PathParam("id") UUID id) {
        return service.listTags(id)
                .stream()
                .map(DestinationTagResponse::from)
                .toList();
    }

    @POST
    @Path("/{id}/tags")
    public Response assignTag(
            @PathParam("id") UUID id,
            @Valid AssignDestinationTagRequest request,
            @Context UriInfo uriInfo
    ) {
        DestinationTagResponse response = DestinationTagResponse.from(
                service.assignTag(id, request)
        );

        URI location = uriInfo.getAbsolutePathBuilder()
                .path(response.tagId().toString())
                .build();

        return Response.created(location)
                .entity(response)
                .build();
    }

    @DELETE
    @Path("/{id}/tags/{tagId}")
    public Response removeTag(
            @PathParam("id") UUID id,
            @PathParam("tagId") UUID tagId,
            @QueryParam("source") @DefaultValue("manual") String source
    ) {
        service.removeTag(id, tagId, source);
        return Response.noContent().build();
    }

    @POST
    @Path("/{id}/data-quality/recalculate")
    public AdminDestinationResponse recalculateDataQuality(@PathParam("id") UUID id) {
        return AdminDestinationResponse.from(service.recalculateDataQualityScore(id));
    }
}
