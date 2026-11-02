ALTER TABLE destination_highlights
    ADD COLUMN latitude DOUBLE PRECISION,
    ADD COLUMN longitude DOUBLE PRECISION,
    ADD CONSTRAINT ck_destination_highlights_coordinates CHECK (
        (latitude IS NULL AND longitude IS NULL)
        OR (
            latitude IS NOT NULL
            AND longitude IS NOT NULL
            AND latitude BETWEEN -90 AND 90
            AND longitude BETWEEN -180 AND 180
        )
    );

-- Repères géographiques, pas des coordonnées d'entrée ou d'itinéraire.
-- https://en.wikipedia.org/wiki/Jemaa_el-Fnaa
-- https://fr.wikipedia.org/wiki/Jardin_Majorelle
-- https://en.wikipedia.org/wiki/Bahia_Palace
-- « Médina et souks » désigne une zone : aucune position ponctuelle supposée.
WITH locations (destination_slug, highlight_name, latitude, longitude) AS (
    VALUES
        ('marrakech', 'Jemaa el-Fna', 31.62583::DOUBLE PRECISION, -7.98944::DOUBLE PRECISION),
        ('marrakech', 'Jardin Majorelle', 31.64139::DOUBLE PRECISION, -8.00306::DOUBLE PRECISION),
        ('marrakech', 'Palais Bahia', 31.62159::DOUBLE PRECISION, -7.98223::DOUBLE PRECISION)
)
UPDATE destination_highlights AS highlight
SET latitude = location.latitude,
    longitude = location.longitude,
    updated_at = now()
    FROM destinations AS destination, locations AS location
WHERE highlight.destination_id = destination.id
  AND destination.slug = location.destination_slug
  AND highlight.name = location.highlight_name
  AND highlight.latitude IS NULL
  AND highlight.longitude IS NULL;
