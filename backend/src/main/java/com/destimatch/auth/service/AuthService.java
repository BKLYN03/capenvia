package com.destimatch.auth.service;

import com.destimatch.auth.api.dto.request.ForgotPasswordRequest;
import com.destimatch.auth.api.dto.request.LoginRequest;
import com.destimatch.auth.api.dto.request.RegisterRequest;
import com.destimatch.auth.api.dto.request.ResetPasswordRequest;
import com.destimatch.auth.api.dto.response.AuthResponse;
import com.destimatch.auth.api.dto.response.PasswordResetResponse;
import com.destimatch.auth.domain.PasswordResetToken;
import com.destimatch.auth.persistence.PasswordResetTokenRepository;
import com.destimatch.users.domain.User;
import com.destimatch.users.persistence.UserRepository;
import com.destimatch.users.persistence.UserRoleRepository;
import io.quarkus.elytron.security.common.BcryptUtil;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.NotAuthorizedException;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final Duration RESET_TOKEN_LIFETIME = Duration.ofMinutes(30);
    private static final Duration RESET_REQUEST_COOLDOWN = Duration.ofMinutes(5);
    private static final String RESET_REQUEST_MESSAGE =
            "Si un compte correspond à cette adresse, un e-mail de réinitialisation va être envoyé.";

    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final JwtService jwtService;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordResetEmailService passwordResetEmailService;

    @ConfigProperty(name = "destimatch.auth.password-reset.frontend-base-url")
    String frontendBaseUrl;

    public AuthService(
            UserRepository userRepository,
            UserRoleRepository userRoleRepository,
            JwtService jwtService,
            PasswordResetTokenRepository passwordResetTokenRepository,
            PasswordResetEmailService passwordResetEmailService
    ) {
        this.userRepository = userRepository;
        this.userRoleRepository = userRoleRepository;
        this.jwtService = jwtService;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.passwordResetEmailService = passwordResetEmailService;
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

    @Transactional
    public PasswordResetResponse requestPasswordReset(ForgotPasswordRequest request) {
        Optional<User> userResult = userRepository.findByEmail(request.email().trim().toLowerCase());
        if (userResult.isEmpty()) {
            return new PasswordResetResponse(RESET_REQUEST_MESSAGE);
        }

        User user = userResult.get();
        Instant now = Instant.now();
        if (passwordResetTokenRepository.hasRecentActiveToken(
                user.id,
                now,
                now.minus(RESET_REQUEST_COOLDOWN)
        )) {
            return new PasswordResetResponse(RESET_REQUEST_MESSAGE);
        }

        String rawToken = createResetToken();
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.user = user;
        resetToken.tokenHash = hashResetToken(rawToken);
        resetToken.createdAt = now;
        resetToken.expiresAt = now.plus(RESET_TOKEN_LIFETIME);
        passwordResetTokenRepository.persistAndFlush(resetToken);

        String resetUrl = frontendBaseUrl.replaceAll("/+$", "")
                + "/reset-password#token=" + rawToken;
        passwordResetEmailService.send(user.email, resetUrl);
        passwordResetTokenRepository.deleteOtherTokens(user.id, resetToken.id);

        return new PasswordResetResponse(RESET_REQUEST_MESSAGE);
    }

    @Transactional
    public PasswordResetResponse resetPassword(ResetPasswordRequest request) {
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new BadRequestException("Le mot de passe ne doit pas dépasser 72 octets UTF-8.");
        }

        PasswordResetToken resetToken = passwordResetTokenRepository
                .findByTokenHashForUpdate(hashResetToken(request.token()))
                .orElseThrow(() -> new BadRequestException("Lien de réinitialisation invalide ou expiré."));

        Instant now = Instant.now();
        if (resetToken.usedAt != null || !resetToken.expiresAt.isAfter(now)) {
            throw new BadRequestException("Lien de réinitialisation invalide ou expiré.");
        }

        resetToken.user.passwordHash = BcryptUtil.bcryptHash(request.password());
        resetToken.usedAt = now;
        passwordResetTokenRepository.deleteOtherTokens(resetToken.user.id, resetToken.id);

        return new PasswordResetResponse("Votre mot de passe a été modifié.");
    }

    private String createResetToken() {
        byte[] tokenBytes = new byte[32];
        SECURE_RANDOM.nextBytes(tokenBytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);
    }

    private String hashResetToken(String token) {
        String hashToken = "";

        try {
            byte[] tokenHash = MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8));
            hashToken = HexFormat.of().formatHex(tokenHash);
            return hashToken;
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is required for password reset tokens.", exception);
        }
    }
}
