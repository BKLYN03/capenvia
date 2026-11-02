-- =========================================================================
-- V6__allow_anonymous_recommendation_sessions.sql
-- Permettre les sessions de recommandations anonymes.
--
-- Contexte :
-- - Sprint 2 a introduit les TripIntent anonymes ;
-- - recommendation_sessions exige encore user_id NOT NULL ;
-- - pour persister les recommandations sans compte utilisateur,
--   user_id doit devenir nullable.
-- =========================================================================

ALTER TABLE recommendation_sessions
    ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE recommendation_sessions
    DROP CONSTRAINT IF EXISTS recommendation_sessions_user_id_fkey;

ALTER TABLE recommendation_sessions
    ADD CONSTRAINT recommendation_sessions_user_id_fkey
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE SET NULL;
        