WITH image_seed(slug, image_url, alt_text, position, is_hero) AS (
    VALUES
        -- Lisbonne
        (
            'lisbonne',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/lisbonne/lisbonne-1.jpg',
            'Lisbonne — image 1',
            1,
            true
        ),
        (
            'lisbonne',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/lisbonne/lisbonne-2.jpg',
            'Lisbonne — image 2',
            2,
            false
        ),
        (
            'lisbonne',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/lisbonne/lisbonne-3.jpg',
            'Lisbonne — image 3',
            3,
            false
        ),
        (
            'lisbonne',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/lisbonne/lisbonne-4.jpg',
            'Lisbonne — image 4',
            4,
            false
        ),
        (
            'lisbonne',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/lisbonne/lisbonne-5.jpg',
            'Lisbonne — image 5',
            5,
            false
        ),

        -- Marrakech
        (
            'marrakech',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/marrakech/marrakech-1.jpg',
            'Marrakech — image 1',
            1,
            true
        ),
        (
            'marrakech',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/marrakech/marrakech-2.jpg',
            'Marrakech — image 2',
            2,
            false
        ),
        (
            'marrakech',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/marrakech/marrakech-3.jpg',
            'Marrakech — image 3',
            3,
            false
        ),
        (
            'marrakech',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/marrakech/marrakech-4.jpg',
            'Marrakech — image 4',
            4,
            false
        ),
        (
            'marrakech',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/marrakech/marrakech-5.jpg',
            'Marrakech — image 5',
            5,
            false
        ),

        -- Montréal
        (
            'montreal',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/montreal/montreal-1.jpg',
            'Montréal — image 1',
            1,
            true
        ),
        (
            'montreal',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/montreal/montreal-2.jpg',
            'Montréal — image 2',
            2,
            false
        ),
        (
            'montreal',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/montreal/montreal-3.jpg',
            'Montréal — image 3',
            3,
            false
        ),
        (
            'montreal',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/montreal/montreal-4.jpg',
            'Montréal — image 4',
            4,
            false
        ),
        (
            'montreal',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/montreal/montreal-5.jpg',
            'Montréal — image 5',
            5,
            false
        ),

        -- Reykjavik
        (
            'reykjavik',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/reykjavik/reykjavik-1.jpg',
            'Reykjavik — image 1',
            1,
            true
        ),
        (
            'reykjavik',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/reykjavik/reykjavik-2.jpg',
            'Reykjavik — image 2',
            2,
            false
        ),
        (
            'reykjavik',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/reykjavik/reykjavik-3.jpg',
            'Reykjavik — image 3',
            3,
            false
        ),
        (
            'reykjavik',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/reykjavik/reykjavik-4.jpg',
            'Reykjavik — image 4',
            4,
            false
        ),
        (
            'reykjavik',
            'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/reykjavik/reykjavik-5.jpg',
            'Reykjavik — image 5',
            5,
            false
        )
)
INSERT INTO destination_images (
    destination_id,
    image_url,
    alt_text,
    position,
    is_hero
)
SELECT
    destinations.id,
    image_seed.image_url,
    image_seed.alt_text,
    image_seed.position,
    image_seed.is_hero
FROM image_seed
JOIN destinations
    ON destinations.slug = image_seed.slug
WHERE NOT EXISTS (
    SELECT 1
    FROM destination_images existing
    WHERE existing.image_url = image_seed.image_url
);
