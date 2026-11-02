-- =========================================================================
-- V3__extend_destinations.sql
-- Enrichissement du modèle Destination pour DestiMatch V2.
--
-- Objectif :
-- - rendre les destinations plus exploitables par le moteur de recommandation ;
-- - permettre des descriptions marketing riches ;
-- - préparer les futures vues publiques sans complexifier trop tôt le modèle.
-- =========================================================================

ALTER TABLE destinations
    ADD COLUMN short_tagline VARCHAR(280),
    ADD COLUMN hero_image_url TEXT,

    ADD COLUMN best_period VARCHAR(255),

    ADD COLUMN primary_language VARCHAR(100),
    ADD COLUMN spoken_languages TEXT,

    ADD COLUMN currency_code VARCHAR(3),
    ADD COLUMN time_zone VARCHAR(100),

    ADD COLUMN safety_level VARCHAR(50),
    ADD COLUMN english_proficiency VARCHAR(50),

    ADD COLUMN visa_required_for_fr BOOLEAN,
    ADD COLUMN visa_info TEXT;

-- =========================================================================
-- Contraintes de qualité simples
-- =========================================================================

ALTER TABLE destinations
    ADD CONSTRAINT chk_destinations_currency_code
        CHECK (
            currency_code IS NULL
            OR currency_code ~ '^[A-Z]{3}$'
        );

ALTER TABLE destinations
    ADD CONSTRAINT chk_destinations_safety_level
        CHECK (
            safety_level IS NULL
            OR safety_level IN ('low', 'medium', 'high')
        );

ALTER TABLE destinations
    ADD CONSTRAINT chk_destinations_english_proficiency
        CHECK (
            english_proficiency IS NULL
            OR english_proficiency IN ('low', 'medium', 'high')
        );
