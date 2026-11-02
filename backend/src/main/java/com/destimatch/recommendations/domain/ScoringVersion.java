package com.destimatch.recommendations.domain;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "scoring_versions")
public class ScoringVersion extends PanacheEntityBase {

    public static final UUID DEPARTURE_CITY_ORIGIN_VERSION_ID =
            UUID.fromString("8a752b21-5a8c-4e46-bd67-9d9cfc51ad71");

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    public boolean usesDepartureCityOrigin() {
        return DEPARTURE_CITY_ORIGIN_VERSION_ID.equals(id);
    }
}
