package com.destimatch.users.api;

import com.destimatch.users.api.dto.request.UpdateUserProfileRequest;
import com.destimatch.users.api.dto.response.UserProfileResponse;
import com.destimatch.users.service.UserProfileService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PATCH;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Path("/api/me/profile")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed("USER")
public class MeProfileResource {

    private final UserProfileService userProfileService;

    public MeProfileResource(UserProfileService userProfileService) {
        this.userProfileService = userProfileService;
    }

    @GET
    public UserProfileResponse getMine() {
        return UserProfileResponse.from(userProfileService.getOrCreateMine());
    }

    @PATCH
    public UserProfileResponse updateMine(@Valid UpdateUserProfileRequest request) {
        return UserProfileResponse.from(userProfileService.updateMine(request));
    }
}
