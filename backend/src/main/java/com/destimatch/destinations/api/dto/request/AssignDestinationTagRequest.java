package com.destimatch.destinations.api.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

public record AssignDestinationTagRequest(
        @NotNull
        UUID tagId,

        @Size(max = 50)
        String source,

        @DecimalMin("0.0")
        @DecimalMax("100.0")
        BigDecimal confidence,

        @DecimalMin("0.0")
        @DecimalMax("100.0")
        BigDecimal weight
) {}
