CREATE TABLE destination_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,

    image_url TEXT NOT NULL,
    alt_text TEXT,
    credit_label VARCHAR(255),
    credit_url TEXT,

    position INTEGER NOT NULL DEFAULT 0,
    is_hero BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX idx_destination_images_destination_id
ON destination_images(destination_id);

CREATE INDEX idx_destination_images_destination_position
ON destination_images(destination_id, position);
