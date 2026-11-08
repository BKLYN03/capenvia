package com.destimatch.auth.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.quarkus.mailer.Mail;
import io.quarkus.mailer.Mailer;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.ServiceUnavailableException;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

@ApplicationScoped
public class PasswordResetEmailService {

    private static final Logger LOG = Logger.getLogger(PasswordResetEmailService.class);
    private static final URI EMAILJS_SEND_URI = URI.create("https://api.emailjs.com/api/v1.0/email/send");

    private final Mailer mailer;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @ConfigProperty(name = "quarkus.mailer.from")
    String fromAddress;

    @ConfigProperty(name = "destimatch.auth.password-reset.email-provider", defaultValue = "smtp")
    String emailProvider;

    @ConfigProperty(name = "destimatch.auth.password-reset.emailjs.service-id", defaultValue = "")
    String emailJsServiceId;

    @ConfigProperty(name = "destimatch.auth.password-reset.emailjs.template-id", defaultValue = "")
    String emailJsTemplateId;

    @ConfigProperty(name = "destimatch.auth.password-reset.emailjs.public-key", defaultValue = "")
    String emailJsPublicKey;

    @ConfigProperty(name = "destimatch.auth.password-reset.emailjs.private-key", defaultValue = "")
    String emailJsPrivateKey;

    @Inject
    public PasswordResetEmailService(Mailer mailer, ObjectMapper objectMapper) {
        this.mailer = mailer;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public void send(String email, String resetUrl) {
        try {
            if ("emailjs".equalsIgnoreCase(emailProvider)) {
                sendWithEmailJs(email, resetUrl);
                return;
            }

            if (!"smtp".equalsIgnoreCase(emailProvider)) {
                throw new IllegalStateException("Unsupported password reset email provider.");
            }

            sendWithSmtp(email, resetUrl);
        } catch (RuntimeException exception) {
            LOG.error("Password reset email delivery failed.", exception);
            throw new ServiceUnavailableException(
                    "Le service d’envoi d’e-mails est temporairement indisponible."
            );
        } catch (IOException exception) {
            LOG.error("Password reset email request could not be serialized.", exception);
            throw new ServiceUnavailableException(
                    "Le service d’envoi d’e-mails est temporairement indisponible."
            );
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            LOG.error("Password reset email request was interrupted.", exception);
            throw new ServiceUnavailableException(
                    "Le service d’envoi d’e-mails est temporairement indisponible."
            );
        }
    }

    private void sendWithSmtp(String email, String resetUrl) {
        Mail mail = Mail.withHtml(
                        fromAddress,
                        email,
                        PasswordResetEmailTemplate.renderHtml(resetUrl)
                )
                .setText(PasswordResetEmailTemplate.renderText(resetUrl))
                .setSubject("Réinitialisez votre mot de passe CapEnvia");
        mailer.send(mail);
    }

    private void sendWithEmailJs(String email, String resetUrl)
            throws IOException, InterruptedException {
        if (emailJsServiceId.isBlank()
                || emailJsTemplateId.isBlank()
                || emailJsPublicKey.isBlank()
                || emailJsPrivateKey.isBlank()) {
            throw new IllegalStateException(
                    "EmailJS provider requires service ID, template ID, public key, and private key."
            );
        }

        String requestBody = objectMapper.writeValueAsString(Map.of(
                "service_id", emailJsServiceId,
                "template_id", emailJsTemplateId,
                "user_id", emailJsPublicKey,
                "accessToken", emailJsPrivateKey,
                "template_params", Map.of(
                        "to_email", email,
                        "reset_url", resetUrl
                )
        ));

        HttpRequest request = HttpRequest.newBuilder()
                .uri(EMAILJS_SEND_URI)
                .timeout(Duration.ofSeconds(20))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();

        HttpResponse<String> response = httpClient.send(
                request,
                HttpResponse.BodyHandlers.ofString()
        );

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalStateException(
                    "EmailJS returned HTTP " + response.statusCode() + ": "
                            + sanitizeProviderError(response.body(), email, resetUrl)
            );
        }
    }

    private String sanitizeProviderError(String body, String email, String resetUrl) {
        String sanitized = body == null ? "" : body;
        for (String secret : new String[]{emailJsPrivateKey, emailJsPublicKey, email, resetUrl}) {
            if (secret != null && !secret.isBlank()) {
                sanitized = sanitized.replace(secret, "[redacted]");
            }
        }

        if (sanitized.length() > 500) {
            sanitized = sanitized.substring(0, 500);
        }

        return sanitized.isBlank() ? "No error details returned." : sanitized;
    }
}
