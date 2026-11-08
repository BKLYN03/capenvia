package com.destimatch.auth.api;

import com.destimatch.auth.api.dto.request.ForgotPasswordRequest;
import com.destimatch.auth.api.dto.request.LoginRequest;
import com.destimatch.auth.api.dto.request.RegisterRequest;
import com.destimatch.auth.api.dto.request.ResetPasswordRequest;
import com.destimatch.auth.api.dto.response.AuthResponse;
import com.destimatch.auth.api.dto.response.PasswordResetResponse;
import com.destimatch.auth.service.AuthService;
import com.destimatch.users.api.dto.response.UserResponse;
import com.destimatch.users.domain.User;
import com.destimatch.users.service.UserService;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.NotAuthorizedException;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import org.eclipse.microprofile.jwt.JsonWebToken;

import java.util.UUID;

@Path("/api/auth")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class PublicAuthResource {

    private final AuthService authService;
    private final UserService userService;
    private final JsonWebToken jwt;

    public PublicAuthResource(
        AuthService authService,
        UserService userService,
        JsonWebToken jwt
    ) {
        this.authService = authService;
        this.userService = userService;
        this.jwt = jwt;
    }

    @POST
    @Path("/register")
    @PermitAll
    public AuthResponse register(@Valid RegisterRequest request) {
        return authService.register(request);
    }

    @POST
    @Path("/login")
    @PermitAll
    public AuthResponse login(@Valid LoginRequest request) {
        return authService.login(request);
    }

    @POST
    @Path("/password/forgot")
    @PermitAll
    public PasswordResetResponse requestPasswordReset(@Valid ForgotPasswordRequest request) {
        return authService.requestPasswordReset(request);
    }

    @POST
    @Path("/password/reset")
    @PermitAll
    public PasswordResetResponse resetPassword(@Valid ResetPasswordRequest request) {
        return authService.resetPassword(request);
    }

    @GET
    @Path("/me")
    @RolesAllowed("USER")
    public UserResponse me() {
        if (jwt.getSubject() == null) {
            throw new NotAuthorizedException("Missing user.");
        }

        User user = userService.getById(UUID.fromString(jwt.getSubject()));

        return UserResponse.from(user);
    }
}
