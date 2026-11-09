ALTER TABLE destinations
    ADD COLUMN source_name VARCHAR(160),
    ADD COLUMN source_url VARCHAR(2048),
    ADD COLUMN verified_on DATE,
    ADD CONSTRAINT ck_destinations_source_complete CHECK (
        (source_name IS NULL AND source_url IS NULL AND verified_on IS NULL)
        OR (
            source_name IS NOT NULL
            AND btrim(source_name) <> ''
            AND source_url IS NOT NULL
            AND source_url ~ '^https://[^[:space:]]+$'
            AND verified_on IS NOT NULL
        )
    );

COMMENT ON COLUMN destinations.source_name IS
    'Publisher or organization supporting the destination description.';
COMMENT ON COLUMN destinations.source_url IS
    'HTTPS URL supporting the destination description; nullable for legacy data not yet verified.';
COMMENT ON COLUMN destinations.verified_on IS
    'Date this destination description was last checked; never inferred for legacy data.';
