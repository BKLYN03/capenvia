-- Evidence checked on 2026-11-09. Only source-supported descriptions,
-- highlights, tags, and arrival points are added.
--
-- No budget profile or average daily cost is seeded: the available public
-- sources do not match the agreed basket and four-tier min/typical/max method.
-- Best periods, safety, visa advice, images, and map coordinates remain unset
-- until their facts and licensing/attribution are verified.
--
-- Windhoek is intentionally excluded from this published batch: the available
-- primary sources did not support three city-specific highlights. Do not add a
-- placeholder record to reach a target count.

INSERT INTO destinations (
    canonical_name,
    slug,
    country_code,
    country_name,
    city,
    continent,
    description,
    published,
    short_tagline,
    source_name,
    source_url,
    verified_on
)
VALUES
    (
        'Dakar',
        'dakar',
        'SN',
        'Sénégal',
        'Dakar',
        'Africa',
        'Autour de Dakar, l’île de Gorée, située à 3,5 km au large, offre un parcours mémoriel autour de la traite atlantique et de son patrimoine fortifié.',
        TRUE,
        'Patrimoine et mémoire au large de Dakar',
        'UNESCO World Heritage Centre',
        'https://whc.unesco.org/en/list/26/',
        DATE '2026-11-09'
    ),
    (
        'Kigali',
        'kigali',
        'RW',
        'Rwanda',
        'Kigali',
        'Africa',
        'Le Kigali Genocide Memorial est un lieu de mémoire et d’apprentissage consacré aux victimes du génocide contre les Tutsi, avec un programme d’éducation pour la paix et la réconciliation.',
        TRUE,
        'Lieu de mémoire et éducation pour la paix',
        'Kigali Genocide Memorial',
        'https://kgm.rw/',
        DATE '2026-11-09'
    ),
    (
        'San José',
        'san-jose',
        'CR',
        'Costa Rica',
        'San José',
        'North America',
        'San José est une base urbaine pour découvrir les attractions culturelles de la Vallée centrale; les parcs volcaniques de la région sont des excursions à organiser séparément.',
        TRUE,
        'Musées, patrimoine et excursions volcaniques',
        'Visit Costa Rica — Institut costaricien du tourisme',
        'https://www.visitcostarica.com/where-to-go/central-valley',
        DATE '2026-11-09'
    ),
    (
        'La Havane',
        'la-havane',
        'CU',
        'Cuba',
        'La Havane',
        'North America',
        'Le centre historique de La Havane conserve son plan urbain originel, cinq places principales, des ensembles architecturaux remarquables et un réseau de fortifications des XVIe au XIXe siècles.',
        TRUE,
        'Places historiques et fortifications caribéennes',
        'UNESCO World Heritage Centre',
        'https://whc.unesco.org/en/list/204/',
        DATE '2026-11-09'
    ),
    (
        'Cusco',
        'cusco',
        'PE',
        'Pérou',
        'Cusco',
        'South America',
        'Ancienne capitale de l’Empire inca, Cusco conserve des murs et un urbanisme préhispaniques associés à des édifices de l’époque coloniale. Située à plus de 3 399 m d’altitude, elle demande une acclimatation progressive.',
        TRUE,
        'Patrimoine inca et acclimatation en altitude',
        'Peru Travel — Commission de promotion du Pérou',
        'https://www.peru.travel/destinations/cusco',
        DATE '2026-11-09'
    ),
    (
        'Quito',
        'quito',
        'EC',
        'Équateur',
        'Quito',
        'South America',
        'À 2 818 m d’altitude, Quito possède un vaste centre historique préservé et un patrimoine baroque qui associe des traditions artistiques autochtones et européennes.',
        TRUE,
        'Centre historique et art baroque des Andes',
        'UNESCO World Heritage Centre',
        'https://whc.unesco.org/en/list/2/',
        DATE '2026-11-09'
    ),
    (
        'Cartagena',
        'cartagena',
        'CO',
        'Colombie',
        'Cartagena',
        'South America',
        'Cette ville portuaire des Caraïbes associe quartiers historiques et système de fortifications, décrit par l’UNESCO comme l’un des plus étendus et complets d’Amérique du Sud.',
        TRUE,
        'Ville fortifiée au bord des Caraïbes',
        'UNESCO World Heritage Centre',
        'https://whc.unesco.org/en/list/285/',
        DATE '2026-11-09'
    ),
    (
        'Melbourne',
        'melbourne',
        'AU',
        'Australie',
        'Melbourne',
        'Oceania',
        'Le Royal Exhibition Building et les Carlton Gardens forment un bien inscrit au patrimoine mondial, témoin du mouvement international des expositions des XIXe et début XXe siècles.',
        TRUE,
        'Architecture d’exposition et jardins historiques',
        'UNESCO World Heritage Centre',
        'https://whc.unesco.org/en/list/1131/',
        DATE '2026-11-09'
    ),
    (
        'Papeete',
        'papeete',
        'PF',
        'Polynésie française',
        'Papeete',
        'Oceania',
        'Capitale de Tahiti, Papeete rassemble marché, front de mer, jardins de Paofai et lieux culturels; l’île propose aussi des plages, des randonnées et une cuisine locale.',
        TRUE,
        'Marchés, culture polynésienne et front de mer',
        'Tahiti Tourisme',
        'https://www.tahititourisme.fr/decouvrir-papeete/',
        DATE '2026-11-09'
    )
ON CONFLICT (slug) DO NOTHING;

WITH highlight_seed (
    destination_slug,
    name,
    type,
    short_description,
    location_note,
    best_for_tags,
    source_name,
    source_url,
    position
) AS (
    VALUES
        (
            'dakar',
            'Île de Gorée',
            'Patrimoine et mémoire',
            'Située à 3,5 km au large de Dakar, l’île témoigne de la traite atlantique et constitue un lieu de mémoire.',
            'Île distincte du centre de Dakar, à 3,5 km au large.',
            'Histoire, patrimoine, mémoire',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/26/',
            0
        ),
        (
            'dakar',
            'Le Castel et ses fortifications',
            'Site historique',
            'Le Castel est un plateau rocheux couvert de fortifications qui domine l’île de Gorée.',
            'Sur l’île de Gorée, hors du centre de Dakar.',
            'Histoire, architecture, patrimoine',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/26/',
            1
        ),
        (
            'kigali',
            'Kigali Genocide Memorial',
            'Lieu de mémoire',
            'Lieu de mémoire et d’apprentissage consacré aux victimes du génocide contre les Tutsi, qui promeut la réconciliation et l’éducation pour la paix.',
            NULL,
            'Histoire, mémoire, éducation',
            'Kigali Genocide Memorial',
            'https://kgm.rw/',
            0
        ),
        (
            'kigali',
            'Inema Arts Center',
            'Centre d’art',
            'Collectif d’artistes rwandais proposant des expositions, des ateliers et des activités culturelles.',
            NULL,
            'Art contemporain, ateliers, culture',
            'Inema Arts Center',
            'https://inemaartcenter.com/',
            1
        ),
        (
            'san-jose',
            'Théâtre national du Costa Rica',
            'Patrimoine architectural',
            'Décrit par l’office de tourisme du Costa Rica comme un joyau architectural de la Vallée centrale.',
            NULL,
            'Architecture, arts, patrimoine',
            'Visit Costa Rica — Institut costaricien du tourisme',
            'https://www.visitcostarica.com/where-to-go/central-valley',
            0
        ),
        (
            'san-jose',
            'Musée national du Costa Rica',
            'Musée',
            'Le musée présente ses horaires et son adresse dans le centre de San José, à côté de la Plaza de la Democracia.',
            NULL,
            'Histoire, musée, culture',
            'Museo Nacional de Costa Rica',
            'https://www.museocostarica.go.cr/',
            1
        ),
        (
            'san-jose',
            'Parc national du volcan Poás',
            'Excursion nature',
            'Le parc fait partie des zones volcaniques de la Vallée centrale dotées d’infrastructures d’observation.',
            'Excursion régionale hors du centre de San José; vérifier l’accès et les conditions du parc avant le départ.',
            'Volcan, paysages, excursion',
            'Visit Costa Rica — Institut costaricien du tourisme',
            'https://www.visitcostarica.com/where-to-go/central-valley',
            2
        ),
        (
            'la-havane',
            'Centre historique de La Havane',
            'Quartier historique',
            'Le centre conserve le plan urbain originel et cinq places principales entourées d’édifices d’époques et de styles différents.',
            NULL,
            'Histoire, architecture, promenade',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/204/',
            0
        ),
        (
            'la-havane',
            'Fortifications de La Havane',
            'Patrimoine militaire',
            'Le réseau défensif comprend notamment La Cabaña, le Castillo de la Real Fuerza, El Morro et La Punta.',
            'Les fortifications se trouvent de part et d’autre de l’entrée de la baie et dans plusieurs secteurs de la ville.',
            'Histoire, architecture, patrimoine',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/204/',
            1
        ),
        (
            'la-havane',
            'Plaza de la Catedral',
            'Place historique',
            'L’une des cinq places historiques de La Havane, entourée de bâtiments remarquables du centre ancien.',
            NULL,
            'Architecture, histoire, promenade',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/204/',
            2
        ),
        (
            'cusco',
            'Centre historique de Cusco',
            'Quartier historique',
            'L’ancien urbanisme inca reste lisible dans les rues et les murs de pierre, auxquels se superposent des édifices coloniaux.',
            NULL,
            'Histoire, architecture, patrimoine',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/273/',
            0
        ),
        (
            'cusco',
            'Qorikancha et Santo Domingo',
            'Site historique',
            'Le temple du Soleil, appelé Qorikancha, est intégré au parcours historique et architectural de Cusco.',
            NULL,
            'Histoire, architecture, culture',
            'Peru Travel — Commission de promotion du Pérou',
            'https://www.peru.travel/destinations/cusco',
            1
        ),
        (
            'cusco',
            'Pierre aux douze angles',
            'Patrimoine inca',
            'Un exemple de la maîtrise de la pierre visible dans les rues historiques de Cusco.',
            NULL,
            'Histoire, architecture, patrimoine',
            'Peru Travel — Commission de promotion du Pérou',
            'https://www.peru.travel/destinations/cusco',
            2
        ),
        (
            'cusco',
            'Marché San Pedro',
            'Marché',
            'Un marché du centre de Cusco, cité par l’office de tourisme parmi les lieux de découverte de la vie locale.',
            NULL,
            'Marché, artisanat, gastronomie',
            'Peru Travel — Commission de promotion du Pérou',
            'https://www.peru.travel/destinations/cusco',
            3
        ),
        (
            'cusco',
            'Vallée sacrée des Incas',
            'Excursion régionale',
            'Une région de villages et de paysages à découvrir autour de Cusco.',
            'Excursion hors de Cusco; planifier séparément les déplacements et les visites.',
            'Paysages, culture, randonnée',
            'Peru Travel — Commission de promotion du Pérou',
            'https://www.peru.travel/destinations/cusco',
            4
        ),
        (
            'quito',
            'Centre historique de Quito',
            'Quartier historique',
            'Un centre historique étendu et préservé, organisé autour de places et de rues issues du plan urbain ancien.',
            NULL,
            'Histoire, architecture, promenade',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/2/',
            0
        ),
        (
            'quito',
            'Églises baroques de Quito',
            'Patrimoine religieux',
            'San Francisco, Santo Domingo, San Agustín et La Compañía figurent parmi les ensembles baroques décrits par l’UNESCO.',
            NULL,
            'Architecture, art, patrimoine',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/2/',
            1
        ),
        (
            'quito',
            'Plaza Mayor et rues coloniales',
            'Place historique',
            'La Plaza Mayor et le plan ancien des rues contribuent à l’authenticité du centre historique.',
            NULL,
            'Histoire, architecture, promenade',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/2/',
            2
        ),
        (
            'cartagena',
            'Ville fortifiée et centre historique',
            'Quartier historique',
            'Le centre comprend les quartiers Centro, San Diego et Getsemaní, entourés par l’enceinte historique.',
            NULL,
            'Histoire, architecture, promenade',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/285/',
            0
        ),
        (
            'cartagena',
            'Castillo San Felipe de Barajas',
            'Forteresse',
            'Une forteresse majeure qui domine la ville et protégeait l’accès à l’isthme de Cabrero.',
            NULL,
            'Histoire, architecture, patrimoine',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/285/',
            1
        ),
        (
            'cartagena',
            'Fortifications du port',
            'Patrimoine militaire',
            'Le système défensif s’étend autour de la baie et de ses passes naturelles.',
            NULL,
            'Histoire, architecture, patrimoine',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/285/',
            2
        ),
        (
            'melbourne',
            'Royal Exhibition Building et Carlton Gardens',
            'Patrimoine mondial',
            'Le bâtiment d’exposition et les jardins forment un ensemble inscrit au patrimoine mondial, lié au mouvement international des expositions.',
            NULL,
            'Architecture, histoire, jardins',
            'UNESCO World Heritage Centre',
            'https://whc.unesco.org/en/list/1131/',
            0
        ),
        (
            'melbourne',
            'Royal Botanic Gardens Melbourne',
            'Jardin botanique',
            'Un jardin urbain avec des collections végétales et des visites guidées, dont une promenade consacrée au patrimoine des Premiers Peuples.',
            NULL,
            'Jardins, nature, culture',
            'Royal Botanic Gardens Victoria',
            'https://www.rbg.vic.gov.au/melbourne-gardens/',
            1
        ),
        (
            'melbourne',
            'National Gallery of Victoria',
            'Musée d’art',
            'Les sites NGV International et NGV Australia présentent des collections d’art et de design; l’entrée générale est annoncée gratuite par le musée.',
            NULL,
            'Art, musée, culture',
            'National Gallery of Victoria',
            'https://www.ngv.vic.gov.au/plan-your-visit/',
            2
        ),
        (
            'papeete',
            'Marché de Papeete',
            'Marché',
            'Un marché animé présentant des produits frais, de l’artisanat local et des souvenirs de Polynésie française.',
            NULL,
            'Marché, gastronomie, artisanat',
            'Tahiti Tourisme',
            'https://www.tahititourisme.fr/decouvrir-papeete/',
            0
        ),
        (
            'papeete',
            'Jardins de Paofai et front de mer',
            'Promenade urbaine',
            'Un parcours de promenade le long du front de mer et dans les jardins de Paofai.',
            NULL,
            'Promenade, détente, bord de mer',
            'Tahiti Tourisme',
            'https://www.tahititourisme.fr/decouvrir-papeete/',
            1
        ),
        (
            'papeete',
            'Cathédrale Notre-Dame de Papeete',
            'Patrimoine religieux',
            'Un édifice emblématique du centre de Papeete, consacré en 1875.',
            NULL,
            'Histoire, architecture, patrimoine',
            'Tahiti Tourisme',
            'https://www.tahititourisme.fr/decouvrir-papeete/',
            2
        ),
        (
            'papeete',
            'Place To’ata et Heiva i Tahiti',
            'Culture et événement',
            'La place To’ata accueille le Heiva i Tahiti, festival annuel de danses, de musique et de spectacles culturels.',
            'Événement indiqué en juillet par la source; vérifier le programme et les dates de l’année.',
            'Musique, danse, culture',
            'Tahiti Tourisme',
            'https://www.tahititourisme.fr/decouvrir-papeete/',
            3
        ),
        (
            'papeete',
            'Vallée de Fautaua',
            'Excursion nature',
            'Une randonnée dans la vallée de Fautaua permet de découvrir un environnement montagneux et végétalisé.',
            'Excursion hors du centre de Papeete; vérifier les conditions d’accès avant le départ.',
            'Randonnée, paysages, nature',
            'Tahiti Tourisme',
            'https://www.tahititourisme.com/decouvrir-papeete/',
            4
        )
)
INSERT INTO destination_highlights (
    destination_id,
    name,
    type,
    short_description,
    location_note,
    best_for_tags,
    source_name,
    source_url,
    verified_on,
    position
)
SELECT
    destination.id,
    seed.name,
    seed.type,
    seed.short_description,
    seed.location_note,
    seed.best_for_tags,
    seed.source_name,
    seed.source_url,
    DATE '2026-11-09',
    seed.position
FROM highlight_seed seed
JOIN destinations destination ON destination.slug = seed.destination_slug
ON CONFLICT (destination_id, name) DO NOTHING;

WITH arrival_seed (
    destination_slug,
    kind,
    name,
    access_note,
    source_name,
    source_url,
    position
) AS (
    VALUES
        (
            'san-jose',
            'airport',
            'Aéroport international Juan Santamaría',
            NULL,
            'AERIS — Aeropuerto Internacional Juan Santamaría',
            'https://www.sjoairport.com/',
            0
        ),
        (
            'cusco',
            'airport',
            'Aéroport de Cusco',
            'L’office de tourisme du Pérou confirme l’arrivée par avion à Cusco; vérifiez les liaisons et conditions du jour.',
            'Peru Travel — Commission de promotion du Pérou',
            'https://www.peru.travel/destinations/cusco',
            0
        ),
        (
            'quito',
            'airport',
            'Aéroport international Mariscal Sucre de Quito',
            NULL,
            'Corporación Quiport',
            'https://www.aeropuertoquito.aero/en-su-segundo-ano-de-operaciones-el-aeropuerto-mariscal-sucre-consolida-su-crecimiento/',
            0
        ),
        (
            'melbourne',
            'airport',
            'Melbourne Airport',
            NULL,
            'Melbourne Airport',
            'https://www.melbourneairport.com.au/',
            0
        ),
        (
            'papeete',
            'port',
            'Gare maritime de Papeete',
            'Tahiti Tourisme décrit des excursions vers Moorea au départ de la gare maritime; vérifiez horaires et opérateur pour votre date.',
            'Tahiti Tourisme',
            'https://www.tahititourisme.fr/decouvrir-papeete/',
            0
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
    destination.id,
    seed.kind,
    seed.name,
    seed.access_note,
    seed.source_name,
    seed.source_url,
    DATE '2026-11-09',
    TRUE,
    seed.position
FROM arrival_seed seed
JOIN destinations destination ON destination.slug = seed.destination_slug
WHERE NOT EXISTS (
    SELECT 1
    FROM destination_arrival_points existing
    WHERE existing.destination_id = destination.id
      AND existing.kind = seed.kind
      AND existing.name = seed.name
);

-- Only source-backed activity categories are attached. Numeric confidence
-- and weight remain NULL; tags are not used to invent budget, visa, or safety
-- claims.
WITH tag_links(destination_slug, tag_slug) AS (
    VALUES
        ('dakar', 'culture'),
        ('kigali', 'culture'),
        ('san-jose', 'culture'),
        ('la-havane', 'culture'),
        ('cusco', 'culture'),
        ('quito', 'culture'),
        ('cartagena', 'culture'),
        ('melbourne', 'culture'),
        ('papeete', 'culture'),
        ('papeete', 'gastronomie'),
        ('papeete', 'plage'),
        ('papeete', 'randonnee')
)
INSERT INTO destination_tags (
    destination_id,
    tag_id,
    source,
    confidence,
    weight
)
SELECT
    destination.id,
    tag.id,
    'manual',
    NULL,
    NULL
FROM tag_links link
JOIN destinations destination
    ON destination.slug = link.destination_slug
   AND destination.published = TRUE
JOIN tags tag ON tag.slug = link.tag_slug
ON CONFLICT (destination_id, tag_id, source) DO NOTHING;
