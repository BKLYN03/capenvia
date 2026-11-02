package com.destimatch.auth.service;

import com.destimatch.admin.domain.AdminUser;
import com.destimatch.users.domain.User;
import io.smallrye.jwt.build.Jwt;
import jakarta.enterprise.context.ApplicationScoped;

import java.time.Duration;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@ApplicationScoped
public class JwtService {

    private static final String ISSUER = "destimatch";
    private static final Duration TOKEN_DURATION = Duration.ofHours(36);

    public String generateToken(User user, List<String> roles) {
        Set<String> groups = new HashSet<>(roles);

        return Jwt.issuer(ISSUER)
                .subject(user.id.toString())
                .upn(user.email)
                .groups(groups)
                .issuedAt(Instant.now())
                .expiresAt(Instant.now().plus(TOKEN_DURATION))
                .sign();
    }

    public String generateAdminToken(AdminUser adminUser) {
        return Jwt.issuer(ISSUER)
                .subject(adminUser.id.toString())
                .upn(adminUser.username)
                .groups(Set.of("ADMIN"))
                .claim("account_type", "admin")
                .issuedAt(Instant.now())
                .expiresAt(Instant.now().plus(TOKEN_DURATION))
                .sign();
    }
}
