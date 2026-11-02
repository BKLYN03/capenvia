package com.destimatch.admin.api;

import com.destimatch.admin.api.dto.request.AdminLoginRequest;
import com.destimatch.admin.api.dto.response.AdminAuthResponse;
import com.destimatch.admin.service.AdminAuthService;
import jakarta.annotation.security.PermitAll;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Path("/api/admin/auth")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class AdminAuthResource {

    private final AdminAuthService adminAuthService;

    public AdminAuthResource(AdminAuthService adminAuthService) {
        this.adminAuthService = adminAuthService;
    }

    @POST
    @Path("/login")
    @PermitAll
    public AdminAuthResponse login(@Valid AdminLoginRequest request) {
        return adminAuthService.login(request);
    }
}
