ALTER TABLE destinations
    ADD COLUMN ai_score_cleanliness NUMERIC(5, 2),
    ADD COLUMN ai_score_price NUMERIC(5, 2),
    ADD COLUMN ai_score_vibe NUMERIC(5, 2),
    ADD COLUMN ai_signals_review_count INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN ai_signals_updated_at TIMESTAMP;

ALTER TABLE destinations
    ADD CONSTRAINT chk_destinations_ai_score_cleanliness
        CHECK (ai_score_cleanliness IS NULL OR ai_score_cleanliness BETWEEN 0 AND 100),
    ADD CONSTRAINT chk_destinations_ai_score_price
        CHECK (ai_score_price IS NULL OR ai_score_price BETWEEN 0 AND 100),
    ADD CONSTRAINT chk_destinations_ai_score_vibe
        CHECK (ai_score_vibe IS NULL OR ai_score_vibe BETWEEN 0 AND 100),
    ADD CONSTRAINT chk_destinations_ai_signals_review_count
        CHECK (ai_signals_review_count >= 0);
        