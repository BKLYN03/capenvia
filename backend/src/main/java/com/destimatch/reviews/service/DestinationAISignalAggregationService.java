package com.destimatch.reviews.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.persistence.DestinationRepository;
import com.destimatch.reviews.domain.ReviewAIAnalysis;
import com.destimatch.reviews.persistence.ReviewAIAnalysisRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.NotFoundException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.function.Function;

@ApplicationScoped
public class DestinationAISignalAggregationService {

    private final DestinationRepository destinationRepository;
    private final ReviewAIAnalysisRepository analysisRepository;

    public DestinationAISignalAggregationService(
            DestinationRepository destinationRepository,
            ReviewAIAnalysisRepository analysisRepository
    ) {
        this.destinationRepository = destinationRepository;
        this.analysisRepository = analysisRepository;
    }

    @Transactional
    public void recompute(UUID destinationId) {
        Destination destination = destinationRepository.findById(destinationId);

        if (destination == null) {
            throw new NotFoundException("Destination not found.");
        }

        List<ReviewAIAnalysis> analyses =
                analysisRepository.listApprovedByDestinationId(destinationId);

        destination.aiSignalsReviewCount = analyses.size();

        destination.aiScoreCleanliness = computeAspectScore(
                analyses,
                analysis -> analysis.cleanlinessSentiment
        );

        destination.aiScorePrice = computeAspectScore(
                analyses,
                analysis -> analysis.priceSentiment
        );

        destination.aiScoreVibe = computeAspectScore(
                analyses,
                analysis -> analysis.vibeSentiment
        );

        destination.aiSignalsUpdatedAt = LocalDateTime.now();
    }

    private BigDecimal computeAspectScore(
            List<ReviewAIAnalysis> analyses,
            Function<ReviewAIAnalysis, String> sentimentExtractor
    ) {
        int total = 0;
        double weightedPositive = 0.0;

        for (ReviewAIAnalysis analysis : analyses) {
            String sentiment = normalizeSentiment(sentimentExtractor.apply(analysis));

            if ("unknown".equals(sentiment)) {
                continue;
            }

            total++;

            if ("positive".equals(sentiment)) {
                weightedPositive += 1.0;
            } else if ("neutral".equals(sentiment)) {
                weightedPositive += 0.5;
            }
        }

        if (total == 0) {
            return null;
        }

        double score = (weightedPositive / total) * 100.0;

        return BigDecimal.valueOf(score).setScale(2, RoundingMode.HALF_UP);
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
}
