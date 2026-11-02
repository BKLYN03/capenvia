package com.destimatch.reviews.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@ApplicationScoped
public class GeminiReviewAIClient implements ReviewAIClient {

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @ConfigProperty(name = "destimatch.ai.reviews.gemini.api-key")
    Optional<String> apiKey = Optional.empty();

    @ConfigProperty(name = "destimatch.ai.reviews.gemini.base-url", defaultValue = "https://generativelanguage.googleapis.com/v1beta")
    String baseUrl;

    @ConfigProperty(name = "destimatch.ai.reviews.model-name", defaultValue = "gemini-2.5-flash-lite")
    String modelName;

    public GeminiReviewAIClient(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    @Override
    public ReviewAIResult analyze(ReviewAIInput input) {
        String configuredApiKey = apiKey.orElse("");
        if (configuredApiKey.isBlank() || "not-configured".equals(configuredApiKey)) {
            throw new IllegalStateException("GEMINI_API_KEY is required when DESTIMATCH_AI_REVIEWS_PROVIDER=gemini.");
        }

        try {
            String prompt = buildPrompt(input);
            String requestBody = objectMapper.writeValueAsString(buildRequest(prompt));

            String encodedModel = URLEncoder.encode(modelName, StandardCharsets.UTF_8);
            String url = "%s/models/%s:generateContent?key=%s".formatted(
                    baseUrl,
                    encodedModel,
                    URLEncoder.encode(configuredApiKey, StandardCharsets.UTF_8)
            );

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(30))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = sendWithRetry(request);

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException(
                        "Gemini API error %s: %s".formatted(response.statusCode(), response.body())
                );
            }

            String jsonText = extractText(response.body());
            GeminiStructuredResponse structured = objectMapper
                .readValue(
                    jsonText,
                    GeminiStructuredResponse.class
                );

            return new ReviewAIResult(
                    normalizeLanguage(structured.language()),
                    normalizeSentiment(structured.cleanlinessSentiment()),
                    normalizeSentiment(structured.priceSentiment()),
                    normalizeSentiment(structured.vibeSentiment()),
                    sanitizeKeywords(structured.keywords()),
                    clamp(structured.confidenceScore(), 0, 100)
            );
        } catch (Exception exception) {
            throw new IllegalStateException("Failed to analyze review with Gemini.", exception);
        }
    }

    private HttpResponse<String> sendWithRetry(HttpRequest request) throws Exception {
        int maxAttempts = 3;
        long[] retryDelaysMs = {2_000L, 5_000L};

        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                HttpResponse<String> response = httpClient.send(
                        request,
                        HttpResponse.BodyHandlers.ofString()
                );

                if (!isRetryableStatus(response.statusCode()) || attempt == maxAttempts) {
                    return response;
                }
            } catch (Exception exception) {
                if (attempt == maxAttempts) {
                    throw exception;
                }
            }

            Thread.sleep(retryDelaysMs[Math.min(attempt - 1, retryDelaysMs.length - 1)]);
        }

        throw new IllegalStateException("Gemini request failed after retries.");
    }

    private boolean isRetryableStatus(int statusCode) {
        return statusCode == 429 || statusCode == 500 || statusCode == 502 || statusCode == 503 || statusCode == 504;
    }

    private String buildPrompt(ReviewAIInput input) {
        return ReviewAIPrompts.REVIEW_SENTIMENT_V1
                + "\n\nAvis à analyser :\n"
                + (input.content() == null ? "" : input.content());
    }

    private Map<String, Object> buildRequest(String prompt) {
        return Map.of(
                "contents", List.of(
                        Map.of(
                                "role", "user",
                                "parts", List.of(
                                        Map.of("text", prompt)
                                )
                        )
                ),
                "generationConfig", Map.of(
                        "temperature", 0.1,
                        "responseMimeType", "application/json",
                        "responseSchema", Map.of(
                                "type", "OBJECT",
                                "properties", Map.of(
                                        "language", Map.of("type", "STRING"),
                                        "cleanlinessSentiment", Map.of(
                                                "type", "STRING",
                                                "enum", List.of("positive", "neutral", "negative", "unknown")
                                        ),
                                        "priceSentiment", Map.of(
                                                "type", "STRING",
                                                "enum", List.of("positive", "neutral", "negative", "unknown")
                                        ),
                                        "vibeSentiment", Map.of(
                                                "type", "STRING",
                                                "enum", List.of("positive", "neutral", "negative", "unknown")
                                        ),
                                        "keywords", Map.of(
                                                "type", "ARRAY",
                                                "items", Map.of("type", "STRING")
                                        ),
                                        "confidenceScore", Map.of(
                                                "type", "INTEGER",
                                                "minimum", 0,
                                                "maximum", 100
                                        )
                                ),
                                "required", List.of(
                                        "language",
                                        "cleanlinessSentiment",
                                        "priceSentiment",
                                        "vibeSentiment",
                                        "keywords",
                                        "confidenceScore"
                                )
                        )
                )
        );
    }

    private String extractText(String responseBody) throws Exception {
        JsonNode root = objectMapper.readTree(responseBody);

        JsonNode textNode = root
                .path("candidates")
                .path(0)
                .path("content")
                .path("parts")
                .path(0)
                .path("text");

        if (textNode.isMissingNode() || textNode.asText().isBlank()) {
            throw new IllegalStateException("Gemini response does not contain candidates[0].content.parts[0].text.");
        }

        return textNode.asText();
    }

    private String normalizeLanguage(String language) {
        if (language == null || language.isBlank()) {
            return "unknown";
        }

        return language.trim().toLowerCase();
    }

    private String normalizeSentiment(String sentiment) {
        if (sentiment == null) {
            return "unknown";
        }

        return switch (sentiment.trim().toLowerCase()) {
            case "positive" -> "positive";
            case "neutral" -> "neutral";
            case "negative" -> "negative";
            case "unknown" -> "unknown";
            default -> "unknown";
        };
    }

    private List<String> sanitizeKeywords(List<String> keywords) {
        if (keywords == null || keywords.isEmpty()) {
            return List.of();
        }

        return keywords.stream()
                .filter(keyword -> keyword != null && !keyword.isBlank())
                .map(String::trim)
                .distinct()
                .limit(5)
                .toList();
    }

    private int clamp(Integer value, int min, int max) {
        if (value == null) {
            return 0;
        }

        return Math.max(min, Math.min(max, value));
    }

    private record GeminiStructuredResponse(
            String language,
            String cleanlinessSentiment,
            String priceSentiment,
            String vibeSentiment,
            List<String> keywords,
            Integer confidenceScore
    ) {
    }
}
