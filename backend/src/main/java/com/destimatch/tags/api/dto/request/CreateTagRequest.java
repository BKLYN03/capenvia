package com.destimatch.tags.api.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateTagRequest(

        @NotBlank(message = "Tag name is required")
        @Size(max = 100, message = "Tag name must be at most 100 characters")
        String name,

        @Size(max = 120, message = "Tag slug must be at most 120 characters")
        String slug,

        @NotBlank(message = "Tag category is required")
        @Size(max = 100, message = "Tag category must be at most 100 characters")
        String category,

        String description
) {
}
