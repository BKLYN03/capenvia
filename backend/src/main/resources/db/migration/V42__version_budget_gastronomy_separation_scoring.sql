-- New recommendations no longer treat budget tags as gastronomy intent.
-- Stored recommendation results and their scoring versions are not rewritten.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM scoring_versions
                   WHERE id = '87831324-4592-4d57-9b4d-5914d933444d'::uuid) THEN
        RAISE EXCEPTION 'Sunshine-independence scoring version missing: apply V40 first';
    END IF;
END $$;

INSERT INTO scoring_versions (id, name, version, weights, rules, is_active)
SELECT 'e3259745-9266-4f6b-a32d-4e523b1dbbc1'::uuid, name,
       '1.3.0-budget-gastronomy-separation', weights,
       COALESCE(rules, '{}'::jsonb) || '{"budget_gastronomy_separation": {
           "budget_tags_imply_gastronomy_highlights": false
       }}'::jsonb, true
FROM scoring_versions
WHERE id = '87831324-4592-4d57-9b4d-5914d933444d'::uuid;

UPDATE scoring_versions SET is_active = false
WHERE is_active AND id <> 'e3259745-9266-4f6b-a32d-4e523b1dbbc1'::uuid;
