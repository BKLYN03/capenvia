package com.destimatch.tags.api;

import com.destimatch.tags.api.dto.response.PublicTagResponse;
import com.destimatch.tags.service.TagService;
import com.destimatch.tags.service.PublicTagAvailability;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import java.util.List;

@Path("/api/tags")
@Produces(MediaType.APPLICATION_JSON)
public class PublicTagResource {

    private final TagService service;

    public PublicTagResource(TagService service) {
        this.service = service;
    }

    @GET
    public List<PublicTagResponse> list() {
        return service.listAll()
                .stream()
                .filter(tag -> PublicTagAvailability.isSelectable(tag.slug))
                .map(PublicTagResponse::from)
                .toList();
    }
}
