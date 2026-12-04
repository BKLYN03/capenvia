package com.destimatch.recommendations.service;

import com.destimatch.context.service.ContextScoreResult;
import com.destimatch.context.service.ContextScoreService;
import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.domain.DestinationBudgetProfile;
import com.destimatch.destinations.domain.DestinationHighlight;
import com.destimatch.destinations.domain.DestinationTag;
import com.destimatch.destinations.service.DestinationService;
import com.destimatch.feedback.domain.UserDestinationFeedback;
import com.destimatch.feedback.persistence.UserDestinationFeedbackRepository;
import com.destimatch.recommendations.api.dto.request.RecommendationRequest;
import com.destimatch.recommendations.api.dto.response.RecommendationResponse;
import com.destimatch.recommendations.api.dto.response.UserRecommendationSessionResponse;
import com.destimatch.recommendations.domain.RecommendationResult;
import com.destimatch.recommendations.domain.RecommendationSession;
import com.destimatch.recommendations.domain.ScoringVersion;
import com.destimatch.recommendations.persistence.RecommendationResultRepository;
import com.destimatch.recommendations.persistence.RecommendationSessionRepository;
import com.destimatch.recommendations.persistence.ScoringVersionRepository;
import com.destimatch.recommendations.service.result.*;
import com.destimatch.tripintents.domain.TripIntent;
import com.destimatch.tripintents.domain.TripIntentTag;
import com.destimatch.tripintents.service.TripIntentService;
import com.destimatch.users.domain.UserProfile;
import com.destimatch.users.persistence.UserProfileRepository;
import com.destimatch.users.service.CurrentUserService;
import com.destimatch.wishlist.domain.WishlistItem;
import com.destimatch.wishlist.persistence.WishlistRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.NotFoundException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@ApplicationScoped
public class RecommendationService {
    @jakarta.inject.Inject
    DestinationPresentationImageService presentationImages;

    private final TripIntentService tripIntentService;
    private final DestinationService destinationService;
    private final ScoringVersionRepository scoringVersionRepository;
    private final RecommendationSessionRepository sessionRepository;
    private final RecommendationResultRepository resultRepository;
    private final ObjectMapper objectMapper;
    private final CurrentUserService currentUserService;
    private final UserProfileRepository userProfileRepository;
    private final UserDestinationFeedbackRepository feedbackRepository;
    private final WishlistRepository wishlistRepository;
    private final EvidenceScoreService evidenceScoreService;
    private final ContextScoreService contextScoreService;
    private final AccessibilityScoreService accessibilityScoreService;
    private final BudgetFitService budgetFitService;
    private final ClimateTagPreferenceService climateTagPreferenceService;
    private final TripDurationFitService tripDurationFitService;
    private final ActivityPreferenceService activityPreferenceService;
    private final ScoreCalibrationService scoreCalibrationService;
    private final WeatherActivityFitService weatherActivityFitService;
    private final CrowdRhythmFitService crowdRhythmFitService;
    private final LanguageComfortFitService languageComfortFitService;
    private final ReviewPromiseFitService reviewPromiseFitService;
    private final HighlightPromiseFitService highlightPromiseFitService;

    public RecommendationService(
            TripIntentService tripIntentService,
            DestinationService destinationService,
            ScoringVersionRepository scoringVersionRepository,
            RecommendationSessionRepository sessionRepository,
            RecommendationResultRepository resultRepository,
            ObjectMapper objectMapper,
            CurrentUserService currentUserService,
            UserProfileRepository userProfileRepository,
            UserDestinationFeedbackRepository feedbackRepository,
            WishlistRepository wishlistRepository,
            EvidenceScoreService evidenceScoreService,
            ContextScoreService contextScoreService,
            AccessibilityScoreService accessibilityScoreService,
            BudgetFitService budgetFitService,
            ClimateTagPreferenceService climateTagPreferenceService,
            TripDurationFitService tripDurationFitService,
            ActivityPreferenceService activityPreferenceService,
            ScoreCalibrationService scoreCalibrationService,
            WeatherActivityFitService weatherActivityFitService,
            CrowdRhythmFitService crowdRhythmFitService,
            LanguageComfortFitService languageComfortFitService,
            ReviewPromiseFitService reviewPromiseFitService,
            HighlightPromiseFitService highlightPromiseFitService
    ) {
        this.tripIntentService = tripIntentService;
        this.destinationService = destinationService;
        this.scoringVersionRepository = scoringVersionRepository;
        this.sessionRepository = sessionRepository;
        this.resultRepository = resultRepository;
        this.objectMapper = objectMapper;
        this.currentUserService = currentUserService;
        this.userProfileRepository = userProfileRepository;
        this.feedbackRepository = feedbackRepository;
        this.wishlistRepository = wishlistRepository;
        this.evidenceScoreService = evidenceScoreService;
        this.contextScoreService = contextScoreService;
        this.accessibilityScoreService = accessibilityScoreService;
        this.budgetFitService = budgetFitService;
        this.climateTagPreferenceService = climateTagPreferenceService;
        this.tripDurationFitService = tripDurationFitService;
        this.activityPreferenceService = activityPreferenceService;
        this.scoreCalibrationService = scoreCalibrationService;
        this.weatherActivityFitService = weatherActivityFitService;
        this.crowdRhythmFitService = crowdRhythmFitService;
        this.languageComfortFitService = languageComfortFitService;
        this.reviewPromiseFitService = reviewPromiseFitService;
        this.highlightPromiseFitService = highlightPromiseFitService;
    }

    public List<RecommendationSession> listMine() {
        UUID userId = currentUserService.requireCurrentUserId();
        return sessionRepository.listByUserId(userId);
    }

    @Transactional
    public RecommendationResponse recommend(RecommendationRequest request) {
        TripIntent tripIntent = tripIntentService.findById(request.tripIntentId());
        ScoringVersion scoringVersion = findDefaultScoringVersion();
        UUID currentUserId = currentUserService.getCurrentUserId().orElse(null);

        UserProfile userProfile = findUserProfile(currentUserId);
        List<UserDestinationFeedback> userFeedbacks = findUserFeedbacks(currentUserId);
        List<WishlistItem> wishlistItems = findWishlistItems(currentUserId);

        List<TripIntentTag> tripIntentTags = tripIntentService.listTags(tripIntent.id);
        if (tripIntentTags.stream().anyMatch(tag ->
                !com.destimatch.tags.service.PublicTagAvailability.isSelectable(tag.tag.slug))) {
            throw new jakarta.ws.rs.BadRequestException("The selected tag is not available yet: montagne");
        }

        RecommendationSession session = new RecommendationSession();
        session.userId = currentUserId;
        session.tripIntent = tripIntent;
        session.scoringVersion = scoringVersion;
        sessionRepository.persist(session);

        Set<String> intentTagSlugs = tripIntentTags.stream()
                .map(tripIntentTag -> tripIntentTag.tag.slug)
                .collect(Collectors.toSet());

        List<Destination> publishedDestinations = destinationService.listPublished();
        List<Destination> eligibleDestinations = filterByPreferredContinents(
                publishedDestinations,
                tripIntent
        );

        RecommendationResponse.SearchContext searchContext = buildSearchContext(
                tripIntent,
                publishedDestinations,
                eligibleDestinations
        );

        List<ScoredDestination> scoredDestinations = eligibleDestinations
                .stream()
                .map(destination -> scoreDestination(
                        destination,
                        tripIntent,
                        intentTagSlugs,
                        userProfile,
                        userFeedbacks,
                        wishlistItems
                ))
                .filter(scoredDestination -> !scoredDestination.hardExcluded())
                .sorted(Comparator.comparingInt(ScoredDestination::rawScore).reversed())
                .limit(12)
                .toList();

        var images = presentationImages.load(scoredDestinations.stream()
                .map(ScoredDestination::destination).toList());
        List<RecommendationResponse.RecommendationResult> responseResults = new ArrayList<>();
        int rank = 1;

        for (ScoredDestination scoredDestination : scoredDestinations) {
            RecommendationResult persistedResult = new RecommendationResult();
            persistedResult.session = session;
            persistedResult.destination = scoredDestination.destination();
            persistedResult.affinityScore = BigDecimal.valueOf(scoredDestination.tagAffinity());
            persistedResult.contextScore = BigDecimal.valueOf(scoredDestination.contextFit());
            persistedResult.evidenceScore = BigDecimal.valueOf(scoredDestination.evidenceScore());
            persistedResult.confidenceScore = BigDecimal.valueOf(scoredDestination.dataConfidence());
            persistedResult.profileScore = BigDecimal.valueOf(scoredDestination.profileFit());
            persistedResult.feedbackScore = BigDecimal.valueOf(scoredDestination.feedbackFit());
            persistedResult.wishlistScore = BigDecimal.valueOf(scoredDestination.wishlistFit());
            persistedResult.finalRankScore = BigDecimal.valueOf(scoredDestination.publicScore());
            persistedResult.explanations = toJsonArray(scoredDestination.reasons());
            persistedResult.warnings = toJsonArray(scoredDestination.tradeoffs());
            persistedResult.rankPosition = rank;

            resultRepository.persist(persistedResult);

            responseResults.add(toResponseResult(
                    persistedResult,
                    scoredDestination.matchedTagNames(),
                    images.get(persistedResult.destination.id)
            ));

            rank++;
        }

        return new RecommendationResponse(
                session.id,
                tripIntent.id,
                searchContext,
                responseResults
        );
    }

    @Transactional
    public RecommendationResponse getSession(UUID sessionId) {
        RecommendationSession session = sessionRepository.findById(sessionId);

        if (session == null) {
            throw new NotFoundException("Recommendation session not found: " + sessionId);
        }

        TripIntent tripIntent = session.tripIntent;
        List<Destination> publishedDestinations = destinationService.listPublished();
        List<Destination> eligibleDestinations = filterByPreferredContinents(
                publishedDestinations,
                tripIntent
        );

        RecommendationResponse.SearchContext searchContext = buildSearchContext(
                tripIntent,
                publishedDestinations,
                eligibleDestinations
        );

        List<String> preferredContinents = parsePreferredContinents(tripIntent);

        var storedResults = resultRepository.listBySessionId(sessionId).stream()
                .filter(result -> preferredContinents.isEmpty() || matchesContinentList(
                        preferredContinents, result.destination.continent)).toList();
        var images = presentationImages.load(storedResults.stream()
                .map(result -> result.destination).toList());
        List<RecommendationResponse.RecommendationResult> results = storedResults.stream()
                .map(result -> toResponseResult(result,
                        calculateMatchedTagNames(result.destination, tripIntent),
                        images.get(result.destination.id)))
                .toList();

        return new RecommendationResponse(
                session.id,
                tripIntent.id,
                searchContext,
                results
        );
    }

    public List<UserRecommendationSessionResponse> listMineWithResults() {
        UUID userId = currentUserService.requireCurrentUserId();

        return sessionRepository.listByUserId(userId)
                .stream()
                .map(session -> UserRecommendationSessionResponse.from(
                        session,
                        resultRepository.listBySessionId(session.id)
                ))
                .toList();
    }

    private List<Destination> filterByPreferredContinents(
            List<Destination> destinations,
            TripIntent tripIntent
    ) {
        List<String> preferredContinents = parsePreferredContinents(tripIntent);

        if (preferredContinents.isEmpty()) {
            return destinations;
        }

        return destinations.stream()
                .filter(destination -> matchesContinentList(
                        preferredContinents,
                        destination.continent
                ))
                .toList();
    }

    private RecommendationResponse.SearchContext buildSearchContext(
            TripIntent tripIntent,
            List<Destination> publishedDestinations,
            List<Destination> eligibleDestinations
    ) {
        List<String> preferredContinents = parsePreferredContinents(tripIntent);

        return new RecommendationResponse.SearchContext(
                preferredContinents,
                !preferredContinents.isEmpty(),
                publishedDestinations.size(),
                eligibleDestinations.size()
        );
    }

    private List<String> parsePreferredContinents(TripIntent tripIntent) {
        if (tripIntent == null
                || tripIntent.preferredContinents == null
                || tripIntent.preferredContinents.isBlank()) {
            return List.of();
        }

        return Stream.of(tripIntent.preferredContinents.split(","))
                .map(String::trim)
                .filter(continent -> !continent.isBlank())
                .distinct()
                .toList();
    }

    private ScoringVersion findDefaultScoringVersion() {
        ScoringVersion version = scoringVersionRepository.findById(
                ScoringVersion.BUDGET_GASTRONOMY_SEPARATION_VERSION_ID
        );
        if (version == null) {
            throw new NotFoundException(
                    "Budget-gastronomy separation scoring version missing: apply Flyway migration V42"
            );
        }
        return version;
    }

    private UserProfile findUserProfile(UUID userId) {
        if (userId == null) {
            return null;
        }

        return userProfileRepository.findByUserId(userId).orElse(null);
    }

    private List<UserDestinationFeedback> findUserFeedbacks(UUID userId) {
        if (userId == null) {
            return List.of();
        }

        return keepLatestFeedbackByDestination(
                feedbackRepository.listByUserId(userId)
        );
    }

    private List<WishlistItem> findWishlistItems(UUID userId) {
        if (userId == null) {
            return List.of();
        }

        return wishlistRepository.listByUserId(userId);
    }

    private ScoredDestination scoreDestination(
            Destination destination,
            TripIntent tripIntent,
            Set<String> intentTagSlugs,
            UserProfile userProfile,
            List<UserDestinationFeedback> userFeedbacks,
            List<WishlistItem> wishlistItems
    ) {
        List<DestinationTag> destinationTags = destinationService.listTags(destination.id);

        Set<String> destinationTagSlugs = destinationTags.stream()
                .map(destinationTag -> destinationTag.tag.slug)
                .collect(Collectors.toSet());

        List<String> matchedTagNames = destinationTags.stream()
                .filter(destinationTag -> intentTagSlugs.contains(destinationTag.tag.slug))
                .map(destinationTag -> destinationTag.tag.name)
                .distinct()
                .toList();

        int tagAffinity = calculateTagAffinity(intentTagSlugs, destinationTagSlugs);

        ContextScoreResult contextScoreResult = contextScoreService.calculate(
                destination,
                tripIntent
        );

        AccessibilityScoreResult accessibilityScoreResult = accessibilityScoreService.calculate(
                destination,
                tripIntent
        );

        int preferenceContextFit = calculateContextFit(
                destination,
                tripIntent,
                destinationTagSlugs
        );

        int monthlyContextFit = contextScoreResult.score();

        int contextFit = calculateCompositeContextFit(
                preferenceContextFit,
                monthlyContextFit
        );

        int dataConfidence = calculateDataConfidence(destination);
        int profileAdjustment = calculateProfileAdjustment(destination, userProfile);

        int feedbackAdjustment = calculateFeedbackAdjustment(
                destination,
                destinationTagSlugs,
                userFeedbacks
        );

        int wishlistAdjustment = calculateWishlistAdjustment(
                destination,
                destinationTagSlugs,
                wishlistItems
        );

        int evidenceScore = evidenceScoreService.calculate(destination);

        int climateTagAdjustment = climateTagPreferenceService.calculateAdjustment(
                intentTagSlugs,
                destinationTagSlugs,
                contextScoreResult.climateAvgTempC(),
                contextScoreResult.climatePrecipitationMm()
        );

        TripDurationFitResult tripDurationFitResult = tripDurationFitService.calculate(
                destination,
                tripIntent,
                destinationTagSlugs
        );

        TripBudgetFitResult tripBudgetFitResult = budgetFitService.calculateTripFit(
                destination,
                tripIntent.budgetLevel,
                tripIntent.durationDays,
                listBudgetProfiles(destination)
        );

        int baseScore = (int) Math.round(
                tagAffinity * 0.80
                        + contextFit * 1.30
                        + dataConfidence
                        + profileAdjustment * 1.10
                        + feedbackAdjustment
                        + wishlistAdjustment
                        + accessibilityScoreResult.score()
        );

        int activityAdjustment = activityPreferenceService.calculateAdjustment(
                intentTagSlugs,
                destinationTagSlugs
        );

        WeatherActivityFitResult weatherActivityFitResult = weatherActivityFitService.calculate(
                intentTagSlugs,
                contextScoreResult.climateAvgTempC(),
                contextScoreResult.climatePrecipitationMm()
        );

        CrowdRhythmFitResult crowdRhythmFitResult = crowdRhythmFitService.calculate(
                intentTagSlugs,
                tripIntent.rhythmPreference,
                tripIntent.travelerType,
                contextScoreResult.crowdLevel()
        );

        LanguageComfortFitResult languageComfortFitResult = languageComfortFitService.calculate(
                destination,
                tripIntent.languageComfort,
                tripIntent.travelerType,
                tripIntent.departureCountryCode
        );

        ReviewPromiseFitResult reviewPromiseFitResult = reviewPromiseFitService.calculate(
                destination,
                intentTagSlugs,
                tripIntent.budgetLevel,
                tripIntent.travelerType
        );

        List<DestinationHighlight> highlights = destinationService.listHighlights(destination.id);

        HighlightPromiseFitResult highlightPromiseFitResult = highlightPromiseFitService.calculate(
                intentTagSlugs,
                highlights
        );

        int rawTotalScore = (int) Math.round(
                baseScore * 0.95
                        + evidenceScore * 0.05
        ) + climateTagAdjustment
                + tripDurationFitResult.score()
                + tripBudgetFitResult.score()
                + activityAdjustment
                + weatherActivityFitResult.score()
                + crowdRhythmFitResult.score()
                + languageComfortFitResult.score()
                + reviewPromiseFitResult.score()
                + highlightPromiseFitResult.score();

        int publicScore = scoreCalibrationService.calibratePublicScore(rawTotalScore);

        List<String> reasons = buildReasons(
                destination,
                tripIntent,
                matchedTagNames,
                destinationTagSlugs,
                dataConfidence,
                userProfile,
                profileAdjustment,
                feedbackAdjustment,
                wishlistAdjustment,
                evidenceScore,
                contextScoreResult,
                accessibilityScoreResult,
                tripDurationFitResult,
                tripBudgetFitResult,
                weatherActivityFitResult,
                crowdRhythmFitResult,
                languageComfortFitResult,
                reviewPromiseFitResult,
                highlightPromiseFitResult
        );

        List<String> tradeoffs = buildTradeoffs(
                destination,
                tripIntent,
                matchedTagNames,
                intentTagSlugs,
                destinationTagSlugs,
                tagAffinity,
                contextFit,
                dataConfidence,
                profileAdjustment,
                feedbackAdjustment,
                wishlistAdjustment,
                evidenceScore,
                contextScoreResult,
                accessibilityScoreResult,
                tripDurationFitResult,
                tripBudgetFitResult,
                weatherActivityFitResult,
                crowdRhythmFitResult,
                languageComfortFitResult,
                reviewPromiseFitResult,
                highlightPromiseFitResult
        );

        return new ScoredDestination(
                destination,
                rawTotalScore,
                publicScore,
                tagAffinity,
                contextFit,
                dataConfidence,
                profileAdjustment,
                feedbackAdjustment,
                wishlistAdjustment,
                evidenceScore,
                contextScoreResult.hardExcluded(),
                matchedTagNames,
                reasons,
                tradeoffs
        );
    }

    private RecommendationResponse.RecommendationResult toResponseResult(
            RecommendationResult result,
            List<String> matchedTagNames,
            RecommendationResponse.PresentationImage presentationImage
    ) {
        Destination destination = result.destination;

        return new RecommendationResponse.RecommendationResult(
                destination.id,
                destination.canonicalName,
                destination.slug,
                destination.countryName,
                destination.continent,
                destination.latitude,
                destination.longitude,
                destination.shortTagline,
                destination.averageDailyCost,
                destination.currencyCode,
                destination.budgetLevel,
                toMatchedBudgetProfile(result),
                destination.safetyLevel,
                result.finalRankScore.intValue(),
                toAccessibilitySummary(result),
                new RecommendationResponse.TravelerSignals(
                        destination.aiSignalsReviewCount,
                        destination.aiScoreCleanliness,
                        destination.aiScorePrice,
                        destination.aiScoreVibe
                ),
                new RecommendationResponse.ScoreBreakdown(
                        result.affinityScore.intValue(),
                        result.contextScore.intValue(),
                        result.confidenceScore.intValue(),
                        result.profileScore.intValue(),
                        result.feedbackScore.intValue(),
                        result.wishlistScore.intValue(),
                        result.evidenceScore.intValue()
                ),
                matchedTagNames,
                fromJsonArray(result.explanations),
                fromJsonArray(result.warnings),
                presentationImage
        );
    }

    private RecommendationResponse.AccessibilitySummary toAccessibilitySummary(
            RecommendationResult result
    ) {
        if (result == null
                || result.destination == null
                || result.session == null
                || result.session.tripIntent == null) {
            return null;
        }

        boolean useDepartureCityOrigin = result.session.scoringVersion != null
                && result.session.scoringVersion.usesDepartureCityOrigin();
        AccessibilityScoreResult accessibilityScoreResult =
                accessibilityScoreService.calculate(
                        result.destination,
                        result.session.tripIntent,
                        useDepartureCityOrigin
                );

        if (accessibilityScoreResult == null) {
            return null;
        }

        int score = accessibilityScoreResult.score();

        String level;
        String label;
        String description;

        if (score >= 3) {
            level = "positive";
            label = "Accès cohérent";
            description = accessibilityScoreResult.reasons().isEmpty()
                    ? "Distance cohérente avec la durée prévue."
                    : accessibilityScoreResult.reasons().getFirst();
        } else if (score >= 0) {
            level = "neutral";
            label = "Transport à vérifier";
            description = accessibilityScoreResult.reasons().isEmpty()
                    ? "Transport aller-retour à vérifier selon vos dates."
                    : accessibilityScoreResult.reasons().getFirst();
        } else {
            level = "warning";
            label = "Transport à anticiper";
            description = accessibilityScoreResult.tradeoffs().isEmpty()
                    ? "Destination plus lointaine : transport à vérifier séparément."
                    : accessibilityScoreResult.tradeoffs().getFirst();
        }

        return new RecommendationResponse.AccessibilitySummary(
                level,
                label,
                description,
                accessibilityScoreResult.tradeoffs(),
                DepartureGeography.describe(result.destination, result.session.tripIntent,
                        useDepartureCityOrigin)
        );
    }

    private List<String> buildTradeoffs(
            Destination destination,
            TripIntent tripIntent,
            List<String> matchedTagNames,
            Set<String> intentTagSlugs,
            Set<String> destinationTagSlugs,
            int tagAffinity,
            int contextFit,
            int dataConfidence,
            int profileAdjustment,
            int feedbackAdjustment,
            int wishlistAdjustment,
            int evidenceScore,
            ContextScoreResult contextScoreResult,
            AccessibilityScoreResult accessibilityScoreResult,
            TripDurationFitResult tripDurationFitResult,
            TripBudgetFitResult tripBudgetFitResult,
            WeatherActivityFitResult weatherActivityFitResult,
            CrowdRhythmFitResult crowdRhythmFitResult,
            LanguageComfortFitResult languageComfortFitResult,
            ReviewPromiseFitResult reviewPromiseFitResult,
            HighlightPromiseFitResult highlightPromiseFitResult
    ) {
        List<String> tradeoffs = new ArrayList<>();

        if (tripIntent.budgetLevel != null
                && calculateBudgetFit(destination, tripIntent.budgetLevel) < 5) {
            tradeoffs.add("Budget sur place moins aligné avec votre style de voyage");
        }

        if (isSafetyTradeoffRelevant(tripIntent.safetyImportance)
                && destination.safetyLevel != null
                && calculateSafetyFit(tripIntent.safetyImportance, destination.safetyLevel) < 5) {
            tradeoffs.add("Niveau de sérénité à vérifier selon votre sensibilité");
        }

        if (!intentTagSlugs.isEmpty()) {
            if (matchedTagNames.isEmpty()) {
                tradeoffs.add("Moins alignée avec vos envies principales");
            } else if (matchedTagNames.size() <= 1 && intentTagSlugs.size() >= 3) {
                tradeoffs.add("Correspond seulement à une partie de vos envies");
            }
        }

        if (climateTagPreferenceService.hasClimatePreferenceMismatch(
                intentTagSlugs,
                destinationTagSlugs,
                contextScoreResult != null ? contextScoreResult.climateAvgTempC() : null,
                contextScoreResult != null ? contextScoreResult.climatePrecipitationMm() : null
        )) {
            tradeoffs.add("Climat moins aligné avec votre préférence");
        }

        if (contextFit < 8) {
            tradeoffs.add("Période de voyage ou contexte moins favorable que d’autres options");
        }

        if (profileAdjustment < 0) {
            tradeoffs.add("Moins alignée avec certaines préférences de votre profil");
        }

        if (feedbackAdjustment < 0) {
            tradeoffs.add("Profil proche de destinations que vous aviez écartées");
        }

        if (contextScoreResult != null && contextScoreResult.hardExcluded()) {
            tradeoffs.add("Certaines contraintes fortes rendent cette destination moins pertinente");
        }

        if (accessibilityScoreResult != null && !accessibilityScoreResult.tradeoffs().isEmpty()) {
            tradeoffs.addAll(accessibilityScoreResult.tradeoffs());
        }

        if (tripDurationFitResult != null && !tripDurationFitResult.tradeoffs().isEmpty()) {
            tradeoffs.addAll(tripDurationFitResult.tradeoffs());
        }

        if (tripBudgetFitResult != null && !tripBudgetFitResult.tradeoffs().isEmpty()) {
            tradeoffs.addAll(tripBudgetFitResult.tradeoffs());
        }

        if (weatherActivityFitResult != null && !weatherActivityFitResult.tradeoffs().isEmpty()) {
            tradeoffs.addAll(weatherActivityFitResult.tradeoffs());
        }

        if (crowdRhythmFitResult != null && !crowdRhythmFitResult.tradeoffs().isEmpty()) {
            tradeoffs.addAll(crowdRhythmFitResult.tradeoffs());
        }

        if (languageComfortFitResult != null && !languageComfortFitResult.tradeoffs().isEmpty()) {
            tradeoffs.addAll(languageComfortFitResult.tradeoffs());
        }

        if (reviewPromiseFitResult != null && !reviewPromiseFitResult.tradeoffs().isEmpty()) {
            tradeoffs.addAll(reviewPromiseFitResult.tradeoffs());
        }

        if (highlightPromiseFitResult != null && !highlightPromiseFitResult.tradeoffs().isEmpty()) {
            tradeoffs.addAll(highlightPromiseFitResult.tradeoffs());
        }

        if (activityPreferenceService.hasExplicitNaturePreference(intentTagSlugs)
                && !activityPreferenceService.hasNatureSignal(destinationTagSlugs)) {
            tradeoffs.add("Nature et faune moins présentes dans cette option");
        }

        boolean hasEnoughDestinationData = dataConfidence >= 10;
        boolean hasEnoughReviewSignals =
                destination.reviewCount != null
                        && destination.reviewCount >= 5
                        && destination.aiSignalsReviewCount != null
                        && destination.aiSignalsReviewCount > 0;

        if (!hasEnoughDestinationData && !hasEnoughReviewSignals) {
            tradeoffs.add("Peu de données et d’avis vérifiés pour confirmer le match");
        } else if (!hasEnoughDestinationData) {
            tradeoffs.add("Données destination encore limitées");
        } else if (!hasEnoughReviewSignals && evidenceScore < 35) {
            tradeoffs.add("Avis voyageurs encore limités pour confirmer ce match");
        }

        return tradeoffs.stream()
                .distinct()
                .limit(4)
                .toList();
    }

    private boolean isSafetyTradeoffRelevant(String safetyImportance) {
        if (safetyImportance == null || safetyImportance.isBlank()) {
            return false;
        }

        return switch (safetyImportance) {
            case "medium", "high", "balanced", "priority", "equilibre", "équilibré", "prioritaire" -> true;
            default -> false;
        };
    }

    private RecommendationResponse.MatchedBudgetProfile toMatchedBudgetProfile(
            RecommendationResult result
    ) {
        if (result == null || result.destination == null) {
            return null;
        }

        String requestedBudgetLevel = null;

        if (result.session != null && result.session.tripIntent != null) {
            requestedBudgetLevel = result.session.tripIntent.budgetLevel;
        }

        DestinationBudgetProfile matchingProfile = findMatchingBudgetProfile(
                result.destination,
                requestedBudgetLevel
        );

        if (matchingProfile == null) {
            return null;
        }

        return new RecommendationResponse.MatchedBudgetProfile(
                matchingProfile.level,
                matchingProfile.typicalDailyCost,
                matchingProfile.currencyCode
        );
    }

    private List<String> calculateMatchedTagNames(
            Destination destination,
            TripIntent tripIntent
    ) {
        Set<String> intentTagSlugs = tripIntentService.listTags(tripIntent.id)
                .stream()
                .map(tripIntentTag -> tripIntentTag.tag.slug)
                .collect(Collectors.toSet());

        return destinationService.listTags(destination.id)
                .stream()
                .filter(destinationTag -> intentTagSlugs.contains(destinationTag.tag.slug))
                .map(destinationTag -> destinationTag.tag.name)
                .distinct()
                .toList();
    }

    private int calculateTagAffinity(
            Set<String> intentTagSlugs,
            Set<String> destinationTagSlugs
    ) {
        if (intentTagSlugs.isEmpty()) {
            return 0;
        }

        long matchedCount = intentTagSlugs.stream()
                .filter(destinationTagSlugs::contains)
                .count();

        return (int) Math.round((matchedCount / (double) intentTagSlugs.size()) * 60);
    }

    private int calculateContextFit(
            Destination destination,
            TripIntent tripIntent,
            Set<String> destinationTagSlugs
    ) {
        if (tripIntent == null) {
            return 0;
        }

        int score = 0;

        score += calculateBudgetContextFit(destination, tripIntent.budgetLevel);
        score += calculateSafetyFit(tripIntent.safetyImportance, destination.safetyLevel);
        score += calculateTravelerTypeFit(tripIntent.travelerType, destination, destinationTagSlugs);

        if (tripIntent.rhythmPreference != null
                && destinationTagSlugs.contains(tripIntent.rhythmPreference)) {
            score += 4;
        }

        return Math.clamp(score, 0, 25);
    }

    private int calculateCompositeContextFit(
            int preferenceContextFit,
            int monthlyContextFit
    ) {
        if (preferenceContextFit <= 0 && monthlyContextFit <= 0) {
            return 0;
        }

        if (monthlyContextFit <= 0) {
            return Math.min(preferenceContextFit, 25);
        }

        if (preferenceContextFit <= 0) {
            return Math.min(monthlyContextFit, 25);
        }

        return Math.min(25, (int) Math.round(
                preferenceContextFit * 0.75
                        + monthlyContextFit * 0.55
        ));
    }

    private int calculateBudgetContextFit(Destination destination, String intentBudget) {
        int rawFit = calculateBudgetFit(destination, intentBudget);

        if (rawFit >= 9) {
            return 6;
        }

        if (rawFit >= 7) {
            return 5;
        }

        if (rawFit >= 5) {
            return 3;
        }

        if (rawFit >= 3) {
            return 2;
        }

        if (rawFit > 0) {
            return 1;
        }

        if (rawFit <= -4) {
            return -4;
        }

        if (rawFit < 0) {
            return -2;
        }

        return 0;
    }

    private int calculateTravelerTypeFit(
            String travelerType,
            Destination destination,
            Set<String> destinationTagSlugs
    ) {
        if (travelerType == null || destination == null) {
            return 0;
        }

        int score = 0;

        switch (travelerType) {
            case "solo" -> {
                if ("high".equals(destination.safetyLevel)) {
                    score += 4;
                } else if ("medium".equals(destination.safetyLevel)) {
                    score += 2;
                } else if ("low".equals(destination.safetyLevel)) {
                    score -= 4;
                }

                if (hasAnyTag(destinationTagSlugs, "solo-friendly", "solo")) {
                    score += 4;
                }
            }

            case "couple" -> {
                if (hasAnyTag(
                        destinationTagSlugs,
                        "couple",
                        "couple-friendly",
                        "romantique",
                        "romantic"
                )) {
                    score += 5;
                }

                if ("medium".equals(destination.safetyLevel)
                        || "high".equals(destination.safetyLevel)) {
                    score += 1;
                }
            }

            case "family" -> {
                if ("high".equals(destination.safetyLevel)) {
                    score += 5;
                } else if ("medium".equals(destination.safetyLevel)) {
                    score += 2;
                } else if ("low".equals(destination.safetyLevel)) {
                    score -= 8;
                }

                if (hasAnyTag(
                        destinationTagSlugs,
                        "family",
                        "family-friendly",
                        "famille"
                )) {
                    score += 4;
                }
            }

            case "friends" -> {
                if (hasAnyTag(
                        destinationTagSlugs,
                        "friends",
                        "friends-friendly"
                )) {
                    score += 4;
                }

                if (hasAnyTag(
                        destinationTagSlugs,
                        "nightlife",
                        "vie-nocturne"
                )) {
                    score += 3;
                }
            }

            default -> {
                return 0;
            }
        }

        return Math.clamp(score, -8, 8);
    }

    private boolean hasAnyTag(Set<String> destinationTagSlugs, String... expectedSlugs) {
        if (destinationTagSlugs == null || destinationTagSlugs.isEmpty()) {
            return false;
        }

        for (String expectedSlug : expectedSlugs) {
            if (destinationTagSlugs.contains(expectedSlug)) {
                return true;
            }
        }

        return false;
    }

    private int calculateProfileAdjustment(
            Destination destination,
            UserProfile profile
    ) {
        if (profile == null) {
            return 0;
        }

        int adjustment = 0;

        if (matchesContinentList(profile.excludedContinents, destination.continent)) {
            adjustment -= 30;
        }

        if (matchesContinentList(profile.preferredContinents, destination.continent)) {
            adjustment += 5;
        }

        if (profile.budgetLevel != null) {
            int budgetFit = calculateBudgetFit(destination, profile.budgetLevel);

            if (budgetFit >= 8) {
                adjustment += 4;
            } else if (budgetFit >= 5) {
                adjustment += 2;
            }
        }

        if (profile.safetySensitivity != null && destination.safetyLevel != null) {
            if ("high".equals(profile.safetySensitivity)) {
                adjustment += switch (destination.safetyLevel) {
                    case "high" -> 4;
                    case "medium" -> 2;
                    default -> 0;
                };
            } else if ("medium".equals(profile.safetySensitivity)) {
                adjustment += switch (destination.safetyLevel) {
                    case "high", "medium" -> 2;
                    default -> 0;
                };
            }
        }

        return Math.clamp(adjustment, -30, 12);
    }

    private int calculateFeedbackAdjustment(
            Destination destination,
            Set<String> destinationTagSlugs,
            List<UserDestinationFeedback> feedbacks
    ) {
        if (destination == null || feedbacks == null || feedbacks.isEmpty()) {
            return 0;
        }

        int adjustment = 0;

        boolean userOftenFindsExpensive = feedbacks.stream()
                .anyMatch(feedback -> "too_expensive".equals(feedback.feedbackType));

        if (userOftenFindsExpensive && isMostlyExpensive(destination)) {
            adjustment -= 6;
        }

        boolean userOftenFindsTouristic = feedbacks.stream()
                .anyMatch(feedback -> "too_touristic".equals(feedback.feedbackType));

        if (userOftenFindsTouristic && isTourismSensitiveDestination(destinationTagSlugs)) {
            adjustment -= 5;
        }

        for (UserDestinationFeedback feedback : feedbacks) {
            if (feedback.destination == null || feedback.destination.id == null) {
                continue;
            }

            boolean sameDestination = destination.id != null
                    && destination.id.equals(feedback.destination.id);

            if (sameDestination) {
                adjustment += switch (feedback.feedbackType) {
                    case "hidden" -> -40;
                    case "disliked" -> -25;
                    case "not_my_style" -> -20;
                    case "too_expensive" -> -15;
                    case "too_touristic" -> -10;
                    case "bad_period" -> -6;
                    case "liked" -> 6;
                    case "saved" -> 4;
                    default -> 0;
                };

                continue;
            }

            Set<String> feedbackDestinationTagSlugs = loadDestinationTagSlugs(
                    feedback.destination.id
            );

            int sharedTagCount = countSharedTags(
                    destinationTagSlugs,
                    feedbackDestinationTagSlugs
            );

            if (sharedTagCount <= 0) {
                continue;
            }

            adjustment += calculateFeedbackSimilarityAdjustment(
                    feedback.feedbackType,
                    sharedTagCount,
                    destination,
                    destinationTagSlugs
            );
        }

        return Math.clamp(adjustment, -40, 14);
    }

    private int calculateWishlistAdjustment(
            Destination destination,
            Set<String> destinationTagSlugs,
            List<WishlistItem> wishlistItems
    ) {
        if (destination == null || wishlistItems == null || wishlistItems.isEmpty()) {
            return 0;
        }

        int adjustment = 0;

        for (WishlistItem item : wishlistItems) {
            if (item.destination == null || item.destination.id == null) {
                continue;
            }

            boolean directlyWishlisted = destination.id != null
                    && item.destination.id.equals(destination.id);

            if (directlyWishlisted) {
                adjustment += 4;
                continue;
            }

            Set<String> wishlistDestinationTagSlugs = loadDestinationTagSlugs(
                    item.destination.id
            );

            int sharedTagCount = countSharedTags(
                    destinationTagSlugs,
                    wishlistDestinationTagSlugs
            );

            if (sharedTagCount >= 3) {
                adjustment += 4;
            } else if (sharedTagCount == 2) {
                adjustment += 3;
            } else if (sharedTagCount == 1) {
                adjustment += 1;
            }
        }

        return Math.clamp(adjustment, 0, 8);
    }

    private int calculateFeedbackSimilarityAdjustment(
            String feedbackType,
            int sharedTagCount,
            Destination candidateDestination,
            Set<String> candidateTagSlugs
    ) {
        int similarityWeight = Math.min(sharedTagCount, 3);

        return switch (feedbackType) {
            case "liked", "saved" -> similarityWeight;
            case "disliked" -> -4 - similarityWeight;
            case "not_my_style" -> -3 - similarityWeight;
            case "hidden" -> -5 - similarityWeight;
            case "too_expensive" -> isMostlyExpensive(candidateDestination)
                    ? -2 - similarityWeight
                    : 0;
            case "too_touristic" -> isTourismSensitiveDestination(candidateTagSlugs)
                    ? -2 - similarityWeight
                    : 0;
            case "bad_period" -> -Math.min(2, similarityWeight);
            default -> 0;
        };
    }

    private Set<String> loadDestinationTagSlugs(UUID destinationId) {
        if (destinationId == null) {
            return Set.of();
        }

        return destinationService.listTags(destinationId).stream()
                .filter(destinationTag -> destinationTag.tag != null)
                .map(destinationTag -> destinationTag.tag.slug)
                .filter(slug -> slug != null && !slug.isBlank())
                .map(String::toLowerCase)
                .collect(java.util.stream.Collectors.toSet());
    }

    private int countSharedTags(
            Set<String> firstTagSlugs,
            Set<String> secondTagSlugs
    ) {
        if (firstTagSlugs == null
                || firstTagSlugs.isEmpty()
                || secondTagSlugs == null
                || secondTagSlugs.isEmpty()) {
            return 0;
        }

        int count = 0;

        for (String tagSlug : firstTagSlugs) {
            if (tagSlug == null || tagSlug.isBlank()) {
                continue;
            }

            if (isLowSignalPersonalizationTag(tagSlug)) {
                continue;
            }

            if (secondTagSlugs.contains(tagSlug.toLowerCase())) {
                count++;
            }
        }

        return count;
    }

    private boolean isLowSignalPersonalizationTag(String tagSlug) {
        return Set.of(
                "solo",
                "solo-friendly",
                "couple",
                "couple-friendly",
                "family",
                "family-friendly",
                "friends",
                "friends-friendly",
                "budget-moyen",
                "petit-budget"
        ).contains(tagSlug.toLowerCase());
    }

    private boolean isTourismSensitiveDestination(Set<String> destinationTagSlugs) {
        if (destinationTagSlugs == null || destinationTagSlugs.isEmpty()) {
            return false;
        }

        return destinationTagSlugs.contains("touristic")
                || destinationTagSlugs.contains("very-touristic")
                || destinationTagSlugs.contains("popular")
                || destinationTagSlugs.contains("city-break")
                || destinationTagSlugs.contains("festif")
                || destinationTagSlugs.contains("shopping");
    }

    private int calculateBudgetFit(Destination destination, String intentBudget) {
        return budgetFitService.calculateDestinationFit(
                destination,
                intentBudget,
                listBudgetProfiles(destination)
        );
    }

    private List<DestinationBudgetProfile> listBudgetProfiles(Destination destination) {
        if (destination == null || destination.id == null) {
            return List.of();
        }

        return destinationService.listBudgetProfiles(destination.id).stream()
                .filter(DestinationBudgetProfile::isCitySpecific)
                .toList();
    }

    private DestinationBudgetProfile findMatchingBudgetProfile(
            Destination destination,
            String budgetLevel
    ) {
        if (budgetLevel == null) {
            return null;
        }

        return listBudgetProfiles(destination).stream()
                .filter(profile -> budgetLevel.equals(profile.level))
                .findFirst()
                .orElse(null);
    }

    private boolean isMostlyExpensive(Destination destination) {
        return budgetFitService.isMostlyExpensive(
                destination,
                listBudgetProfiles(destination)
        );
    }

    private String formatBudgetLevelLabel(String budgetLevel) {
        if (budgetLevel == null) {
            return "budget";
        }

        return switch (budgetLevel) {
            case "low" -> "Budget doux";
            case "medium" -> "Budget modéré";
            case "high" -> "Budget confort";
            case "premium" -> "Budget premium";
            default -> budgetLevel;
        };
    }

    private String formatDailyCost(BigDecimal amount, String currencyCode) {
        if (amount == null || currencyCode == null || currencyCode.isBlank()) {
            return null;
        }

        return amount
                .setScale(0, RoundingMode.HALF_UP)
                .toPlainString() + " " + currencyCode + "/jour sur place";
    }

    private String buildBudgetReason(
            Destination destination,
            String budgetLevel,
            String fallbackReason
    ) {
        DestinationBudgetProfile matchingProfile = findMatchingBudgetProfile(
                destination,
                budgetLevel
        );

        if (matchingProfile == null) {
            return fallbackReason + " sur place";
        }

        String typicalDailyCost = formatDailyCost(
                matchingProfile.typicalDailyCost,
                matchingProfile.currencyCode
        );

        if (typicalDailyCost == null) {
            return fallbackReason
                    + " sur place : profil "
                    + formatBudgetLevelLabel(matchingProfile.level)
                    + " disponible";
        }

        return fallbackReason
                + " sur place : profil "
                + formatBudgetLevelLabel(matchingProfile.level)
                + " autour de "
                + typicalDailyCost
                + ", hors transport international";
    }

    private int calculateSafetyFit(String safetyImportance, String destinationSafety) {
        if (safetyImportance == null || destinationSafety == null) {
            return 0;
        }

        if ("high".equals(safetyImportance)) {
            return switch (destinationSafety) {
                case "high" -> 6;
                case "medium" -> 3;
                default -> 0;
            };
        }

        if ("medium".equals(safetyImportance)) {
            return switch (destinationSafety) {
                case "high", "medium" -> 5;
                default -> 1;
            };
        }

        return 3;
    }

    private int calculateDataConfidence(Destination destination) {
        if (destination.dataQualityScore == null) {
            return 0;
        }

        return Math.min(
                15,
                (int) Math.round((destination.dataQualityScore.doubleValue() / 100.0) * 15)
        );
    }

    private boolean matchesPreferredContinent(String preferredContinents, String destinationContinent) {
        if (preferredContinents == null || preferredContinents.isBlank() || destinationContinent == null) {
            return false;
        }

        return Stream.of(preferredContinents.split(","))
                .map(String::trim)
                .anyMatch(continent -> continent.equalsIgnoreCase(destinationContinent));
    }

    private boolean matchesContinentList(
            List<String> continents,
            String destinationContinent
    ) {
        if (continents == null || continents.isEmpty() || destinationContinent == null) {
            return false;
        }

        return continents.stream()
                .filter(continent -> continent != null && !continent.isBlank())
                .anyMatch(continent -> continent.equalsIgnoreCase(destinationContinent));
    }

    private List<String> buildReasons(
            Destination destination,
            TripIntent tripIntent,
            List<String> matchedTagNames,
            Set<String> destinationTagSlugs,
            int dataConfidence,
            UserProfile userProfile,
            int profileAdjustment,
            int feedbackAdjustment,
            int wishlistAdjustment,
            int evidenceScore,
            ContextScoreResult contextScoreResult,
            AccessibilityScoreResult accessibilityScoreResult,
            TripDurationFitResult tripDurationFitResult,
            TripBudgetFitResult tripBudgetFitResult,
            WeatherActivityFitResult weatherActivityFitResult,
            CrowdRhythmFitResult crowdRhythmFitResult,
            LanguageComfortFitResult languageComfortFitResult,
            ReviewPromiseFitResult reviewPromiseFitResult,
            HighlightPromiseFitResult highlightPromiseFitResult
    ) {
        List<String> reasons = new ArrayList<>();

        if (!matchedTagNames.isEmpty()) {
            reasons.add("Correspond à vos envies : " + String.join(", ", matchedTagNames));
        }

        String travelerTypeReason = buildTravelerTypeReason(
                tripIntent.travelerType,
                destination,
                destinationTagSlugs
        );

        if (travelerTypeReason != null) {
            reasons.add(travelerTypeReason);
        }

        if (tripDurationFitResult != null && !tripDurationFitResult.reasons().isEmpty()) {
            reasons.addAll(tripDurationFitResult.reasons());
        }

        if (tripBudgetFitResult != null && !tripBudgetFitResult.reasons().isEmpty()) {
            reasons.addAll(tripBudgetFitResult.reasons());
        } else if (tripIntent.budgetLevel != null
                && calculateBudgetFit(destination, tripIntent.budgetLevel) >= 5) {
            reasons.add(buildBudgetReason(
                    destination,
                    tripIntent.budgetLevel,
                    "Budget cohérent avec votre recherche"
            ));
        }

        if (weatherActivityFitResult != null && !weatherActivityFitResult.reasons().isEmpty()) {
            reasons.addAll(weatherActivityFitResult.reasons());
        }

        if (crowdRhythmFitResult != null && !crowdRhythmFitResult.reasons().isEmpty()) {
            reasons.addAll(crowdRhythmFitResult.reasons());
        }

        if (languageComfortFitResult != null && !languageComfortFitResult.reasons().isEmpty()) {
            reasons.addAll(languageComfortFitResult.reasons());
        }

        if (reviewPromiseFitResult != null && !reviewPromiseFitResult.reasons().isEmpty()) {
            reasons.addAll(reviewPromiseFitResult.reasons());
        }

        if (highlightPromiseFitResult != null && !highlightPromiseFitResult.reasons().isEmpty()) {
            reasons.addAll(highlightPromiseFitResult.reasons());
        }

        if (tripIntent.safetyImportance != null
                && destination.safetyLevel != null
                && calculateSafetyFit(tripIntent.safetyImportance, destination.safetyLevel) >= 5) {
            reasons.add("Bon niveau de sécurité pour ce type de voyage");
        }

        if (matchesPreferredContinent(tripIntent.preferredContinents, destination.continent)) {
            reasons.add("Respecte votre zone de voyage sélectionnée");
        }

        if (contextScoreResult != null && !contextScoreResult.reasons().isEmpty()) {
            reasons.addAll(contextScoreResult.reasons());
        }

        if (accessibilityScoreResult != null && !accessibilityScoreResult.reasons().isEmpty()) {
            reasons.addAll(accessibilityScoreResult.reasons());
        }

        if (userProfile != null && profileAdjustment > 0) {
            if (matchesContinentList(userProfile.preferredContinents, destination.continent)) {
                reasons.add("Tient compte de vos continents préférés");
            }

            if (userProfile.budgetLevel != null
                    && calculateBudgetFit(destination, userProfile.budgetLevel) >= 5) {
                reasons.add(buildBudgetReason(
                        destination,
                        userProfile.budgetLevel,
                        "Alignée avec votre profil budget"
                ));
            }

            if (userProfile.safetySensitivity != null
                    && destination.safetyLevel != null
                    && calculateSafetyFit(userProfile.safetySensitivity, destination.safetyLevel) >= 5) {
                reasons.add("Cohérente avec votre sensibilité à la sécurité");
            }
        }

        if (feedbackAdjustment > 0) {
            reasons.add("Proche de destinations que vous avez aimées");
        }

        if (wishlistAdjustment > 0) {
            reasons.add("Alignée avec les destinations que vous avez sauvegardées");
        }

        if (dataConfidence >= 14) {
            reasons.add("Données destination très complètes");
        } else if (dataConfidence >= 10) {
            reasons.add("Données destination suffisamment qualifiées");
        }

        if (destination.reviewCount == null || destination.reviewCount == 0) {
            reasons.add("Avis voyageurs encore limités sur cette destination");
        } else if (destination.reviewCount >= 5) {
            reasons.add("Plusieurs avis approuvés renforcent la fiabilité du résultat");
        } else {
            reasons.add("Premiers avis voyageurs disponibles, signal encore à consolider");
        }

        if (evidenceScore >= 70) {
            reasons.add("Les retours disponibles confirment une perception solide de cette destination");
        } else if (
                destination.aiSignalsReviewCount != null
                        && destination.aiSignalsReviewCount > 0
        ) {
            reasons.add("Les retours disponibles apportent des signaux complémentaires");
        }

        if (reasons.isEmpty()) {
            reasons.add("Destination intéressante à explorer selon les premiers critères disponibles");
        }

        return reasons;
    }

    private String buildTravelerTypeReason(
            String travelerType,
            Destination destination,
            Set<String> destinationTagSlugs
    ) {
        if (travelerType == null || destination == null) {
            return null;
        }

        int travelerTypeFit = calculateTravelerTypeFit(
                travelerType,
                destination,
                destinationTagSlugs
        );

        if (travelerTypeFit < 3) {
            return null;
        }

        return switch (travelerType) {
            case "solo" -> "Bonne option pour un voyage solo";
            case "couple" -> "Cohérente avec une escapade en couple";
            case "family" -> "Adaptée à un voyage en famille";
            case "friends" -> "Bon choix pour un voyage entre amis";
            default -> null;
        };
    }

    private String toJsonArray(List<String> values) {
        try {
            return objectMapper.writeValueAsString(
                    values != null ? values : List.of()
            );
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Unable to serialize recommendation explanations", exception);
        }
    }

    private List<String> fromJsonArray(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }

        try {
            return objectMapper.readValue(json, new TypeReference<>() {
            });
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Unable to deserialize recommendation explanations", exception);
        }
    }

    private record ScoredDestination(
            Destination destination,
            int rawScore,
            int publicScore,
            int tagAffinity,
            int contextFit,
            int dataConfidence,
            int profileFit,
            int feedbackFit,
            int wishlistFit,
            int evidenceScore,
            boolean hardExcluded,
            List<String> matchedTagNames,
            List<String> reasons,
            List<String> tradeoffs
    ) {
    }

    private List<UserDestinationFeedback> keepLatestFeedbackByDestination(
            List<UserDestinationFeedback> feedbacks
    ) {
        Set<UUID> seenDestinationIds = new java.util.HashSet<>();
        List<UserDestinationFeedback> latestFeedbacks = new ArrayList<>();

        for (UserDestinationFeedback feedback : feedbacks) {
            if (feedback.destination == null || feedback.destination.id == null) {
                continue;
            }

            if (seenDestinationIds.add(feedback.destination.id)) {
                latestFeedbacks.add(feedback);
            }
        }

        return latestFeedbacks;
    }
}
