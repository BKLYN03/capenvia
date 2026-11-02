-- =========================================================================
-- V23__seed_expanded_destinations.sql
-- Expansion contrôlée de la base destinations DestiMatch.
--
-- Bloc A :
-- - 20 nouvelles destinations publiées
-- - tags de matching
-- - 5 images Supabase Storage par destination
-- =========================================================================

-- -------------------------------------------------------------------------
-- 1. Destinations
-- -------------------------------------------------------------------------

INSERT INTO destinations (
    canonical_name,
    slug,
    country_code,
    country_name,
    city,
    continent,
    latitude,
    longitude,
    average_daily_cost,
    budget_level,
    description,
    published,
    short_tagline,
    hero_image_url,
    best_period,
    primary_language,
    spoken_languages,
    currency_code,
    time_zone,
    safety_level,
    english_proficiency,
    visa_required_for_fr,
    visa_info,
    data_quality_score
)
VALUES
(
    'Porto',
    'porto',
    'PT',
    'Portugal',
    'Porto',
    'Europe',
    41.1579,
    -8.6291,
    70,
    'medium',
    'Porto est une ville compacte, lumineuse et profondément attachante, posée sur les rives du Douro. Ses façades colorées, ses azulejos, ses ponts métalliques et ses caves historiques composent une destination facile à aimer. On y vient pour marcher, goûter, regarder le fleuve changer de couleur et profiter d''une ambiance plus douce que dans les grandes capitales européennes.',
    true,
    'Ruelles en pente, azulejos bleus et couchers de soleil sur le Douro.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/porto/porto-1.jpg',
    'Avril à juin, septembre à octobre',
    'Portugais',
    'Portugais, anglais dans les zones touristiques',
    'EUR',
    'Europe/Lisbon',
    'high',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français. Carte nationale d’identité ou passeport en cours de validité suffisant.',
    92
),
(
    'Séville',
    'seville',
    'ES',
    'Espagne',
    'Séville',
    'Europe',
    37.3891,
    -5.9845,
    75,
    'medium',
    'Séville concentre l''Andalousie dans ce qu''elle a de plus solaire : patios fleuris, orangers, places animées, architecture mauresque et soirées qui s''étirent tard. La ville est idéale pour un séjour culturel et gourmand, avec une forte personnalité, un rythme chaleureux et une beauté très accessible à pied.',
    true,
    'Orangers, patios andalous et lumière dorée jusqu’au soir.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/seville/seville-1.jpg',
    'Mars à mai, septembre à novembre',
    'Espagnol',
    'Espagnol, anglais dans les zones touristiques',
    'EUR',
    'Europe/Madrid',
    'high',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français. Carte nationale d’identité ou passeport en cours de validité suffisant.',
    92
),
(
    'Édimbourg',
    'edimbourg',
    'GB',
    'Royaume-Uni',
    'Édimbourg',
    'Europe',
    55.9533,
    -3.1883,
    125,
    'high',
    'Édimbourg mélange une vieille ville dramatique, des ruelles médiévales, des collines volcaniques et une scène culturelle dense. Elle plaît aux voyageurs qui veulent une destination urbaine mais atmosphérique, facile à explorer, avec des musées, des pubs, des panoramas et une identité très marquée.',
    true,
    'Châteaux, ruelles sombres et collines vertes au-dessus de la ville.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/edimbourg/edimbourg-1.jpg',
    'Mai à septembre, août pour les festivals',
    'Anglais',
    'Anglais',
    'GBP',
    'Europe/London',
    'high',
    'high',
    false,
    'Aucun visa touristique classique requis pour un court séjour, mais un passeport est nécessaire et une autorisation électronique peut être demandée selon les règles en vigueur.',
    92
),
(
    'Copenhague',
    'copenhague',
    'DK',
    'Danemark',
    'Copenhague',
    'Europe',
    55.6761,
    12.5683,
    170,
    'premium',
    'Copenhague est une capitale fluide, sûre et très design, pensée pour les vélos, les cafés, les musées, l''architecture contemporaine et les balades au bord de l''eau. La ville séduit par son confort, son sens du détail et son équilibre entre douceur nordique et énergie créative.',
    true,
    'Design nordique, canaux paisibles et douceur de vivre à vélo.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/copenhague/copenhague-1.jpg',
    'Mai à septembre',
    'Danois',
    'Danois, anglais très largement parlé',
    'DKK',
    'Europe/Copenhagen',
    'high',
    'high',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour dans l’espace Schengen.',
    94
),
(
    'Athènes',
    'athenes',
    'GR',
    'Grèce',
    'Athènes',
    'Europe',
    37.9838,
    23.7275,
    85,
    'medium',
    'Athènes associe patrimoine antique, quartiers vivants, terrasses méditerranéennes et énergie urbaine. L''Acropole domine une ville parfois intense mais fascinante, parfaite pour mêler culture, gastronomie, soleil et premières escapades vers les îles ou la côte.',
    true,
    'Ruines antiques, quartiers vivants et ciel méditerranéen.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/athenes/athenes-1.jpg',
    'Avril à juin, septembre à octobre',
    'Grec',
    'Grec, anglais dans les zones touristiques',
    'EUR',
    'Europe/Athens',
    'medium',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français. Carte nationale d’identité ou passeport en cours de validité suffisant.',
    91
),
(
    'Bangkok',
    'bangkok',
    'TH',
    'Thaïlande',
    'Bangkok',
    'Asia',
    13.7563,
    100.5018,
    2200,
    'low',
    'Bangkok est une ville intense, chaude, gourmande et parfois déroutante, où les temples dorés côtoient les marchés de nuit, les rooftops, les centres commerciaux et les ruelles pleines de street food. Elle convient aux voyageurs curieux, sociables et prêts à accepter un rythme vibrant.',
    true,
    'Temples dorés, street food brûlante et nuits électriques.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/bangkok/bangkok-1.jpg',
    'Novembre à février',
    'Thaï',
    'Thaï, anglais dans les zones touristiques',
    'THB',
    'Asia/Bangkok',
    'medium',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour touristique selon la durée autorisée en vigueur. Passeport requis.',
    90
),
(
    'Hanoï',
    'hanoi',
    'VN',
    'Vietnam',
    'Hanoï',
    'Asia',
    21.0278,
    105.8342,
    900000,
    'low',
    'Hanoï offre un mélange dense de lacs, de maisons coloniales, de scooters, de marchés, de cafés et de cuisines de rue. C''est une ville de contrastes, plus lente qu''elle n''en a l''air, idéale pour les voyageurs à petit budget qui cherchent une immersion culturelle forte.',
    true,
    'Lacs calmes, ruelles animées et cuisine de rue à chaque coin.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/hanoi/hanoi-1.jpg',
    'Octobre à avril',
    'Vietnamien',
    'Vietnamien, anglais dans les zones touristiques',
    'VND',
    'Asia/Ho_Chi_Minh',
    'medium',
    'medium',
    true,
    'Un visa ou une exemption selon la durée du séjour peut être nécessaire. Vérifier les règles d’entrée avant le départ.',
    90
),
(
    'Séoul',
    'seoul',
    'KR',
    'Corée du Sud',
    'Séoul',
    'Asia',
    37.5665,
    126.9780,
    110000,
    'medium',
    'Séoul est une métropole très efficace, sûre et contrastée, entre palais anciens, quartiers créatifs, cafés design, marchés de nuit et culture pop omniprésente. Elle parle aux voyageurs qui veulent une grande ville asiatique moderne sans renoncer à l''histoire ni aux expériences de rue.',
    true,
    'Palais royaux, néons, cafés design et énergie K-culture.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/seoul/seoul-1.jpg',
    'Avril à juin, septembre à novembre',
    'Coréen',
    'Coréen, anglais variable mais présent dans les zones touristiques',
    'KRW',
    'Asia/Seoul',
    'high',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour touristique, sous réserve des formalités électroniques applicables.',
    93
),
(
    'Bali',
    'bali',
    'ID',
    'Indonésie',
    'Bali',
    'Asia',
    -8.3405,
    115.0920,
    900000,
    'medium',
    'Bali combine plages, rizières, temples, surf, yoga, cafés et villages artistiques. Très populaire, l''île reste intéressante si l''on choisit bien son rythme : séjour balnéaire, retraite bien-être, exploration culturelle ou base pour rayonner entre mer et intérieur tropical.',
    true,
    'Rizières, temples, surf et parenthèse tropicale très accessible.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/bali/bali-1.jpg',
    'Mai à octobre',
    'Indonésien',
    'Indonésien, anglais dans les zones touristiques',
    'IDR',
    'Asia/Makassar',
    'medium',
    'medium',
    true,
    'Un visa ou visa à l’arrivée peut être nécessaire selon la durée du séjour. Passeport requis.',
    90
),
(
    'Chiang Mai',
    'chiang-mai',
    'TH',
    'Thaïlande',
    'Chiang Mai',
    'Asia',
    18.7883,
    98.9853,
    1400,
    'low',
    'Chiang Mai offre une Thaïlande plus lente, entre temples, marchés, montagnes, cafés, artisanat et excursions dans le nord. C''est une destination très adaptée aux voyageurs solo, aux budgets doux et à ceux qui veulent rester plus longtemps sans subir l''intensité de Bangkok.',
    true,
    'Temples du nord, montagnes proches et rythme plus doux.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/chiang-mai/chiang-mai-1.jpg',
    'Novembre à février',
    'Thaï',
    'Thaï, anglais dans les zones touristiques',
    'THB',
    'Asia/Bangkok',
    'medium',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour touristique selon la durée autorisée en vigueur. Passeport requis.',
    91
),
(
    'Le Cap',
    'le-cap',
    'ZA',
    'Afrique du Sud',
    'Le Cap',
    'Africa',
    -33.9249,
    18.4241,
    1800,
    'medium',
    'Le Cap est l''une des villes les plus spectaculaires du monde, entre montagne, océan, vignobles, quartiers créatifs et routes côtières. Elle demande une préparation raisonnable côté sécurité, mais récompense les voyageurs par une diversité rare : nature, gastronomie, plages, randonnées et panoramas puissants.',
    true,
    'Montagne de la Table, océan sauvage et routes côtières grandioses.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/le-cap/le-cap-1.jpg',
    'Novembre à mars',
    'Anglais',
    'Anglais, afrikaans, xhosa',
    'ZAR',
    'Africa/Johannesburg',
    'medium',
    'high',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour touristique. Passeport requis.',
    90
),
(
    'Zanzibar',
    'zanzibar',
    'TZ',
    'Tanzanie',
    'Zanzibar',
    'Africa',
    -6.1659,
    39.2026,
    220000,
    'medium',
    'Zanzibar évoque les plages de sable clair, les eaux turquoise, les boutres, les épices et les ruelles de Stone Town. L''archipel convient aux séjours balnéaires, aux couples, aux voyageurs en quête de déconnexion et à ceux qui veulent combiner culture swahilie et mer chaude.',
    true,
    'Plages turquoise, épices et ruelles swahilies au bord de l’océan Indien.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/zanzibar/zanzibar-1.jpg',
    'Juin à octobre, janvier à février',
    'Swahili',
    'Swahili, anglais dans les zones touristiques',
    'TZS',
    'Africa/Dar_es_Salaam',
    'medium',
    'medium',
    true,
    'Un visa touristique est généralement requis pour les citoyens français. Vérifier les formalités avant le départ.',
    89
),
(
    'Istanbul',
    'istanbul',
    'TR',
    'Turquie',
    'Istanbul',
    'Asia',
    41.0082,
    28.9784,
    2500,
    'medium',
    'Istanbul est une ville-pont entre continents, époques et atmosphères. Mosquées, palais, marchés, ferries, ruelles de Beyoğlu et vues sur le Bosphore créent une destination dense, culturelle, gourmande et profondément dépaysante sans être inaccessible.',
    true,
    'Bosphore, bazars et mosquées entre Europe et Asie.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/istanbul/istanbul-1.jpg',
    'Avril à juin, septembre à novembre',
    'Turc',
    'Turc, anglais dans les zones touristiques',
    'TRY',
    'Europe/Istanbul',
    'medium',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour touristique. Passeport ou carte d’identité selon conditions en vigueur.',
    91
),
(
    'Amman',
    'amman',
    'JO',
    'Jordanie',
    'Amman',
    'Asia',
    31.9539,
    35.9106,
    55,
    'medium',
    'Amman est une porte d’entrée vers la Jordanie, entre collines blanches, cafés, ruines romaines, cuisine levantine et excursions vers Pétra, la mer Morte ou le désert de Wadi Rum. La ville séduit les voyageurs qui veulent une base culturelle sobre et un itinéraire riche autour.',
    true,
    'Collines blanches, cuisine levantine et porte ouverte vers Pétra.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/amman/amman-1.jpg',
    'Mars à mai, septembre à novembre',
    'Arabe',
    'Arabe, anglais courant dans les zones touristiques',
    'JOD',
    'Asia/Amman',
    'medium',
    'medium',
    true,
    'Un visa est généralement requis pour les citoyens français, souvent disponible à l’arrivée ou via Jordan Pass selon l’itinéraire.',
    89
),
(
    'Mexico City',
    'mexico-city',
    'MX',
    'Mexique',
    'Mexico City',
    'North America',
    19.4326,
    -99.1332,
    1500,
    'medium',
    'Mexico City est immense, créative, historique et gourmande. Entre musées, marchés, quartiers arborés, architecture, street food et vie culturelle intense, elle offre une profondeur rare pour un city break long. Elle demande de choisir ses zones, mais récompense largement les voyageurs curieux.',
    true,
    'Musées majeurs, marchés vivants et cuisine de rue inépuisable.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/mexico-city/mexico-city-1.jpg',
    'Mars à mai, octobre à novembre',
    'Espagnol',
    'Espagnol, anglais variable dans les zones touristiques',
    'MXN',
    'America/Mexico_City',
    'medium',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour touristique. Passeport requis.',
    90
),
(
    'Buenos Aires',
    'buenos-aires',
    'AR',
    'Argentine',
    'Buenos Aires',
    'South America',
    -34.6037,
    -58.3816,
    55000,
    'medium',
    'Buenos Aires mélange architecture européenne, énergie latino, cafés historiques, librairies, parcs, tango, gastronomie et nuits tardives. C''est une ville de quartiers, idéale pour marcher, sortir, manger, écouter et prendre le temps de comprendre son rythme.',
    true,
    'Tango, cafés anciens et nuits longues dans une capitale passionnée.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/buenos-aires/buenos-aires-1.jpg',
    'Mars à mai, septembre à novembre',
    'Espagnol',
    'Espagnol, anglais dans certains quartiers touristiques',
    'ARS',
    'America/Argentina/Buenos_Aires',
    'medium',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour touristique. Passeport requis.',
    88
),
(
    'Vancouver',
    'vancouver',
    'CA',
    'Canada',
    'Vancouver',
    'North America',
    49.2827,
    -123.1207,
    190,
    'high',
    'Vancouver est une grande ville tournée vers la nature, entre océan, montagnes, parcs, quartiers multiculturels et accès rapide aux randonnées. Elle convient aux voyageurs qui veulent combiner confort urbain, sécurité, paysages et activités outdoor sans quitter une métropole lisible.',
    true,
    'Océan, montagnes et ville verte aux portes de l’aventure.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/vancouver/vancouver-1.jpg',
    'Mai à septembre',
    'Anglais',
    'Anglais, français minoritaire',
    'CAD',
    'America/Vancouver',
    'high',
    'high',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour touristique, mais une autorisation de voyage électronique peut être nécessaire en cas d’arrivée par avion.',
    93
),
(
    'New York',
    'new-york',
    'US',
    'États-Unis',
    'New York',
    'North America',
    40.7128,
    -74.0060,
    230,
    'premium',
    'New York reste une destination urbaine totale : musées, skyline, quartiers, restaurants, parcs, shopping, musique, théâtre et énergie permanente. Elle est chère et intense, mais difficile à égaler pour un voyage culturel, une première grande expérience américaine ou un city break très dense.',
    true,
    'Skyline, musées, quartiers mythiques et énergie 24h/24.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/new-york/new-york-1.jpg',
    'Avril à juin, septembre à décembre',
    'Anglais',
    'Anglais, nombreuses langues parlées',
    'USD',
    'America/New_York',
    'medium',
    'high',
    false,
    'Aucun visa classique requis pour les citoyens français éligibles au programme d’exemption, mais une autorisation ESTA est nécessaire.',
    94
),
(
    'Medellín',
    'medellin',
    'CO',
    'Colombie',
    'Medellín',
    'South America',
    6.2442,
    -75.5812,
    220000,
    'low',
    'Medellín s''est imposée comme une ville de printemps permanent, entourée de montagnes, avec des quartiers créatifs, des cafés, des vues, une scène sociale active et un coût souvent accessible. Elle demande de rester attentif aux zones et aux horaires, mais offre une expérience urbaine chaleureuse et très vivante.',
    true,
    'Printemps permanent, montagnes urbaines et quartiers créatifs.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/medellin/medellin-1.jpg',
    'Décembre à mars, juillet à août',
    'Espagnol',
    'Espagnol, anglais limité hors zones touristiques',
    'COP',
    'America/Bogota',
    'medium',
    'low',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour touristique. Passeport requis.',
    87
),
(
    'Sydney',
    'sydney',
    'AU',
    'Australie',
    'Sydney',
    'Oceania',
    -33.8688,
    151.2093,
    220,
    'premium',
    'Sydney combine grande ville, plages iconiques, ferries, quartiers côtiers, scène gastronomique et accès facile à la nature. C''est une destination confortable et spectaculaire, idéale pour mêler city break, baignade, culture anglophone et premières explorations australiennes.',
    true,
    'Opéra, plages, ferries et grande ville posée sur le Pacifique.',
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/sydney/sydney-1.jpg',
    'Septembre à novembre, mars à mai',
    'Anglais',
    'Anglais',
    'AUD',
    'Australia/Sydney',
    'high',
    'high',
    true,
    'Une autorisation électronique ou un visa visiteur est nécessaire pour les citoyens français. Passeport requis.',
    93
)
ON CONFLICT (slug) DO UPDATE
SET
    canonical_name = EXCLUDED.canonical_name,
    country_code = EXCLUDED.country_code,
    country_name = EXCLUDED.country_name,
    city = EXCLUDED.city,
    continent = EXCLUDED.continent,
    latitude = EXCLUDED.latitude,
    longitude = EXCLUDED.longitude,
    average_daily_cost = EXCLUDED.average_daily_cost,
    budget_level = EXCLUDED.budget_level,
    description = EXCLUDED.description,
    published = EXCLUDED.published,
    short_tagline = EXCLUDED.short_tagline,
    hero_image_url = EXCLUDED.hero_image_url,
    best_period = EXCLUDED.best_period,
    primary_language = EXCLUDED.primary_language,
    spoken_languages = EXCLUDED.spoken_languages,
    currency_code = EXCLUDED.currency_code,
    time_zone = EXCLUDED.time_zone,
    safety_level = EXCLUDED.safety_level,
    english_proficiency = EXCLUDED.english_proficiency,
    visa_required_for_fr = EXCLUDED.visa_required_for_fr,
    visa_info = EXCLUDED.visa_info,
    data_quality_score = EXCLUDED.data_quality_score,
    updated_at = now();

-- -------------------------------------------------------------------------
-- 2. Associations destination ↔ tags
-- -------------------------------------------------------------------------

WITH tag_links(destination_slug, tag_slug, source, confidence, weight) AS (
    VALUES
        -- Porto
        ('porto', 'culture', 'manual', 94, 88),
        ('porto', 'gastronomie', 'manual', 92, 86),
        ('porto', 'romantique', 'manual', 86, 78),
        ('porto', 'city-break', 'manual', 92, 88),
        ('porto', 'budget-moyen', 'manual', 82, 76),
        ('porto', 'solo-friendly', 'manual', 82, 76),

        -- Séville
        ('seville', 'culture', 'manual', 96, 92),
        ('seville', 'gastronomie', 'manual', 88, 80),
        ('seville', 'romantique', 'manual', 88, 82),
        ('seville', 'mediterraneen', 'manual', 92, 86),
        ('seville', 'city-break', 'manual', 92, 86),
        ('seville', 'soleil', 'manual', 92, 84),

        -- Édimbourg
        ('edimbourg', 'culture', 'manual', 94, 90),
        ('edimbourg', 'photographie', 'manual', 90, 84),
        ('edimbourg', 'city-break', 'manual', 88, 82),
        ('edimbourg', 'tempere', 'manual', 82, 74),
        ('edimbourg', 'solo-friendly', 'manual', 84, 78),
        ('edimbourg', 'anglophone-facile', 'manual', 96, 90),

        -- Copenhague
        ('copenhague', 'culture', 'manual', 88, 78),
        ('copenhague', 'gastronomie', 'manual', 86, 76),
        ('copenhague', 'city-break', 'manual', 92, 86),
        ('copenhague', 'securite-elevee', 'manual', 96, 90),
        ('copenhague', 'anglophone-facile', 'manual', 96, 90),
        ('copenhague', 'premium', 'manual', 88, 80),

        -- Athènes
        ('athenes', 'culture', 'manual', 98, 95),
        ('athenes', 'mediterraneen', 'manual', 92, 86),
        ('athenes', 'soleil', 'manual', 90, 82),
        ('athenes', 'city-break', 'manual', 88, 80),
        ('athenes', 'depaysant', 'manual', 84, 76),
        ('athenes', 'gastronomie', 'manual', 84, 76),

        -- Bangkok
        ('bangkok', 'gastronomie', 'manual', 96, 92),
        ('bangkok', 'vie-nocturne', 'manual', 90, 82),
        ('bangkok', 'depaysant', 'manual', 92, 86),
        ('bangkok', 'shopping', 'manual', 88, 80),
        ('bangkok', 'chaud-humide', 'manual', 90, 80),
        ('bangkok', 'groupe-amis', 'manual', 84, 76),

        -- Hanoï
        ('hanoi', 'gastronomie', 'manual', 94, 88),
        ('hanoi', 'culture', 'manual', 90, 84),
        ('hanoi', 'authentique', 'manual', 90, 86),
        ('hanoi', 'petit-budget', 'manual', 92, 86),
        ('hanoi', 'depaysant', 'manual', 88, 82),
        ('hanoi', 'city-break', 'manual', 82, 74),

        -- Séoul
        ('seoul', 'culture', 'manual', 90, 84),
        ('seoul', 'shopping', 'manual', 92, 86),
        ('seoul', 'gastronomie', 'manual', 90, 84),
        ('seoul', 'vie-nocturne', 'manual', 84, 76),
        ('seoul', 'solo-friendly', 'manual', 86, 80),
        ('seoul', 'securite-elevee', 'manual', 92, 86),

        -- Bali
        ('bali', 'plage', 'manual', 94, 90),
        ('bali', 'bien-etre-spa', 'manual', 90, 84),
        ('bali', 'tropical', 'manual', 94, 88),
        ('bali', 'sejour-balneaire', 'manual', 92, 86),
        ('bali', 'couple', 'manual', 86, 78),
        ('bali', 'sports-nautiques', 'manual', 84, 76),

        -- Chiang Mai
        ('chiang-mai', 'nature-faune', 'manual', 88, 82),
        ('chiang-mai', 'authentique', 'manual', 90, 84),
        ('chiang-mai', 'slow-travel', 'manual', 90, 86),
        ('chiang-mai', 'petit-budget', 'manual', 94, 88),
        ('chiang-mai', 'randonnee', 'manual', 82, 74),
        ('chiang-mai', 'solo-friendly', 'manual', 88, 82),

        -- Le Cap
        ('le-cap', 'nature-faune', 'manual', 94, 90),
        ('le-cap', 'photographie', 'manual', 92, 86),
        ('le-cap', 'aventure', 'manual', 90, 84),
        ('le-cap', 'randonnee', 'manual', 88, 82),
        ('le-cap', 'road-trip', 'manual', 86, 80),
        ('le-cap', 'gastronomie', 'manual', 82, 74),

        -- Zanzibar
        ('zanzibar', 'plage', 'manual', 96, 92),
        ('zanzibar', 'plongee', 'manual', 88, 82),
        ('zanzibar', 'tropical', 'manual', 94, 90),
        ('zanzibar', 'sejour-balneaire', 'manual', 94, 88),
        ('zanzibar', 'romantique', 'manual', 86, 78),
        ('zanzibar', 'soleil', 'manual', 90, 84),

        -- Istanbul
        ('istanbul', 'culture', 'manual', 96, 92),
        ('istanbul', 'gastronomie', 'manual', 90, 84),
        ('istanbul', 'depaysant', 'manual', 88, 82),
        ('istanbul', 'city-break', 'manual', 88, 82),
        ('istanbul', 'shopping', 'manual', 84, 76),
        ('istanbul', 'romantique', 'manual', 82, 74),

        -- Amman
        ('amman', 'culture', 'manual', 90, 84),
        ('amman', 'chaud-sec', 'manual', 90, 82),
        ('amman', 'depaysant', 'manual', 88, 82),
        ('amman', 'road-trip', 'manual', 86, 78),
        ('amman', 'authentique', 'manual', 84, 78),
        ('amman', 'aventure', 'manual', 78, 70),

        -- Mexico City
        ('mexico-city', 'culture', 'manual', 96, 92),
        ('mexico-city', 'gastronomie', 'manual', 96, 92),
        ('mexico-city', 'city-break', 'manual', 90, 84),
        ('mexico-city', 'depaysant', 'manual', 86, 78),
        ('mexico-city', 'vie-nocturne', 'manual', 82, 74),
        ('mexico-city', 'shopping', 'manual', 80, 72),

        -- Buenos Aires
        ('buenos-aires', 'culture', 'manual', 92, 86),
        ('buenos-aires', 'gastronomie', 'manual', 88, 80),
        ('buenos-aires', 'vie-nocturne', 'manual', 90, 84),
        ('buenos-aires', 'romantique', 'manual', 86, 78),
        ('buenos-aires', 'city-break', 'manual', 88, 82),
        ('buenos-aires', 'tempere', 'manual', 80, 70),

        -- Vancouver
        ('vancouver', 'nature-faune', 'manual', 92, 88),
        ('vancouver', 'randonnee', 'manual', 90, 84),
        ('vancouver', 'road-trip', 'manual', 86, 78),
        ('vancouver', 'anglophone-facile', 'manual', 96, 90),
        ('vancouver', 'securite-elevee', 'manual', 92, 86),
        ('vancouver', 'photographie', 'manual', 90, 84),

        -- New York
        ('new-york', 'city-break', 'manual', 96, 92),
        ('new-york', 'culture', 'manual', 94, 90),
        ('new-york', 'shopping', 'manual', 92, 86),
        ('new-york', 'vie-nocturne', 'manual', 90, 84),
        ('new-york', 'gastronomie', 'manual', 90, 84),
        ('new-york', 'premium', 'manual', 90, 84),

        -- Medellín
        ('medellin', 'nature-faune', 'manual', 84, 78),
        ('medellin', 'gastronomie', 'manual', 82, 74),
        ('medellin', 'petit-budget', 'manual', 88, 82),
        ('medellin', 'slow-travel', 'manual', 84, 78),
        ('medellin', 'depaysant', 'manual', 86, 80),
        ('medellin', 'solo-friendly', 'manual', 78, 70),

        -- Sydney
        ('sydney', 'plage', 'manual', 92, 86),
        ('sydney', 'sports-nautiques', 'manual', 90, 84),
        ('sydney', 'city-break', 'manual', 86, 78),
        ('sydney', 'anglophone-facile', 'manual', 98, 92),
        ('sydney', 'securite-elevee', 'manual', 92, 86),
        ('sydney', 'premium', 'manual', 88, 80)
)
INSERT INTO destination_tags (
    destination_id,
    tag_id,
    source,
    confidence,
    weight
)
SELECT
    d.id,
    t.id,
    tl.source,
    tl.confidence,
    tl.weight
FROM tag_links tl
JOIN destinations d ON d.slug = tl.destination_slug
JOIN tags t ON t.slug = tl.tag_slug
ON CONFLICT (destination_id, tag_id, source) DO UPDATE
SET
    confidence = EXCLUDED.confidence,
    weight = EXCLUDED.weight;

-- -------------------------------------------------------------------------
-- 3. Images Supabase Storage
-- -------------------------------------------------------------------------

DELETE FROM destination_images di
USING destinations d
WHERE di.destination_id = d.id
AND d.slug IN (
    'porto',
    'seville',
    'edimbourg',
    'copenhague',
    'athenes',
    'bangkok',
    'hanoi',
    'seoul',
    'bali',
    'chiang-mai',
    'le-cap',
    'zanzibar',
    'istanbul',
    'amman',
    'mexico-city',
    'buenos-aires',
    'vancouver',
    'new-york',
    'medellin',
    'sydney'
);

WITH image_seed(destination_slug, alt_base) AS (
    VALUES
        ('porto', 'Porto'),
        ('seville', 'Séville'),
        ('edimbourg', 'Édimbourg'),
        ('copenhague', 'Copenhague'),
        ('athenes', 'Athènes'),
        ('bangkok', 'Bangkok'),
        ('hanoi', 'Hanoï'),
        ('seoul', 'Séoul'),
        ('bali', 'Bali'),
        ('chiang-mai', 'Chiang Mai'),
        ('le-cap', 'Le Cap'),
        ('zanzibar', 'Zanzibar'),
        ('istanbul', 'Istanbul'),
        ('amman', 'Amman'),
        ('mexico-city', 'Mexico City'),
        ('buenos-aires', 'Buenos Aires'),
        ('vancouver', 'Vancouver'),
        ('new-york', 'New York'),
        ('medellin', 'Medellín'),
        ('sydney', 'Sydney')
)
INSERT INTO destination_images (
    destination_id,
    image_url,
    alt_text,
    credit_label,
    credit_url,
    position,
    is_hero
)
SELECT
    d.id,
    'https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/'
        || image_seed.destination_slug
        || '/'
        || image_seed.destination_slug
        || '-'
        || image_position.position
        || '.jpg',
    image_seed.alt_base || ' — image ' || image_position.position,
    'DestiMatch',
    null,
    image_position.position,
    image_position.position = 1
FROM image_seed
JOIN destinations d ON d.slug = image_seed.destination_slug
CROSS JOIN generate_series(1, 5) AS image_position(position);

-- -------------------------------------------------------------------------
-- 4. Budget profiles
-- -------------------------------------------------------------------------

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
        -- Porto
        (
            'porto',
            'low',
            45,
            65,
            85,
            'EUR',
            'Hébergement simple, repas locaux, transports publics, visites gratuites ou peu coûteuses et rythme économique.',
            1
        ),
        (
            'porto',
            'medium',
            80,
            115,
            150,
            'EUR',
            'Hôtel ou appartement confortable, restaurants variés, transports publics et quelques activités payantes.',
            2
        ),
        (
            'porto',
            'high',
            150,
            220,
            320,
            'EUR',
            'Hébergement bien situé, restaurants qualitatifs, dégustations ou visites guidées et marge de confort.',
            3
        ),
        (
            'porto',
            'premium',
            300,
            450,
            650,
            'EUR',
            'Hôtel haut de gamme, restaurants premium, transferts privés et expériences personnalisées autour du Douro.',
            4
        ),

        -- Séville
        (
            'seville',
            'low',
            50,
            70,
            95,
            'EUR',
            'Hébergement simple, tapas abordables, marche ou transports publics, visites gratuites ou sélectionnées.',
            1
        ),
        (
            'seville',
            'medium',
            90,
            125,
            165,
            'EUR',
            'Hôtel confortable, restaurants variés, principaux monuments et marge pour sorties ou spectacles.',
            2
        ),
        (
            'seville',
            'high',
            165,
            240,
            340,
            'EUR',
            'Hébergement central, restaurants plus soignés, visites guidées et rythme confortable.',
            3
        ),
        (
            'seville',
            'premium',
            320,
            480,
            700,
            'EUR',
            'Hôtel haut de gamme, expériences privées, restaurants premium et forte marge de confort.',
            4
        ),

        -- Édimbourg
        (
            'edimbourg',
            'low',
            75,
            100,
            130,
            'GBP',
            'Hébergement simple, repas économiques, musées gratuits ou peu coûteux et déplacements principalement à pied.',
            1
        ),
        (
            'edimbourg',
            'medium',
            130,
            180,
            240,
            'GBP',
            'Hôtel confortable, pubs et restaurants variés, visites culturelles et transports ponctuels.',
            2
        ),
        (
            'edimbourg',
            'high',
            240,
            340,
            480,
            'GBP',
            'Hébergement supérieur, restaurants qualitatifs, visites guidées et excursions proches.',
            3
        ),
        (
            'edimbourg',
            'premium',
            480,
            700,
            1000,
            'GBP',
            'Hôtel haut de gamme, restaurants premium, expériences privées et forte flexibilité sur place.',
            4
        ),

        -- Copenhague
        (
            'copenhague',
            'low',
            750,
            950,
            1250,
            'DKK',
            'Hébergement simple, repas économiques, vélo ou transports publics et activités gratuites ou sélectionnées.',
            1
        ),
        (
            'copenhague',
            'medium',
            1250,
            1700,
            2300,
            'DKK',
            'Hôtel confortable, cafés et restaurants variés, transports, musées et marge pour quelques expériences.',
            2
        ),
        (
            'copenhague',
            'high',
            2300,
            3200,
            4500,
            'DKK',
            'Hébergement bien situé, restaurants qualitatifs, design, musées et rythme très confortable.',
            3
        ),
        (
            'copenhague',
            'premium',
            4500,
            6500,
            9000,
            'DKK',
            'Hôtel haut de gamme, restaurants premium, expériences privées et confort maximal dans une ville chère.',
            4
        ),

        -- Athènes
        (
            'athenes',
            'low',
            50,
            70,
            95,
            'EUR',
            'Hébergement simple, repas locaux, transports publics, sites choisis et budget maîtrisé.',
            1
        ),
        (
            'athenes',
            'medium',
            90,
            125,
            170,
            'EUR',
            'Hôtel confortable, restaurants variés, visites antiques principales et déplacements simples.',
            2
        ),
        (
            'athenes',
            'high',
            170,
            250,
            360,
            'EUR',
            'Hébergement central ou boutique-hôtel, restaurants qualitatifs, visites guidées et confort accru.',
            3
        ),
        (
            'athenes',
            'premium',
            350,
            520,
            760,
            'EUR',
            'Hôtel haut de gamme, vues ou quartiers premium, expériences privées et restaurants soignés.',
            4
        ),

        -- Bangkok
        (
            'bangkok',
            'low',
            1200,
            1800,
            2500,
            'THB',
            'Guesthouse ou hôtel simple, street food, transports publics, temples et activités très accessibles.',
            1
        ),
        (
            'bangkok',
            'medium',
            2500,
            3800,
            5500,
            'THB',
            'Hôtel confortable, restaurants variés, taxis ponctuels, temples, marchés et sorties choisies.',
            2
        ),
        (
            'bangkok',
            'high',
            5500,
            8500,
            12000,
            'THB',
            'Hôtel supérieur, rooftops, restaurants qualitatifs, activités guidées et confort logistique.',
            3
        ),
        (
            'bangkok',
            'premium',
            12000,
            18000,
            28000,
            'THB',
            'Hôtel haut de gamme, restaurants premium, transferts privés, spa et expériences personnalisées.',
            4
        ),

        -- Hanoï
        (
            'hanoi',
            'low',
            500000,
            750000,
            1000000,
            'VND',
            'Hébergement simple, cuisine de rue, marche, transports locaux et visites très abordables.',
            1
        ),
        (
            'hanoi',
            'medium',
            1000000,
            1600000,
            2400000,
            'VND',
            'Hôtel confortable, restaurants variés, cafés, visites culturelles et excursions ponctuelles.',
            2
        ),
        (
            'hanoi',
            'high',
            2400000,
            3800000,
            5500000,
            'VND',
            'Hébergement supérieur, restaurants plus soignés, visites guidées et meilleure flexibilité.',
            3
        ),
        (
            'hanoi',
            'premium',
            5500000,
            8500000,
            13000000,
            'VND',
            'Hôtel haut de gamme, expériences privées, transferts et forte marge de confort.',
            4
        ),

        -- Séoul
        (
            'seoul',
            'low',
            70000,
            95000,
            130000,
            'KRW',
            'Guesthouse ou hébergement simple, repas abordables, métro, quartiers gratuits et visites sélectionnées.',
            1
        ),
        (
            'seoul',
            'medium',
            130000,
            190000,
            270000,
            'KRW',
            'Hôtel confortable, restaurants variés, métro, cafés, musées et sorties modérées.',
            2
        ),
        (
            'seoul',
            'high',
            270000,
            420000,
            600000,
            'KRW',
            'Hébergement supérieur, restaurants qualitatifs, expériences culturelles et shopping confortable.',
            3
        ),
        (
            'seoul',
            'premium',
            600000,
            900000,
            1400000,
            'KRW',
            'Hôtel haut de gamme, restaurants premium, expériences privées et forte marge de confort.',
            4
        ),

        -- Bali
        (
            'bali',
            'low',
            450000,
            700000,
            950000,
            'IDR',
            'Guesthouse simple, warungs locaux, scooter ou transports abordables, plages et temples sélectionnés.',
            1
        ),
        (
            'bali',
            'medium',
            950000,
            1500000,
            2300000,
            'IDR',
            'Villa ou hôtel confortable, restaurants variés, activités, déplacements privés ponctuels.',
            2
        ),
        (
            'bali',
            'high',
            2300000,
            3800000,
            6000000,
            'IDR',
            'Villa supérieure, restaurants qualitatifs, chauffeur ponctuel, spa et activités guidées.',
            3
        ),
        (
            'bali',
            'premium',
            6000000,
            9500000,
            15000000,
            'IDR',
            'Resort ou villa haut de gamme, chauffeur, spa, expériences privées et confort maximal.',
            4
        ),

        -- Chiang Mai
        (
            'chiang-mai',
            'low',
            800,
            1200,
            1700,
            'THB',
            'Guesthouse, street food, temples, cafés abordables, transports locaux et excursions limitées.',
            1
        ),
        (
            'chiang-mai',
            'medium',
            1700,
            2600,
            3800,
            'THB',
            'Hôtel confortable, restaurants variés, marchés, temples et excursions proches.',
            2
        ),
        (
            'chiang-mai',
            'high',
            3800,
            6000,
            9000,
            'THB',
            'Hébergement supérieur, excursions guidées, restaurants qualitatifs et rythme confortable.',
            3
        ),
        (
            'chiang-mai',
            'premium',
            9000,
            14000,
            22000,
            'THB',
            'Resort ou boutique-hôtel haut de gamme, expériences privées, spa et chauffeur.',
            4
        ),

        -- Le Cap
        (
            'le-cap',
            'low',
            900,
            1300,
            1700,
            'ZAR',
            'Hébergement simple, repas abordables, transports limités, randonnées et activités gratuites ou peu coûteuses.',
            1
        ),
        (
            'le-cap',
            'medium',
            1800,
            2600,
            3600,
            'ZAR',
            'Hôtel ou appartement confortable, restaurants variés, Uber ponctuel, visites et excursions choisies.',
            2
        ),
        (
            'le-cap',
            'high',
            3600,
            5500,
            8000,
            'ZAR',
            'Hébergement supérieur, restaurants qualitatifs, excursions guidées, route des vins ou activités nature.',
            3
        ),
        (
            'le-cap',
            'premium',
            8000,
            12000,
            18000,
            'ZAR',
            'Hôtel haut de gamme, chauffeur ou transferts privés, expériences premium et forte marge de confort.',
            4
        ),

        -- Zanzibar
        (
            'zanzibar',
            'low',
            120000,
            180000,
            250000,
            'TZS',
            'Guesthouse simple, repas locaux, plages, déplacements limités et excursions sélectionnées.',
            1
        ),
        (
            'zanzibar',
            'medium',
            300000,
            500000,
            750000,
            'TZS',
            'Hôtel confortable, restaurants variés, transferts ponctuels, Stone Town et activités mer choisies.',
            2
        ),
        (
            'zanzibar',
            'high',
            750000,
            1200000,
            1800000,
            'TZS',
            'Hébergement supérieur en bord de mer, excursions, restaurants qualitatifs et confort logistique.',
            3
        ),
        (
            'zanzibar',
            'premium',
            1800000,
            2800000,
            4500000,
            'TZS',
            'Resort haut de gamme, transferts privés, activités personnalisées, spa et confort maximal.',
            4
        ),

        -- Istanbul
        (
            'istanbul',
            'low',
            1400,
            2200,
            3200,
            'TRY',
            'Hébergement simple, repas locaux, transports publics, mosquées, marchés et visites peu coûteuses.',
            1
        ),
        (
            'istanbul',
            'medium',
            3200,
            5000,
            7500,
            'TRY',
            'Hôtel confortable, restaurants variés, musées, ferries, hammam ou sorties ponctuelles.',
            2
        ),
        (
            'istanbul',
            'high',
            7500,
            12000,
            18000,
            'TRY',
            'Hébergement bien situé, restaurants qualitatifs, visites guidées et expériences confortables.',
            3
        ),
        (
            'istanbul',
            'premium',
            18000,
            28000,
            45000,
            'TRY',
            'Hôtel haut de gamme, vues Bosphore, expériences privées, transferts et restaurants premium.',
            4
        ),

        -- Amman
        (
            'amman',
            'low',
            30,
            45,
            60,
            'JOD',
            'Hébergement simple, repas locaux, transports limités et visites urbaines abordables.',
            1
        ),
        (
            'amman',
            'medium',
            60,
            85,
            120,
            'JOD',
            'Hôtel confortable, restaurants variés, taxis ponctuels et visites principales.',
            2
        ),
        (
            'amman',
            'high',
            120,
            180,
            260,
            'JOD',
            'Hébergement supérieur, restaurants qualitatifs, excursions organisées vers Pétra ou la mer Morte.',
            3
        ),
        (
            'amman',
            'premium',
            260,
            400,
            650,
            'JOD',
            'Hôtel haut de gamme, chauffeur, excursions privées et forte marge de confort.',
            4
        ),

        -- Mexico City
        (
            'mexico-city',
            'low',
            800,
            1200,
            1700,
            'MXN',
            'Hébergement simple, street food, métro, musées gratuits ou peu coûteux et quartiers accessibles.',
            1
        ),
        (
            'mexico-city',
            'medium',
            1700,
            2600,
            3800,
            'MXN',
            'Hôtel confortable, restaurants variés, musées, cafés, transports et sorties choisies.',
            2
        ),
        (
            'mexico-city',
            'high',
            3800,
            6000,
            9000,
            'MXN',
            'Hébergement supérieur, restaurants qualitatifs, visites guidées, quartiers premium et confort accru.',
            3
        ),
        (
            'mexico-city',
            'premium',
            9000,
            14000,
            22000,
            'MXN',
            'Hôtel haut de gamme, restaurants premium, chauffeur ou expériences privées.',
            4
        ),

        -- Buenos Aires
        (
            'buenos-aires',
            'low',
            35000,
            55000,
            80000,
            'ARS',
            'Hébergement simple, repas abordables, transports publics, cafés et activités gratuites ou peu coûteuses.',
            1
        ),
        (
            'buenos-aires',
            'medium',
            80000,
            130000,
            190000,
            'ARS',
            'Hôtel confortable, restaurants variés, sorties, musées et déplacements simples.',
            2
        ),
        (
            'buenos-aires',
            'high',
            190000,
            300000,
            450000,
            'ARS',
            'Hébergement supérieur, restaurants qualitatifs, spectacles ou visites guidées et confort accru.',
            3
        ),
        (
            'buenos-aires',
            'premium',
            450000,
            700000,
            1100000,
            'ARS',
            'Hôtel haut de gamme, restaurants premium, expériences privées et forte marge de confort.',
            4
        ),

        -- Vancouver
        (
            'vancouver',
            'low',
            110,
            150,
            190,
            'CAD',
            'Hébergement simple, repas économiques, transports publics, parcs et activités outdoor gratuites.',
            1
        ),
        (
            'vancouver',
            'medium',
            190,
            280,
            380,
            'CAD',
            'Hôtel confortable, restaurants variés, transports, musées et excursions proches choisies.',
            2
        ),
        (
            'vancouver',
            'high',
            380,
            550,
            800,
            'CAD',
            'Hébergement supérieur, restaurants qualitatifs, excursions nature et flexibilité logistique.',
            3
        ),
        (
            'vancouver',
            'premium',
            800,
            1200,
            1800,
            'CAD',
            'Hôtel haut de gamme, expériences privées, restaurants premium et confort maximal.',
            4
        ),

        -- New York
        (
            'new-york',
            'low',
            130,
            180,
            240,
            'USD',
            'Hébergement économique ou excentré, repas abordables, métro, activités gratuites et forte optimisation.',
            1
        ),
        (
            'new-york',
            'medium',
            240,
            350,
            500,
            'USD',
            'Hôtel correct, restaurants variés, métro, musées et marge pour quelques activités payantes.',
            2
        ),
        (
            'new-york',
            'high',
            500,
            750,
            1100,
            'USD',
            'Hébergement bien situé, restaurants qualitatifs, spectacles ou expériences urbaines et confort accru.',
            3
        ),
        (
            'new-york',
            'premium',
            1100,
            1700,
            2600,
            'USD',
            'Hôtel haut de gamme, restaurants premium, spectacles, transferts privés et forte marge de confort.',
            4
        ),

        -- Medellín
        (
            'medellin',
            'low',
            120000,
            180000,
            250000,
            'COP',
            'Hébergement simple, repas locaux, transports publics ou VTC ponctuels, cafés et activités accessibles.',
            1
        ),
        (
            'medellin',
            'medium',
            250000,
            380000,
            550000,
            'COP',
            'Hôtel confortable, restaurants variés, visites, cafés et déplacements plus fluides.',
            2
        ),
        (
            'medellin',
            'high',
            550000,
            850000,
            1300000,
            'COP',
            'Hébergement supérieur, restaurants qualitatifs, excursions guidées et confort logistique.',
            3
        ),
        (
            'medellin',
            'premium',
            1300000,
            2000000,
            3200000,
            'COP',
            'Hôtel haut de gamme, chauffeur ou expériences privées, restaurants premium et forte marge de confort.',
            4
        ),

        -- Sydney
        (
            'sydney',
            'low',
            120,
            170,
            220,
            'AUD',
            'Hébergement simple, repas économiques, transports publics, plages et balades gratuites.',
            1
        ),
        (
            'sydney',
            'medium',
            220,
            320,
            450,
            'AUD',
            'Hôtel confortable, restaurants variés, transports, musées et activités côtières choisies.',
            2
        ),
        (
            'sydney',
            'high',
            450,
            650,
            950,
            'AUD',
            'Hébergement supérieur, restaurants qualitatifs, excursions proches et confort accru.',
            3
        ),
        (
            'sydney',
            'premium',
            950,
            1400,
            2200,
            'AUD',
            'Hôtel haut de gamme, restaurants premium, expériences privées et forte marge de confort.',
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
