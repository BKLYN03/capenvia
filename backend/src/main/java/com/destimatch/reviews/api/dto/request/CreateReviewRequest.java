package com.destimatch.reviews.api.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CreateReviewRequest {

    @NotNull
    @Min(1)
    @Max(5)
    public Integer rating;

    @Size(max = 5000)
    public String content;
}
