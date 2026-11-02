package com.destimatch.destinations.api.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class CreateDestinationImageRequest {

    @NotBlank
    public String imageUrl;

    public String altText;

    public String creditLabel;

    public String creditUrl;

    @Min(0)
    public Integer position;

    public Boolean isHero;
}
