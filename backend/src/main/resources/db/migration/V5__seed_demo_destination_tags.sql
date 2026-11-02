-- =========================================================================
-- V5__seed_demo_destination_tags.sql
-- Seed reproductible des destinations démo et de leurs tags de matching.
--
-- Objectif :
-- - rendre le matching V1 testable après un reset de base ;
-- - ne plus dépendre des créations manuelles faites via API en local ;
-- - garantir les 5 destinations démo + leurs associations tags.
-- =========================================================================

-- -------------------------------------------------------------------------
-- 1. Tags complémentaires nécessaires au matching
-- -------------------------------------------------------------------------

INSERT INTO tags (name, slug, category, description)
VALUES
    ('Aventure', 'aventure', 'ambiance', 'Voyages actifs, exploration, sensations et expériences hors routine'),
    ('Soleil', 'soleil', 'climate', 'Destination lumineuse, chaude ou majoritairement ensoleillée'),
    ('Sécurité élevée', 'securite-elevee', 'constraint', 'Destination perçue comme très sûre pour les voyageurs')
ON CONFLICT (slug) DO UPDATE
SET
    name = EXCLUDED.name,
    category = EXCLUDED.category,
    description = EXCLUDED.description;

-- -------------------------------------------------------------------------
-- 2. Destinations démo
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
    'Lisbonne',
    'lisbonne',
    'PT',
    'Portugal',
    'Lisbonne',
    'Europe',
    38.7223,
    -9.1393,
    75,
    'medium',
    'Lisbonne déploie ses sept collines au-dessus de l’estuaire du Tage, dans une lumière atlantique qu’aucune autre capitale européenne ne possède. Ses tramways jaunes grimpent les ruelles pavées de l’Alfama, les azulejos racontent l’histoire des façades, et les miradouros transforment chaque coucher de soleil en carte postale vivante. Capitale à taille humaine, solaire et mélancolique, Lisbonne séduit autant les voyageurs solo que les couples en quête de douceur. On y vient pour quelques jours, pour ses pasteis de nata, ses quartiers anciens, ses terrasses face au fleuve — et on repart souvent avec l’envie d’y revenir plus longtemps.',
    true,
    'Sept collines, mille terrasses, une lumière qui colle à la peau.',
    null,
    'Avril à juin, septembre à octobre',
    'Portugais',
    'Portugais, anglais dans les zones touristiques',
    'EUR',
    'Europe/Lisbon',
    'high',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français. Carte nationale d’identité ou passeport en cours de validité suffisant.',
    95
),
(
    'Kyoto',
    'kyoto',
    'JP',
    'Japon',
    'Kyoto',
    'Asia',
    35.0116,
    135.7681,
    95,
    'medium',
    'Kyoto est l’une de ces villes qui ne se visitent pas seulement : elle se traverse comme un rituel. Ancienne capitale impériale du Japon, elle aligne les temples silencieux, les jardins de mousse, les sanctuaires vermillon et les ruelles de bois où chaque détail semble avoir été pensé pour ralentir le regard.

Au printemps, les cerisiers transforment les berges et les temples en paysages presque irréels. En automne, les érables embrasent les collines et donnent aux jardins zen une profondeur théâtrale. Kyoto séduit les voyageurs qui cherchent la beauté patiente, la culture vivante et une forme de calme que les grandes métropoles asiatiques offrent rarement.

Idéale pour un voyage solo contemplatif, un itinéraire culturel ou une première immersion japonaise raffinée, Kyoto demande du temps : celui de marcher, d’observer, de s’arrêter pour un thé, puis de repartir sans chercher à tout cocher.',
    true,
    'Temples dorés, ruelles de bois et saisons qui changent tout.',
    null,
    'Mars à mai, octobre à novembre',
    'Japonais',
    'Japonais, anglais dans les zones touristiques',
    'JPY',
    'Asia/Tokyo',
    'high',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français pour un séjour touristique court. Passeport en cours de validité requis.',
    100
),
(
    'Marrakech',
    'marrakech',
    'MA',
    'Maroc',
    'Marrakech',
    'Africa',
    31.6295,
    -7.9811,
    55,
    'medium',
    'Marrakech est une ville qui enveloppe les sens dès les premières minutes. Dans la médina, les ruelles vibrent entre les étals d’épices, les portes sculptées, les patios silencieux et les appels lointains qui rythment la journée. La place Jemaa el-Fna change de visage au fil des heures, passant d’un théâtre populaire en plein air à un grand banquet nocturne où la fumée, les voix et les lumières composent une scène unique. Autour, les jardins, les riads et les palais offrent des respirations plus calmes, presque suspendues. Marrakech séduit les voyageurs qui aiment les contrastes : l’énergie d’une ville intense, la douceur d’un thé à la menthe à l’ombre, la beauté des zelliges, l’horizon de l’Atlas au loin. C’est une destination parfaite pour un premier choc culturel accessible, un séjour sensoriel, une escapade en couple ou un voyage solo bien préparé.',
    true,
    'Palais ocres, jardins secrets et lumière chaude aux portes du désert.',
    null,
    'Mars à mai, septembre à novembre',
    'Arabe marocain',
    'Arabe marocain, français, anglais dans les zones touristiques',
    'MAD',
    'Africa/Casablanca',
    'medium',
    'medium',
    false,
    'Aucun visa requis pour les citoyens français pour un séjour touristique de moins de 90 jours. Passeport en cours de validité requis.',
    100
),
(
    'Reykjavik',
    'reykjavik',
    'IS',
    'Islande',
    'Reykjavik',
    'Europe',
    64.1466,
    -21.9426,
    180,
    'premium',
    'Reykjavik ressemble à une porte ouverte sur un autre monde. Petite capitale colorée posée face à l’Atlantique Nord, elle mêle cafés chaleureux, design nordique, maisons basses et horizons volcaniques. On y vient rarement pour rester immobile : Reykjavik est le point de départ idéal vers les lagons géothermiques, les champs de lave, les cascades puissantes, les plages de sable noir et les routes qui semblent traverser une planète encore jeune. La ville elle-même offre une douceur inattendue, avec ses librairies, ses piscines chaudes, ses restaurants créatifs et cette lumière changeante qui donne au ciel une présence presque physique. En hiver, l’espoir d’apercevoir les aurores boréales ajoute une tension magique au voyage. En été, les longues journées donnent l’impression que le temps s’étire. Reykjavik est parfaite pour les voyageurs solo, les amoureux de nature brute, les photographes et ceux qui cherchent une destination sûre, spectaculaire et profondément différente.',
    true,
    'Une capitale boréale entre sources chaudes, lave noire et aurores possibles.',
    null,
    'Juin à septembre pour les routes, octobre à mars pour les aurores boréales',
    'Islandais',
    'Islandais, anglais très largement parlé',
    'ISK',
    'Atlantic/Reykjavik',
    'high',
    'high',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour touristique dans l’espace Schengen. Carte nationale d’identité ou passeport en cours de validité recommandé.',
    100
),
(
    'Montréal',
    'montreal',
    'CA',
    'Canada',
    'Montréal',
    'North America',
    45.5017,
    -73.5673,
    120,
    'medium',
    'Montréal est une ville de contrastes heureux : nord-américaine par son énergie, européenne par certains réflexes, profondément québécoise dans sa voix, son humour et sa chaleur humaine. On y passe d’un café de quartier à une fresque murale géante, d’un marché gourmand à une rue enneigée, d’un festival d’été à un parc immense où la ville respire. Le Plateau, le Mile End, le Vieux-Montréal et le mont Royal composent une destination facile à explorer, vivante sans être écrasante, créative sans être prétentieuse. Montréal plaît aux voyageurs solo parce qu’elle est lisible, accueillante et sociale. Elle plaît aussi aux curieux de culture, de musique, de gastronomie et d’ambiances urbaines détendues. L’hiver lui donne un caractère presque cinématographique, tandis que l’été transforme la ville en grande terrasse ouverte. C’est une destination idéale pour un city break long, une première expérience canadienne ou un séjour urbain francophone avec une vraie personnalité.',
    true,
    'Une énergie nord-américaine, une âme francophone et quatre saisons très marquées.',
    null,
    'Mai à octobre pour profiter de la ville, décembre à février pour l’expérience hivernale',
    'Français',
    'Français, anglais largement parlé',
    'CAD',
    'America/Toronto',
    'high',
    'high',
    false,
    'Aucun visa requis pour les citoyens français pour un court séjour touristique, mais une autorisation de voyage électronique peut être nécessaire en cas d’arrivée par avion.',
    100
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
    data_quality_score = EXCLUDED.data_quality_score;

-- -------------------------------------------------------------------------
-- 3. Associations destination ↔ tags
-- -------------------------------------------------------------------------

WITH tag_links(destination_slug, tag_slug, source, confidence, weight) AS (
    VALUES
        -- Lisbonne
        ('lisbonne', 'culture', 'manual', 98, 95),
        ('lisbonne', 'gastronomie', 'manual', 95, 90),
        ('lisbonne', 'city-break', 'manual', 90, 85),

        -- Kyoto
        ('kyoto', 'culture', 'manual', 98, 95),
        ('kyoto', 'calme', 'manual', 90, 85),
        ('kyoto', 'authentique', 'manual', 96, 92),
        ('kyoto', 'photographie', 'manual', 92, 80),
        ('kyoto', 'solo-friendly', 'manual', 88, 90),
        ('kyoto', 'architecture', 'manual', 94, 88),

        -- Marrakech
        ('marrakech', 'culture', 'manual', 95, 92),
        ('marrakech', 'gastronomie', 'manual', 94, 90),
        ('marrakech', 'authentique', 'manual', 96, 94),
        ('marrakech', 'shopping', 'manual', 82, 72),
        ('marrakech', 'aventure', 'manual', 78, 70),
        ('marrakech', 'soleil', 'manual', 88, 80),

        -- Reykjavik
        ('reykjavik', 'nature-faune', 'manual', 96, 94),
        ('reykjavik', 'photographie', 'manual', 94, 88),
        ('reykjavik', 'froid', 'manual', 92, 86),
        ('reykjavik', 'road-trip', 'manual', 88, 82),
        ('reykjavik', 'aventure', 'manual', 95, 92),
        ('reykjavik', 'securite-elevee', 'manual', 95, 90),

        -- Montréal
        ('montreal', 'culture', 'manual', 90, 84),
        ('montreal', 'gastronomie', 'manual', 88, 82),
        ('montreal', 'city-break', 'manual', 94, 90),
        ('montreal', 'solo-friendly', 'manual', 90, 86),
        ('montreal', 'vie-nocturne', 'manual', 82, 72),
        ('montreal', 'shopping', 'manual', 80, 70)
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
ON CONFLICT DO NOTHING;
