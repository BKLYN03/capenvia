-- Nouvelle version pour les recherches creees apres ce deploiement.
-- Les poids/rules precedents sont conserves ; seul le choix de l'origine evolue.
-- Aucun score, rang ou lien de version historique n'est modifie.
WITH baseline AS (
    SELECT name, weights, rules
    FROM scoring_versions
    ORDER BY is_active DESC, created_at DESC, id
    LIMIT 1
)
INSERT INTO scoring_versions (id, name, version, weights, rules, is_active)
VALUES (
    '8a752b21-5a8c-4e46-bd67-9d9cfc51ad71'::uuid,
    (SELECT name FROM baseline),
    '1.1.0-departure-city',
    (SELECT weights FROM baseline),
    COALESCE((SELECT rules FROM baseline), '{}'::jsonb)
        || '{"departure_origin": {
            "mode": "selected_city_snapshot_or_country_reference",
            "legacy_mode": "country_reference",
            "thresholds_and_weights_changed": false,
            "transport_estimate": false
        }}'::jsonb,
    true
);

UPDATE scoring_versions
SET is_active = false
WHERE is_active
  AND id <> '8a752b21-5a8c-4e46-bd67-9d9cfc51ad71'::uuid;
