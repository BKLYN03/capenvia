package com.destimatch.destinations.api;

import com.destimatch.destinations.api.dto.response.PublicDestinationListItemView;
import com.destimatch.destinations.api.dto.response.PublicDestinationView;
import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.service.DestinationService;
import com.destimatch.destinations.service.DestinationArrivalPointService;
import com.destimatch.reviews.service.RatingWeightingService;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import java.util.List;

@Path("/api/destinations")
@Produces(MediaType.APPLICATION_JSON)
public class PublicDestinationResource {

    private final DestinationService service;
    private final DestinationArrivalPointService arrivalPointService;
    private final RatingWeightingService ratingWeightingService;

    public PublicDestinationResource(
            DestinationService service,
            RatingWeightingService ratingWeightingService,
            DestinationArrivalPointService arrivalPointService
    ) {
        this.service = service;
        this.arrivalPointService = arrivalPointService;
        this.ratingWeightingService = ratingWeightingService;
    }

    @GET
    public List<PublicDestinationListItemView> listPublished() {
        return service.listPublished()
                .stream()
                .map(destination -> PublicDestinationListItemView.from(
                        destination,
                        service.listTags(destination.id)
                ))
                .toList();
    }

    @GET
    @Path("/{slug}")
    public PublicDestinationView getBySlug(@PathParam("slug") String slug) {
        Destination destination = service.findPublishedBySlug(slug);

        return PublicDestinationView.from(
                destination,
                service.listTags(destination.id),
                service.listImages(destination.id),
                service.listBudgetProfiles(destination.id),
                service.listHighlights(destination.id),
                ratingWeightingService.computeWeightedRating(destination),
                arrivalPointService.listPublished(destination.id)
        );
    }
}
