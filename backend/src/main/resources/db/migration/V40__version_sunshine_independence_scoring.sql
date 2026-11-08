-- Preserve historical sessions and create a version for new recommendations.
-- Sunshine is not inferred from temperature or rainfall; tag affinity is unchanged.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM scoring_versions
                   WHERE id = '8a752b21-5a8c-4e46-bd67-9d9cfc51ad71'::uuid) THEN
        RAISE EXCEPTION 'Departure-city scoring version missing: apply V36 first';
    END IF;
END $$;

INSERT INTO scoring_versions (id, name, version, weights, rules, is_active)
SELECT '87831324-4592-4d57-9b4d-5914d933444d'::uuid, name, '1.2.0-sunshine-independence', weights,
       COALESCE(rules, '{}'::jsonb) || '{"sunshine_independence": {
           "sunshine_from_temperature_or_rainfall": false,
           "sunshine_as_beach_or_warmth": false,
           "destination_tag_affinity_unchanged": true
       }}'::jsonb, true
FROM scoring_versions
WHERE id = '8a752b21-5a8c-4e46-bd67-9d9cfc51ad71'::uuid;

UPDATE scoring_versions SET is_active = false
WHERE is_active AND id <> '87831324-4592-4d57-9b4d-5914d933444d'::uuid;
