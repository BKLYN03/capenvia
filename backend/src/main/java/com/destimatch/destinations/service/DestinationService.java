package com.destimatch.destinations.service;

import com.destimatch.destinations.api.dto.request.*;
import com.destimatch.destinations.domain.*;
import com.destimatch.destinations.persistence.*;
import com.destimatch.tags.domain.Tag;
import com.destimatch.tags.persistence.TagRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.Response;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class DestinationService {

    private static final String DEFAULT_SOURCE = "manual";

    private final DestinationRepository repository;
    private final DestinationTagRepository destinationTagRepository;
    private final DestinationImageRepository destinationImageRepository;
    private final TagRepository tagRepository;
    private final DestinationBudgetProfileRepository destinationBudgetProfileRepository;
    private final DestinationHighlightRepository destinationHighlightRepository;

    public DestinationService(
            DestinationRepository repository,
            DestinationTagRepository destinationTagRepository,
            DestinationImageRepository destinationImageRepository,
            TagRepository tagRepository,
            DestinationBudgetProfileRepository destinationBudgetProfileRepository,
            DestinationHighlightRepository destinationHighlightRepository
    ) {
        this.repository = repository;
        this.destinationTagRepository = destinationTagRepository;
        this.destinationImageRepository = destinationImageRepository;
        this.tagRepository = tagRepository;
        this.destinationBudgetProfileRepository = destinationBudgetProfileRepository;
        this.destinationHighlightRepository = destinationHighlightRepository;
    }

    public List<Destination> listAll() {
        return repository.listAll();
    }

    public Destination findById(UUID id) {
        Destination destination = repository.findById(id);

        if (destination == null) {
            throw new NotFoundException("Destination not found: " + id);
        }

        return destination;
    }

    @Transactional
    public Destination create(CreateDestinationRequest req) {
        String slug = req.slug() != null && !req.slug().isBlank()
                ? slugify(req.slug())
                : slugify(req.canonicalName());

        if (repository.existsBySlug(slug)) {
            throw new WebApplicationException(
                    "A destination with slug '" + slug + "' already exists",
                    Response.Status.CONFLICT
            );
        }

        Destination destination = new Destination();

        destination.canonicalName = req.canonicalName();
        destination.slug = slug;
        destination.description = req.description();
        destination.countryCode = req.countryCode();
        destination.countryName = req.countryName();
        destination.city = req.city();
        destination.continent = req.continent();
        destination.latitude = req.latitude();
        destination.longitude = req.longitude();
        destination.averageDailyCost = req.averageDailyCost();
        destination.budgetLevel = req.budgetLevel();
        destination.published = req.published() != null ? req.published() : false;

        destination.shortTagline = req.shortTagline();
        destination.heroImageUrl = req.heroImageUrl();
        destination.bestPeriod = req.bestPeriod();
        destination.primaryLanguage = req.primaryLanguage();
        destination.spokenLanguages = req.spokenLanguages();
        destination.currencyCode = req.currencyCode();
        destination.timeZone = req.timeZone();
        destination.safetyLevel = req.safetyLevel();
        destination.englishProficiency = req.englishProficiency();
        destination.visaRequiredForFr = req.visaRequiredForFr();
        destination.visaInfo = req.visaInfo();

        repository.persist(destination);

        destination.dataQualityScore = calculateDataQualityScore(destination);

        return destination;
    }

    @Transactional
    public Destination update(UUID id, UpdateDestinationRequest req) {
        Destination destination = findById(id);

        if (req.slug() != null && !req.slug().isBlank()) {
            String newSlug = slugify(req.slug());

            if (!newSlug.equals(destination.slug)) {
                repository.findBySlug(newSlug).ifPresent(existing -> {
                    if (!existing.id.equals(id)) {
                        throw new WebApplicationException(
                                "A destination with slug '" + newSlug + "' already exists",
                                Response.Status.CONFLICT
                        );
                    }
                });

                destination.slug = newSlug;
            }
        }

        if (req.canonicalName() != null) destination.canonicalName = req.canonicalName();
        if (req.description() != null) destination.description = req.description();
        if (req.countryCode() != null) destination.countryCode = req.countryCode();
        if (req.countryName() != null) destination.countryName = req.countryName();
        if (req.city() != null) destination.city = req.city();
        if (req.continent() != null) destination.continent = req.continent();
        if (req.latitude() != null || req.longitude() != null) {
            if (hasChanged(req.latitude(), destination.latitude)
                    || hasChanged(req.longitude(), destination.longitude)) {
                clearCoordinatesSource(destination);
            }
            if (req.latitude() != null) destination.latitude = req.latitude();
            if (req.longitude() != null) destination.longitude = req.longitude();
        }
        if (req.averageDailyCost() != null) {
            if (hasChanged(req.averageDailyCost(), destination.averageDailyCost)) {
                clearAverageDailyCostSource(destination);
            }
            destination.averageDailyCost = req.averageDailyCost();
        }
        if (req.budgetLevel() != null) destination.budgetLevel = req.budgetLevel();
        if (req.published() != null) destination.published = req.published();

        if (req.shortTagline() != null) destination.shortTagline = req.shortTagline();
        if (req.heroImageUrl() != null) destination.heroImageUrl = req.heroImageUrl();
        if (req.bestPeriod() != null) {
            if (hasChanged(req.bestPeriod(), destination.bestPeriod)) {
                clearBestPeriodSource(destination);
            }
            destination.bestPeriod = req.bestPeriod();
        }
        if (req.primaryLanguage() != null || req.spokenLanguages() != null) {
            if (hasChanged(req.primaryLanguage(), destination.primaryLanguage)
                    || hasChanged(req.spokenLanguages(), destination.spokenLanguages)) {
                clearLanguageSource(destination);
            }
            if (req.primaryLanguage() != null) destination.primaryLanguage = req.primaryLanguage();
            if (req.spokenLanguages() != null) destination.spokenLanguages = req.spokenLanguages();
        }
        if (req.currencyCode() != null) {
            if (hasChanged(req.currencyCode(), destination.currencyCode)) {
                clearAverageDailyCostSource(destination);
                if (req.averageDailyCost() == null) {
                    destination.averageDailyCost = null;
                }
            }
            destination.currencyCode = req.currencyCode();
        }
        if (req.timeZone() != null) destination.timeZone = req.timeZone();
        if (req.safetyLevel() != null) {
            if (hasChanged(req.safetyLevel(), destination.safetyLevel)) {
                clearSafetyMetadataSource(destination);
            }
            destination.safetyLevel = req.safetyLevel();
        }
        if (req.englishProficiency() != null) destination.englishProficiency = req.englishProficiency();
        if (req.visaRequiredForFr() != null || req.visaInfo() != null) {
            if (hasChanged(req.visaRequiredForFr(), destination.visaRequiredForFr)
                    || hasChanged(req.visaInfo(), destination.visaInfo)) {
                clearVisaSource(destination);
            }
            if (req.visaRequiredForFr() != null) destination.visaRequiredForFr = req.visaRequiredForFr();
            if (req.visaInfo() != null) destination.visaInfo = req.visaInfo();
        }

        destination.dataQualityScore = calculateDataQualityScore(destination);

        return destination;
    }

    public List<Destination> listPublished() {
        return repository.listPublished();
    }

    public Destination findPublishedBySlug(String slug) {
        return repository.findPublishedBySlug(slug)
                .orElseThrow(() -> new NotFoundException("Published destination not found: " + slug));
    }

    public List<DestinationTag> listTags(UUID destinationId) {
        findById(destinationId);

        return destinationTagRepository.listByDestinationId(destinationId);
    }

    public List<DestinationImage> listImages(UUID destinationId) {
        findById(destinationId);

        return destinationImageRepository.listByDestinationId(destinationId);
    }

    public List<DestinationHighlight> listHighlights(UUID destinationId) {
        return destinationHighlightRepository.listByDestinationId(destinationId);
    }

    public List<DestinationBudgetProfile> listBudgetProfiles(UUID destinationId) {
        findById(destinationId);

        return destinationBudgetProfileRepository.listByDestinationId(destinationId);
    }

    @Transactional
    public DestinationTag assignTag(UUID destinationId, AssignDestinationTagRequest request) {
        Destination destination = findById(destinationId);

        Tag tag = tagRepository.findById(request.tagId());
        if (tag == null) {
            throw new NotFoundException("Tag not found: " + request.tagId());
        }

        String source = normalizeSource(request.source());

        if (destinationTagRepository.exists(destinationId, request.tagId(), source)) {
            throw new WebApplicationException(
                    "This tag is already assigned to this destination for source '" + source + "'",
                    Response.Status.CONFLICT
            );
        }

        DestinationTag destinationTag = new DestinationTag();
        destinationTag.id = new DestinationTagId(destinationId, request.tagId(), source);
        destinationTag.destination = destination;
        destinationTag.tag = tag;
        destinationTag.confidence = request.confidence();
        destinationTag.weight = request.weight();

        destinationTagRepository.persist(destinationTag);

        destination.dataQualityScore = calculateDataQualityScore(destination);

        return destinationTag;
    }

    @Transactional
    public void removeTag(UUID destinationId, UUID tagId, String source) {
        Destination destination = findById(destinationId);

        String normalizedSource = normalizeSource(source);

        long deleted = destinationTagRepository.deleteByDestinationTagAndSource(
                destinationId,
                tagId,
                normalizedSource
        );

        if (deleted == 0) {
            throw new NotFoundException(
                    "Destination tag association not found for source '" + normalizedSource + "'"
            );
        }

        destination.dataQualityScore = calculateDataQualityScore(destination);
    }

    private String normalizeSource(String source) {
        if (source == null || source.isBlank()) {
            return DEFAULT_SOURCE;
        }

        return source.trim().toLowerCase();
    }

    @Transactional
    public Destination recalculateDataQualityScore(UUID id) {
        Destination destination = findById(id);
        destination.dataQualityScore = calculateDataQualityScore(destination);
        return destination;
    }

    private BigDecimal calculateDataQualityScore(Destination destination) {
        int score = 0;

        // Identity - 20 pts
        if (hasText(destination.canonicalName)) score += 7;
        if (hasText(destination.slug)) score += 5;
        if (hasText(destination.countryCode) || hasText(destination.countryName)) score += 5;
        if (hasText(destination.continent)) score += 3;

        // Editorial - 25 pts
        if (hasText(destination.description)) {
            if (destination.description.trim().length() >= 300) {
                score += 15;
            } else {
                score += 8;
            }
        }

        if (hasText(destination.shortTagline)) score += 5;

        if (destination.latitude != null && destination.longitude != null) {
            score += 5;
        }

        // Practical - 25 pts
        if (destination.averageDailyCost != null || hasText(destination.budgetLevel)) score += 5;
        if (hasText(destination.bestPeriod)) score += 5;
        if (hasText(destination.primaryLanguage) || hasText(destination.spokenLanguages)) score += 5;
        if (hasText(destination.currencyCode) && hasText(destination.timeZone)) score += 5;
        if (hasText(destination.safetyLevel) && hasText(destination.englishProficiency)) score += 5;

        // Visa - 10 pts
        if (destination.visaRequiredForFr != null) score += 4;
        if (hasText(destination.visaInfo)) score += 6;

        // Tags - 20 pts
        if (destination.id != null) {
            long tagCount = destinationTagRepository.countByDestinationId(destination.id);

            if (tagCount >= 5) {
                score += 20;
            } else if (tagCount >= 3) {
                score += 15;
            } else if (tagCount >= 1) {
                score += 8;
            }
        }

        return BigDecimal.valueOf(Math.min(score, 100));
    }

    private String slugify(String input) {
        if (input == null) {
            return null;
        }

        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");

        return normalized.toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private boolean hasChanged(String requested, String current) {
        return requested != null && !requested.equals(current);
    }

    private boolean hasChanged(Boolean requested, Boolean current) {
        return requested != null && !requested.equals(current);
    }

    private boolean hasChanged(Double requested, Double current) {
        return requested != null && !requested.equals(current);
    }

    private boolean hasChanged(BigDecimal requested, BigDecimal current) {
        return requested != null
                && (current == null || requested.compareTo(current) != 0);
    }

    private void clearAverageDailyCostSource(Destination destination) {
        destination.averageDailyCostSourceName = null;
        destination.averageDailyCostSourceUrl = null;
        destination.averageDailyCostVerifiedOn = null;
    }

    private void clearBestPeriodSource(Destination destination) {
        destination.bestPeriodSourceName = null;
        destination.bestPeriodSourceUrl = null;
        destination.bestPeriodVerifiedOn = null;
    }

    private void clearLanguageSource(Destination destination) {
        destination.languageSourceName = null;
        destination.languageSourceUrl = null;
        destination.languageVerifiedOn = null;
    }

    private void clearSafetyMetadataSource(Destination destination) {
        destination.safetySourceName = null;
        destination.safetySourceUrl = null;
        destination.safetyVerifiedOn = null;
    }

    private void clearCoordinatesSource(Destination destination) {
        destination.coordinatesSourceName = null;
        destination.coordinatesSourceUrl = null;
        destination.coordinatesVerifiedOn = null;
    }

    private void clearVisaSource(Destination destination) {
        destination.visaSourceName = null;
        destination.visaSourceUrl = null;
        destination.visaVerifiedOn = null;
    }

    public DestinationImage findImageById(UUID imageId) {
        DestinationImage image = destinationImageRepository.findById(imageId);

        if (image == null) {
            throw new NotFoundException("Destination image not found: " + imageId);
        }

        return image;
    }

    @Transactional
    public DestinationImage createImage(UUID destinationId, CreateDestinationImageRequest request) {
        Destination destination = findById(destinationId);

        DestinationImage image = new DestinationImage();

        image.destination = destination;
        image.imageUrl = request.imageUrl;
        image.altText = request.altText;
        image.creditLabel = request.creditLabel;
        image.creditUrl = request.creditUrl;
        image.position = request.position != null ? request.position : 0;
        image.isHero = request.isHero != null ? request.isHero : false;

        destinationImageRepository.persist(image);

        if (Boolean.TRUE.equals(image.isHero)) {
            destinationImageRepository.unsetHeroForDestination(destinationId, image.id);
            destination.heroImageUrl = image.imageUrl;
        }

        return image;
    }

    @Transactional
    public DestinationImage updateImage(UUID imageId, UpdateDestinationImageRequest request) {
        DestinationImage image = findImageById(imageId);

        if (request.imageUrl != null) image.imageUrl = request.imageUrl;
        if (request.altText != null) image.altText = request.altText;
        if (request.creditLabel != null) image.creditLabel = request.creditLabel;
        if (request.creditUrl != null) image.creditUrl = request.creditUrl;
        if (request.position != null) image.position = request.position;

        if (request.isHero != null) {
            image.isHero = request.isHero;

            if (request.isHero) {
                destinationImageRepository.unsetHeroForDestination(
                        image.destination.id,
                        image.id
                );

                image.destination.heroImageUrl = image.imageUrl;
            }
        }

        return image;
    }

    @Transactional
    public void deleteImage(UUID imageId) {
        DestinationImage image = findImageById(imageId);

        destinationImageRepository.delete(image);
    }
}
