INSERT INTO destination_images (
    destination_id,
    image_url,
    alt_text,
    position,
    is_hero
)
SELECT
    id,
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/kyoto/kyoto-1.jpg',
    'Kyoto — image 1',
    1,
    true
FROM destinations
WHERE slug = 'kyoto';

INSERT INTO destination_images (
    destination_id,
    image_url,
    alt_text,
    position,
    is_hero
)
SELECT
    id,
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/kyoto/kyoto-2.jpg',
    'Kyoto — image 2',
    2,
    false
FROM destinations
WHERE slug = 'kyoto';

INSERT INTO destination_images (
    destination_id,
    image_url,
    alt_text,
    position,
    is_hero
)
SELECT
    id,
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/kyoto/kyoto-3.jpg',
    'Kyoto — image 3',
    3,
    false
FROM destinations
WHERE slug = 'kyoto';

INSERT INTO destination_images (
    destination_id,
    image_url,
    alt_text,
    position,
    is_hero
)
SELECT
    id,
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/kyoto/kyoto-4.jpg',
    'Kyoto — image 4',
    4,
    false
FROM destinations
WHERE slug = 'kyoto';

INSERT INTO destination_images (
    destination_id,
    image_url,
    alt_text,
    position,
    is_hero
)
SELECT
    id,
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/kyoto/kyoto-5.jpg',
    'Kyoto — image 5',
    5,
    false
FROM destinations
WHERE slug = 'kyoto';
