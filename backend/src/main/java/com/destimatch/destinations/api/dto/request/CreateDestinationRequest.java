package com.destimatch.destinations.api.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CreateDestinationRequest(
        @NotBlank @Size(max = 255)
        String canonicalName,

        @Size(max = 255)
        String slug,

        String description,

        @Pattern(regexp = "^[A-Z]{2}$", message = "countryCode must be 2 uppercase letters")
        String countryCode,

        @Size(max = 255)
        String countryName,

        @Size(max = 255)
        String city,

        @Size(max = 100)
        String continent,

        @DecimalMin("-90.0") @DecimalMax("90.0")
        Double latitude,

        @DecimalMin("-180.0") @DecimalMax("180.0")
        Double longitude,

        @DecimalMin("0.0")
        BigDecimal averageDailyCost,

        @Size(max = 50)
        String budgetLevel,

        Boolean published,

        @Size(max = 280)
        String shortTagline,

        String heroImageUrl,

        @Size(max = 255)
        String bestPeriod,

        @Size(max = 100)
        String primaryLanguage,

        String spokenLanguages,

        @Pattern(regexp = "^[A-Z]{3}$", message = "currencyCode must be 3 uppercase letters")
        String currencyCode,

        @Size(max = 100)
        String timeZone,

        @Pattern(regexp = "^(low|medium|high)$", message = "safetyLevel must be low, medium or high")
        String safetyLevel,

        @Pattern(regexp = "^(low|medium|high)$", message = "englishProficiency must be low, medium or high")
        String englishProficiency,

        Boolean visaRequiredForFr,

        String visaInfo
) {}
