UPDATE destinations
SET
    latitude = -8.6500,
    longitude = 115.2167,
    updated_at = NOW()
WHERE slug = 'bali';

DELETE FROM destination_monthly_contexts
WHERE destination_id = (
    SELECT id
    FROM destinations
    WHERE slug = 'bali'
);
