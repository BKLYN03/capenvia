CREATE TABLE destination_highlights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,

    name VARCHAR(160) NOT NULL,
    type VARCHAR(80),
    short_description TEXT,

    image_url TEXT,
    image_alt TEXT,
    credit_label VARCHAR(255),
    credit_url TEXT,

    best_for_tags TEXT,
    cost_level VARCHAR(50),
    visit_duration VARCHAR(120),

    position INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX idx_destination_highlights_destination_id
ON destination_highlights(destination_id);

CREATE INDEX idx_destination_highlights_destination_position
ON destination_highlights(destination_id, position);

CREATE UNIQUE INDEX ux_destination_highlights_destination_name
ON destination_highlights(destination_id, name);
