ALTER TABLE recommendation_results
ADD COLUMN wishlist_score NUMERIC(5, 2) NOT NULL DEFAULT 0;
