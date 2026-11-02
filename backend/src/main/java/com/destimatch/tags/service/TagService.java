package com.destimatch.tags.service;

import com.destimatch.tags.api.dto.request.CreateTagRequest;
import com.destimatch.tags.api.dto.request.UpdateTagRequest;
import com.destimatch.tags.api.dto.response.TagResponse;
import com.destimatch.tags.domain.Tag;
import com.destimatch.tags.persistence.TagRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.NotFoundException;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@ApplicationScoped
public class TagService {

    private final TagRepository tagRepository;

    public TagService(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    public List<TagResponse> findAll() {
        return tagRepository.listAll()
                .stream()
                .map(TagResponse::from)
                .toList();
    }

    public List<Tag> listAll() {
        return tagRepository.listAll();
    }

    public TagResponse findById(UUID id) {
        Tag tag = tagRepository.findByIdOptional(id)
                .orElseThrow(() -> new NotFoundException("Tag not found"));

        return TagResponse.from(tag);
    }

    @Transactional
    public TagResponse create(CreateTagRequest request) {
        String name = normalizeText(request.name());
        String slug = normalizeSlug(request.slug(), name);
        String category = normalizeText(request.category());

        validateUniquenessForCreate(name, slug);

        Tag tag = new Tag();
        tag.id = UUID.randomUUID();
        tag.name = name;
        tag.slug = slug;
        tag.category = category;
        tag.description = normalizeNullableText(request.description());
        tag.createdAt = LocalDateTime.now();
        tag.updatedAt = tag.createdAt;

        tagRepository.persist(tag);

        return TagResponse.from(tag);
    }

    @Transactional
    public TagResponse update(UUID id, UpdateTagRequest request) {
        Tag tag = tagRepository.findByIdOptional(id)
                .orElseThrow(() -> new NotFoundException("Tag not found"));

        String name = normalizeText(request.name());
        String slug = normalizeSlug(request.slug(), name);
        String category = normalizeText(request.category());

        validateUniquenessForUpdate(id, name, slug);

        tag.name = name;
        tag.slug = slug;
        tag.category = category;
        tag.description = normalizeNullableText(request.description());
        tag.updatedAt = LocalDateTime.now();

        return TagResponse.from(tag);
    }

    private void validateUniquenessForCreate(String name, String slug) {
        if (tagRepository.existsByName(name)) {
            throw new BadRequestException("A tag with this name already exists");
        }

        if (tagRepository.existsBySlug(slug)) {
            throw new BadRequestException("A tag with this slug already exists");
        }
    }

    private void validateUniquenessForUpdate(UUID currentTagId, String name, String slug) {
        tagRepository.findByName(name)
                .filter(existing -> !existing.id.equals(currentTagId))
                .ifPresent(existing -> {
                    throw new BadRequestException("A tag with this name already exists");
                });

        tagRepository.findBySlug(slug)
                .filter(existing -> !existing.id.equals(currentTagId))
                .ifPresent(existing -> {
                    throw new BadRequestException("A tag with this slug already exists");
                });
    }

    private String normalizeText(String value) {
        return value == null ? null : value.trim();
    }

    private String normalizeNullableText(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }

    private String normalizeSlug(String requestedSlug, String fallbackName) {
        String source = requestedSlug == null || requestedSlug.isBlank()
                ? fallbackName
                : requestedSlug;

        return slugify(source);
    }

    private String slugify(String value) {
        String normalized = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");

        return normalized
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
    }
}
