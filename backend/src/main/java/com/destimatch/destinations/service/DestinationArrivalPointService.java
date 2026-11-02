package com.destimatch.destinations.service;

import com.destimatch.destinations.domain.DestinationArrivalPoint;
import com.destimatch.destinations.persistence.DestinationArrivalPointRepository;
import jakarta.enterprise.context.ApplicationScoped;
import java.net.URI;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@ApplicationScoped
public class DestinationArrivalPointService {
    private static final Set<String> KINDS = Set.of("airport", "train_station", "port");
    private final DestinationArrivalPointRepository repository;
    public DestinationArrivalPointService(DestinationArrivalPointRepository repository) {
        this.repository = repository;
    }
    public List<DestinationArrivalPoint> listPublished(UUID destinationId) {
        return repository.listPublishedByDestinationId(destinationId).stream()
                .filter(DestinationArrivalPointService::isPublishable).toList();
    }
    static boolean isPublishable(DestinationArrivalPoint point) {
        return point != null && Boolean.TRUE.equals(point.published)
                && point.kind != null && KINDS.contains(point.kind)
                && hasText(point.name) && hasText(point.sourceName)
                && point.verifiedOn != null && safeSourceUrl(point.sourceUrl);
    }
    private static boolean hasText(String text) { return text != null && !text.isBlank(); }
    static boolean safeSourceUrl(String value) {
        if (!hasText(value)) return false;
        try {
            URI uri = URI.create(value.trim());
            return "https".equalsIgnoreCase(uri.getScheme())
                    && uri.getHost() != null && uri.getUserInfo() == null;
        } catch (IllegalArgumentException exception) { return false; }
        // URL safety is not proof of official status: editorial verification is required.
    }
}
