ALTER TABLE destination_monthly_contexts
    ADD COLUMN climate_avg_temp_c NUMERIC(5, 2),
    ADD COLUMN climate_min_temp_c NUMERIC(5, 2),
    ADD COLUMN climate_max_temp_c NUMERIC(5, 2),
    ADD COLUMN climate_precipitation_mm NUMERIC(8, 2),
    ADD COLUMN climate_source VARCHAR(64),
    ADD COLUMN crowd_level VARCHAR(16),
    ADD COLUMN safety_level VARCHAR(16),
    ADD COLUMN safety_advisory_text TEXT,
    ADD COLUMN safety_source VARCHAR(64),
    ADD COLUMN cost_index NUMERIC(6, 2),
    ADD COLUMN cost_currency VARCHAR(8),
    ADD COLUMN cost_source VARCHAR(64);

ALTER TABLE destination_monthly_contexts
    ADD CONSTRAINT chk_destination_monthly_contexts_crowd_level
        CHECK (crowd_level IS NULL OR crowd_level IN ('low', 'medium', 'high')),
    ADD CONSTRAINT chk_destination_monthly_contexts_safety_level
        CHECK (safety_level IS NULL OR safety_level IN ('safe', 'caution', 'avoid')),
    ADD CONSTRAINT chk_destination_monthly_contexts_climate_precipitation
        CHECK (climate_precipitation_mm IS NULL OR climate_precipitation_mm >= 0),
    ADD CONSTRAINT chk_destination_monthly_contexts_cost_index
        CHECK (cost_index IS NULL OR cost_index >= 0);
