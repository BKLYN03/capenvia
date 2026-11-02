package com.destimatch.context.source;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Locale;
import java.util.Optional;

@ApplicationScoped
public class OpenMeteoClient {

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String baseUrl;
    private final String startDate;
    private final String endDate;

    public OpenMeteoClient(
            ObjectMapper objectMapper,
            @ConfigProperty(name = "destimatch.context.open-meteo.base-url")
            String baseUrl,
            @ConfigProperty(name = "destimatch.context.open-meteo.start-date")
            String startDate,
            @ConfigProperty(name = "destimatch.context.open-meteo.end-date")
            String endDate
    ) {
        this.objectMapper = objectMapper;
        this.baseUrl = baseUrl;
        this.startDate = startDate;
        this.endDate = endDate;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public OpenMeteoArchiveResponse fetchArchive(
            double latitude,
            double longitude
    ) {
        String url = String.format(
                Locale.US,
                "%s/v1/archive?latitude=%.6f&longitude=%.6f&start_date=%s&end_date=%s&daily=temperature_2m_mean,temperature_2m_min,temperature_2m_max,precipitation_sum&timezone=auto",
                baseUrl,
                latitude,
                longitude,
                startDate,
                endDate
        );

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(30))
                .GET()
                .build();

        int maxAttempts = 5;

        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                HttpResponse<String> response = httpClient.send(
                        request,
                        HttpResponse.BodyHandlers.ofString()
                );

                if (response.statusCode() >= 200 && response.statusCode() < 300) {
                    return objectMapper.readValue(
                            response.body(),
                            OpenMeteoArchiveResponse.class
                    );
                }

                if (response.statusCode() == 429 && attempt < maxAttempts) {
                    sleepBeforeRetry(attempt, response);
                    continue;
                }

                throw new IllegalStateException(
                        "Open-Meteo returned HTTP " + response.statusCode()
                );
            } catch (IOException exception) {
                throw new IllegalStateException("Unable to parse Open-Meteo response.", exception);
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException("Open-Meteo request interrupted.", exception);
            }
        }

        throw new IllegalStateException("Open-Meteo request failed after retries.");
    }

    private void sleepBeforeRetry(
            int attempt,
            HttpResponse<String> response
    ) throws InterruptedException {
        long fallbackDelayMs = switch (attempt) {
            case 1 -> 10_000L;
            case 2 -> 30_000L;
            case 3 -> 60_000L;
            default -> 120_000L;
        };

        long delayMs = response.headers()
                .firstValue("Retry-After")
                .flatMap(this::parseRetryAfterSeconds)
                .map(seconds -> seconds * 1_000L)
                .orElse(fallbackDelayMs);

        Thread.sleep(delayMs);
    }

    private Optional<Long> parseRetryAfterSeconds(String value) {
        try {
            return Optional.of(Long.parseLong(value));
        } catch (NumberFormatException exception) {
            return Optional.empty();
        }
    }
}
