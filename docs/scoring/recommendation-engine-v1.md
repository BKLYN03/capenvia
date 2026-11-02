# Recommendation Engine V1 - DestiMatch V2

## Status

This document describes the first explainable scoring engine for DestiMatch V2.

The engine is intentionally simple, auditable, and versioned.

It should not start with opaque machine learning.

## Product goal

The engine must answer:

> Which destination is relevant for this user, for this trip intent, during this period, based on which evidence, and with what level of confidence?

The result must include:

- shortlist;
- sub-scores;
- final rank score;
- explanations;
- warnings;
- confidence level;
- stored recommendation snapshot.

## Inputs

### User data

Sources:

- `users`
- `user_profiles`
- `trip_intents`

Used fields:

- persona;
- budget;
- budget flexibility;
- preferred continents;
- excluded continents;
- crowd tolerance;
- safety sensitivity;
- accessibility needs;
- desired experiences;
- preferred month;
- date flexibility;
- cost / comfort / discovery / safety priorities.

### Destination data

Sources:

- `destinations`
- `tags`
- `destination_tags`
- `destination_monthly_contexts`
- `reviews`
- `review_ai_analyses`

Used fields:

- continent;
- country;
- average daily cost;
- budget level;
- tags;
- monthly context;
- rating average;
- review count;
- AI signals;
- data quality score.

### Scoring data

Source:

- `scoring_versions`

Used fields:

- weights;
- rules;
- active scoring version.

## Scoring workflow

1. Load user profile.
2. Load trip intent.
3. Load active scoring version.
4. Load candidate destinations.
5. Apply hard filters.
6. Compute affinity score.
7. Compute context score.
8. Compute evidence score.
9. Compute confidence score.
10. Compute final rank score.
11. Generate explanations and warnings.
12. Store recommendation session and results.
13. Return shortlist.

## Hard filters

Hard filters exclude destinations before scoring.

Initial hard filters:

- excluded continent;
- unpublished destination;
- hidden destination;
- impossible budget;
- strict safety incompatibility;
- strict accessibility incompatibility.

Each exclusion should be explainable internally.

Example:


> 
````
{
    "destination": "example",
    "excluded": true,
    "reason": "budget_impossible"
}
````

## Affinity Score

Question:

> Does this destination match the user profile and intent?

Score: 0 to 100.

Components:

| Component | Weight |
|---|---:|
| Tags / desired experiences match | 45 |
| Budget structure | 20 |
| Geographic preferences | 15 |
| Solo compatibility | 10 |
| Style / vibe | 10 |

Initial tag formula:​
> tag_score = 100 * matched_weight / requested_weight

Guards:

- low input should cap tag score;
- one matching tag should not over-score;
- incompatible constraints should apply penalties.

## Context Score

Question:

> Is this destination good for the requested period?

Score: 0 to 100.

Components:

| Component | Weight |
|---|---:|
| Weather / season | 30 |
| Crowd level | 20 |
| Seasonal cost | 20 |
| Contextual safety | 20 |
| Events / seasonal relevance | 10 |

Rules:

- if preferred month exists, use that monthly context;
- if dates are flexible, use best relevant context;
- if monthly context is missing, default to neutral score and add warning.

Default missing context behavior:

> 
```
context_score = 50
warning = "Limited seasonal data"
confidence penalty
```

## Evidence Score

Question:

> Does available evidence support this destination?

Score: 0 to 100.

Components:

| Component | Weight |
|---|---:|
| Robust rating | 45 |
| Review volume | 25 |
| Review freshness | 15 |
| Signal consistency | 10 |
| AI aggregated signals | 5 |

Robust rating formula:
> weighted_rating =
(v / (v + m)) * R
(m / (v + m)) * C

Where:

- `R` = destination average rating;
- `v` = review count;
- `m` = minimum review threshold;
- `C` = global average rating.

```
Initial values:
    m = 20
    C = 4.0 by default
```

Rule:

> A 5/5 destination with 2 reviews should not automatically beat a 4.6/5 destination with 800 reviews.

## Confidence Score

Question:

> Can we trust this recommendation?

```
Score: 0 to 100.
```

Components:

| Component | Weight |
|---|---:|
| Data quality score | 35 |
| Tag completeness | 15 |
| Monthly context availability | 20 |
| Review volume | 15 |
| Freshness / consistency | 15 |

Important distinction:

> A destination can be a strong match with medium confidence.

Example:

​
Strong match for your intent, but confidence is medium because seasonal data is limited.

## Final Rank Score

Initial formula:

```​
final_rank_score =
    0.45 * affinity_score
    0.25 * context_score
    0.20 * evidence_score
    0.10 * confidence_score
```

Stored in:

```
scoring_versions.weights
```

Initial weights:

> 
```
{
    "affinity": 0.45,
    "context": 0.25,
    "evidence": 0.20,
    "confidence": 0.10
}
```

## Explanations

Each result should generate:

- up to 3 positive reasons;
- 1 to 2 tradeoffs;
- confidence label;
- optional warning.

Example:
>
```
{
    "positive_reasons": [
        "Strong match with culture and gastronomy",
        "Compatible with a moderate budget",
        "Good option for solo travel"
    ],
    "tradeoffs": [
        "High crowd level during the selected period"
    ],
    "confidence_label": "strong",
    "summary": "Lisbon is a strong cultural match with good confidence."
}
```

## User-facing labels

### Final score

| Score | Label |
|---|---|
| 85-100 | Excellent match |
| 70-84 | Very good match |
| 55-69 | Correct match |
| 40-54 | Weak match |
| 0-39 | Low relevance |

### Confidence

| Score | Label |
|---|---|
| 80-100 | Strong |
| 60-79 | Medium |
| 40-59 | Limited |
| 0-39 | Weak |

## Initial scoring version

Name:

​
Explainable Travel Matching

Version:

​
1.0.0

Rules:

```
{
    "min_reviews_threshold": 20,
    "global_average_rating_default": 4.0,
    "no_reviews_evidence_cap": 40,
    "missing_context_default_score": 50,
    "missing_context_warning": true,
    "tag_score_low_input_cap": 70
}
```

## Not in V1

V1 does not include:

- neural collaborative filtering;
- mandatory vector database;
- mandatory embeddings;
- opaque ML ranking;
- complex behavioral personalization.

## Final rule

First explainable. Then intelligent. Never opaque.
