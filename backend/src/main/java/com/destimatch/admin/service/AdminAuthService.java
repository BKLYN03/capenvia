package com.destimatch.admin.service;

import com.destimatch.admin.api.dto.request.AdminLoginRequest;
import com.destimatch.admin.api.dto.response.AdminAuthResponse;
import com.destimatch.admin.domain.AdminUser;
import com.destimatch.admin.persistence.AdminUserRepository;
import com.destimatch.auth.service.JwtService;
import io.quarkus.elytron.security.common.BcryptUtil;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.NotAuthorizedException;

import java.time.LocalDateTime;

@ApplicationScoped
public class AdminAuthService {

    private final AdminUserRepository adminUserRepository;
    private final JwtService jwtService;

    public AdminAuthService(
            AdminUserRepository adminUserRepository,
            JwtService jwtService
    ) {
        this.adminUserRepository = adminUserRepository;
        this.jwtService = jwtService;
    }

    @Transactional
    public AdminAuthResponse login(AdminLoginRequest request) {
        String normalizedUsername = request.username.trim().toLowerCase();

        AdminUser adminUser = adminUserRepository.findByUsername(normalizedUsername)
                .orElseThrow(() -> new NotAuthorizedException("Invalid admin credentials."));

        if (!Boolean.TRUE.equals(adminUser.active)) {
            throw new NotAuthorizedException("Admin account disabled.");
        }

        if (
                adminUser.passwordHash == null
                        || !BcryptUtil.matches(request.password, adminUser.passwordHash)
        ) {
            throw new NotAuthorizedException("Invalid admin credentials.");
        }

        adminUser.lastLoginAt = LocalDateTime.now();

        String token = jwtService.generateAdminToken(adminUser);

        return AdminAuthResponse.from(token, adminUser);
    }
}
