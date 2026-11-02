WITH ranked_destination_images AS (
    SELECT
        di.destination_id,
        di.image_url,
        ROW_NUMBER() OVER (
            PARTITION BY di.destination_id
            ORDER BY
                di.is_hero DESC,
                di.position ASC,
                di.id ASC
        ) AS image_rank
    FROM destination_images di
    WHERE di.image_url IS NOT NULL
      AND di.image_url <> ''
)
UPDATE destinations d
SET hero_image_url = rdi.image_url
FROM ranked_destination_images rdi
WHERE d.id = rdi.destination_id
  AND rdi.image_rank = 1
  AND (d.hero_image_url IS NULL OR d.hero_image_url = '');
