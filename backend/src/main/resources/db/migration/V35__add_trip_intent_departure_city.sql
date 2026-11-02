ALTER TABLE trip_intents
    ADD COLUMN departure_city_geoname_id BIGINT,
    ADD COLUMN departure_city_name VARCHAR(200),
    ADD COLUMN departure_city_region_name VARCHAR(200),
    ADD COLUMN departure_city_latitude DOUBLE PRECISION,
    ADD COLUMN departure_city_longitude DOUBLE PRECISION;

ALTER TABLE trip_intents ADD CONSTRAINT ck_trip_intents_departure_city
CHECK (
    (
        departure_city_geoname_id IS NULL
        AND departure_city_name IS NULL
        AND departure_city_region_name IS NULL
        AND departure_city_latitude IS NULL
        AND departure_city_longitude IS NULL
    ) OR (
        departure_city_geoname_id IS NOT NULL
        AND departure_city_geoname_id BETWEEN 1 AND 9007199254740991
        AND departure_city_name IS NOT NULL
        AND length(btrim(departure_city_name)) > 0
        AND departure_country_code IS NOT NULL
        AND departure_country_code ~ '^[A-Z]{2}$'
        AND departure_city_latitude IS NOT NULL
        AND departure_city_latitude BETWEEN -90 AND 90
        AND departure_city_longitude IS NOT NULL
        AND departure_city_longitude BETWEEN -180 AND 180
    )
);
