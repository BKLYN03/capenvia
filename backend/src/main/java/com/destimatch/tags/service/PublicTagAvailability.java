package com.destimatch.tags.service;

/** Temporary reservation until mountain coverage and scoring are ready for release. */
public final class PublicTagAvailability {
    private PublicTagAvailability() {}

    public static boolean isSelectable(String slug) {
        return slug == null || !"montagne".equalsIgnoreCase(slug.trim());
    }
}
