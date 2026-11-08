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

    public static final UUID SUNSHINE_INDEPENDENCE_VERSION_ID =
            UUID.fromString("87831324-4592-4d57-9b4d-5914d933444d");

    public static final UUID BUDGET_GASTRONOMY_SEPARATION_VERSION_ID =
            UUID.fromString("e3259745-9266-4f6b-a32d-4e523b1dbbc1");

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    public boolean usesDepartureCityOrigin() {
        return DEPARTURE_CITY_ORIGIN_VERSION_ID.equals(id)
                || SUNSHINE_INDEPENDENCE_VERSION_ID.equals(id)
                || BUDGET_GASTRONOMY_SEPARATION_VERSION_ID.equals(id);
    }
}
