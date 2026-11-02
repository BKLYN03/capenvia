package com.destimatch.reviews.service;

import com.destimatch.reviews.api.dto.response.ReviewAIAnalysisStatusResponse;
import com.destimatch.reviews.domain.ModerationStatus;
import com.destimatch.reviews.domain.Review;
import com.destimatch.reviews.domain.ReviewAIAnalysis;
import com.destimatch.reviews.persistence.ReviewAIAnalysisRepository;
import com.destimatch.reviews.persistence.ReviewRepository;
import com.destimatch.reviews.service.ai.GeminiReviewAIClient;
import com.destimatch.reviews.service.ai.MockReviewAIClient;
import com.destimatch.reviews.service.ai.ReviewAIClient;
import com.destimatch.reviews.service.ai.ReviewAIInput;
import com.destimatch.reviews.service.ai.ReviewAIResult;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Stream;

@ApplicationScoped
public class ReviewAIAnalysisService {

    private static final int MIN_CONTENT_LENGTH = 30;
    private static final int DEFAULT_BATCH_LIMIT = 5;
    private static final int MAX_BATCH_LIMIT = 10;

    private final ReviewRepository reviewRepository;
    private final ReviewAIAnalysisRepository analysisRepository;
    private final MockReviewAIClient mockReviewAIClient;
    private final GeminiReviewAIClient geminiReviewAIClient;
    private final DestinationAISignalAggregationService destinationAISignalAggregationService;

    @ConfigProperty(name = "destimatch.ai.reviews.enabled", defaultValue = "false")
    boolean enabled;

    @ConfigProperty(name = "destimatch.ai.reviews.prompt-version", defaultValue = "review_sentiment_v1")
    String promptVersion;

    @ConfigProperty(name = "destimatch.ai.reviews.model-name", defaultValue = "mock")
    String modelName;

    @ConfigProperty(name = "destimatch.ai.reviews.model-version", defaultValue = "local-v1")
    String modelVersion;

    @ConfigProperty(name = "destimatch.ai.reviews.provider", defaultValue = "mock")
    String provider;

    public ReviewAIAnalysisService(
            ReviewRepository reviewRepository,
            ReviewAIAnalysisRepository analysisRepository,
            MockReviewAIClient mockReviewAIClient,
            GeminiReviewAIClient geminiReviewAIClient,
            DestinationAISignalAggregationService destinationAISignalAggregationService
    ) {
        this.reviewRepository = reviewRepository;
        this.analysisRepository = analysisRepository;
        this.mockReviewAIClient = mockReviewAIClient;
        this.geminiReviewAIClient = geminiReviewAIClient;
        this.destinationAISignalAggregationService = destinationAISignalAggregationService;
    }

    @Transactional
    public void analyzeAfterApproval(UUID reviewId) {
        if (!enabled) {
            return;
        }

        Review review = reviewRepository.findById(reviewId);

        if (review == null) {
            return;
        }

        if (!ModerationStatus.APPROVED.dbValue().equals(review.moderationStatus)) {
            return;
        }

        if (analysisRepository.existsByReviewId(reviewId)) {
            return;
        }

        if (!hasAnalyzableContent(review.content)) {
            return;
        }

        ReviewAIResult result = resolveClient().analyze(
                new ReviewAIInput(
                        review.id,
                        review.content,
                        promptVersion
                )
        );

        ReviewAIAnalysis analysis = new ReviewAIAnalysis();
        analysis.review = review;
        analysis.modelName = modelName;
        analysis.modelVersion = modelVersion;
        analysis.promptVersion = promptVersion;
        analysis.rawResponse = toRawResponse(result);
        analysis.cleanlinessSentiment = normalizeSentiment(result.cleanlinessSentiment());
        analysis.priceSentiment = normalizeSentiment(result.priceSentiment());
        analysis.vibeSentiment = normalizeSentiment(result.vibeSentiment());
        analysis.extractedKeywords = Map.of("keywords", sanitizeKeywords(result.keywords()));
        analysis.confidenceScore = BigDecimal.valueOf(
                Math.clamp(result.confidenceScore(), 0, 100)
        );

        analysisRepository.persist(analysis);
        destinationAISignalAggregationService.recompute(review.destination.id);
    }

    public record BatchAnalysisResult(
            int analyzedReviews,
            int skippedReviews,
            int failedReviews,
            String stoppedReason
    ) {
    }

    public ReviewAIAnalysisStatusResponse getAnalysisStatus() {
        long approvedReviews = reviewRepository.countByModerationStatus(
                ModerationStatus.APPROVED.dbValue()
        );

        long analyzedReviews = analysisRepository.count();

        long pendingAnalysisReviews = Math.max(0, approvedReviews - analyzedReviews);

        return new ReviewAIAnalysisStatusResponse(
                enabled,
                provider,
                modelName,
                modelVersion,
                promptVersion,
                approvedReviews,
                analyzedReviews,
                pendingAnalysisReviews
        );
    }

    @Transactional
    public int analyzeApprovedReviewsWithoutAnalysis() {
        return analyzeApprovedReviewsWithoutAnalysis(DEFAULT_BATCH_LIMIT);
    }

    @Transactional
    public int analyzeApprovedReviewsWithoutAnalysis(int limit) {
        return analyzeApprovedReviewsWithoutAnalysisDetailed(limit).analyzedReviews();
    }

    @Transactional
    public BatchAnalysisResult analyzeApprovedReviewsWithoutAnalysisDetailed(int limit) {
        if (!enabled) {
            return new BatchAnalysisResult(
                    0,
                    0,
                    0,
                    "ai_reviews_disabled"
            );
        }

        int safeLimit = normalizeBatchLimit(limit);

        List<Review> reviews = reviewRepository.list(
                "moderationStatus = ?1",
                ModerationStatus.APPROVED.dbValue()
        );

        int analyzed = 0;
        int skipped = 0;
        int failed = 0;
        String stoppedReason = null;

        for (Review review : reviews) {
            if (analyzed >= safeLimit) {
                break;
            }

            if (review == null || review.id == null) {
                skipped++;
                continue;
            }

            if (analysisRepository.existsByReviewId(review.id)) {
                skipped++;
                continue;
            }

            if (!hasAnalyzableContent(review.content)) {
                skipped++;
                continue;
            }

            try {
                analyzeAfterApproval(review.id);
                analyzed++;
            } catch (RuntimeException exception) {
                failed++;
                stoppedReason = summarizeAnalysisFailure(exception);
                break;
            }
        }

        return new BatchAnalysisResult(
                analyzed,
                skipped,
                failed,
                stoppedReason
        );
    }

    private int normalizeBatchLimit(int limit) {
        if (limit <= 0) {
            return DEFAULT_BATCH_LIMIT;
        }

        return Math.min(limit, MAX_BATCH_LIMIT);
    }

    private ReviewAIClient resolveClient() {
        if ("gemini".equalsIgnoreCase(provider)) {
            return geminiReviewAIClient;
        }

        return mockReviewAIClient;
    }

    private boolean hasAnalyzableContent(String content) {
        if (content == null || content.isBlank()) {
            return false;
        }

        String trimmed = content.trim();

        if (trimmed.length() < MIN_CONTENT_LENGTH) {
            return false;
        }

        return !looksLikeSpam(trimmed);
    }

    private String summarizeAnalysisFailure(RuntimeException exception) {
        String message = exception.getMessage();

        Throwable cause = exception.getCause();
        while (cause != null) {
            if (cause.getMessage() != null && !cause.getMessage().isBlank()) {
                message = cause.getMessage();
            }
            cause = cause.getCause();
        }

        if (message == null || message.isBlank()) {
            return "unknown_error";
        }

        if (message.contains("429") || message.contains("RESOURCE_EXHAUSTED")) {
            return "gemini_rate_limited";
        }

        if (message.length() > 240) {
            return message.substring(0, 240);
        }

        return message;
    }

    private boolean looksLikeSpam(String content) {
        String lower = content.toLowerCase();

        long urlMarkers = Stream.of("http://", "https://", "www.")
                .filter(lower::contains)
                .count();

        return urlMarkers >= 2;
    }

    private Map<String, Object> toRawResponse(ReviewAIResult result) {
        Map<String, Object> raw = new LinkedHashMap<>();
        raw.put("language", result.language());
        raw.put("cleanlinessSentiment", result.cleanlinessSentiment());
        raw.put("priceSentiment", result.priceSentiment());
        raw.put("vibeSentiment", result.vibeSentiment());
        raw.put("keywords", sanitizeKeywords(result.keywords()));
        raw.put("confidenceScore", Math.clamp(result.confidenceScore(), 0, 100));

        return raw;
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
}
