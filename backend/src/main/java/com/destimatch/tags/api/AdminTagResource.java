package com.destimatch.tags.api;

import com.destimatch.tags.api.dto.request.CreateTagRequest;
import com.destimatch.tags.api.dto.request.UpdateTagRequest;
import com.destimatch.tags.api.dto.response.TagResponse;
import com.destimatch.tags.service.TagService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@Path("/admin/tags")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@RolesAllowed("ADMIN")
public class AdminTagResource {

    private final TagService tagService;

    public AdminTagResource(TagService tagService) {
        this.tagService = tagService;
    }

    @GET
    public List<TagResponse> getTags() {
        return tagService.findAll();
    }

    @GET
    @Path("/{id}")
    public TagResponse getTag(@PathParam("id") UUID id) {
        return tagService.findById(id);
    }

    @POST
    public Response create(@Valid CreateTagRequest request) {
        TagResponse created = tagService.create(request);

        return Response
                .created(URI.create("/admin/tags/" + created.id()))
                .entity(created)
                .build();
    }

    @PUT
    @Path("/{id}")
    public TagResponse update(@PathParam("id") UUID id, @Valid UpdateTagRequest request) {
        return tagService.update(id, request);
    }
}
