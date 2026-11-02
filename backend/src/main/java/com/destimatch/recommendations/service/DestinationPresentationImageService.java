package com.destimatch.recommendations.service;

import com.destimatch.destinations.domain.Destination;
import com.destimatch.recommendations.api.dto.response.RecommendationResponse.PresentationImage;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import java.net.URI;
import java.util.*;

@ApplicationScoped
public class DestinationPresentationImageService {
    private final EntityManager entityManager;

    public DestinationPresentationImageService(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public Map<UUID, PresentationImage> load(List<Destination> destinations) {
        var ids = destinations.stream().filter(Objects::nonNull)
                .filter(d -> Boolean.TRUE.equals(d.published) && d.id != null)
                .map(d -> d.id).distinct().toList();
        if (ids.isEmpty()) return Map.of();
        // Scalar projection: no lazy destination traversal and no query per result.
        var rows = entityManager.createQuery("""
                select i.destination.id, i.imageUrl, i.altText, i.creditLabel,
                       i.creditUrl, i.position, i.id
                from DestinationImage i where i.destination.id in :ids
                and i.destination.published = true
                """, Object[].class).setParameter("ids", ids).getResultList();
        var candidates = rows.stream().map(row -> new Candidate(
                (UUID) row[0], (String) row[1], (String) row[2], (String) row[3],
                (String) row[4], (Integer) row[5], (UUID) row[6])).toList();
        return select(destinations, candidates);
    }

    record Candidate(UUID destinationId, String url, String alt, String credit,
                     String creditUrl, Integer position, UUID id) {}

    static Map<UUID, PresentationImage> select(List<Destination> destinations,
                                               List<Candidate> candidates) {
        var allowed = new LinkedHashMap<UUID, Destination>();
        for (var d : destinations) {
            if (d != null && d.id != null && Boolean.TRUE.equals(d.published))
                allowed.putIfAbsent(d.id, d);
        }
        var selected = new LinkedHashMap<UUID, PresentationImage>();
        // Same position-first convention as the detail carousel; UUID breaks ties.
        candidates.stream().filter(Objects::nonNull).sorted(Comparator
                .comparingInt((Candidate c) -> c.position() == null ? 0 : c.position())
                .thenComparing(c -> c.id() == null ? "" : c.id().toString()))
                .forEach(c -> {
                    var d = allowed.get(c.destinationId());
                    String url = imageUrl(c.url());
                    if (d == null || url == null || selected.containsKey(d.id)) return;
                    selected.put(d.id, new PresentationImage(url,
                            text(c.alt()) == null ? "Vue de " + d.canonicalName : text(c.alt()),
                            text(c.credit()), https(c.creditUrl())));
                });
        for (var d : allowed.values()) {
            String url = imageUrl(d.heroImageUrl);
            if (!selected.containsKey(d.id) && url != null)
                selected.put(d.id, new PresentationImage(url,
                        "Vue de " + d.canonicalName, null, null));
        }
        return Map.copyOf(selected);
    }

    private static String text(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static String imageUrl(String value) {
        String s = text(value);
        if (s == null || s.chars().anyMatch(c -> Character.isWhitespace(c)
                || Character.isISOControl(c)) || s.contains("\\")) return null;
        if (s.startsWith("/") && !s.startsWith("//")) return s;
        return https(s);
    }

    private static String https(String value) {
        String s = text(value);
        if (s == null || s.contains("\\")) return null;
        try {
            URI uri = URI.create(s);
            return "https".equalsIgnoreCase(uri.getScheme()) && uri.getHost() != null
                    && uri.getUserInfo() == null ? s : null;
        } catch (IllegalArgumentException ignored) {
            return null;
        }
    }
}
