package com.destimatch.tags.api.dto.response;

import com.destimatch.tags.domain.Tag;

import java.time.LocalDateTime;
import java.util.UUID;

public record TagResponse(
        UUID id,
        String name,
        String slug,
        String category,
        String description,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static TagResponse from(Tag tag) {
        return new TagResponse(
                tag.id,
                tag.name,
                tag.slug,
                tag.category,
                tag.description,
                tag.createdAt,
                tag.updatedAt
        );
    }
}
