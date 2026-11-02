package com.destimatch.context.service;

import com.destimatch.context.domain.MonthlyContext;
import com.destimatch.context.persistence.MonthlyContextRepository;
import com.destimatch.destinations.domain.Destination;
import com.destimatch.destinations.persistence.DestinationRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.ws.rs.NotFoundException;

import java.util.List;

@ApplicationScoped
public class MonthlyContextService {

    private final DestinationRepository destinationRepository;
    private final MonthlyContextRepository monthlyContextRepository;

    public MonthlyContextService(
            DestinationRepository destinationRepository,
            MonthlyContextRepository monthlyContextRepository
    ) {
        this.destinationRepository = destinationRepository;
        this.monthlyContextRepository = monthlyContextRepository;
    }

    public List<MonthlyContext> listByDestinationSlug(String slug) {
        Destination destination = destinationRepository.findPublishedBySlug(slug)
                .orElseThrow(() -> new NotFoundException("Published destination not found: " + slug));

        return monthlyContextRepository.listByDestinationId(destination.id);
    }
}
