-- Coordinate values are city reference points validated through OpenStreetMap.
-- Their ODbL attribution is exposed on destination detail pages.
ALTER TABLE destinations
    ADD COLUMN coordinates_source_name VARCHAR(160),
    ADD COLUMN coordinates_source_url VARCHAR(2048),
    ADD COLUMN coordinates_verified_on DATE,
    ADD CONSTRAINT ck_destinations_coordinates_source_complete CHECK (
        (coordinates_source_name IS NULL
            AND coordinates_source_url IS NULL
            AND coordinates_verified_on IS NULL)
        OR (
            coordinates_source_name IS NOT NULL
            AND btrim(coordinates_source_name) <> ''
            AND coordinates_source_url IS NOT NULL
            AND coordinates_source_url ~ '^https://[^[:space:]]+$'
            AND coordinates_verified_on IS NOT NULL
        )
    );

COMMENT ON COLUMN destinations.coordinates_source_url IS
    'OpenStreetMap feature supporting the city reference coordinates; data is available under ODbL.';

WITH coordinate_data (
    slug,
    country_code,
    latitude,
    longitude,
    source_url
) AS (
    VALUES
        ('dakar', 'SN', 14.6934250, -17.4479380,
            'https://www.openstreetmap.org/relation/12982139'),
        ('kigali', 'RW', -1.9534357, 30.1140089,
            'https://www.openstreetmap.org/relation/1708283'),
        ('san-jose', 'CR', 9.9327373, -84.0796683,
            'https://www.openstreetmap.org/relation/19827540'),
        ('la-havane', 'CU', 23.1353050, -82.3589631,
            'https://www.openstreetmap.org/node/26396457'),
        ('cusco', 'PE', -13.5170887, -71.9785356,
            'https://www.openstreetmap.org/node/59115290'),
        ('quito', 'EC', -0.2201641, -78.5123274,
            'https://www.openstreetmap.org/node/58950371'),
        ('cartagena', 'CO', 10.4265566, -75.5441671,
            'https://www.openstreetmap.org/relation/1343457'),
        ('melbourne', 'AU', -37.8142454, 144.9631732,
            'https://www.openstreetmap.org/relation/4246124'),
        ('papeete', 'PF', -17.5373835, -149.5659964,
            'https://www.openstreetmap.org/relation/5829526')
)
UPDATE destinations AS d
SET latitude = coordinate_data.latitude,
    longitude = coordinate_data.longitude,
    coordinates_source_name = '© OpenStreetMap contributors (ODbL)',
    coordinates_source_url = coordinate_data.source_url,
    coordinates_verified_on = DATE '2026-12-04',
    updated_at = CURRENT_TIMESTAMP
FROM coordinate_data
WHERE d.slug = coordinate_data.slug
  AND d.country_code = coordinate_data.country_code
  AND d.latitude IS NULL
  AND d.longitude IS NULL;

-- Map MEAE travel-advice zones to the existing serenity scale:
-- normal vigilance -> high, reinforced vigilance -> medium, discouraged -> low.
-- The source is not a crime index; Papeete remains unrated because no comparable
-- city-level official advice was available.
WITH safety_data (slug, country_code, safety_level) AS (
    VALUES
        ('dakar', 'SN', 'medium'),
        ('kigali', 'RW', 'medium'),
        ('san-jose', 'CR', 'medium'),
        ('la-havane', 'CU', 'medium'),
        ('cusco', 'PE', 'medium'),
        ('quito', 'EC', 'medium'),
        ('cartagena', 'CO', 'medium'),
        ('melbourne', 'AU', 'high')
)
UPDATE destinations AS d
SET safety_level = safety_data.safety_level,
    safety_verified_on = DATE '2026-12-04',
    updated_at = CURRENT_TIMESTAMP
FROM safety_data
WHERE d.slug = safety_data.slug
  AND d.country_code = safety_data.country_code
  AND d.safety_source_name = 'France Diplomatie'
  AND d.safety_source_url IS NOT NULL
  AND d.safety_level IS NULL;

ALTER TABLE destination_budget_profiles
    ADD COLUMN geographic_scope VARCHAR(32) NOT NULL DEFAULT 'city',
    ADD CONSTRAINT ck_destination_budget_profiles_geographic_scope CHECK (
        geographic_scope IN ('city', 'country_or_territory')
    );

COMMENT ON COLUMN destination_budget_profiles.geographic_scope IS
    'Geographic scope of the estimate; non-city profiles are display references only and must not affect recommendation scoring.';

WITH national_budget_profile_data (
    slug,
    country_code,
    level,
    typical_daily_cost,
    assumptions,
    source_url,
    position
) AS (
    VALUES
        ('kigali', 'RW', 'low', 18.00,
            'Repère national (Rwanda), non spécifique à Kigali. Estimation par personne et par jour en USD; transport international exclu.',
            'https://www.budgetyourtrip.com/rwanda', 0),
        ('kigali', 'RW', 'medium', 24.00,
            'Repère national (Rwanda), non spécifique à Kigali. Estimation par personne et par jour en USD; transport international exclu.',
            'https://www.budgetyourtrip.com/rwanda', 1),
        ('kigali', 'RW', 'premium', 38.00,
            'Repère national (Rwanda), non spécifique à Kigali. Estimation par personne et par jour en USD; transport international exclu.',
            'https://www.budgetyourtrip.com/rwanda', 3),
        ('papeete', 'PF', 'low', 89.00,
            'Repère territorial (Polynésie française), non spécifique à Papeete. Estimation par personne et par jour en USD; transport international exclu.',
            'https://www.budgetyourtrip.com/french-polynesia', 0),
        ('papeete', 'PF', 'medium', 204.00,
            'Repère territorial (Polynésie française), non spécifique à Papeete. Estimation par personne et par jour en USD; transport international exclu.',
            'https://www.budgetyourtrip.com/french-polynesia', 1),
        ('papeete', 'PF', 'premium', 390.00,
            'Repère territorial (Polynésie française), non spécifique à Papeete. Estimation par personne et par jour en USD; transport international exclu.',
            'https://www.budgetyourtrip.com/french-polynesia', 3)
)
INSERT INTO destination_budget_profiles (
    id,
    destination_id,
    level,
    min_daily_cost,
    typical_daily_cost,
    max_daily_cost,
    currency_code,
    assumptions,
    source_name,
    source_url,
    verified_on,
    position,
    geographic_scope,
    created_at,
    updated_at
)
SELECT
    gen_random_uuid(),
    d.id,
    budget_data.level,
    NULL,
    budget_data.typical_daily_cost,
    NULL,
    'USD',
    budget_data.assumptions,
    'BudgetYourTrip',
    budget_data.source_url,
    DATE '2026-12-04',
    budget_data.position,
    'country_or_territory',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM national_budget_profile_data AS budget_data
JOIN destinations AS d
    ON d.slug = budget_data.slug
   AND d.country_code = budget_data.country_code
ON CONFLICT (destination_id, level) DO NOTHING;

WITH destination_scores AS (
    SELECT
        d.id,
        (
            CASE WHEN NULLIF(btrim(d.canonical_name), '') IS NOT NULL THEN 7 ELSE 0 END
            + CASE WHEN NULLIF(btrim(d.slug), '') IS NOT NULL THEN 5 ELSE 0 END
            + CASE
                WHEN NULLIF(btrim(d.country_code), '') IS NOT NULL
                    OR NULLIF(btrim(d.country_name), '') IS NOT NULL
                THEN 5 ELSE 0
            END
            + CASE WHEN NULLIF(btrim(d.continent), '') IS NOT NULL THEN 3 ELSE 0 END
            + CASE
                WHEN NULLIF(btrim(d.description), '') IS NOT NULL
                THEN CASE WHEN length(btrim(d.description)) >= 300 THEN 15 ELSE 8 END
                ELSE 0
            END
            + CASE WHEN NULLIF(btrim(d.short_tagline), '') IS NOT NULL THEN 5 ELSE 0 END
            + CASE WHEN d.latitude IS NOT NULL AND d.longitude IS NOT NULL THEN 5 ELSE 0 END
            + CASE
                WHEN d.average_daily_cost IS NOT NULL
                    OR NULLIF(btrim(d.budget_level), '') IS NOT NULL
                THEN 5 ELSE 0
            END
            + CASE WHEN NULLIF(btrim(d.best_period), '') IS NOT NULL THEN 5 ELSE 0 END
            + CASE
                WHEN NULLIF(btrim(d.primary_language), '') IS NOT NULL
                    OR NULLIF(btrim(d.spoken_languages), '') IS NOT NULL
                THEN 5 ELSE 0
            END
            + CASE
                WHEN NULLIF(btrim(d.currency_code), '') IS NOT NULL
                    AND NULLIF(btrim(d.time_zone), '') IS NOT NULL
                THEN 5 ELSE 0
            END
            + CASE
                WHEN NULLIF(btrim(d.safety_level), '') IS NOT NULL
                    AND NULLIF(btrim(d.english_proficiency), '') IS NOT NULL
                THEN 5 ELSE 0
            END
            + CASE WHEN d.visa_required_for_fr IS NOT NULL THEN 4 ELSE 0 END
            + CASE WHEN NULLIF(btrim(d.visa_info), '') IS NOT NULL THEN 6 ELSE 0 END
            + CASE
                WHEN tag_counts.tag_count >= 5 THEN 20
                WHEN tag_counts.tag_count >= 3 THEN 15
                WHEN tag_counts.tag_count >= 1 THEN 8
                ELSE 0
            END
        ) AS score
    FROM destinations AS d
    CROSS JOIN LATERAL (
        SELECT COUNT(*) AS tag_count
        FROM destination_tags AS dt
        WHERE dt.destination_id = d.id
    ) AS tag_counts
    WHERE d.slug IN (
        'dakar', 'kigali', 'san-jose', 'la-havane', 'cusco',
        'quito', 'cartagena', 'melbourne', 'papeete'
    )
)
UPDATE destinations AS d
SET data_quality_score = LEAST(destination_scores.score, 100),
    updated_at = CURRENT_TIMESTAMP
FROM destination_scores
WHERE d.id = destination_scores.id;
