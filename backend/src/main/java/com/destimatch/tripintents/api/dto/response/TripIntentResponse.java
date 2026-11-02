package com.destimatch.tripintents.api.dto.response;

import com.destimatch.tags.domain.Tag;
import com.destimatch.tripintents.domain.TripIntent;
import com.destimatch.tripintents.domain.TripIntentTag;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

public record TripIntentResponse(
        UUID id,
        String travelerType,
        String departureCountryCode,
        String budgetLevel,
        Integer durationDays,
        String preferredPeriod,
        List<String> preferredContinents,
        String climatePreference,
        String rhythmPreference,
        String safetyImportance,
        String languageComfort,
        List<SelectedTagResponse> selectedTags,
        LocalDateTime createdAt,
        DepartureCityView departureCity
) {

    // Compatibilité des appels Java existants à treize arguments.
    public TripIntentResponse(
            UUID id, String travelerType, String departureCountryCode, String budgetLevel,
            Integer durationDays, String preferredPeriod, List<String> preferredContinents,
            String climatePreference, String rhythmPreference, String safetyImportance,
            String languageComfort, List<SelectedTagResponse> selectedTags, LocalDateTime createdAt
    ) {
        this(id, travelerType, departureCountryCode, budgetLevel, durationDays, preferredPeriod,
                preferredContinents, climatePreference, rhythmPreference, safetyImportance,
                languageComfort, selectedTags, createdAt, null);
    }

    private static DepartureCityView cityFrom(TripIntent intent) {
        if (intent.departureCityId == null) return null;
        return new DepartureCityView(intent.departureCityId, intent.departureCityName,
                intent.departureCityRegionName, intent.departureCountryCode,
                intent.departureCityLatitude, intent.departureCityLongitude);
    }

    public static TripIntentResponse from(
            TripIntent tripIntent,
            List<TripIntentTag> tripIntentTags
    ) {
        return new TripIntentResponse(
                tripIntent.id,
                tripIntent.travelerType,
                tripIntent.departureCountryCode,
                tripIntent.budgetLevel,
                tripIntent.durationDays,
                tripIntent.preferredPeriod,
                splitContinents(tripIntent.preferredContinents),
                tripIntent.climatePreference,
                tripIntent.rhythmPreference,
                tripIntent.safetyImportance,
                tripIntent.languageComfort,
                tripIntentTags.stream()
                        .map(tripIntentTag -> SelectedTagResponse.from(tripIntentTag.tag))
                        .toList(),
                tripIntent.createdAt,
                cityFrom(tripIntent)
        );
    }

    private static List<String> splitContinents(String value) {
        if (value == null || value.isBlank()) {
            return List.of();
        }

        return Arrays.stream(value.split(","))
                .map(String::trim)
                .filter(item -> !item.isBlank())
                .toList();
    }

    public record SelectedTagResponse(
            UUID id,
            String name,
            String slug,
            String category
    ) {
        public static SelectedTagResponse from(Tag tag) {
            return new SelectedTagResponse(
                    tag.id,
                    tag.name,
                    tag.slug,
                    tag.category
            );
        }
    }
}
