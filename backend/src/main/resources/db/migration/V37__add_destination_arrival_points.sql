-- Structure only. No airport, station, port, source or verification date is invented.
CREATE TABLE destination_arrival_points (
    id UUID PRIMARY KEY,
    destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    kind VARCHAR(30) NOT NULL CHECK (kind IN ('airport', 'train_station', 'port')),
    name VARCHAR(160) NOT NULL CHECK (btrim(name) <> ''),
    code VARCHAR(30),
    access_note TEXT,
    source_name VARCHAR(160) NOT NULL CHECK (btrim(source_name) <> ''),
    source_url VARCHAR(2048) NOT NULL CHECK (source_url ~ '^https://[^[:space:]]+$'),
    verified_on DATE NOT NULL,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    position INTEGER NOT NULL DEFAULT 0 CHECK (position >= 0),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_destination_arrival_points_public
    ON destination_arrival_points (destination_id, position, name, id)
    WHERE published = TRUE;
COMMENT ON TABLE destination_arrival_points IS
    'Editorial arrival points; not a route, service availability, price or scoring input.';
