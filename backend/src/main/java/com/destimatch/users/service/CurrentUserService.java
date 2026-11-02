package com.destimatch.users.service;

import io.quarkus.security.identity.SecurityIdentity;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.jwt.JsonWebToken;

import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
public class CurrentUserService {

    private final SecurityIdentity securityIdentity;
    private final JsonWebToken jwt;

    public CurrentUserService(
            SecurityIdentity securityIdentity,
            JsonWebToken jwt
    ) {
        this.securityIdentity = securityIdentity;
        this.jwt = jwt;
    }

    public Optional<UUID> getCurrentUserId() {
        if (securityIdentity == null || securityIdentity.isAnonymous()) {
            return Optional.empty();
        }

        String subject = jwt.getSubject();

        if (subject == null || subject.isBlank()) {
            return Optional.empty();
        }

        return Optional.of(UUID.fromString(subject));
    }

    public UUID requireCurrentUserId() {
        return getCurrentUserId()
                .orElseThrow(() -> new jakarta.ws.rs.NotAuthorizedException("Authentication required."));
    }
}
