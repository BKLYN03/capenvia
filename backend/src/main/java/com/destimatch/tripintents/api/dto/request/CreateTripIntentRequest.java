package com.destimatch.tripintents.api.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public record CreateTripIntentRequest(
        @NotBlank
        @Pattern(regexp = "^(solo|couple|family|friends)$", message = "travelerType must be solo, couple, family or friends")
        String travelerType,

        @Pattern(regexp = "^[A-Z]{2}$", message = "departureCountryCode must be 2 uppercase letters")
        String departureCountryCode,

        @Pattern(regexp = "^(low|medium|high|premium)$", message = "budgetLevel must be low, medium, high or premium")
        String budgetLevel,

        @Min(1)
        @Max(365)
        Integer durationDays,

        @Size(max = 100)
        String preferredPeriod,

        List<String> preferredContinents,

        @Size(max = 100)
        String climatePreference,

        @Size(max = 100)
        String rhythmPreference,

        @Pattern(regexp = "^(low|medium|high)$", message = "safetyImportance must be low, medium or high")
        String safetyImportance,

        @Pattern(regexp = "^(low|medium|high)$", message = "languageComfort must be low, medium or high")
        String languageComfort,

        List<UUID> selectedTagIds,
        @Positive Long departureCityId
) {

    // Compatibilité des appels Java existants à onze arguments.
    public CreateTripIntentRequest(
            String travelerType, String departureCountryCode, String budgetLevel,
            Integer durationDays, String preferredPeriod, List<String> preferredContinents,
            String climatePreference, String rhythmPreference, String safetyImportance,
            String languageComfort, List<UUID> selectedTagIds
    ) {
        this(travelerType, departureCountryCode, budgetLevel, durationDays, preferredPeriod,
                preferredContinents, climatePreference, rhythmPreference, safetyImportance,
                languageComfort, selectedTagIds, null);
    }
}
