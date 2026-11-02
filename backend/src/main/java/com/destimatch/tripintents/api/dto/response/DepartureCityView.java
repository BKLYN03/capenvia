package com.destimatch.tripintents.api.dto.response;

public record DepartureCityView(
        Long id, String name, String regionName, String countryCode,
        Double latitude, Double longitude
) {}
