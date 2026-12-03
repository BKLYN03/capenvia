-- Sources re-verifiees le 2026-12-03.
--
-- Complements: currency/time zone and directly sourced airport arrival points.
-- No budgets, visa advice, safety ratings, entrance prices, or coordinates are
-- added. The current model does not expose provenance for those destination
-- fields, and legal or pricing information can become stale.
--
-- Currency codes follow ISO 4217:
-- https://www.iso.org/iso-4217-currency-codes.html
-- Time-zone identifiers follow the IANA Time Zone Database:
-- https://www.iana.org/time-zones

DO $$
DECLARE
    found_count INTEGER;
BEGIN
    SELECT COUNT(*)
    INTO found_count
    FROM destinations d
    JOIN (
        VALUES
            ('dakar', 'SN'),
            ('kigali', 'RW'),
            ('san-jose', 'CR'),
            ('la-havane', 'CU'),
            ('cusco', 'PE'),
            ('quito', 'EC'),
            ('cartagena', 'CO'),
            ('melbourne', 'AU'),
            ('papeete', 'PF')
    ) AS expected(slug, country_code)
        ON d.slug = expected.slug
       AND d.country_code = expected.country_code;

    IF found_count <> 9 THEN
        RAISE EXCEPTION
            'V51: the nine expected destinations are missing or have incorrect country codes; verify V50.';
    END IF;
END;
$$;

WITH city_data(slug, country_code, currency_code, time_zone) AS (
    VALUES
        ('dakar',     'SN', 'XOF', 'Africa/Dakar'),
        ('kigali',    'RW', 'RWF', 'Africa/Kigali'),
        ('san-jose',  'CR', 'CRC', 'America/Costa_Rica'),
        ('la-havane', 'CU', 'CUP', 'America/Havana'),
        ('cusco',     'PE', 'PEN', 'America/Lima'),
        ('quito',     'EC', 'USD', 'America/Guayaquil'),
        ('cartagena', 'CO', 'COP', 'America/Bogota'),
        ('melbourne', 'AU', 'AUD', 'Australia/Melbourne'),
        ('papeete',   'PF', 'XPF', 'Pacific/Tahiti')
)
UPDATE destinations AS d
SET currency_code = COALESCE(d.currency_code, city_data.currency_code),
    time_zone = COALESCE(d.time_zone, city_data.time_zone),
    updated_at = CURRENT_TIMESTAMP
FROM city_data
WHERE d.slug = city_data.slug
  AND d.country_code = city_data.country_code
  AND (d.currency_code IS NULL OR d.time_zone IS NULL);

WITH airport_data (
    slug,
    country_code,
    name,
    access_note,
    source_name,
    source_url
) AS (
    VALUES
        (
            'dakar',
            'SN',
            'Aéroport international Blaise-Diagne',
            'L’aéroport indique des navettes express entre Dakar et AIBD. Vérifiez les horaires et conditions actuels auprès des opérateurs avant le trajet.',
            'AIBD SA',
            'https://aibd.sn/ufaq/comment-rejoindre-aibd-depuis-dakar'
        ),
        (
            'kigali',
            'RW',
            'Aéroport international de Kigali',
            'L’aéroport est situé à Kanombe, à environ 10 km du centre. La source mentionne taxis officiels, applications de transport et bus sur la route de l’aéroport; vérifiez le service disponible pour votre date.',
            'RwandAir',
            'https://www.rwandair.com/destinations/kigali'
        ),
        (
            'la-havane',
            'CU',
            'Aéroport international José-Martí',
            'L’aéroport principal de La Havane se trouve à environ 20 km du centre-ville. Vérifiez votre terminal et les options de transfert avant le départ.',
            'Cuba Travel',
            'https://www.cuba.travel/en/wheretogo/havana/usefulinformation/howtoget'
        ),
        (
            'cartagena',
            'CO',
            'Aéroport international Rafael-Núñez',
            'L’aéroport indique deux stations de taxis autorisées, aux sorties nationale et internationale. Utilisez ces stations pour vos transferts vers la ville.',
            'Aéroport de Cartagena',
            'https://aeropuertocartagena.com.co/en/transporte/'
        ),
        (
            'papeete',
            'PF',
            'Aéroport international de Tahiti-Faa’a',
            'L’aéroport international est situé à Faa’a, sur l’île de Tahiti; il est distinct de la gare maritime de Papeete.',
            'Tahiti Tourisme',
            'https://tahititourisme.pf/en-pf/activities/so-much-to-do/airport-of-tahiti-faaa-faaa-en-en-pf-3349696'
        )
)
INSERT INTO destination_arrival_points (
    id,
    destination_id,
    kind,
    name,
    access_note,
    source_name,
    source_url,
    verified_on,
    published,
    position
)
SELECT
    gen_random_uuid(),
    d.id,
    'airport',
    airport_data.name,
    airport_data.access_note,
    airport_data.source_name,
    airport_data.source_url,
    DATE '2026-12-03',
    TRUE,
    0
FROM airport_data
JOIN destinations AS d
    ON d.slug = airport_data.slug
   AND d.country_code = airport_data.country_code
WHERE NOT EXISTS (
    SELECT 1
    FROM destination_arrival_points AS existing
    WHERE existing.destination_id = d.id
      AND existing.kind = 'airport'
);
