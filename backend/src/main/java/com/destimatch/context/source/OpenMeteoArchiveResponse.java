package com.destimatch.context.source;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record OpenMeteoArchiveResponse(
        Double latitude,
        Double longitude,
        String timezone,
        Daily daily
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Daily(
            List<String> time,

            @JsonProperty("temperature_2m_mean")
            List<Double> temperature2mMean,

            @JsonProperty("temperature_2m_min")
            List<Double> temperature2mMin,

            @JsonProperty("temperature_2m_max")
            List<Double> temperature2mMax,

            @JsonProperty("precipitation_sum")
            List<Double> precipitationSum
    ) {
    }
}
