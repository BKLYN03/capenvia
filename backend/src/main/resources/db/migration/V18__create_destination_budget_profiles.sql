CREATE TABLE destination_budget_profiles (
    id UUID PRIMARY KEY,
    destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    level VARCHAR(50) NOT NULL,
    min_daily_cost NUMERIC(10, 2),
    typical_daily_cost NUMERIC(10, 2),
    max_daily_cost NUMERIC(10, 2),
    currency_code VARCHAR(3) NOT NULL,
    assumptions TEXT,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX idx_destination_budget_profiles_destination_id
    ON destination_budget_profiles(destination_id);

CREATE UNIQUE INDEX ux_destination_budget_profiles_destination_level
    ON destination_budget_profiles(destination_id, level);
