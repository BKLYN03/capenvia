package com.destimatch.tripintents.api;

import com.destimatch.tripintents.api.dto.response.DepartureCityView;
import com.destimatch.tripintents.service.DepartureCityCatalog;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import java.util.List;

@Path("/api/departure-cities")
@Produces(MediaType.APPLICATION_JSON)
public class PublicDepartureCityResource {
    private final DepartureCityCatalog catalog;

    public PublicDepartureCityResource(DepartureCityCatalog catalog) {
        this.catalog = catalog;
    }

    @GET
    public List<DepartureCityView> search(
            @QueryParam("countryCode") String countryCode,
            @QueryParam("q") String query
    ) {
        return catalog.search(countryCode, query);
    }
}
