CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    display_name VARCHAR(255),
    password_hash VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    primary_persona VARCHAR(50) NOT NULL DEFAULT 'solo',
    budget_level VARCHAR(50),
    base_daily_budget NUMERIC(10, 2),
    budget_flexibility_percent NUMERIC(5, 2),
    crowd_tolerance VARCHAR(50),
    safety_sensitivity VARCHAR(50),
    accessibility_needs TEXT,
    preferred_continents JSONB,
    excluded_continents JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT chk_user_profiles_budget_flexibility
        CHECK (budget_flexibility_percent IS NULL OR budget_flexibility_percent BETWEEN 0 AND 100)
);

CREATE TABLE trip_intents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label VARCHAR(255) NOT NULL,
    desired_experiences JSONB,
    preferred_month INTEGER,
    date_flexible BOOLEAN NOT NULL DEFAULT true,
    max_trip_duration_days INTEGER,
    max_flight_duration_hours INTEGER,
    priority_cost INTEGER,
    priority_comfort INTEGER,
    priority_discovery INTEGER,
    priority_safety INTEGER,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT chk_trip_intents_preferred_month
        CHECK (preferred_month IS NULL OR preferred_month BETWEEN 1 AND 12),
    CONSTRAINT chk_trip_intents_priority_cost
        CHECK (priority_cost IS NULL OR priority_cost BETWEEN 0 AND 100),
    CONSTRAINT chk_trip_intents_priority_comfort
        CHECK (priority_comfort IS NULL OR priority_comfort BETWEEN 0 AND 100),
    CONSTRAINT chk_trip_intents_priority_discovery
        CHECK (priority_discovery IS NULL OR priority_discovery BETWEEN 0 AND 100),
    CONSTRAINT chk_trip_intents_priority_safety
        CHECK (priority_safety IS NULL OR priority_safety BETWEEN 0 AND 100)
);

CREATE TABLE destinations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    canonical_name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    country_code VARCHAR(2),
    country_name VARCHAR(255),
    city VARCHAR(255),
    continent VARCHAR(100),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    average_daily_cost NUMERIC(10, 2),
    budget_level VARCHAR(50),
    rating_average NUMERIC(3, 2),
    review_count INTEGER NOT NULL DEFAULT 0,
    data_quality_score NUMERIC(5, 2),
    published BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT chk_destinations_rating_average
        CHECK (rating_average IS NULL OR rating_average BETWEEN 0 AND 5),
    CONSTRAINT chk_destinations_review_count
        CHECK (review_count >= 0),
    CONSTRAINT chk_destinations_data_quality_score
        CHECK (data_quality_score IS NULL OR data_quality_score BETWEEN 0 AND 100)
);

CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE destination_tags (
    destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    source VARCHAR(50) NOT NULL,
    confidence NUMERIC(5, 2),
    weight NUMERIC(5, 2),
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    PRIMARY KEY (destination_id, tag_id, source),
    CONSTRAINT chk_destination_tags_confidence
        CHECK (confidence IS NULL OR confidence BETWEEN 0 AND 100),
    CONSTRAINT chk_destination_tags_weight
        CHECK (weight IS NULL OR weight BETWEEN 0 AND 100)
);

CREATE TABLE destination_monthly_contexts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    month INTEGER NOT NULL,
    weather_score NUMERIC(5, 2),
    crowd_index NUMERIC(5, 2),
    seasonal_cost_multiplier NUMERIC(5, 2),
    event_density_score NUMERIC(5, 2),
    safety_context_score NUMERIC(5, 2),
    best_for_tags JSONB,
    source_confidence NUMERIC(5, 2),
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    UNIQUE (destination_id, month),
    CONSTRAINT chk_destination_monthly_contexts_month
        CHECK (month BETWEEN 1 AND 12),
    CONSTRAINT chk_destination_monthly_contexts_weather_score
        CHECK (weather_score IS NULL OR weather_score BETWEEN 0 AND 100),
    CONSTRAINT chk_destination_monthly_contexts_crowd_index
        CHECK (crowd_index IS NULL OR crowd_index BETWEEN 0 AND 100),
    CONSTRAINT chk_destination_monthly_contexts_event_density_score
        CHECK (event_density_score IS NULL OR event_density_score BETWEEN 0 AND 100),
    CONSTRAINT chk_destination_monthly_contexts_safety_context_score
        CHECK (safety_context_score IS NULL OR safety_context_score BETWEEN 0 AND 100),
    CONSTRAINT chk_destination_monthly_contexts_source_confidence
        CHECK (source_confidence IS NULL OR source_confidence BETWEEN 0 AND 100)
);

CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL,
    content TEXT,
    detected_language VARCHAR(20),
    moderation_status VARCHAR(50) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    UNIQUE (user_id, destination_id),
    CONSTRAINT chk_reviews_rating
        CHECK (rating BETWEEN 1 AND 5)
);

CREATE TABLE review_ai_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL UNIQUE REFERENCES reviews(id) ON DELETE CASCADE,
    model_name VARCHAR(100) NOT NULL,
    model_version VARCHAR(100),
    prompt_version VARCHAR(100),
    raw_response JSONB NOT NULL,
    cleanliness_sentiment VARCHAR(50),
    price_sentiment VARCHAR(50),
    vibe_sentiment VARCHAR(50),
    extracted_keywords JSONB,
    confidence_score NUMERIC(5, 2),
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT chk_review_ai_analyses_confidence_score
        CHECK (confidence_score IS NULL OR confidence_score BETWEEN 0 AND 100)
);

CREATE TABLE scoring_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    version VARCHAR(50) NOT NULL,
    weights JSONB NOT NULL,
    rules JSONB,
    is_active BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    UNIQUE (name, version)
);

CREATE TABLE recommendation_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    trip_intent_id UUID NOT NULL REFERENCES trip_intents(id) ON DELETE CASCADE,
    scoring_version_id UUID NOT NULL REFERENCES scoring_versions(id),
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE recommendation_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES recommendation_sessions(id) ON DELETE CASCADE,
    destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    affinity_score NUMERIC(5, 2) NOT NULL,
    context_score NUMERIC(5, 2) NOT NULL,
    evidence_score NUMERIC(5, 2) NOT NULL,
    confidence_score NUMERIC(5, 2) NOT NULL,
    final_rank_score NUMERIC(5, 2) NOT NULL,
    explanations JSONB,
    warnings JSONB,
    rank_position INTEGER NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    UNIQUE (session_id, destination_id),
    UNIQUE (session_id, rank_position),
    CONSTRAINT chk_recommendation_results_affinity_score
        CHECK (affinity_score BETWEEN 0 AND 100),
    CONSTRAINT chk_recommendation_results_context_score
        CHECK (context_score BETWEEN 0 AND 100),
    CONSTRAINT chk_recommendation_results_evidence_score
        CHECK (evidence_score BETWEEN 0 AND 100),
    CONSTRAINT chk_recommendation_results_confidence_score
        CHECK (confidence_score BETWEEN 0 AND 100),
    CONSTRAINT chk_recommendation_results_final_rank_score
        CHECK (final_rank_score BETWEEN 0 AND 100)
);

CREATE TABLE user_destination_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    session_id UUID REFERENCES recommendation_sessions(id) ON DELETE SET NULL,
    feedback_type VARCHAR(50) NOT NULL,
    reason TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE wishlists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    UNIQUE (user_id, destination_id)
);

CREATE INDEX idx_users_email ON users(email);

CREATE INDEX idx_destinations_slug ON destinations(slug);
CREATE INDEX idx_destinations_country_code ON destinations(country_code);
CREATE INDEX idx_destinations_continent ON destinations(continent);
CREATE INDEX idx_destinations_published ON destinations(published);
CREATE INDEX idx_destinations_budget_level ON destinations(budget_level);

CREATE INDEX idx_tags_slug ON tags(slug);
CREATE INDEX idx_tags_category ON tags(category);

CREATE INDEX idx_destination_tags_destination_id ON destination_tags(destination_id);
CREATE INDEX idx_destination_tags_tag_id ON destination_tags(tag_id);
CREATE INDEX idx_destination_tags_source ON destination_tags(source);

CREATE INDEX idx_destination_monthly_contexts_destination_id ON destination_monthly_contexts(destination_id);
CREATE INDEX idx_destination_monthly_contexts_month ON destination_monthly_contexts(month);

CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_destination_id ON reviews(destination_id);
CREATE INDEX idx_reviews_moderation_status ON reviews(moderation_status);

CREATE INDEX idx_recommendation_sessions_user_id ON recommendation_sessions(user_id);
CREATE INDEX idx_recommendation_sessions_trip_intent_id ON recommendation_sessions(trip_intent_id);
CREATE INDEX idx_recommendation_sessions_scoring_version_id ON recommendation_sessions(scoring_version_id);

CREATE INDEX idx_recommendation_results_session_id ON recommendation_results(session_id);
CREATE INDEX idx_recommendation_results_destination_id ON recommendation_results(destination_id);
CREATE INDEX idx_recommendation_results_final_rank_score ON recommendation_results(final_rank_score);

CREATE INDEX idx_user_destination_feedback_user_id ON user_destination_feedback(user_id);
CREATE INDEX idx_user_destination_feedback_destination_id ON user_destination_feedback(destination_id);
CREATE INDEX idx_user_destination_feedback_feedback_type ON user_destination_feedback(feedback_type);

INSERT INTO scoring_versions (
    name,
    version,
    weights,
    rules,
    is_active
) VALUES (
    'Explainable Travel Matching',
    '1.0.0',
    '{
        "affinity": 0.45,
        "context": 0.25,
        "evidence": 0.20,
        "confidence": 0.10
    }'::jsonb,
    '{
        "min_reviews_threshold": 20,
        "global_average_rating_default": 4.0,
        "no_reviews_evidence_cap": 40,
        "missing_context_default_score": 50,
        "missing_context_warning": true,
        "tag_score_low_input_cap": 70
    }'::jsonb,
    true
);
