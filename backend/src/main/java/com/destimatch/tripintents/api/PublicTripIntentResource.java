package com.destimatch.tripintents.api;

import com.destimatch.tripintents.api.dto.request.CreateTripIntentRequest;
import com.destimatch.tripintents.api.dto.response.TripIntentResponse;
import com.destimatch.tripintents.domain.TripIntent;
import com.destimatch.tripintents.service.TripIntentService;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;

import java.net.URI;
import java.util.UUID;

@Path("/api/trip-intents")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class PublicTripIntentResource {

    private final TripIntentService service;

    public PublicTripIntentResource(TripIntentService service) {
        this.service = service;
    }

    @POST
    public Response create(
            @Valid CreateTripIntentRequest request,
            @Context UriInfo uriInfo
    ) {
        TripIntent tripIntent = service.create(request);

        URI location = uriInfo.getAbsolutePathBuilder()
                .path(tripIntent.id.toString())
                .build();

        return Response.created(location)
                .entity(TripIntentResponse.from(
                        tripIntent,
                        service.listTags(tripIntent.id)
                ))
                .build();
    }

    @GET
    @Path("/{id}")
    public TripIntentResponse getOne(@PathParam("id") UUID id) {
        TripIntent tripIntent = service.findById(id);

        return TripIntentResponse.from(
                tripIntent,
                service.listTags(id)
        );
    }
}
