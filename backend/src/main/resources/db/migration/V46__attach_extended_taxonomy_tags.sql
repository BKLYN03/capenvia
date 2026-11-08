-- Attach only research-backed extended taxonomy tags to published destinations.
-- confidence and weight are intentionally NULL: no numeric scoring research was
-- performed for these associations, and inventing values would be misleading.
--
-- Evidence:
-- - Copenhagen public transport and cycling infrastructure:
--   https://www.visitcopenhagen.com/copenhagen/planning/transportation/public-transport-in-copenhagen-a-visitors-guide
--   https://international.kk.dk/live/transport-and-parking/cycling-in-copenhagen
-- - Direct Paris-Amsterdam Eurostar service:
--   https://www.eurostar.com/rw-en/train/paris-to-amsterdam
-- - WHO malaria-free certification register (Singapore, 1982):
--   https://www.who.int/teams/global-malaria-programme/elimination/countries-and-territories-certified-malaria-free-by-who
-- - EU/EEA free travel for EU citizens, using a passport or national ID:
--   https://europa.eu/youreurope/citizens/travel/entry-exit/eu-citizen/index_en.htm
-- - Time-zone tag: destination time_zone values compared with Europe/Paris
--   for every hour in calendar year 2026 using IANA time-zone rules; max
--   absolute offset difference is at most 2 hours for the listed destinations.
-- - Porto wine tourism:
--   https://visitporto.travel/en-GB/attraction/food-wine
-- - Bali and Zanzibar island geography:
--   https://whc.unesco.org/en/list/1194/
--   https://whc.unesco.org/en/list/173/
--
-- No destination is assigned vehicle-indispensable, accessibility-pmr,
-- standard-medical-avance, connectivite-nomade, astrotourisme,
-- agritourisme-rural, ecotourisme-certifie or deconnexion-digitale:
-- the available evidence was not specific and strong enough.

WITH tag_links(destination_slug, tag_slug) AS (
    VALUES
        ('copenhague', 'sans-voiture-faisable'),
        ('copenhague', 'reseau-cyclable-amenage'),
        ('amsterdam', 'accessible-en-train-direct'),
        ('singapour', 'zone-sans-paludisme'),

        ('amman', 'faible-decalage-horaire'),
        ('amsterdam', 'faible-decalage-horaire'),
        ('athenes', 'faible-decalage-horaire'),
        ('bergen', 'faible-decalage-horaire'),
        ('copenhague', 'faible-decalage-horaire'),
        ('dubrovnik', 'faible-decalage-horaire'),
        ('edimbourg', 'faible-decalage-horaire'),
        ('essaouira', 'faible-decalage-horaire'),
        ('istanbul', 'faible-decalage-horaire'),
        ('le-caire', 'faible-decalage-horaire'),
        ('le-cap', 'faible-decalage-horaire'),
        ('lisbonne', 'faible-decalage-horaire'),
        ('marrakech', 'faible-decalage-horaire'),
        ('naples', 'faible-decalage-horaire'),
        ('porto', 'faible-decalage-horaire'),
        ('prague', 'faible-decalage-horaire'),
        ('reykjavik', 'faible-decalage-horaire'),
        ('seville', 'faible-decalage-horaire'),
        ('tel-aviv', 'faible-decalage-horaire'),
        ('vienne', 'faible-decalage-horaire'),
        ('zanzibar', 'faible-decalage-horaire'),

        ('amsterdam', 'formalites-entree-simplifiees'),
        ('athenes', 'formalites-entree-simplifiees'),
        ('bergen', 'formalites-entree-simplifiees'),
        ('copenhague', 'formalites-entree-simplifiees'),
        ('dubrovnik', 'formalites-entree-simplifiees'),
        ('lisbonne', 'formalites-entree-simplifiees'),
        ('naples', 'formalites-entree-simplifiees'),
        ('porto', 'formalites-entree-simplifiees'),
        ('prague', 'formalites-entree-simplifiees'),
        ('reykjavik', 'formalites-entree-simplifiees'),
        ('seville', 'formalites-entree-simplifiees'),
        ('vienne', 'formalites-entree-simplifiees'),

        ('porto', 'oenotourisme'),
        ('bali', 'sejour-insulaire'),
        ('zanzibar', 'sejour-insulaire')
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
    'manual',
    NULL,
    NULL
FROM tag_links tl
JOIN destinations d ON d.slug = tl.destination_slug AND d.published
JOIN tags t ON t.slug = tl.tag_slug
ON CONFLICT (destination_id, tag_id, source) DO NOTHING;
