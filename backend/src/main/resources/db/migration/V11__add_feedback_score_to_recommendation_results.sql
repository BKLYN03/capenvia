ALTER TABLE recommendation_results
ADD COLUMN feedback_score NUMERIC(5, 2) NOT NULL DEFAULT 0;
