# PostgreSQL Data Model - DestiMatch V2

## Status

This document describes the first validated PostgreSQL data model for DestiMatch V2.

It is based on the product analysis and the validated V1 data model.

The goal is to support:

- user profiles;
- trip intentions;
- destinations;
- tags;
- monthly destination context;
- reviews;
- AI review analysis;
- recommendation sessions;
- recommendation results;
- user feedback;
- wishlists;
- scoring versions.

## Principles

### PostgreSQL as source of truth

PostgreSQL is the primary database because DestiMatch V2 requires:

- strong relational integrity;
- traceable recommendation history;
- versioned scoring;
- auditable data;
- reliable admin operations;
- structured data quality management.

### UUID identifiers

Main tables use UUID primary keys.

Reason:

- safer for future distributed systems;
- no dependency on insertion order;
- easier future service extraction.

### JSONB usage

JSONB is allowed for flexible structured data such as:

- desired experiences;
- AI raw responses;
- scoring weights;
- scoring rules;
- explanations;
- warnings;
- extracted keywords.

Rule:

> Stable and query-critical business data should be stored as columns or relational tables, not hidden inside JSONB.

## Main tables

### users

Represents a platform user.

Key fields:

- `id`
- `email`
- `display_name`
- `password_hash`
- `created_at`
- `updated_at`

Important constraints:

- unique email;
- non-null email.

### user_profiles

Represents stable user preferences.

Key fields:

- `user_id`
- `primary_persona`
- `budget_level`
- `base_daily_budget`
- `budget_flexibility_percent`
- `crowd_tolerance`
- `safety_sensitivity`
- `accessibility_needs`
- `preferred_continents`
- `excluded_continents`

Decision:

> One user has one stable profile in V1.

Temporary travel desires belong in `trip_intents`, not in `user_profiles`.

### trip_intents

Represents a specific travel need at a given moment.

Key fields:

- `user_id`
- `label`
- `desired_experiences`
- `preferred_month`
- `date_flexible`
- `max_trip_duration_days`
- `max_flight_duration_hours`
- `priority_cost`
- `priority_comfort`
- `priority_discovery`
- `priority_safety`

Decision:

> One user can create multiple trip intents.

This allows the same user to search for different types of travel depending on season, budget, mood, or constraints.

### destinations

Represents a recommendable destination.

Key fields:

- `canonical_name`
- `slug`
- `description`
- `country_code`
- `country_name`
- `city`
- `continent`
- `latitude`
- `longitude`
- `average_daily_cost`
- `budget_level`
- `rating_average`
- `review_count`
- `data_quality_score`
- `published`

Decision:

> A destination is not just a page. It is a decision object.

It must support scoring, explanation, warnings, and trust level calculation.

### tags

Controlled taxonomy used for matching.

Initial categories:

- `ambiance`
- `activity`
- `climate`
- `rhythm`
- `culture`
- `nature`
- `comfort`
- `audience`
- `constraint`

Important constraints:

- unique name;
- unique slug;
- non-null category.

### destination_tags

Association between destinations and tags.

Key fields:

- `destination_id`
- `tag_id`
- `source`
- `confidence`
- `weight`

Possible sources:

- `admin`
- `official`
- `community`
- `ai`

Decision:

> The source is part of the primary key to allow several sources to confirm or enrich the same tag.

### destination_monthly_contexts

Represents monthly context for a destination.

Key fields:

- `destination_id`
- `month`
- `weather_score`
- `crowd_index`
- `seasonal_cost_multiplier`
- `event_density_score`
- `safety_context_score`
- `best_for_tags`
- `source_confidence`

Decision:

> Stable destination data and monthly contextual data must remain separated.

### reviews

Represents user reviews.

Key fields:

- `user_id`
- `destination_id`
- `rating`
- `content`
- `detected_language`
- `moderation_status`

Important constraints:

- one review per user and destination;
- rating between 1 and 5.

### review_ai_analyses

Optional AI analysis of a review.

Key fields:

- `review_id`
- `model_name`
- `model_version`
- `prompt_version`
- `raw_response`
- `cleanliness_sentiment`
- `price_sentiment`
- `vibe_sentiment`
- `extracted_keywords`
- `confidence_score`

Decision:

> AI analysis enriches a review but never replaces it.

### scoring_versions

Stores scoring engine versions.

Key fields:

- `name`
- `version`
- `weights`
- `rules`
- `is_active`

Initial scoring version:

- name: `Explainable Travel Matching`
- version: `1.0.0`

### recommendation_sessions

Represents one recommendation run.

Key fields:

- `user_id`
- `trip_intent_id`
- `scoring_version_id`
- `created_at`

Decision:

> Each recommendation run must be traceable.

### recommendation_results

Stores one destination result inside a session.

Key fields:

- `session_id`
- `destination_id`
- `affinity_score`
- `context_score`
- `evidence_score`
- `confidence_score`
- `final_rank_score`
- `explanations`
- `warnings`
- `rank_position`

Decision:

> Store intermediate scores, not only final score.

This allows debugging, analytics, and future scoring version comparison.

### user_destination_feedback

Stores user reactions to recommended destinations.

V1 feedback types:

- `liked`
- `saved`
- `disliked`
- `too_expensive`
- `too_touristic`
- `not_my_style`
- `bad_period`
- `hidden`

Decision:

> Feedback is a core product signal.

### wishlists

Stores saved destinations.

Important constraint:

- one wishlist entry per user and destination.

## Destination publication rule

A destination can be published only if it has at least:

- canonical name;
- slug;
- country or country code;
- continent;
- description;
- budget level or average daily cost;
- at least 3 controlled tags;
- data quality score.

Recommended but not mandatory at first:

- latitude;
- longitude;
- 12 monthly contexts;
- reviews;
- images.

## Data Quality Score

Initial score over 100:

| Criterion | Points |
|---|---:|
| Complete identity | 15 |
| Complete location | 15 |
| Description present | 10 |
| Budget present | 15 |
| Enough tags | 15 |
| Monthly context present | 15 |
| Reviews available | 10 |
| Fresh data | 5 |

## Migration

Initial migration file:
> backend/src/main/resources/db/migration/V1__init.sql

It creates:

- all V1 tables;
- constraints;
- indexes;
- initial scoring version.

## Final rule

If a table does not support matching, explanation, admin data, feedback, or recommenda
