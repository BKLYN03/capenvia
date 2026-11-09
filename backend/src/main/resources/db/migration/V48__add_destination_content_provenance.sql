ALTER TABLE destination_budget_profiles
    ADD COLUMN source_name VARCHAR(160),
    ADD COLUMN source_url VARCHAR(2048),
    ADD COLUMN verified_on DATE,
    ADD CONSTRAINT ck_destination_budget_profiles_source_complete CHECK (
        (source_name IS NULL AND source_url IS NULL AND verified_on IS NULL)
        OR (
            source_name IS NOT NULL
            AND btrim(source_name) <> ''
            AND source_url IS NOT NULL
            AND source_url ~ '^https://[^[:space:]]+$'
            AND verified_on IS NOT NULL
        )
    );

ALTER TABLE destination_highlights
    ADD COLUMN source_name VARCHAR(160),
    ADD COLUMN source_url VARCHAR(2048),
    ADD COLUMN verified_on DATE,
    ADD CONSTRAINT ck_destination_highlights_source_complete CHECK (
        (source_name IS NULL AND source_url IS NULL AND verified_on IS NULL)
        OR (
            source_name IS NOT NULL
            AND btrim(source_name) <> ''
            AND source_url IS NOT NULL
            AND source_url ~ '^https://[^[:space:]]+$'
            AND verified_on IS NOT NULL
        )
    );

COMMENT ON COLUMN destination_budget_profiles.source_name IS
    'Publisher or organization behind the evidence for this budget profile.';
COMMENT ON COLUMN destination_budget_profiles.source_url IS
    'HTTPS URL supporting this budget profile; nullable for legacy data not yet verified.';
COMMENT ON COLUMN destination_budget_profiles.verified_on IS
    'Date this budget evidence was last checked; never inferred for legacy data.';
COMMENT ON COLUMN destination_highlights.source_name IS
    'Publisher or organization supporting the factual content of this highlight.';
COMMENT ON COLUMN destination_highlights.source_url IS
    'HTTPS URL supporting this highlight; nullable for legacy data not yet verified.';
COMMENT ON COLUMN destination_highlights.verified_on IS
    'Date this highlight content was last checked; never inferred for legacy data.';
