package com.destimatch.reviews.service.ai;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

class GeminiReviewAIClientTest {

    @Test
    void missingKeyIsRejectedBeforeAnalyzingInput() {
        GeminiReviewAIClient client = new GeminiReviewAIClient(new ObjectMapper());
        assertMissingKeyRejected(client);
    }

    @Test
    void emptyKeyIsRejectedBeforeAnalyzingInput() {
        GeminiReviewAIClient client = new GeminiReviewAIClient(new ObjectMapper());
        client.apiKey = Optional.of("");
        assertMissingKeyRejected(client);
    }

    @Test
    void blankKeyIsRejectedBeforeAnalyzingInput() {
        GeminiReviewAIClient client = new GeminiReviewAIClient(new ObjectMapper());
        client.apiKey = Optional.of(" \t ");
        assertMissingKeyRejected(client);
    }

    @Test
    void unconfiguredMarkerIsRejectedBeforeAnalyzingInput() {
        GeminiReviewAIClient client = new GeminiReviewAIClient(new ObjectMapper());
        client.apiKey = Optional.of("not-configured");
        assertMissingKeyRejected(client);
    }

    private void assertMissingKeyRejected(GeminiReviewAIClient client) {
        // Null input deliberately checks that validation runs before input or HTTP work.
        IllegalStateException failure = assertThrows(
                IllegalStateException.class,
                () -> client.analyze(null)
        );
        assertEquals(
                "GEMINI_API_KEY is required when DESTIMATCH_AI_REVIEWS_PROVIDER=gemini.",
                failure.getMessage()
        );
        assertNull(failure.getCause());
    }
}
