WITH budget_seed(
    destination_slug,
    level,
    min_daily_cost,
    typical_daily_cost,
    max_daily_cost,
    currency_code,
    assumptions,
    position
) AS (
    VALUES
    -- Lisbonne
    (
        'lisbonne',
        'low',
        45,
        65,
        85,
        'EUR',
        'Hébergement simple ou chambre économique, repas locaux, transports publics, visites principalement gratuites ou peu coûteuses.',
        1
    ),
    (
        'lisbonne',
        'medium',
        80,
        115,
        150,
        'EUR',
        'Hôtel ou appartement confortable, restaurants variés, transports publics et quelques activités payantes.',
        2
    ),
    (
        'lisbonne',
        'high',
        150,
        220,
        320,
        'EUR',
        'Hébergement bien placé ou boutique-hôtel, restaurants plus qualitatifs, expériences guidées et marge de confort.',
        3
    ),
    (
        'lisbonne',
        'premium',
        300,
        450,
        650,
        'EUR',
        'Hôtel haut de gamme, restaurants premium, transferts privés et expériences personnalisées.',
        4
    ),

    -- Kyoto
    (
        'kyoto',
        'low',
        9000,
        12000,
        16000,
        'JPY',
        'Guesthouse ou hébergement simple, repas abordables, transports publics, temples et visites sélectionnées.',
        1
    ),
    (
        'kyoto',
        'medium',
        15000,
        22000,
        30000,
        'JPY',
        'Hôtel confortable, restaurants variés, transports locaux et plusieurs visites culturelles payantes.',
        2
    ),
    (
        'kyoto',
        'high',
        30000,
        45000,
        65000,
        'JPY',
        'Hébergement supérieur, restaurants plus soignés, expériences culturelles guidées et rythme plus confortable.',
        3
    ),
    (
        'kyoto',
        'premium',
        65000,
        90000,
        130000,
        'JPY',
        'Ryokan ou hôtel haut de gamme, expériences privées, repas gastronomiques et forte marge de confort.',
        4
    ),

    -- Marrakech
    (
        'marrakech',
        'low',
        350,
        600,
        750,
        'MAD',
        'Logement simple, repas locaux, déplacements limités, visites peu coûteuses et négociation attentive dans la médina.',
        1
    ),
    (
        'marrakech',
        'medium',
        800,
        1200,
        1600,
        'MAD',
        'Riad confortable, restaurants variés, visites payantes, taxis ponctuels et marge pour quelques expériences.',
        2
    ),
    (
        'marrakech',
        'high',
        1600,
        2400,
        3500,
        'MAD',
        'Riad haut de gamme ou hôtel confortable, restaurants qualitatifs, excursions organisées et rythme plus fluide.',
        3
    ),
    (
        'marrakech',
        'premium',
        3500,
        5500,
        9000,
        'MAD',
        'Hôtel ou riad premium, table haut de gamme, chauffeur ou transferts privés, excursions personnalisées et spa.',
        4
    ),

    -- Reykjavik
    (
        'reykjavik',
        'low',
        18000,
        24000,
        32000,
        'ISK',
        'Hébergement simple, repas économiques ou courses, transports limités, activités gratuites ou très sélectives.',
        1
    ),
    (
        'reykjavik',
        'medium',
        32000,
        45000,
        60000,
        'ISK',
        'Hôtel confortable, quelques restaurants, excursions choisies et budget adapté au coût élevé de l’Islande.',
        2
    ),
    (
        'reykjavik',
        'high',
        60000,
        85000,
        120000,
        'ISK',
        'Hébergement supérieur, restaurants qualitatifs, plusieurs excursions guidées et meilleure flexibilité logistique.',
        3
    ),
    (
        'reykjavik',
        'premium',
        120000,
        180000,
        260000,
        'ISK',
        'Hôtel haut de gamme, excursions privées ou premium, restaurants créatifs, transferts et forte marge de confort.',
        4
    ),

    -- Montréal
    (
        'montreal',
        'low',
        80,
        110,
        140,
        'CAD',
        'Hébergement simple, repas abordables, transports publics, activités gratuites ou peu coûteuses.',
        1
    ),
    (
        'montreal',
        'medium',
        130,
        180,
        240,
        'CAD',
        'Hôtel ou appartement confortable, restaurants variés, transports publics et plusieurs sorties ou visites.',
        2
    ),
    (
        'montreal',
        'high',
        240,
        340,
        480,
        'CAD',
        'Hébergement supérieur, restaurants plus qualitatifs, expériences culturelles et forte flexibilité sur place.',
        3
    ),
    (
        'montreal',
        'premium',
        480,
        700,
        1000,
        'CAD',
        'Hôtel haut de gamme, restaurants premium, expériences privées ou événementielles et confort maximal.',
        4
    )
)
INSERT INTO destination_budget_profiles (
    id,
    destination_id,
    level,
    min_daily_cost,
    typical_daily_cost,
    max_daily_cost,
    currency_code,
    assumptions,
    position,
    created_at,
    updated_at
)
SELECT
    gen_random_uuid(),
    d.id,
    budget_seed.level,
    budget_seed.min_daily_cost,
    budget_seed.typical_daily_cost,
    budget_seed.max_daily_cost,
    budget_seed.currency_code,
    budget_seed.assumptions,
    budget_seed.position,
    now(),
    now()
FROM budget_seed
JOIN destinations d ON d.slug = budget_seed.destination_slug
ON CONFLICT (destination_id, level) DO UPDATE
SET
    min_daily_cost = EXCLUDED.min_daily_cost,
    typical_daily_cost = EXCLUDED.typical_daily_cost,
    max_daily_cost = EXCLUDED.max_daily_cost,
    currency_code = EXCLUDED.currency_code,
    assumptions = EXCLUDED.assumptions,
    position = EXCLUDED.position,
    updated_at = now();
