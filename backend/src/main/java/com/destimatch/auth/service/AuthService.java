package com.destimatch.auth.service;

import com.destimatch.auth.api.dto.request.LoginRequest;
import com.destimatch.auth.api.dto.request.RegisterRequest;
import com.destimatch.auth.api.dto.response.AuthResponse;
import com.destimatch.users.domain.User;
import com.destimatch.users.persistence.UserRepository;
import com.destimatch.users.persistence.UserRoleRepository;
import io.quarkus.elytron.security.common.BcryptUtil;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.NotAuthorizedException;

import java.util.List;

@ApplicationScoped
public class AuthService {

    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            UserRoleRepository userRoleRepository,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.userRoleRepository = userRoleRepository;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email.trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("Email already used.");
        }

        User user = new User();
        user.email = normalizedEmail;
        user.displayName = request.displayName;
        user.passwordHash = BcryptUtil.bcryptHash(request.password);

        userRepository.persist(user);
        userRoleRepository.addRole(user.id, "USER");

        List<String> roles = List.of("USER");
        String token = jwtService.generateToken(user, roles);

        return AuthResponse.from(token, user);
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email.trim().toLowerCase();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new NotAuthorizedException("Invalid credentials."));

        if (user.passwordHash == null || !BcryptUtil.matches(request.password, user.passwordHash)) {
            throw new NotAuthorizedException("Invalid credentials.");
        }

        List<String> roles = userRoleRepository.listRoleNamesByUserId(user.id);
        String token = jwtService.generateToken(user, roles);

        return AuthResponse.from(token, user);
    }
}
