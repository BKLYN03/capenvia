-- =========================================================================
-- V2__seed_initial_tags.sql
-- Seed initial du référentiel de tags pour DestiMatch V2.
-- Idempotent grâce à ON CONFLICT (slug) DO NOTHING — peut tourner même si
-- certains tags ont déjà été créés via l'API (ex: "Culture").
-- =========================================================================

INSERT INTO tags (id, name, slug, category, description, created_at, updated_at) VALUES
    -- ============================================================
    -- AMBIANCE — l'atmosphère perçue d'un lieu
    -- ============================================================
    (gen_random_uuid(), 'Romantique',     'romantique',     'ambiance', 'Cadre propice aux couples, beauté des paysages, intimité',                  NOW(), NOW()),
    (gen_random_uuid(), 'Festif',         'festif',         'ambiance', 'Vie nocturne riche, fêtes, ambiance vivante',                                NOW(), NOW()),
    (gen_random_uuid(), 'Calme',          'calme',          'ambiance', 'Tranquillité, peu de foule, propice à la déconnexion',                      NOW(), NOW()),
    (gen_random_uuid(), 'Authentique',    'authentique',    'ambiance', 'Faible touristification, traditions locales préservées',                    NOW(), NOW()),
    (gen_random_uuid(), 'Dépaysant',      'depaysant',      'ambiance', 'Forte différence culturelle ou paysagère par rapport au quotidien',         NOW(), NOW()),
    (gen_random_uuid(), 'Spirituel',      'spirituel',      'ambiance', 'Lieux à forte dimension religieuse, méditative ou philosophique',           NOW(), NOW()),

    -- ============================================================
    -- ACTIVITY — ce qu'on peut y faire
    -- ============================================================
    (gen_random_uuid(), 'Culture',           'culture',           'activity', 'Musées, patrimoine, histoire',                                   NOW(), NOW()),
    (gen_random_uuid(), 'Plage',             'plage',             'activity', 'Côtes, baignade, farniente',                                     NOW(), NOW()),
    (gen_random_uuid(), 'Randonnée',         'randonnee',         'activity', 'Sentiers de marche, trekking, nature',                           NOW(), NOW()),
    (gen_random_uuid(), 'Sports nautiques', 'sports-nautiques',  'activity', 'Surf, voile, kayak, paddle',                                     NOW(), NOW()),
    (gen_random_uuid(), 'Plongée',           'plongee',           'activity', 'Plongée sous-marine, snorkeling',                                NOW(), NOW()),
    (gen_random_uuid(), 'Gastronomie',       'gastronomie',       'activity', 'Cuisine locale, restaurants réputés, marchés',                   NOW(), NOW()),
    (gen_random_uuid(), 'Vie nocturne',      'vie-nocturne',      'activity', 'Bars, clubs, scène musicale',                                    NOW(), NOW()),
    (gen_random_uuid(), 'Shopping',          'shopping',          'activity', 'Boutiques, marchés, artisanat',                                  NOW(), NOW()),
    (gen_random_uuid(), 'Nature & faune',    'nature-faune',      'activity', 'Parcs naturels, observation animalière, safari',                 NOW(), NOW()),
    (gen_random_uuid(), 'Sports d''hiver',   'sports-hiver',      'activity', 'Ski, snowboard, montagne enneigée',                              NOW(), NOW()),
    (gen_random_uuid(), 'Bien-être & spa',   'bien-etre-spa',     'activity', 'Spas, thermes, retraites yoga',                                  NOW(), NOW()),
    (gen_random_uuid(), 'Photographie',      'photographie',      'activity', 'Paysages et lieux particulièrement photogéniques',               NOW(), NOW()),

    -- ============================================================
    -- CLIMATE — type de climat dominant
    -- ============================================================
    (gen_random_uuid(), 'Chaud & sec',       'chaud-sec',       'climate', 'Climat aride, faibles précipitations',                              NOW(), NOW()),
    (gen_random_uuid(), 'Chaud & humide',    'chaud-humide',    'climate', 'Climat tropical humide, mousson possible',                          NOW(), NOW()),
    (gen_random_uuid(), 'Tempéré',           'tempere',         'climate', 'Quatre saisons marquées, températures modérées',                    NOW(), NOW()),
    (gen_random_uuid(), 'Méditerranéen',     'mediterraneen',   'climate', 'Étés chauds et secs, hivers doux et humides',                       NOW(), NOW()),
    (gen_random_uuid(), 'Tropical',          'tropical',        'climate', 'Chaleur constante, végétation luxuriante',                          NOW(), NOW()),
    (gen_random_uuid(), 'Froid',             'froid',           'climate', 'Climat froid à très froid, neige fréquente',                        NOW(), NOW()),

    -- ============================================================
    -- RHYTHM — rythme de séjour adapté
    -- ============================================================
    (gen_random_uuid(), 'Slow travel',       'slow-travel',     'rhythm', 'Séjour lent, immersif, peu de déplacements',                         NOW(), NOW()),
    (gen_random_uuid(), 'City break',        'city-break',      'rhythm', 'Court séjour urbain, 2 à 4 jours',                                   NOW(), NOW()),
    (gen_random_uuid(), 'Road trip',         'road-trip',       'rhythm', 'Itinérance en voiture sur plusieurs lieux',                          NOW(), NOW()),
    (gen_random_uuid(), 'Itinéraire intense','itineraire-intense','rhythm','Beaucoup de visites, rythme soutenu',                                NOW(), NOW()),
    (gen_random_uuid(), 'Séjour balnéaire',  'sejour-balneaire','rhythm', 'Base fixe en bord de mer, rythme détendu',                           NOW(), NOW()),

    -- ============================================================
    -- AUDIENCE — pour qui le lieu est adapté
    -- ============================================================
    (gen_random_uuid(), 'Solo-friendly',     'solo-friendly',     'audience', 'Adapté aux voyageurs seuls, sûr, social',                        NOW(), NOW()),
    (gen_random_uuid(), 'Couple',            'couple',            'audience', 'Particulièrement agréable en couple',                            NOW(), NOW()),
    (gen_random_uuid(), 'Famille',           'famille',           'audience', 'Adapté aux familles avec enfants',                               NOW(), NOW()),
    (gen_random_uuid(), 'Groupe d''amis',    'groupe-amis',       'audience', 'Idéal pour voyager en groupe',                                   NOW(), NOW()),
    (gen_random_uuid(), 'LGBTQ+ friendly',   'lgbtq-friendly',    'audience', 'Accueil et sécurité pour les voyageurs LGBTQ+',                  NOW(), NOW()),
    (gen_random_uuid(), 'Sénior',            'senior',            'audience', 'Confort, accessibilité, rythme adapté',                          NOW(), NOW()),

    -- ============================================================
    -- CONSTRAINT — contraintes pratiques
    -- ============================================================
    (gen_random_uuid(), 'Petit budget',      'petit-budget',    'constraint', 'Coût quotidien faible',                                          NOW(), NOW()),
    (gen_random_uuid(), 'Budget moyen',      'budget-moyen',    'constraint', 'Coût quotidien intermédiaire',                                   NOW(), NOW()),
    (gen_random_uuid(), 'Premium',           'premium',         'constraint', 'Coût quotidien élevé, prestations haut de gamme',                NOW(), NOW()),
    (gen_random_uuid(), 'Sans visa (UE)',    'sans-visa-ue',    'constraint', 'Pas de visa requis pour un voyageur français',                   NOW(), NOW()),
    (gen_random_uuid(), 'Court séjour',      'court-sejour',    'constraint', 'Pertinent pour 2 à 4 jours',                                     NOW(), NOW()),
    (gen_random_uuid(), 'Long séjour',       'long-sejour',     'constraint', 'Pertinent pour 10 jours et plus',                                NOW(), NOW()),
    (gen_random_uuid(), 'Anglophone facile', 'anglophone-facile','constraint','Anglais largement parlé',                                        NOW(), NOW()),
    (gen_random_uuid(), 'Francophone',       'francophone',     'constraint', 'Français parlé couramment'                                       , NOW(), NOW())

ON CONFLICT (slug) DO NOTHING;
