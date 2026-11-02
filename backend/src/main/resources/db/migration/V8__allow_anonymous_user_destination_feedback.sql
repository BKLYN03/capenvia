-- Sprint 5
-- Autoriser les feedbacks anonymes sur les recommandations.
--
-- En V1 publique, l'utilisateur peut générer une session de recommandation
-- sans compte. Le feedback doit donc pouvoir être relié à une destination
-- et éventuellement à une session, même sans user_id.
--
-- Quand l'auth utilisateur sera active, user_id pourra être renseigné.

ALTER TABLE user_destination_feedback
    ALTER COLUMN user_id DROP NOT NULL;
