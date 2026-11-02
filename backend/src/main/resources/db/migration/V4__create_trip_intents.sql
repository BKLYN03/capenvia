-- =========================================================================
-- V4__create_trip_intents.sql
-- Évolution des intentions de voyage utilisateur.
--
-- Contexte :
-- - la table trip_intents existe déjà depuis V1__init.sql ;
-- - elle était pensée avec user_id obligatoire ;
-- - Sprint 2 introduit les intentions anonymes et les tags d’envie.
--
-- Objectif :
-- - permettre à un visiteur anonyme d’exprimer une intention de voyage ;
-- - préparer le rattachement futur à un user ;
-- - créer trip_intent_tags pour le matching V1.
-- =========================================================================

-- -------------------------------------------------------------------------
-- 1. Rendre user_id nullable
-- -------------------------------------------------------------------------

ALTER TABLE trip_intents
    ALTER COLUMN user_id DROP NOT NULL;

-- -------------------------------------------------------------------------
-- 2. Remplacer la FK user_id pour éviter de supprimer les intentions
--    si un utilisateur est supprimé plus tard.
-- -------------------------------------------------------------------------

ALTER TABLE trip_intents
    DROP CONSTRAINT IF EXISTS trip_intents_user_id_fkey;

ALTER TABLE trip_intents
    ADD CONSTRAINT trip_intents_user_id_fkey
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE SET NULL;

-- -------------------------------------------------------------------------
-- 3. Assouplir l’ancien champ label
--    L’ancien modèle exigeait un label. Pour Sprint 2, l’intention peut être
--    créée depuis une expérience interactive sans libellé utilisateur.
-- -------------------------------------------------------------------------

ALTER TABLE trip_intents
    ALTER COLUMN label DROP NOT NULL;

-- -------------------------------------------------------------------------
-- 4. Ajouter les champs V2 utilisés par l’expérience interactive
-- -------------------------------------------------------------------------

ALTER TABLE trip_intents
    ADD COLUMN IF NOT EXISTS traveler_type VARCHAR(50),
    ADD COLUMN IF NOT EXISTS departure_country_code VARCHAR(2),
    ADD COLUMN IF NOT EXISTS budget_level VARCHAR(50),
    ADD COLUMN IF NOT EXISTS duration_days INTEGER,
    ADD COLUMN IF NOT EXISTS preferred_period VARCHAR(100),
    ADD COLUMN IF NOT EXISTS preferred_continents TEXT,
    ADD COLUMN IF NOT EXISTS climate_preference VARCHAR(100),
    ADD COLUMN IF NOT EXISTS rhythm_preference VARCHAR(100),
    ADD COLUMN IF NOT EXISTS safety_importance VARCHAR(50),
    ADD COLUMN IF NOT EXISTS language_comfort VARCHAR(50);

-- Si jamais des lignes existent déjà, on met une valeur par défaut acceptable.
UPDATE trip_intents
SET traveler_type = 'solo'
WHERE traveler_type IS NULL;

ALTER TABLE trip_intents
    ALTER COLUMN traveler_type SET NOT NULL;

-- -------------------------------------------------------------------------
-- 5. Contraintes V2
-- -------------------------------------------------------------------------

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_trip_intents_traveler_type_v2'
    ) THEN
        ALTER TABLE trip_intents
            ADD CONSTRAINT chk_trip_intents_traveler_type_v2
                CHECK (
                    traveler_type IN ('solo', 'couple', 'family', 'friends')
                );
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_trip_intents_budget_level_v2'
    ) THEN
        ALTER TABLE trip_intents
            ADD CONSTRAINT chk_trip_intents_budget_level_v2
                CHECK (
                    budget_level IS NULL
                    OR budget_level IN ('low', 'medium', 'high', 'premium')
                );
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_trip_intents_duration_days_v2'
    ) THEN
        ALTER TABLE trip_intents
            ADD CONSTRAINT chk_trip_intents_duration_days_v2
                CHECK (
                    duration_days IS NULL
                    OR duration_days > 0
                );
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_trip_intents_safety_importance_v2'
    ) THEN
        ALTER TABLE trip_intents
            ADD CONSTRAINT chk_trip_intents_safety_importance_v2
                CHECK (
                    safety_importance IS NULL
                    OR safety_importance IN ('low', 'medium', 'high')
                );
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_trip_intents_language_comfort_v2'
    ) THEN
        ALTER TABLE trip_intents
            ADD CONSTRAINT chk_trip_intents_language_comfort_v2
                CHECK (
                    language_comfort IS NULL
                    OR language_comfort IN ('low', 'medium', 'high')
                );
    END IF;
END $$;

-- -------------------------------------------------------------------------
-- 6. Table d’association intention ↔ tags
-- -------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS trip_intent_tags (
    trip_intent_id UUID NOT NULL REFERENCES trip_intents(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,

    PRIMARY KEY (trip_intent_id, tag_id)
);

-- -------------------------------------------------------------------------
-- 7. Index
-- -------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_trip_intents_user_id
    ON trip_intents(user_id);

CREATE INDEX IF NOT EXISTS idx_trip_intents_traveler_type
    ON trip_intents(traveler_type);

CREATE INDEX IF NOT EXISTS idx_trip_intents_budget_level
    ON trip_intents(budget_level);

CREATE INDEX IF NOT EXISTS idx_trip_intent_tags_trip_intent_id
    ON trip_intent_tags(trip_intent_id);

CREATE INDEX IF NOT EXISTS idx_trip_intent_tags_tag_id
    ON trip_intent_tags(tag_id);
    