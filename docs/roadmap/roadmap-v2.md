# Roadmap - DestiMatch V2

## Product direction

DestiMatch V2 is not a destination catalog.

It is an explainable travel decision engine.

The product should help a user answer:

> Where should I go, why is this destination relevant, what are the tradeoffs, and how much can I trust the recommendation?

## Core principles

- Start with solo travelers.
- Keep recommendations explainable.
- Build strong data foundations.
- Avoid premature microservices.
- Avoid opaque AI in V1.
- Store recommendation history.
- Learn progressively from feedback.
- Prefer data quality over fake intelligence.

## Phase 0 - Foundation

Goal:

> Build a clean, runnable, documented technical base.

Scope:

- repository structure;
- backend Quarkus;
- frontend Next.js;
- PostgreSQL local setup;
- Flyway migrations;
- health endpoint;
- frontend to backend health check;
- foundational documentation;
- validated data model;
- validated scoring model.

Expected result:

- backend starts;
- frontend starts;
- PostgreSQL starts;
- Flyway applies migration;
- frontend can call backend `/health`.

## Phase 1 - Admin data foundation

Goal:

> Make destination data manageable.

Scope:

- destination CRUD;
- tag CRUD;
- assign tags to destinations;
- monthly context management;
- destination publication flag;
- data quality fields;
- minimal admin UI.

Key backend modules:

- `destinations`
- `tags`
- `admin`

Key frontend screens:

- admin destination list;
- admin destination form;
- tag management;
- monthly context form.

Outcome:

> The catalog can be maintained without manual SQL.

## Phase 2 - Recommendation MVP

Goal:

> Produce first explainable recommendations.

Scope:

- create user profile;
- create trip intent;
- run recommendation session;
- compute scores;
- store results;
- return shortlist;
- display explanations and warnings.

Backend modules:

- `users`
- `tripintent`
- `recommendations`
- `destinations`
- `feedback`

Frontend screens:

- onboarding flow;
- recommendation results;
- destination detail;
- feedback actions.

Outcome:

> A solo user can get a ranked, explainable destination shortlist.

## Phase 3 - Feedback loop

Goal:

> Start learning from user reactions.

Scope:

- like destination;
- save destination;
- dislike destination;
- hide destination;
- collect feedback reason;
- store feedback linked to recommendation session;
- use feedback in future ranking rules.

Outcome:

> User behavior starts improving future recommendations.

## Phase 4 - Reviews and evidence

Goal:

> Improve trust and evidence.

Scope:

- user reviews;
- review moderation status;
- rating aggregation;
- evidence score improvements;
- optional AI review analysis;
- AI raw response storage;
- sentiment extraction.

Outcome:

> Recommendations are supported by stronger evidence.

## Phase 5 - Data quality and enrichment

Goal:

> Improve recommendation confidence.

Scope:

- data quality score computation;
- destination completeness checks;
- monthly context completeness;
- source confidence;
- freshness tracking;
- admin quality dashboard.

Outcome:

> DestiMatch can explain not only why a destination matches, but also how trustworthy the recommendation is.

## Phase 6 - UX refinement

Goal:

> Make the experience feel like a product, not a technical demo.

Scope:

- improved onboarding;
- better result cards;
- tradeoff display;
- confidence labels;
- wishlist UI;
- empty states;
- loading states;
- error states.

Outcome:

> The product becomes usable by real testers.

## Phase 7 - External data and AI

Goal:

> Add external signals only after the core model works.

Possible integrations:

- weather;
- events;
- crowd levels;
- safety;
- transport;
- semantic search;
- embeddings;
- AI-assisted explanation generation.

Rule:

> External APIs and AI should enrich the system, not become required for the V1 to work.

## Phase 8 - Multi-persona expansion

Initial persona:

- solo traveler.

Expansion order:

1. solo;
2. couple;
3. friends;
4. family;
5. business.

Reason:

> Multi-person matching introduces arbitration complexity. It should not be part of the initial product.

## Technical roadmap

### Backend

- modular monolith;
- Quarkus;
- PostgreSQL;
- Flyway;
- REST API;
- OpenAPI;
- module boundaries;
- tests around scoring and migrations.

### Frontend

- Next.js web app in `frontend/web`;
- future mobile app possible in `frontend/mobile`;
- TypeScript;
- Tailwind;
- API client;
- technical health page;
- onboarding and recommendation screens.

### Database

- PostgreSQL as source of truth;
- UUID primary keys;
- JSONB for flexible structured data;
- strong constraints;
- recommendation history;
- scoring versioning.

## Near-term backlog

### Backend

- create destination entity;
- create tag entity;
- expose admin destination endpoints;
- expose tag endpoints;
- create trip intent endpoint;
- create recommendation endpoint;
- implement scoring V1;
- add scoring tests.

### Frontend

- create API client;
- create admin destination page;
- create tag management page;
- create onboarding page;
- create recommendation result page;
- create feedback actions.

### Data

- define tag taxonomy V1;
- define 20 starter destinations;
- define minimum publishable destination fields;
- define data quality computation rules.

## Out of scope for early V1

- booking;
- payment;
- provider marketplace;
- advanced AI travel agent;
- mobile app;
- microservices;
- ML ranking;
- large-scale import pipeline.

## Success criteria for V1

DestiMatch V1 is successful if:

- a solo user can express a travel intent;
- the system returns a small shortlist;
- each recommendation has clear reasons;
- each recommendation shows tradeoffs;
- confidence is visible;
- feedback can be collected;
- admin data can be maintained;
- scoring is debuggable and versioned.

## Final rule

Build the decision engine before building the travel marketplace.
