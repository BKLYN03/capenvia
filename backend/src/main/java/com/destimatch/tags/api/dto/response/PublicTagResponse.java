package com.destimatch.tags.api.dto.response;

import com.destimatch.tags.domain.Tag;

import java.util.UUID;

public record PublicTagResponse(
        UUID id,
        String name,
        String slug,
        String category,
        String description
) {
    public static PublicTagResponse from(Tag tag) {
        return new PublicTagResponse(
                tag.id,
                tag.name,
                tag.slug,
                tag.category,
                tag.description
        );
    }
}
