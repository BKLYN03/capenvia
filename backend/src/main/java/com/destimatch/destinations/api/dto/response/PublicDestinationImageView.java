package com.destimatch.destinations.api.dto.response;

import com.destimatch.destinations.domain.DestinationImage;

import java.util.UUID;

public class PublicDestinationImageView {

    public UUID id;
    public String imageUrl;
    public String altText;
    public String creditLabel;
    public String creditUrl;
    public Integer position;
    public Boolean isHero;

    public static PublicDestinationImageView from(DestinationImage image) {
        PublicDestinationImageView view = new PublicDestinationImageView();

        view.id = image.id;
        view.imageUrl = image.imageUrl;
        view.altText = image.altText;
        view.creditLabel = image.creditLabel;
        view.creditUrl = image.creditUrl;
        view.position = image.position;
        view.isHero = image.isHero;

        return view;
    }
}
