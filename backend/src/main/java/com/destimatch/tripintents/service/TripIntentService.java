package com.destimatch.tripintents.service;

import com.destimatch.tags.domain.Tag;
import com.destimatch.tags.persistence.TagRepository;
import com.destimatch.tags.service.PublicTagAvailability;
import com.destimatch.tripintents.api.dto.request.CreateTripIntentRequest;
import com.destimatch.tripintents.domain.TripIntent;
import com.destimatch.tripintents.domain.TripIntentTag;
import com.destimatch.tripintents.domain.TripIntentTagId;
import com.destimatch.tripintents.persistence.TripIntentRepository;
import com.destimatch.tripintents.persistence.TripIntentTagRepository;
import com.destimatch.users.service.CurrentUserService;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.BadRequestException;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class TripIntentService {

    @Inject
    DepartureCityCatalog departureCityCatalog;

    private final TripIntentRepository tripIntentRepository;
    private final TripIntentTagRepository tripIntentTagRepository;
    private final TagRepository tagRepository;
    private final CurrentUserService currentUserService;

    public TripIntentService(
            TripIntentRepository tripIntentRepository,
            TripIntentTagRepository tripIntentTagRepository,
            TagRepository tagRepository,
            CurrentUserService currentUserService
    ) {
        this.tripIntentRepository = tripIntentRepository;
        this.tripIntentTagRepository = tripIntentTagRepository;
        this.tagRepository = tagRepository;
        this.currentUserService = currentUserService;
    }

    public TripIntent findById(UUID id) {
        TripIntent tripIntent = tripIntentRepository.findById(id);

        if (tripIntent == null) {
            throw new NotFoundException("Trip intent not found: " + id);
        }

        return tripIntent;
    }

    public List<TripIntentTag> listTags(UUID tripIntentId) {
        findById(tripIntentId);
        return tripIntentTagRepository.listByTripIntentId(tripIntentId);
    }

    @Transactional
    public TripIntent create(CreateTripIntentRequest request) {
        TripIntent tripIntent = new TripIntent();

        tripIntent.userId = currentUserService.getCurrentUserId().orElse(null);
        tripIntent.travelerType = normalizeLower(request.travelerType());
        tripIntent.departureCountryCode = normalizeUpper(request.departureCountryCode());
        if (request.departureCityId() != null) {
            var city = departureCityCatalog.resolve(
                    request.departureCityId(), tripIntent.departureCountryCode);
            tripIntent.departureCityId = city.id();
            tripIntent.departureCityName = city.name();
            tripIntent.departureCityRegionName = city.regionName();
            tripIntent.departureCityLatitude = city.latitude();
            tripIntent.departureCityLongitude = city.longitude();
        }
        tripIntent.budgetLevel = normalizeLower(request.budgetLevel());
        tripIntent.durationDays = request.durationDays();
        tripIntent.preferredPeriod = normalizeText(request.preferredPeriod());
        tripIntent.preferredContinents = joinValues(request.preferredContinents());
        tripIntent.climatePreference = normalizeText(request.climatePreference());
        tripIntent.rhythmPreference = normalizeText(request.rhythmPreference());
        tripIntent.safetyImportance = normalizeLower(request.safetyImportance());
        tripIntent.languageComfort = normalizeLower(request.languageComfort());

        tripIntentRepository.persist(tripIntent);

        if (request.selectedTagIds() != null) {
            for (UUID tagId : request.selectedTagIds()) {
                Tag tag = tagRepository.findById(tagId);

                if (tag == null) {
                    throw new NotFoundException("Tag not found: " + tagId);
                }

                if (!PublicTagAvailability.isSelectable(tag.slug)) {
                    throw new BadRequestException("The selected tag is not available yet: " + tag.slug);
                }

                TripIntentTag tripIntentTag = new TripIntentTag();
                tripIntentTag.id = new TripIntentTagId(tripIntent.id, tagId);
                tripIntentTag.tripIntent = tripIntent;
                tripIntentTag.tag = tag;

                tripIntentTagRepository.persist(tripIntentTag);
            }
        }

        return tripIntent;
    }

    private String joinValues(List<String> values) {
        if (values == null || values.isEmpty()) {
            return null;
        }

        String joined = values.stream()
                .map(this::normalizeText)
                .filter(value -> value != null && !value.isBlank())
                .distinct()
                .reduce((left, right) -> left + "," + right)
                .orElse(null);

        return joined;
    }

    private String normalizeText(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }

    private String normalizeLower(String value) {
        String normalized = normalizeText(value);
        return normalized != null ? normalized.toLowerCase() : null;
    }

    private String normalizeUpper(String value) {
        String normalized = normalizeText(value);
        return normalized != null ? normalized.toUpperCase() : null;
    }
}
