-- ============================================================================
-- demo-users-reviews.sql
-- Seed local/dev pour tester reviews, Evidence Score et future analyse IA.
--
-- IMPORTANT :
-- - Données de démonstration uniquement.
-- - Ne pas exécuter en production.
-- - 8 utilisateurs x 12 destinations = 96 avis.
-- - Chaque avis contient au minimum 3 lignes.
-- ============================================================================

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. Utilisateurs de test
-- ---------------------------------------------------------------------------

WITH demo_users(email, display_name) AS (
    VALUES
        ('alice.beta@example.com', 'Alice Martin'),
        ('marc.beta@example.com', 'Marc Bernard'),
        ('nora.beta@example.com', 'Nora Saidi'),
        ('samir.beta@example.com', 'Samir Haddad'),
        ('clara.beta@example.com', 'Clara Moreau'),
        ('leo.beta@example.com', 'Léo Garnier'),
        ('ines.beta@example.com', 'Inès Laurent'),
        ('hugo.beta@example.com', 'Hugo Petit')
)
INSERT INTO users (
    email,
    display_name,
    password_hash
)
SELECT
    email,
    display_name,
    NULL
FROM demo_users
ON CONFLICT (email) DO UPDATE
SET
    display_name = EXCLUDED.display_name,
    updated_at = now();

INSERT INTO user_roles (
    user_id,
    role
)
SELECT
    u.id,
    'USER'
FROM users u
WHERE u.email IN (
    'alice.beta@example.com',
    'marc.beta@example.com',
    'nora.beta@example.com',
    'samir.beta@example.com',
    'clara.beta@example.com',
    'leo.beta@example.com',
    'ines.beta@example.com',
    'hugo.beta@example.com'
)
ON CONFLICT (user_id, role) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 2. Corpus destinations ciblées
-- ---------------------------------------------------------------------------

CREATE TEMP TABLE tmp_demo_review_seed (
    user_email TEXT NOT NULL,
    destination_slug TEXT NOT NULL,
    rating INTEGER NOT NULL,
    content TEXT NOT NULL,
    detected_language TEXT NOT NULL,
    moderation_status TEXT NOT NULL
) ON COMMIT DROP;

WITH destination_context AS (
    SELECT *
    FROM (
        VALUES
            (
                'lisbonne',
                'Lisbonne donne une impression de ville lumineuse et accessible, idéale pour un séjour culturel avec beaucoup de marche.',
                'Les miradouros, les tramways et les quartiers anciens créent une ambiance forte, mais les zones très touristiques font vite monter les prix.',
                'Je la recommande surtout au printemps ou à l’automne, quand la météo reste douce et que la foule est plus facile à gérer.'
            ),
            (
                'kyoto',
                'Kyoto convient très bien aux voyageurs qui cherchent une expérience culturelle calme, entre temples, jardins et quartiers traditionnels.',
                'La ville est propre et très organisée, mais certains sites célèbres deviennent vite saturés et l’hébergement central peut coûter cher.',
                'Je la recommande aux voyageurs patients, surtout tôt le matin ou hors haute saison pour profiter d’une atmosphère plus paisible.'
            ),
            (
                'marrakech',
                'Marrakech est intense, colorée et dépaysante, avec une énergie très forte dès l’arrivée dans la médina.',
                'Le budget peut rester raisonnable, mais les zones touristiques demandent de comparer, négocier et accepter beaucoup de sollicitations.',
                'Je la recommande pour un court séjour dynamique, plutôt hors été si l’on supporte mal la chaleur et le rythme de la ville.'
            ),
            (
                'reykjavik',
                'Reykjavik est une base très sûre et bien organisée pour découvrir les paysages islandais, plus qu’une grande ville classique.',
                'Tout paraît propre et simple à comprendre, mais le coût des repas, des logements et des excursions est clairement élevé.',
                'Je la recommande aux voyageurs nature qui acceptent un budget important et une météo parfois imprévisible.'
            ),
            (
                'montreal',
                'Montréal offre un très bon équilibre entre ville nord-américaine, culture francophone et ambiance détendue.',
                'Les transports sont pratiques, les quartiers sont variés et la scène gastronomique est riche, avec un budget plus lisible que New York.',
                'Je la recommande pour un premier voyage au Canada, surtout entre juin et octobre pour profiter de la ville à pied.'
            ),
            (
                'porto',
                'Porto est compacte, chaleureuse et très agréable pour un week-end prolongé ou un séjour urbain sans programme trop lourd.',
                'Les prix restent souvent raisonnables, mais les quais et les rues les plus connues deviennent vite fréquentés en journée.',
                'Je la recommande aux couples et aux amis qui veulent une ville européenne accessible, belle et facile à parcourir.'
            ),
            (
                'seville',
                'Séville est une destination très forte pour la culture, l’architecture et l’ambiance andalouse.',
                'La ville est agréable à pied, les prix restent corrects hors haute saison, mais la chaleur peut rendre les visites difficiles.',
                'Je la recommande surtout au printemps ou à l’automne, quand l’ambiance reste vivante sans être écrasante.'
            ),
            (
                'tokyo',
                'Tokyo impressionne par sa densité, sa propreté et la diversité des expériences possibles dans une seule journée.',
                'Les transports sont excellents et la sécurité rassure, mais la taille de la ville peut fatiguer sans un minimum de préparation.',
                'Je la recommande aux voyageurs curieux qui veulent une grande ville intense, structurée et très différente des capitales européennes.'
            ),
            (
                'bangkok',
                'Bangkok est vivante, chaude et parfois chaotique, mais elle offre une immersion très forte dans la vie urbaine thaïlandaise.',
                'Le budget est favorable, la street food est excellente, mais la circulation, la chaleur et le bruit peuvent fatiguer rapidement.',
                'Je la recommande aux voyageurs flexibles, surtout s’ils acceptent un rythme dense et des contrastes très marqués.'
            ),
            (
                'new-york',
                'New York reste spectaculaire pour les musées, les quartiers, les restaurants et l’énergie constante de la ville.',
                'Le budget est élevé, surtout pour dormir et manger, mais les transports permettent d’explorer beaucoup sans voiture.',
                'Je la recommande aux voyageurs qui veulent une expérience urbaine intense et qui assument un coût quotidien important.'
            ),
            (
                'dubai',
                'Dubaï est confortable, propre et très simple à organiser, avec beaucoup d’hôtels, d’activités et de services efficaces.',
                'La sécurité et la qualité des infrastructures rassurent, mais beaucoup d’expériences donnent une impression premium et commerciale.',
                'Je la recommande pour un séjour soleil sans friction, moins pour ceux qui cherchent une ambiance spontanée ou historique.'
            ),
            (
                'queenstown',
                'Queenstown est impressionnante pour la nature, les montagnes, le lac et les activités sportives en extérieur.',
                'La ville est sûre et bien organisée, mais les prix montent vite et les logements peuvent devenir rares en haute saison.',
                'Je la recommande aux voyageurs aventure, surtout avec un budget suffisant pour profiter des excursions et de la route.'
            )
    ) AS t(destination_slug, line_1, line_2, line_3)
),
reviewer_context AS (
    SELECT *
    FROM (
        VALUES
            (
                'alice.beta@example.com',
                1,
                5,
                'J’ai voyagé en couple et j’ai surtout cherché un bon équilibre entre confort, ambiance locale et facilité d’organisation.'
            ),
            (
                'marc.beta@example.com',
                2,
                4,
                'J’ai testé la destination avec un budget moyen, en regardant surtout les transports, les repas et la simplicité du séjour.'
            ),
            (
                'nora.beta@example.com',
                3,
                5,
                'J’ai voyagé seule et j’ai été attentive au sentiment de sécurité, à la lisibilité des quartiers et à la facilité de déplacement.'
            ),
            (
                'samir.beta@example.com',
                4,
                4,
                'J’ai voyagé entre amis, avec l’envie de mélanger visites, restaurants et moments spontanés sans trop planifier.'
            ),
            (
                'clara.beta@example.com',
                5,
                4,
                'J’ai regardé la destination sous l’angle d’un séjour confortable mais pas luxueux, avec une attention particulière au budget.'
            ),
            (
                'leo.beta@example.com',
                6,
                3,
                'J’ai apprécié certains aspects du séjour, mais j’ai aussi trouvé plusieurs limites sur le rythme, le coût ou la fréquentation.'
            ),
            (
                'ines.beta@example.com',
                7,
                5,
                'J’ai cherché une destination marquante, avec assez de caractère pour justifier le déplacement et une vraie qualité d’expérience.'
            ),
            (
                'hugo.beta@example.com',
                8,
                2,
                'J’ai trouvé la destination intéressante, mais pas toujours alignée avec un voyage simple, calme ou facile à maîtriser.'
            )
    ) AS t(user_email, reviewer_index, rating, perspective_line)
)
INSERT INTO tmp_demo_review_seed (
    user_email,
    destination_slug,
    rating,
    content,
    detected_language,
    moderation_status
)
SELECT
    rc.user_email,
    dc.destination_slug,
    rc.rating,
    E'' ||
    dc.line_1 || E'\n' ||
    rc.perspective_line || ' ' || dc.line_2 || E'\n' ||
    CASE
        WHEN rc.rating = 5 THEN
            dc.line_3 || ' C’est une destination que je pourrais recommander sans hésiter si le profil de voyage correspond.'
        WHEN rc.rating = 4 THEN
            dc.line_3 || ' Il faut simplement anticiper quelques compromis pour éviter les mauvaises surprises.'
        WHEN rc.rating = 3 THEN
            dc.line_3 || ' L’expérience reste intéressante, mais elle dépend beaucoup de la période, du quartier et des attentes.'
        ELSE
            dc.line_3 || ' Je la choisirais seulement pour un profil précis, car certains irritants peuvent vite peser sur le séjour.'
    END AS content,
    'fr' AS detected_language,
    'approved' AS moderation_status
FROM destination_context dc
CROSS JOIN reviewer_context rc;

-- ---------------------------------------------------------------------------
-- 3. Nettoyage analyses IA précédentes sur reviews demo
-- ---------------------------------------------------------------------------

DELETE FROM review_ai_analyses ria
USING reviews r
JOIN users u ON u.id = r.user_id
WHERE ria.review_id = r.id
  AND u.email LIKE '%.beta@example.com';

-- ---------------------------------------------------------------------------
-- 4. Insertion / mise à jour reviews
-- ---------------------------------------------------------------------------

INSERT INTO reviews (
    user_id,
    destination_id,
    rating,
    content,
    detected_language,
    moderation_status,
    created_at,
    updated_at
)
SELECT
    u.id,
    d.id,
    rs.rating,
    rs.content,
    rs.detected_language,
    rs.moderation_status,
    now(),
    now()
FROM tmp_demo_review_seed rs
JOIN users u ON u.email = rs.user_email
JOIN destinations d ON d.slug = rs.destination_slug
ON CONFLICT (user_id, destination_id) DO UPDATE
SET
    rating = EXCLUDED.rating,
    content = EXCLUDED.content,
    detected_language = EXCLUDED.detected_language,
    moderation_status = EXCLUDED.moderation_status,
    updated_at = now();

-- ---------------------------------------------------------------------------
-- 5. Recalcul simple des agrégats destination
-- ---------------------------------------------------------------------------

UPDATE destinations d
SET
    rating_average = sub.rating_average,
    review_count = sub.review_count
FROM (
    SELECT
        destination_id,
        ROUND(AVG(rating)::numeric, 2) AS rating_average,
        COUNT(*)::int AS review_count
    FROM reviews
    WHERE moderation_status = 'approved'
    GROUP BY destination_id
) sub
WHERE d.id = sub.destination_id;

UPDATE destinations d
SET
    rating_average = NULL,
    review_count = 0
WHERE NOT EXISTS (
    SELECT 1
    FROM reviews r
    WHERE r.destination_id = d.id
      AND r.moderation_status = 'approved'
);

COMMIT;
