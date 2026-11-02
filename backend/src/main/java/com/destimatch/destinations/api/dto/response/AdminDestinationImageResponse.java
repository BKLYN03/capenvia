package com.destimatch.destinations.api.dto.response;

import com.destimatch.destinations.domain.DestinationImage;

import java.time.LocalDateTime;
import java.util.UUID;

public class AdminDestinationImageResponse {

    public UUID id;
    public UUID destinationId;
    public String imageUrl;
    public String altText;
    public String creditLabel;
    public String creditUrl;
    public Integer position;
    public Boolean isHero;
    public LocalDateTime createdAt;

    public static AdminDestinationImageResponse from(DestinationImage image) {
        AdminDestinationImageResponse response = new AdminDestinationImageResponse();

        response.id = image.id;
        response.destinationId = image.destination.id;
        response.imageUrl = image.imageUrl;
        response.altText = image.altText;
        response.creditLabel = image.creditLabel;
        response.creditUrl = image.creditUrl;
        response.position = image.position;
        response.isHero = image.isHero;
        response.createdAt = image.createdAt;

        return response;
    }
}
